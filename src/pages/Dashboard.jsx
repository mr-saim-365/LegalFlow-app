import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Inbox, ClipboardCheck, Briefcase, FileClock, CalendarClock, MessageSquare, ShieldAlert, ShieldCheck, ChevronRight, Phone, Mail, Lock, Plus, Check, RotateCcw, UserPlus, Send, Flag } from 'lucide-react'
import clsx from 'clsx'
import { useLF } from '../store'
import { STAGES, STAGE_TEXT, LEAD_STAGES, PRACTICES, ATTORNEYS, INTAKE_FIELDS, attorneyById, practiceById, OFFICES } from '../data/seed'
import { Badge, StageBadge, DocBadge, LeadBadge, Drawer, Modal, Empty, Portrait, Tracker, Field, Stat } from '../components/ui'
import Select from '../components/Select'
const DOTS = { Missing: '#a3392f', Uploaded: '#a86410', Reviewed: '#3f7a4f', Verified: '#3f7a4f', 'Action Required': '#a3392f', 'Not uploaded': '#a99a8c', 'Pending Review': '#a86410', 'Reupload Needed': '#a3392f' }
import { FileLine, Thread } from '../components/shared'
import { useSlots, dayKey } from './Booking'
import { fmtDate, fmtDateTime, fmtTime, ago } from '../lib/format'
import { useScopedLF } from '../scope'
import { useViewer } from '../auth'

const TABS = [['overview', 'Overview'], ['matters', 'Matters'], ['intakes', 'New intakes'], ['leads', 'Leads'], ['documents', 'Documents'], ['consults', 'Consultations'], ['messages', 'Messages log']]

export default function Dashboard() {
  const s = useScopedLF()
  const viewer = useViewer()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') || 'overview'
  const [pick, setMe] = useState('')
  const me = viewer.all ? pick : viewer.me
  const go = (p) => setSp({ ...Object.fromEntries(sp), ...p }, { replace: true })
  const openMatter = (id) => go({ matter: id })
  const closeMatter = () => { const o = Object.fromEntries(sp); delete o.matter; delete o.mtab; setSp(o, { replace: true }) }
  const mine = (m) => !me || m.leadAttorney === me || m.supporting.includes(me)
  const pending = s.matters.filter((m) => m.status === 'Pending')
  const active = s.matters.filter((m) => m.status === 'Active')
  const docQueue = s.matters.filter((m) => m.status !== 'Declined' && mine(m)).flatMap((m) => m.docs.filter((d) => d.status === 'Pending Review').map((d) => ({ m, d })))
  const now = Date.now()
  const upcoming = s.consults.filter((c) => c.status === 'Booked' && new Date(c.start).getTime() > now - 36e5 && (!me || c.attorneyId === me)).sort((a, b) => a.start.localeCompare(b.start))
  const newLeads = s.leads.filter((l) => l.stage === 'New')
  const counts = { intakes: pending.length, leads: newLeads.length, documents: docQueue.length, consults: upcoming.filter((c) => new Date(c.start).getTime() < now + 7 * 864e5).length }
  return (
    <div className="animate-rise">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1.5">Module 4A.6 · Lawyer dashboard</p>
          <h1 className="text-3xl font-semibold">{viewer.all ? 'Firm workspace' : 'My workspace'}</h1>
          <p className="mt-1.5 text-slate text-[15px]">Enquiries, intakes, matters, documents and consultations in one place. Changes show in the client portal at once.</p>
        </div>
        {viewer.all && <label className="flex items-center gap-2 text-sm"><span className="text-slate">Show work for</span><Select size="md" menuWidth={260} value={me} onChange={setMe} ariaLabel="Show work for" options={[{ value: '', label: 'All attorneys' }, ...ATTORNEYS.map((a) => ({ value: a.id, label: a.name, hint: a.title, icon: <Portrait a={a} className="h-6 w-6 !rounded-full" /> }))]} /></label>}
      </div>
      <nav className="flex gap-1 border-b border-line overflow-x-auto no-scrollbar mb-5" role="tablist" aria-label="Dashboard sections">
        {TABS.map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setSp({ tab: k })} className={clsx('shrink-0 flex items-center gap-1.5 px-3.5 h-11 text-sm font-medium border-b-2 -mb-px', tab === k ? 'border-wine text-ink' : 'border-transparent text-slate hover:text-ink')}>{t}{counts[k] > 0 && <span className={clsx('num grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold', k === 'intakes' || k === 'leads' ? 'bg-wine text-white' : 'bg-mist text-ink')}>{counts[k]}</span>}</button>)}
      </nav>
      {tab === 'overview' && <Overview {...{ s, me, mine, pending, active, docQueue, upcoming, newLeads, openMatter, setSp }} />}
      {tab === 'matters' && <Matters mine={mine} openMatter={openMatter} />}
      {tab === 'intakes' && <Intakes pending={pending} openMatter={openMatter} />}
      {tab === 'leads' && <Leads openMatter={openMatter} />}
      {tab === 'documents' && <DocQueue queue={docQueue} openMatter={openMatter} />}
      {tab === 'consults' && <Consults me={me} />}
      {tab === 'messages' && <MessageLog />}
      <MatterPanel id={sp.get('matter')} mtab={sp.get('mtab')} setMtab={(t) => go({ mtab: t })} onClose={closeMatter} />
    </div>
  )
}

function Overview({ s, mine, pending, active, docQueue, upcoming, newLeads, openMatter, setSp }) {
  const unread = s.matters.filter((m) => mine(m) && m.messages.length && m.messages.at(-1).from === 'client')
  const tiles = [
    ['New enquiries', newLeads.length, Inbox, 'leads', 'Waiting for a first response'],
    ['Intakes to review', pending.length, ClipboardCheck, 'intakes', 'Pending matters from the intake form'],
    ['Active matters', active.filter(mine).length, Briefcase, 'matters', 'Open and in progress'],
    ['Documents to review', docQueue.length, FileClock, 'documents', 'Uploaded by clients'],
    ['Consultations, next 7 days', upcoming.filter((c) => new Date(c.start).getTime() < Date.now() + 7 * 864e5).length, CalendarClock, 'consults', 'Booked online or by phone'],
    ['Client messages', unread.length, MessageSquare, 'matters', 'Threads waiting for a reply'],
  ]
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {tiles.map(([l, v, I, t, sub]) => <button key={l} onClick={() => setSp({ tab: t })} className="text-left"><Stat label={l} value={v} icon={I} sub={sub} tone={v && (t === 'intakes' || t === 'leads') ? 'wine' : undefined} /></button>)}
      </div>
      <div className="grid lg:grid-cols-3 gap-5 items-start">
        <section className="card p-5">
          <div className="flex items-center justify-between"><h2 className="font-sans font-semibold">Upcoming consultations</h2><button className="text-sm text-slate hover:text-ink" onClick={() => setSp({ tab: 'consults' })}>All</button></div>
          {upcoming.length ? <ul className="mt-3 space-y-3">{upcoming.slice(0, 6).map((c) => { const l = s.leads.find((x) => x.id === c.leadId); const a = attorneyById(c.attorneyId); return <li key={c.id} className="flex items-center gap-3"><div className="w-14 shrink-0 rounded-lg bg-mist py-1 text-center"><p className="text-[10px] uppercase text-slate">{fmtDate(c.start, { weekday: 'short' })}</p><p className="font-display font-semibold num leading-tight">{new Date(c.start).getDate()}</p></div><div className="min-w-0 flex-1"><p className="font-medium truncate">{l?.name}</p><p className="text-xs text-slate truncate">{fmtTime(c.start)} · {practiceById(c.practice).name} · {a.name.split(' ')[0]} · {c.format}</p></div></li> })}</ul> : <p className="mt-3 text-sm text-slate">No consultations booked.</p>}
        </section>
        <section className="card p-5">
          <div className="flex items-center justify-between"><h2 className="font-sans font-semibold">Documents to review</h2><button className="text-sm text-slate hover:text-ink" onClick={() => setSp({ tab: 'documents' })}>All</button></div>
          {docQueue.length ? <ul className="mt-3 divide-y divide-line">{docQueue.slice(0, 6).map(({ m, d }) => <li key={m.id + d.name}><button onClick={() => openMatter(m.id)} className="w-full flex items-center justify-between gap-2 py-2.5 text-left hover:text-wine"><span className="min-w-0"><span className="block font-medium truncate">{d.name}</span><span className="text-xs text-slate">{m.client} · {m.id} · {ago(d.files.at(-1)?.uploadedAt)}</span></span><ChevronRight className="h-4 w-4 text-slate shrink-0" /></button></li>)}</ul> : <p className="mt-3 text-sm text-slate">Nothing waiting for review.</p>}
        </section>
        <section className="card p-5">
          <div className="flex items-center justify-between"><h2 className="font-sans font-semibold">Newest enquiries</h2><button className="text-sm text-slate hover:text-ink" onClick={() => setSp({ tab: 'leads' })}>Pipeline</button></div>
          <ul className="mt-3 divide-y divide-line">{s.leads.slice(0, 6).map((l) => <li key={l.id} className="py-2.5 flex items-center justify-between gap-2"><span className="min-w-0"><span className="block font-medium truncate">{l.name} {l.urgency === 'Urgent' && <Badge tone="amber">Urgent</Badge>}</span><span className="text-xs text-slate">{practiceById(l.practice).name} · {l.source} · {ago(l.createdAt)}</span></span><LeadBadge s={l.stage} /></li>)}</ul>
        </section>
      </div>
      {pending.length > 0 && (
        <section className="card p-5">
          <h2 className="font-sans font-semibold">Intakes waiting for review</h2>
          <ul className="mt-3 grid md:grid-cols-3 gap-3">{pending.map((m) => <li key={m.id}><button onClick={() => openMatter(m.id)} className="w-full rounded-xl border border-line bg-page p-4 text-left hover:border-ink/40"><div className="flex items-center justify-between gap-2"><span className="font-semibold">{m.client}</span>{m.conflict.matches.length > 0 && !m.conflict.cleared ? <Badge tone="red"><ShieldAlert className="h-3.5 w-3.5" />Conflict</Badge> : <Badge tone="amber">Pending</Badge>}</div><p className="mt-1 text-sm text-slate">{practiceById(m.practice).name} · {m.id} · {ago(m.createdAt)}</p><p className="mt-1 text-sm truncate">{m.title}</p></button></li>)}</ul>
        </section>
      )}
    </div>
  )
}

function Matters({ mine, openMatter }) {
  const s = useScopedLF()
  const [q, setQ] = useState('')
  const [pa, setPa] = useState('')
  const [st, setSt] = useState('')
  const [status, setStatus] = useState('Active')
  const list = useMemo(() => s.matters.filter((m) => m.status !== 'Declined' && mine(m) && (!pa || m.practice === pa) && (!st || m.stage === st) && (!status || m.status === status) && (!q || `${m.client} ${m.id} ${m.title} ${m.opposing}`.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => (b.openedAt || b.createdAt).localeCompare(a.openedAt || a.createdAt)), [s.matters, q, pa, st, status, mine])
  const now = Date.now()
  return (
    <section className="card">
      <div className="p-3 flex flex-wrap gap-2.5 border-b border-line">
        <label className="relative flex-1 min-w-[200px]"><span className="sr-only">Search matters</span><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate" /><input className="field pl-9" placeholder="Search client, matter number or party" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <Select menuWidth={230} value={pa} onChange={setPa} ariaLabel="Practice area" options={[{ value: '', label: 'All practice areas' }, ...PRACTICES.map((p) => ({ value: p.id, label: p.name }))]} />
        <Select value={st} onChange={setSt} ariaLabel="Stage" options={[{ value: '', label: 'All stages' }, ...STAGES.map((x) => ({ value: x, label: x }))]} />
        <Select value={status} onChange={setStatus} ariaLabel="Status" options={[{ value: '', label: 'Any status' }, ...[['Active', '#3f7a4f'], ['Pending', '#a86410'], ['Closed', '#a99a8c']].map(([x, d]) => ({ value: x, label: x, dot: d }))]} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[860px]">
          <thead className="bg-mist/60 text-left text-xs uppercase tracking-wide text-slate"><tr>{['Matter', 'Practice area', 'Stage', 'Lead attorney', 'Documents', 'Next date', 'Opened'].map((h) => <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {list.map((m) => { const next = m.milestones.filter((x) => new Date(x.at).getTime() > now).sort((a, b) => a.at.localeCompare(b.at))[0]; const pend = m.docs.filter((d) => d.status === 'Pending Review').length; const ver = m.docs.filter((d) => d.status === 'Verified').length; return (
              <tr key={m.id} className="hover:bg-mist/40 cursor-pointer" onClick={() => openMatter(m.id)}>
                <td className="px-4 py-3"><button className="text-left" onClick={(e) => { e.stopPropagation(); openMatter(m.id) }}><span className="block font-semibold">{m.client}</span><span className="text-xs text-slate">{m.id} · {m.title}</span></button></td>
                <td className="px-4 py-3">{practiceById(m.practice).name}</td>
                <td className="px-4 py-3"><StageBadge s={m.stage} />{m.status !== 'Active' && <span className="ml-1"><Badge tone={m.status === 'Pending' ? 'amber' : 'grey'}>{m.status}</Badge></span>}</td>
                <td className="px-4 py-3 whitespace-nowrap">{attorneyById(m.leadAttorney).name}{m.supporting.length > 0 && <span className="text-slate"> +{m.supporting.length}</span>}</td>
                <td className="px-4 py-3 num whitespace-nowrap">{ver}/{m.docs.length} verified{pend > 0 && <span className="ml-1.5"><Badge tone="amber">{pend} to review</Badge></span>}</td>
                <td className="px-4 py-3 whitespace-nowrap text-slate">{next ? `${fmtDate(next.at)} · ${next.kind}` : '—'}</td>
                <td className="px-4 py-3 whitespace-nowrap text-slate">{m.openedAt ? fmtDate(m.openedAt, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Not yet'}</td>
              </tr>) })}
          </tbody>
        </table>
        {!list.length && <div className="p-5"><Empty title="No matters match" text="Clear the search or change the filters." /></div>}
      </div>
      <p className="px-4 py-3 text-xs text-slate border-t border-line num">{list.length} matter{list.length === 1 ? '' : 's'}</p>
    </section>
  )
}

function Intakes({ pending, openMatter }) {
  if (!pending.length) return <Empty icon={ClipboardCheck} title="No intakes waiting" text="New intake form submissions appear here for review." action={<Link to="/intake" className="btn btn-wine btn-sm">Open the intake form</Link>} />
  return <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{pending.map((m) => <IntakeCard key={m.id} m={m} openMatter={openMatter} />)}</div>
}
function IntakeCard({ m, openMatter }) {
  const s = useScopedLF()
  const flagged = m.conflict.matches.length > 0 && !m.conflict.cleared
  return (
    <article className="card p-5 flex flex-col">
      <div className="flex items-start justify-between gap-2"><div><p className="font-semibold text-lg leading-tight">{m.client}</p><p className="text-sm text-slate">{practiceById(m.practice).name} · {m.id} · {ago(m.createdAt)}</p></div><Badge tone="amber">Pending</Badge></div>
      <p className="mt-3 text-[15px]">{m.title}</p>
      <div className={clsx('mt-3 rounded-lg px-3 py-2 text-sm', flagged ? 'bg-bad/8 text-bad' : 'bg-sage/10 text-sage')}>
        {!m.opposing ? <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" />No other party named</span> : flagged ? <span className="flex items-start gap-1.5"><ShieldAlert className="h-4 w-4 mt-0.5 shrink-0" /><span><b>Possible conflict:</b> “{m.opposing}” · {m.conflict.matches[0].kind}{m.conflict.matches[0].matter ? ` (${m.conflict.matches[0].matter})` : ''}</span></span> : <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" />Conflict check {m.conflict.cleared ? 'cleared' : 'clear'}: {m.opposing}</span>}
      </div>
      <p className="mt-2 text-sm text-slate">Reviewing attorney: {attorneyById(m.leadAttorney).name}</p>
      <div className="mt-4 flex flex-wrap gap-2 pt-1 mt-auto">
        <button className="btn btn-outline btn-sm" onClick={() => openMatter(m.id)}>Review</button>
        {flagged ? <button className="btn btn-outline btn-sm" onClick={() => { s.clearConflict(m.id); s.toast('Conflict reviewed and cleared') }}>Clear conflict</button> : <button className="btn btn-wine btn-sm" onClick={() => { s.acceptMatter(m.id); s.toast(`${m.id} opened. The client portal now shows it as active.`) }}>Accept and open matter</button>}
        <button className="btn btn-ghost btn-sm text-slate" onClick={() => { s.declineMatter(m.id); s.toast('Intake declined and the client informed', 'warn') }}>Decline</button>
      </div>
    </article>
  )
}

function Leads({ openMatter }) {
  const s = useScopedLF()
  const [pa, setPa] = useState('')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const list = s.leads.filter((l) => (!pa || l.practice === pa) && (!q || `${l.name} ${l.email} ${l.summary}`.toLowerCase().includes(q.toLowerCase())))
  const lead = s.leads.find((l) => l.id === open)
  return (
    <div>
      <div className="card p-3 mb-4 flex flex-wrap gap-2.5">
        <label className="relative flex-1 min-w-[200px]"><span className="sr-only">Search leads</span><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate" /><input className="field pl-9" placeholder="Search name, email or summary" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <Select menuWidth={230} value={pa} onChange={setPa} ariaLabel="Practice area" options={[{ value: '', label: 'All practice areas' }, ...PRACTICES.map((p) => ({ value: p.id, label: p.name }))]} />
      </div>
      <div className="grid grid-flow-col auto-cols-[minmax(240px,1fr)] gap-3 overflow-x-auto pb-3">
        {LEAD_STAGES.map((st) => { const col = list.filter((l) => l.stage === st); return (
          <section key={st} className="rounded-2xl bg-mist/70 p-2.5" aria-label={st}>
            <header className="flex items-center justify-between px-1.5 pb-2"><h2 className="font-sans text-sm font-semibold">{st}</h2><span className="num text-xs text-slate">{col.length}</span></header>
            <ul className="space-y-2 max-h-[62vh] overflow-y-auto">{col.slice(0, 30).map((l) => <li key={l.id}><button onClick={() => setOpen(l.id)} className={clsx('w-full rounded-xl border bg-paper p-3 text-left hover:border-ink/40', l.urgency === 'Urgent' && st === 'New' ? 'border-warn/50' : 'border-line')}><div className="flex items-start justify-between gap-2"><p className="font-semibold leading-tight">{l.name}</p>{l.urgency === 'Urgent' && <Badge tone="amber">Urgent</Badge>}</div><p className="mt-0.5 text-xs text-slate">{practiceById(l.practice).name} · {l.source}</p><p className="mt-1 text-sm line-clamp-2">{l.summary}</p><p className="mt-1.5 text-xs text-slate">{ago(l.createdAt)}</p></button></li>)}{col.length > 30 && <li className="text-center text-xs text-slate py-2">+{col.length - 30} more</li>}{!col.length && <li className="text-center text-xs text-slate py-6">None</li>}</ul>
          </section>) })}
      </div>
      {lead && (
        <Drawer open onClose={() => setOpen(null)} title={lead.name} sub={`${lead.id} · ${practiceById(lead.practice).name} · ${lead.source}`}>
          <div className="flex flex-wrap gap-2"><LeadBadge s={lead.stage} />{lead.urgency === 'Urgent' && <Badge tone="amber">Urgent</Badge>}{lead.optedOut && <Badge tone="red">Opted out</Badge>}</div>
          <p className="mt-4 text-[15px]">{lead.summary}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate" />{lead.email || '—'}</div><div className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate" />{lead.phone || '—'}</div>
            <div><dt className="text-xs text-slate">Received</dt><dd>{fmtDateTime(lead.createdAt)}</dd></div>
            <div><dt className="text-xs text-slate">First response</dt><dd>{lead.firstResponseAt ? `${Math.round((new Date(lead.firstResponseAt) - new Date(lead.createdAt)) / 6e4)} min after enquiry` : 'Not yet'}</dd></div>
            <div><dt className="text-xs text-slate">Messages allowed</dt><dd>{[lead.consent?.email && 'Email', lead.consent?.sms && 'Text'].filter(Boolean).join(' and ') || 'None'}</dd></div>
            <div><dt className="text-xs text-slate">Intake</dt><dd>{lead.intakeSubmittedAt ? 'Submitted' : lead.intakeStartedAt ? 'Started, not finished' : 'Not started'}</dd></div>
          </dl>
          <label className="label mt-5" htmlFor="ld-stage">Pipeline stage</label>
          <Select id="ld-stage" full value={lead.stage} onChange={(v) => { s.setLeadStage(lead.id, v); s.toast(`Moved to ${v}`) }} options={LEAD_STAGES.map((x) => ({ value: x, label: x }))} />
          <div className="mt-5 flex flex-wrap gap-2">
            {lead.stage === 'New' && <button className="btn btn-wine btn-sm" onClick={() => { s.markContacted(lead.id); s.toast('Marked as contacted. Response time recorded.') }}><Check className="h-4 w-4" />Mark as contacted</button>}
            {!lead.consultId && <Link to={`/booking?practice=${lead.practice}&lead=${lead.id}`} className="btn btn-outline btn-sm"><CalendarClock className="h-4 w-4" />Book consultation</Link>}
            {lead.matterId && <button className="btn btn-outline btn-sm" onClick={() => { setOpen(null); openMatter(lead.matterId) }}><Briefcase className="h-4 w-4" />Open matter</button>}
          </div>
        </Drawer>
      )}
    </div>
  )
}

function DocQueue({ queue, openMatter }) {
  const s = useScopedLF()
  const [note, setNote] = useState({})
  if (!queue.length) return <Empty icon={FileClock} title="No documents waiting" text="Client uploads appear here for verification." />
  return (
    <ul className="grid lg:grid-cols-2 gap-4">
      {queue.map(({ m, d }) => (
        <li key={m.id + d.name} className="card p-5">
          <div className="flex items-start justify-between gap-2"><div><p className="font-semibold">{d.name}</p><button className="text-sm text-slate hover:text-ink underline-offset-2 hover:underline" onClick={() => openMatter(m.id)}>{m.client} · {m.id} · {practiceById(m.practice).name}</button></div><DocBadge s={d.status} /></div>
          <ul className="mt-3 space-y-1.5">{d.files.map((f) => <FileLine key={f.id} f={f} matter={m} docName={d.name} />)}</ul>
          <input className="field mt-3 h-10 text-sm" placeholder="Note to the client if a new copy is needed (optional)" value={note[m.id + d.name] || ''} onChange={(e) => setNote({ ...note, [m.id + d.name]: e.target.value })} aria-label={`Note for ${d.name}`} />
          <div className="mt-3 flex gap-2"><button className="btn btn-wine btn-sm" onClick={() => { s.setDocStatus(m.id, d.name, 'Verified'); s.toast(`${d.name} verified. The client portal shows it now.`) }}><Check className="h-4 w-4" />Verify</button><button className="btn btn-outline btn-sm" onClick={() => { s.setDocStatus(m.id, d.name, 'Reupload Needed', note[m.id + d.name]); s.toast('Reupload requested. The client was notified.', 'warn') }}><RotateCcw className="h-4 w-4" />Request reupload</button></div>
        </li>
      ))}
    </ul>
  )
}

function Consults({ me }) {
  const s = useScopedLF()
  const [past, setPast] = useState(false)
  const [re, setRe] = useState(null)
  const now = Date.now()
  const list = s.consults.filter((c) => (!me || c.attorneyId === me) && (past ? new Date(c.start).getTime() < now : new Date(c.start).getTime() >= now - 36e5)).sort((a, b) => (past ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start))).slice(0, 60)
  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 border-b border-line">
        <div className="flex rounded-lg border border-line bg-paper p-0.5" role="group" aria-label="Which consultations">{[[false, 'Upcoming'], [true, 'Past']].map(([v, t]) => <button key={t} onClick={() => setPast(v)} aria-pressed={past === v} className={clsx('h-8 px-3 rounded-md text-sm font-medium', past === v ? 'bg-ink text-white' : 'text-slate')}>{t}</button>)}</div>
        <Link to="/booking" className="btn btn-outline btn-sm"><Plus className="h-4 w-4" />Book a consultation</Link>
      </div>
      <ul className="divide-y divide-line">
        {list.map((c) => { const l = s.leads.find((x) => x.id === c.leadId); const a = attorneyById(c.attorneyId); return (
          <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="w-16 shrink-0 rounded-lg bg-mist py-1 text-center"><p className="text-[10px] uppercase text-slate">{fmtDate(c.start, { month: 'short' })}</p><p className="font-display text-lg font-semibold num leading-tight">{new Date(c.start).getDate()}</p></div>
            <div className="min-w-0 flex-1"><p className="font-semibold">{l?.name} <span className="font-normal text-slate">· {practiceById(c.practice).name}</span></p><p className="text-sm text-slate">{fmtDateTime(c.start)} · {a.name} · {c.format}{c.format === 'In office' ? ` · ${OFFICES.find((o) => o.id === c.office).name}` : ''} · {c.id}</p>{c.note && <p className="text-sm mt-0.5">“{c.note}”</p>}</div>
            <Badge tone={{ Booked: 'blue', Completed: 'green', Cancelled: 'grey', 'No-show': 'red' }[c.status]}>{c.status}</Badge>
            {c.status === 'Booked' && <div className="flex flex-wrap gap-1.5">
              {new Date(c.start).getTime() < now + 864e5 && <button className="btn btn-outline btn-sm" onClick={() => s.setConsultStatus(c.id, 'Completed')}>Completed</button>}
              <button className="btn btn-outline btn-sm" onClick={() => setRe(c)}>Reschedule</button>
              <button className="btn btn-ghost btn-sm text-bad" onClick={() => { s.cancelConsult(c.id); s.toast('Consultation cancelled and the client notified', 'warn') }}>Cancel</button>
            </div>}
          </li>) })}
      </ul>
      {!list.length && <div className="p-5"><Empty title={past ? 'No past consultations' : 'No upcoming consultations'} /></div>}
      {re && <Reschedule c={re} onClose={() => setRe(null)} />}
    </section>
  )
}

function Reschedule({ c, onClose }) {
  const s = useScopedLF()
  const slots = useSlots(s.consults)
  const days = useMemo(() => { const out = []; const d = new Date(); d.setHours(12, 0, 0, 0); while (out.length < 8) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) out.push(dayKey(d)) } return out }, [])
  const [day, setDay] = useState(days[0])
  return (
    <Modal open onClose={onClose} title={`Reschedule ${c.id}`}>
      <p className="text-sm text-slate mb-3">Free times for {attorneyById(c.attorneyId).name}. The client gets the new time and a fresh reminder.</p>
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2">{days.map((d) => <button key={d} onClick={() => setDay(d)} aria-pressed={day === d} className={clsx('chip shrink-0', day === d && 'bg-ink text-white')}>{fmtDate(`${d}T12:00:00`, { weekday: 'short', month: 'short', day: 'numeric' })}</button>)}</div>
      <ul className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">{slots([c.attorneyId], day).map((x) => <li key={x.t}><button disabled={!x.free} onClick={() => { const r = s.rescheduleConsult(c.id, x.start); if (r?.error) return s.toast(r.error, 'warn'); s.toast(`Moved to ${fmtDateTime(x.start)}`); onClose() }} className={clsx('w-full h-10 rounded-lg border text-sm num', x.free ? 'bg-paper border-line hover:border-ink' : 'bg-mist/60 border-transparent text-slate/45 line-through')}>{fmtTime(x.start)}</button></li>)}</ul>
    </Modal>
  )
}

function MessageLog() {
  const s = useScopedLF()
  const [f, setF] = useState('All')
  const list = s.notifications.filter((n) => f === 'All' || (f === 'Scheduled' ? n.status === 'Scheduled' : f === 'Stopped' ? /opted out|Not sent|Cancelled|Opt-out/.test(n.status) : n.channel === f)).slice(0, 80)
  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 border-b border-line">
        <p className="text-sm text-slate max-w-xl">Simulated email and text messages to clients. Each one checks the client’s permission first, and an opt-out cancels everything scheduled.</p>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">{['All', 'Email', 'SMS', 'Scheduled', 'Stopped'].map((x) => <button key={x} onClick={() => setF(x)} aria-pressed={f === x} className={clsx('chip shrink-0', f === x ? 'bg-ink text-white' : 'hover:bg-line')}>{x}</button>)}</div>
      </div>
      <ul className="divide-y divide-line">{list.map((n) => { const l = s.leads.find((x) => x.id === n.leadId); return (
        <li key={n.id} className="flex items-start gap-3 px-4 py-3">
          <span className={clsx('mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg', n.channel === 'Email' ? 'bg-info/10 text-info' : n.channel === 'SMS' ? 'bg-sage/12 text-sage' : 'bg-bad/10 text-bad')}>{n.channel === 'Email' ? <Mail className="h-4 w-4" /> : n.channel === 'SMS' ? <MessageSquare className="h-4 w-4" /> : <Lock className="h-4 w-4" />}</span>
          <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{n.kind} <span className="font-normal text-slate">· {l?.name}{n.to ? ` · ${n.to}` : ''}</span></p><p className="text-sm text-ink/80 line-clamp-2">{n.subject && <b>{n.subject}. </b>}{n.body}</p></div>
          <div className="text-right shrink-0"><Badge tone={n.status === 'Sent' ? 'green' : n.status === 'Scheduled' ? 'blue' : n.inbound ? 'red' : 'grey'}>{n.status.split(':')[0]}</Badge><p className="mt-1 text-xs text-slate whitespace-nowrap">{n.status === 'Scheduled' ? `due ${fmtDate(n.dueAt)}` : ago(n.at)}</p></div>
        </li>) })}</ul>
      {!list.length && <div className="p-5"><Empty title="No messages" /></div>}
    </section>
  )
}

// ---------- matter slide-over
const MTABS = [['overview', 'Overview'], ['documents', 'Documents'], ['notes', 'Private notes'], ['messages', 'Messages'], ['activity', 'Activity']]
function MatterPanel({ id, mtab, setMtab, onClose }) {
  const s = useScopedLF()
  const { all: canAssign } = useViewer()
  const m = s.matters.find((x) => x.id === id)
  const [upd, setUpd] = useState('')
  const [team, setTeam] = useState(false)
  if (!m) return null
  const tab = mtab || 'overview'
  const idx = STAGES.indexOf(m.stage)
  const flagged = m.conflict.matches.length > 0 && !m.conflict.cleared
  const fields = INTAKE_FIELDS[m.practice]
  return (
    <Drawer open wide onClose={onClose} title={m.client} sub={`${m.id} · ${practiceById(m.practice).name} · ${m.title}`}>
      <div className="flex flex-wrap items-center gap-2">
        <StageBadge s={m.stage} /><Badge tone={m.status === 'Active' ? 'green' : m.status === 'Pending' ? 'amber' : 'grey'}>{m.status}</Badge>{flagged && <Badge tone="red"><ShieldAlert className="h-3.5 w-3.5" />Possible conflict</Badge>}
        <Link to="/portal" onClick={() => s.setPortalMatter(m.id)} className="ml-auto text-sm font-medium text-wine hover:underline">View client portal</Link>
      </div>
      {m.status === 'Pending' && (
        <div className={clsx('mt-4 rounded-xl border p-4', flagged ? 'border-bad/30 bg-bad/5' : 'border-warn/30 bg-warn/5')}>
          <p className="font-semibold">Intake waiting for review</p>
          <p className="mt-1 text-sm">{!m.opposing ? 'No opposing party was named.' : flagged ? <>“{m.opposing}” matches: {m.conflict.matches.map((x) => `${x.kind}${x.matter ? ` (${x.matter})` : ''}`).join('; ')}. Review before speaking with the client about details.</> : <>Conflict check on “{m.opposing}”: {m.conflict.cleared ? 'reviewed and cleared' : 'no match found'}.</>}</p>
          <div className="mt-3 flex flex-wrap gap-2">{flagged ? <button className="btn btn-outline btn-sm" onClick={() => s.clearConflict(m.id)}>Mark conflict reviewed and cleared</button> : <button className="btn btn-wine btn-sm" onClick={() => { s.acceptMatter(m.id); s.toast(`${m.id} opened`) }}>Accept and open matter</button>}<button className="btn btn-ghost btn-sm" onClick={() => { s.declineMatter(m.id); s.toast('Intake declined', 'warn'); onClose() }}>Decline</button></div>
        </div>
      )}
      <section className="mt-4 card p-4">
        <Tracker stages={STAGES} current={m.stage} compact />
        <div className="mt-4 flex flex-wrap items-end gap-2">
          <div className="flex-1 min-w-[200px]"><label className="label" htmlFor="upd">Update for the client (optional)</label><input id="upd" className="field h-10 text-sm" value={upd} onChange={(e) => setUpd(e.target.value)} placeholder={idx < 4 ? STAGE_TEXT[STAGES[idx + 1]] : 'Write a plain-language update'} /></div>
          {idx < 4 && <button className="btn btn-wine btn-sm h-10" onClick={() => { s.setStage(m.id, STAGES[idx + 1], upd.trim() || undefined); setUpd(''); s.toast(`Moved to ${STAGES[idx + 1]}. The client portal updated.`) }}>Advance to {STAGES[idx + 1]}<ChevronRight className="h-4 w-4" /></button>}
          {upd.trim() && <button className="btn btn-outline btn-sm h-10" onClick={() => { s.postUpdate(m.id, upd.trim()); setUpd(''); s.toast('Update posted to the client portal') }}><Send className="h-4 w-4" />Post update only</button>}
          <Select size="md" value={m.stage} onChange={(v) => { s.setStage(m.id, v); s.toast(`Stage set to ${v}`) }} ariaLabel="Set stage" options={STAGES.map((x, i) => ({ value: x, label: x, hint: `Step ${i + 1} of ${STAGES.length}` }))} />
        </div>
      </section>
      <nav className="mt-4 flex gap-1 border-b border-line overflow-x-auto no-scrollbar" role="tablist">{MTABS.map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setMtab(k)} className={clsx('shrink-0 px-3 h-10 text-sm font-medium border-b-2 -mb-px', tab === k ? 'border-wine text-ink' : 'border-transparent text-slate hover:text-ink')}>{t}{k === 'documents' && m.docs.some((d) => d.status === 'Pending Review') && <span className="ml-1 text-warn">•</span>}{k === 'messages' && m.messages.at(-1)?.from === 'client' && <span className="ml-1 text-wine">•</span>}</button>)}</nav>
      <div className="pt-4 space-y-4">
        {tab === 'overview' && <>
          <section>
            <div className="flex items-center justify-between"><h3 className="font-sans text-sm font-semibold">Assigned attorneys</h3>{canAssign && <button className="inline-flex items-center gap-1 text-sm text-wine hover:underline" onClick={() => setTeam(true)}><UserPlus className="h-4 w-4" />Assign or reassign</button>}</div>
            <ul className="mt-2 flex flex-wrap gap-2">{[m.leadAttorney, ...m.supporting].map((x, i) => { const a = attorneyById(x); return <li key={x} className="flex items-center gap-2 rounded-xl border border-line bg-paper pl-1.5 pr-3 py-1.5"><Portrait a={a} className="h-8 w-8" /><span className="text-sm"><b>{a.name}</b><span className="block text-xs text-slate">{i === 0 ? 'Lead attorney' : 'Supporting'}</span></span></li> })}</ul>
          </section>
          <section className="rounded-xl border border-line">
            <h3 className="font-sans text-sm font-semibold px-4 py-2.5 border-b border-line">Intake answers</h3>
            <dl className="divide-y divide-line px-4">{fields.filter((f) => m.intake[f.key]).map((f) => <div key={f.key} className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4 py-2"><dt className="text-sm text-slate">{f.label}</dt><dd className="sm:text-right text-sm font-medium">{f.type === 'date' ? fmtDate(`${m.intake[f.key]}T12:00:00`, { month: 'short', day: 'numeric', year: 'numeric' }) : m.intake[f.key]}</dd></div>)}
              {!fields.some((f) => m.intake[f.key]) && <p className="py-3 text-sm text-slate">Intake details were taken at the consultation (sample record).</p>}
              <div className="flex justify-between gap-4 py-2"><dt className="text-sm text-slate">Opposing party</dt><dd className="text-sm font-medium text-right">{m.opposing || 'None named'}</dd></div>
              {m.otherParties && <div className="flex justify-between gap-4 py-2"><dt className="text-sm text-slate">Others involved</dt><dd className="text-sm font-medium text-right">{m.otherParties}</dd></div>}
            </dl>
          </section>
          <Milestones m={m} />
        </>}
        {tab === 'documents' && <>
          <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-slate">{m.docs.filter((d) => d.status === 'Verified').length} of {m.docs.length} verified. Status changes show in the client portal at once.</p><button className="btn btn-outline btn-sm" onClick={() => { const r = s.requestDocs(m.id); r?.error ? s.toast(r.error, 'warn') : s.toast(`Reminder sent for ${r.n} document${r.n > 1 ? 's' : ''}`) }}>Send document reminder</button></div>
          <ul className="space-y-3">{m.docs.map((d) => (
            <li key={d.name} className="rounded-xl border border-line bg-paper p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-medium">{d.name}</p><Select size="xs" menuWidth={190} value={d.status} onChange={(v) => { s.setDocStatus(m.id, d.name, v); s.toast(`${d.name}: ${v}`) }} ariaLabel={`Status of ${d.name}`} options={['Not uploaded', 'Pending Review', 'Verified', 'Reupload Needed'].map((x) => ({ value: x, label: x, dot: DOTS[x] }))} /></div>
              {d.note && <p className="mt-1.5 text-sm text-bad">{d.note}</p>}
              {d.files.length > 0 ? <ul className="mt-2 space-y-1.5">{d.files.map((f) => <FileLine key={f.id} f={f} matter={m} docName={d.name} />)}</ul> : <p className="mt-1 text-sm text-slate">No file yet.</p>}
            </li>))}</ul>
        </>}
        {tab === 'notes' && <Notes m={m} />}
        {tab === 'messages' && <Thread matter={m} as="attorney" attorneyId={m.leadAttorney} />}
        {tab === 'activity' && <ol className="relative border-l border-line ml-2 space-y-3">{[...m.activity, ...m.updates.map((u) => ({ at: u.at, text: `Client update: ${u.text}`, by: attorneyById(u.by)?.name || 'Firm' }))].sort((a, b) => b.at.localeCompare(a.at)).map((a, i) => <li key={i} className="ml-4"><span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-wine" /><p className="text-sm">{a.text}</p><p className="text-xs text-slate">{fmtDateTime(a.at)} · {a.by}</p></li>)}</ol>}
      </div>
      {team && <Team m={m} onClose={() => setTeam(false)} />}
    </Drawer>
  )
}

function Milestones({ m }) {
  const s = useScopedLF()
  const [v, setV] = useState({ label: '', date: '', kind: 'Deadline' })
  const list = [...m.milestones].sort((a, b) => a.at.localeCompare(b.at))
  return (
    <section className="rounded-xl border border-line p-4">
      <h3 className="font-sans text-sm font-semibold">Upcoming dates (shown to the client)</h3>
      <ul className="mt-2 space-y-1.5">{list.map((x) => <li key={x.id} className="flex items-center justify-between gap-2 text-sm"><span>{x.label}</span><span className="text-slate whitespace-nowrap">{x.kind} · {fmtDate(x.at, { month: 'short', day: 'numeric' })}</span></li>)}{!list.length && <li className="text-sm text-slate">None yet.</li>}</ul>
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!v.label.trim() || !v.date) return; s.addMilestone(m.id, { label: v.label.trim(), at: new Date(`${v.date}T10:00:00`).toISOString(), kind: v.kind }); setV({ label: '', date: '', kind: 'Deadline' }); s.toast('Added. The client sees it in “Coming up”.') }}>
        <input className="field h-9 text-sm flex-1 min-w-[160px]" placeholder="For example: Deposition prep call" value={v.label} onChange={(e) => setV({ ...v, label: e.target.value })} aria-label="Date label" />
        <input type="date" className="field h-9 text-sm w-auto" value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} aria-label="Date" />
        <Select size="sm" menuWidth={170} value={v.kind} onChange={(x) => setV({ ...v, kind: x })} ariaLabel="Type" options={[{ value: 'Deadline', label: 'Deadline', icon: <Flag className="h-4 w-4 text-wine" /> }, { value: 'Appointment', label: 'Appointment', icon: <CalendarClock className="h-4 w-4 text-wine" /> }]} />
        <button className="btn btn-outline btn-sm"><Plus className="h-4 w-4" />Add</button>
      </form>
    </section>
  )
}

function Notes({ m }) {
  const s = useScopedLF()
  const [t, setT] = useState('')
  const [by, setBy] = useState(m.leadAttorney)
  return (
    <div>
      <p className="flex items-center gap-1.5 rounded-lg bg-mist px-3 py-2 text-sm"><Lock className="h-4 w-4" />Private to the firm. Notes never appear in the client portal.</p>
      <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); if (!t.trim()) return; s.addNote(m.id, t.trim(), by); setT('') }}>
        <textarea className="field" rows={3} placeholder="Add an internal case note" value={t} onChange={(e) => setT(e.target.value)} aria-label="Internal note" />
        <div className="flex gap-2"><Select size="sm" menuWidth={230} value={by} onChange={setBy} ariaLabel="Note author" options={[m.leadAttorney, ...m.supporting].map((x) => { const a = attorneyById(x); return { value: a.id, label: a.name, hint: a.title, icon: <Portrait a={a} className="h-6 w-6 !rounded-full" /> } })} /><button className="btn btn-primary btn-sm" disabled={!t.trim()}>Save note</button></div>
      </form>
      <ul className="mt-4 space-y-2.5">{m.notes.map((n, i) => <li key={i} className="rounded-xl border border-line bg-paper p-3"><p className="text-[15px]">{n.text}</p><p className="mt-1 text-xs text-slate">{attorneyById(n.by)?.name} · {fmtDateTime(n.at)}</p></li>)}{!m.notes.length && <li className="text-sm text-slate">No notes yet.</li>}</ul>
    </div>
  )
}

function Team({ m, onClose }) {
  const s = useScopedLF()
  const [lead, setLead] = useState(m.leadAttorney)
  const [sup, setSup] = useState(m.supporting)
  return (
    <Modal open onClose={onClose} title="Assign attorneys">
      <label className="label" htmlFor="t-lead">Lead attorney</label>
      <Select id="t-lead" full value={lead} onChange={(v) => { setLead(v); setSup(sup.filter((x) => x !== v)) }} options={ATTORNEYS.map((a) => ({ value: a.id, label: a.name, hint: a.practices.includes(m.practice) ? a.practices.map((p) => practiceById(p).name).join(', ') : 'Outside usual practice area', icon: <Portrait a={a} className="h-7 w-7 !rounded-full" /> }))} />
      <p className="label mt-4">Supporting attorneys</p>
      <ul className="space-y-1.5">{ATTORNEYS.filter((a) => a.id !== lead).map((a) => <li key={a.id}><label className="flex items-center gap-3 rounded-lg border border-line px-3 py-2"><input type="checkbox" className="h-4 w-4 accent-[var(--color-wine)]" checked={sup.includes(a.id)} onChange={(e) => setSup(e.target.checked ? [...sup, a.id] : sup.filter((x) => x !== a.id))} /><Portrait a={a} className="h-8 w-8" /><span className="text-sm"><b>{a.name}</b><span className="block text-xs text-slate">{a.practices.map((p) => practiceById(p).name).join(', ')}</span></span></label></li>)}</ul>
      <div className="mt-5 flex justify-end gap-2"><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={() => { s.assign(m.id, lead, sup); s.toast('Team updated. The client portal shows the new team.'); onClose() }}>Save</button></div>
    </Modal>
  )
}
