import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Inbox, ClipboardCheck, Handshake, Timer, Briefcase, Table2, BarChart3 } from 'lucide-react'
import clsx from 'clsx'
import { useLF } from '../store'
import { PRACTICES } from '../data/seed'
import { Stat } from '../components/ui'
import { fmtDate } from '../lib/format'
import { useScopedLF } from '../scope'

const RANGES = [[30, '30 days'], [90, '90 days'], [182, '6 months'], [365, '12 months']]
const D = 864e5
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0)
const dur = (min) => (min < 90 ? `${Math.round(min)} min` : `${(min / 60).toFixed(1)} h`)

function MonthChart({ months }) {
  const [hov, setHov] = useState(null)
  const W = 640, H = 230, P = { l: 34, r: 8, t: 14, b: 28 }
  const top = Math.max(8, Math.ceil(Math.max(...months.map((m) => m.n)) / 4) * 4)
  const bw = (W - P.l - P.r) / months.length
  const y = (v) => P.t + (H - P.t - P.b) * (1 - v / top)
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Enquiries per month">
        {[0, 1, 2, 3, 4].map((i) => <g key={i}><line x1={P.l} x2={W - P.r} y1={y((i * top) / 4)} y2={y((i * top) / 4)} stroke="#e8ded1" /><text x={P.l - 6} y={y((i * top) / 4) + 4} textAnchor="end" fontSize="11" fill="#7a6758">{(i * top) / 4}</text></g>)}
        {months.map((m, i) => { const x = P.l + i * bw + bw * 0.22, w = bw * 0.56, bh = H - P.b - y(m.n); return (
          <g key={i} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}>
            <rect x={P.l + i * bw} y={P.t} width={bw} height={H - P.t - P.b} fill="transparent" />
            {m.n > 0 && <path d={`M${x},${H - P.b} v${-Math.max(0, bh - 4)} q0,-4 4,-4 h${w - 8} q4,0 4,4 v${Math.max(0, bh - 4)} z`} fill={hov === i ? '#2b1d14' : '#8b5a2b'} />}
            <text x={P.l + i * bw + bw / 2} y={H - 9} textAnchor="middle" fontSize="11" fill="#7a6758">{m.label}</text>
          </g>) })}
      </svg>
      {hov != null && <div className="pointer-events-none absolute top-0 rounded-lg bg-ink px-2.5 py-1.5 text-xs text-white shadow-float whitespace-nowrap" style={{ left: `${((P.l + hov * bw + bw / 2) / W) * 100}%`, transform: 'translateX(-50%)' }}>{months[hov].full}: <b className="num">{months[hov].n}</b> enquiries · {months[hov].retained} retained</div>}
    </div>
  )
}

export default function Analytics() {
  const s = useScopedLF()
  const [range, setRange] = useState(182)
  const [table, setTable] = useState(false)
  const m = useMemo(() => {
    const now = Date.now(), from = now - range * D
    const inR = (d) => d && new Date(d).getTime() >= from
    const L = s.leads.filter((l) => inR(l.createdAt))
    const prevL = s.leads.filter((l) => { const t = new Date(l.createdAt).getTime(); return t >= from - range * D && t < from })
    const started = L.filter((l) => l.intakeStartedAt), submitted = L.filter((l) => l.intakeSubmittedAt)
    const C = s.consults.filter((c) => inR(c.start) && new Date(c.start).getTime() <= now)
    const completed = C.filter((c) => c.status === 'Completed')
    const retained = completed.filter((c) => s.leads.find((l) => l.id === c.leadId)?.stage === 'Retained')
    const resp = L.filter((l) => l.firstResponseAt).map((l) => (new Date(l.firstResponseAt) - new Date(l.createdAt)) / 6e4)
    const urgentResp = L.filter((l) => l.firstResponseAt && l.urgency === 'Urgent').map((l) => (new Date(l.firstResponseAt) - new Date(l.createdAt)) / 6e4)
    const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0)
    const active = s.matters.filter((x) => x.status === 'Active')
    const nMonths = range <= 30 ? 1 : Math.round(range / 30.4)
    const nBars = range <= 90 ? 6 : Math.min(12, nMonths)
    const months = Array.from({ length: nBars }, (_, i) => {
      const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); d.setMonth(d.getMonth() - (nBars - 1 - i))
      const e = new Date(d); e.setMonth(e.getMonth() + 1)
      const g = s.leads.filter((l) => { const t = new Date(l.createdAt); return t >= d && t < e })
      return { label: fmtDate(d, { month: 'short' }), full: fmtDate(d, { month: 'long', year: 'numeric' }), n: g.length, retained: g.filter((l) => l.stage === 'Retained').length, consults: g.filter((l) => l.consultId).length }
    })
    const byPractice = PRACTICES.map((p) => {
      const g = L.filter((l) => l.practice === p.id)
      const comp = completed.filter((c) => c.practice === p.id)
      return { p, enq: g.length, intake: pct(g.filter((l) => l.intakeSubmittedAt).length, g.filter((l) => l.intakeStartedAt).length), consults: C.filter((c) => c.practice === p.id).length, conv: pct(comp.filter((c) => s.leads.find((l) => l.id === c.leadId)?.stage === 'Retained').length, comp.length), active: active.filter((x) => x.practice === p.id).length }
    })
    return { L, prev: prevL.length, perMonth: L.length / Math.max(1, range / 30.4), started, submitted, completed, retained, C, resp: avg(resp), urgentResp: avg(urgentResp), respN: resp.length, active, months, byPractice }
  }, [s.leads, s.consults, s.matters, range])
  const delta = m.prev ? Math.round(((m.L.length - m.prev) / m.prev) * 100) : null
  const maxActive = Math.max(1, ...m.byPractice.map((r) => r.active))
  return (
    <div className="animate-rise">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="eyebrow mb-1.5">Module 4A.7 · Analytics</p>
          <h1 className="text-3xl font-semibold">Firm performance</h1>
          <p className="mt-1.5 text-slate text-[15px]">Worked out live from enquiries, intakes, consultations and matters. New test records count straight away. All figures are sample data.</p>
        </div>
        <div className="flex flex-wrap rounded-lg border border-line bg-paper p-0.5" role="group" aria-label="Time period">{RANGES.map(([d, t]) => <button key={d} onClick={() => setRange(d)} aria-pressed={range === d} className={clsx('h-8 px-3 rounded-md text-sm font-medium', range === d ? 'bg-ink text-white' : 'text-slate')}>{t}</button>)}</div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        <Stat label="Monthly enquiries" value={Math.round(m.perMonth)} icon={Inbox} sub={`${m.L.length} in the period${delta != null ? `, ${delta >= 0 ? '+' : ''}${delta}% vs the one before` : ''}`} />
        <Stat label="Intake completion rate" value={`${pct(m.submitted.length, m.started.length)}%`} icon={ClipboardCheck} sub={`${m.submitted.length} of ${m.started.length} intakes started were submitted`} />
        <Stat label="Consultation to retainer" value={`${pct(m.retained.length, m.completed.length)}%`} icon={Handshake} tone="wine" sub={`${m.retained.length} retained from ${m.completed.length} completed consultations`} />
        <Stat label="Average response time" value={dur(m.resp)} icon={Timer} sub={`First personal reply. Urgent enquiries: ${dur(m.urgentResp)}`} />
        <Stat label="Active matters" value={m.active.length} icon={Briefcase} sub="Open today, across all practice areas" />
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4 mb-4">
        <section className="card p-5">
          <div className="flex items-center justify-between"><h2 className="font-sans font-semibold">Enquiries by month</h2><button className="btn btn-ghost btn-sm" onClick={() => setTable(!table)} aria-pressed={table}>{table ? <BarChart3 className="h-4 w-4" /> : <Table2 className="h-4 w-4" />}{table ? 'Chart' : 'Table'}</button></div>
          <div className="mt-3">{table
            ? <table className="w-full text-sm"><thead className="text-left text-xs text-slate"><tr><th className="py-1.5">Month</th><th>Enquiries</th><th>Consultations</th><th>Retained</th></tr></thead><tbody className="divide-y divide-line num">{m.months.map((x) => <tr key={x.full}><td className="py-1.5">{x.full}</td><td>{x.n}</td><td>{x.consults}</td><td>{x.retained}</td></tr>)}</tbody></table>
            : <MonthChart months={m.months} />}</div>
        </section>
        <section className="card p-5">
          <h2 className="font-sans font-semibold">Active matters by practice area</h2>
          <ul className="mt-4 space-y-3">{[...m.byPractice].sort((a, b) => b.active - a.active).map((r) => <li key={r.p.id} className="group" title={`${r.p.name}: ${r.active} active`}><div className="flex justify-between text-sm"><span className="font-medium">{r.p.name}</span><span className="num">{r.active}</span></div><div className="mt-1 h-2.5 rounded-full bg-mist"><div className="h-full rounded-[4px] bg-wine group-hover:bg-ink transition-all duration-500" style={{ width: `${(r.active / maxActive) * 100}%`, minWidth: r.active ? 4 : 0 }} /></div></li>)}</ul>
        </section>
      </div>
      <section className="card overflow-x-auto">
        <h2 className="font-sans font-semibold px-5 pt-5">Breakdown by practice area</h2>
        <table className="mt-3 w-full text-sm min-w-[680px]">
          <thead className="bg-mist/60 text-left text-xs uppercase tracking-wide text-slate"><tr>{['Practice area', 'Enquiries', 'Intake completion', 'Consultations', 'Consultation to retainer', 'Active matters'].map((h) => <th key={h} className="px-5 py-2.5 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line num">{m.byPractice.map((r) => <tr key={r.p.id}><td className="px-5 py-2.5 font-medium font-sans">{r.p.name}</td><td className="px-5 py-2.5">{r.enq}</td><td className="px-5 py-2.5">{r.intake}%</td><td className="px-5 py-2.5">{r.consults}</td><td className="px-5 py-2.5">{r.conv}%</td><td className="px-5 py-2.5">{r.active}</td></tr>)}</tbody>
        </table>
      </section>
      <p className="mt-5 text-xs text-slate">Sample figures for a fictional firm. <Link to="/booking" className="underline underline-offset-2">Book a test consultation</Link> or <Link to="/intake" className="underline underline-offset-2">submit a test intake</Link> and come back to see the numbers move.</p>
    </div>
  )
}
