import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Phone, Video, Building2, CheckCircle2, Download, ClipboardList, ChevronLeft, ChevronRight, UserRound, MapPin } from 'lucide-react'
import clsx from 'clsx'
import { useLF } from '../store'
import { PRACTICES, ATTORNEYS, OFFICES, attorneyById, practiceById } from '../data/seed'
import { Steps, Portrait, Field, ConsentBoxes, Badge } from '../components/ui'
import { fmtDate, fmtTime, fmtDateTime } from '../lib/format'

export const SLOT_TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30']
export const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const startOf = (key, t) => new Date(`${key}T${t}:00`).toISOString()
// Sample calendars already hold other commitments: a fixed pattern, so the same times are busy every time.
export const held = (aid, key, t) => { let h = 2166136261; for (const c of `${aid}|${key}|${t}`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) % 3 === 0 }

/** Free slots for one attorney, or for any attorney in a practice at an office. */
export function useSlots(consults) {
  return (attorneyIds, key) => SLOT_TIMES.map((t) => {
    const start = startOf(key, t)
    const past = new Date(start).getTime() < Date.now() + 2 * 36e5
    const freeFor = attorneyIds.filter((aid) => !past && !held(aid, key, t) && !consults.some((c) => c.attorneyId === aid && c.start === start && c.status === 'Booked'))
    return { t, start, free: freeFor.length > 0, attorneyId: freeFor[0] || null }
  })
}

const FORMATS = [['Phone', Phone], ['Video', Video], ['In office', Building2]]

export default function Booking() {
  const s = useLF()
  const [sp] = useSearchParams()
  const lead = s.leads.find((l) => l.id === sp.get('lead'))
  const preAtt = attorneyById(sp.get('attorney'))
  const [step, setStep] = useState(sp.get('practice') || lead || preAtt ? 1 : 0)
  const [practice, setPractice] = useState(sp.get('practice') || lead?.practice || preAtt?.practices[0] || '')
  const [mode, setMode] = useState(preAtt ? 'attorney' : 'attorney')
  const [att, setAtt] = useState(preAtt?.id || '')
  const [office, setOffice] = useState('downtown')
  const [day, setDay] = useState(null)
  const [slot, setSlot] = useState(null)
  const [format, setFormat] = useState('Video')
  const [c, setC] = useState({ name: lead?.name || '', email: lead?.email || '', phone: lead?.phone || '', note: lead?.summary || '', consent: lead?.consent || { email: true, sms: false } })
  const [err, setErr] = useState({})
  const [done, setDone] = useState(null)
  const slots = useSlots(s.consults)
  const atts = ATTORNEYS.filter((a) => a.practices.includes(practice))
  const offices = OFFICES.filter((o) => atts.some((a) => a.office === o.id))
  const pool = mode === 'attorney' ? (att ? [att] : []) : atts.filter((a) => a.office === office).map((a) => a.id)
  const days = useMemo(() => { const out = []; const d = new Date(); d.setHours(12, 0, 0, 0); while (out.length < 15) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) out.push(new Date(d)) } return out }, [])
  const [page, setPage] = useState(0)
  const STEPS = ['Practice area', 'Attorney or office', 'Date and time', 'Your details', 'Confirmed']

  const next = () => {
    const e = {}
    if (step === 0 && !practice) e.practice = 'Choose a practice area.'
    if (step === 1 && mode === 'attorney' && !att) e.att = 'Choose an attorney, or switch to “Any attorney at an office”.'
    if (step === 2 && !slot) e.slot = 'Choose a time.'
    if (step === 3) {
      if (c.name.trim().split(/\s+/).length < 2) e.name = 'Enter your first and last name.'
      if (!/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(c.email.trim())) e.email = 'Enter a valid email address.'
      if (c.phone.trim() && c.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a 10-digit number, or leave it empty.'
    }
    setErr(e); if (Object.keys(e).length) return
    if (step < 3) return setStep(step + 1)
    const r = s.book({ practice, attorneyId: slot.attorneyId, office, start: slot.start, format, leadId: lead?.id, note: c.note.trim(), contact: { name: c.name.trim(), email: c.email.trim(), phone: c.phone.trim(), consent: { email: c.consent.email, sms: c.consent.sms && !!c.phone.trim() } } })
    if (r.error) { setErr({ slot: r.error }); setSlot(null); setStep(2); return }
    setDone(r); setStep(4)
  }

  if (done) return <Confirmation r={done} onAgain={() => { setDone(null); setStep(0); setSlot(null); setDay(null) }} />
  return (
    <div className="animate-rise max-w-4xl mx-auto">
      <p className="eyebrow mb-1.5">Module 4A.2 · Online consultation booking</p>
      <h1 className="text-3xl font-semibold">Book a consultation</h1>
      <p className="mt-1.5 text-slate text-[15px]">Under a minute, any time of day. Your booking goes straight to the attorney’s calendar.</p>
      <div className="card mt-6 p-5 sm:p-7">
        <Steps steps={STEPS} current={step} />
        <p className="mt-4 text-sm text-slate">Step {step + 1} of 4: <span className="font-semibold text-ink">{STEPS[step]}</span></p>
        <div key={step} className="mt-5 animate-rise">
          {step === 0 && (
            <fieldset><legend className="font-semibold mb-3">What is your consultation about?</legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" role="radiogroup" aria-label="Practice area">
                {PRACTICES.map((p) => <button key={p.id} type="button" role="radio" aria-checked={practice === p.id} onClick={() => { setPractice(p.id); setAtt(''); setSlot(null); setErr({}) }} className={clsx('rounded-xl border px-3.5 py-3 text-left min-h-[76px]', practice === p.id ? 'border-ink bg-ink text-white' : 'border-line bg-paper hover:border-ink/40')}><span className="block font-semibold leading-tight">{p.name}</span><span className={clsx('block mt-1 text-xs', practice === p.id ? 'text-white/70' : 'text-slate')}>{p.group}</span></button>)}
              </div>{err.practice && <p className="mt-2 text-sm text-bad" role="alert">{err.practice}</p>}
            </fieldset>
          )}
          {step === 1 && (
            <div className="space-y-4">
              <div className="inline-flex rounded-lg border border-line bg-paper p-0.5" role="group" aria-label="Choose by">
                {[['attorney', UserRound, 'Choose an attorney', 'An attorney'], ['office', MapPin, 'Any attorney at an office', 'Any at an office']].map(([k, I, t, sh]) => <button key={k} onClick={() => { setMode(k); setSlot(null); setErr({}) }} aria-pressed={mode === k} className={clsx('flex items-center gap-1.5 h-9 px-3 rounded-md text-sm font-medium whitespace-nowrap', mode === k ? 'bg-ink text-white' : 'text-slate')}><I className="h-4 w-4" /><span className="hidden sm:inline">{t}</span><span className="sm:hidden">{sh}</span></button>)}
              </div>
              {mode === 'attorney' ? (
                <div className="grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Attorney">
                  {atts.map((a) => <button key={a.id} role="radio" aria-checked={att === a.id} onClick={() => { setAtt(a.id); setSlot(null); setErr({}) }} className={clsx('flex items-center gap-3 rounded-xl border p-3 text-left', att === a.id ? 'border-ink ring-2 ring-ink/10 bg-paper' : 'border-line bg-paper hover:border-ink/40')}><Portrait a={a} className="h-14 w-14 shrink-0" /><span className="min-w-0"><span className="block font-semibold">{a.name}</span><span className="block text-sm text-slate">{a.title}</span><span className="block text-xs text-slate">{OFFICES.find((o) => o.id === a.office).name}</span></span></button>)}
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Office">
                  {offices.map((o) => <button key={o.id} role="radio" aria-checked={office === o.id} onClick={() => { setOffice(o.id); setSlot(null) }} className={clsx('rounded-xl border p-4 text-left', office === o.id ? 'border-ink ring-2 ring-ink/10 bg-paper' : 'border-line bg-paper hover:border-ink/40')}><span className="block font-semibold">{o.name}</span><span className="block text-sm text-slate">{o.address}</span><span className="block mt-1 text-xs text-slate">{atts.filter((a) => a.office === o.id).map((a) => a.name).join(', ')}</span></button>)}
                </div>
              )}
              {err.att && <p className="text-sm text-bad" role="alert">{err.att}</p>}
            </div>
          )}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2"><p className="font-semibold">Choose a day</p><div className="flex gap-1"><button className="btn btn-outline btn-sm px-2" disabled={page === 0} onClick={() => setPage(page - 1)} aria-label="Earlier days"><ChevronLeft className="h-4 w-4" /></button><button className="btn btn-outline btn-sm px-2" disabled={page === 2} onClick={() => setPage(page + 1)} aria-label="Later days"><ChevronRight className="h-4 w-4" /></button></div></div>
                <div className="grid grid-cols-5 gap-2">
                  {days.slice(page * 5, page * 5 + 5).map((d) => { const k = dayKey(d); const n = slots(pool, k).filter((x) => x.free).length; return (
                    <button key={k} disabled={!n} onClick={() => { setDay(k); setSlot(null) }} aria-pressed={day === k} className={clsx('rounded-xl border py-2.5 text-center', day === k ? 'border-ink bg-ink text-white' : n ? 'border-line bg-paper hover:border-ink/40' : 'border-transparent bg-mist/60 text-slate/50')}>
                      <span className="block text-xs">{fmtDate(d, { weekday: 'short' })}</span><span className="block font-display text-xl font-semibold num">{d.getDate()}</span><span className={clsx('block text-[11px]', day === k ? 'text-white/70' : 'text-slate')}>{n ? `${n} free` : 'Full'}</span>
                    </button>) })}
                </div>
              </div>
              {day && <div>
                <p className="font-semibold mb-2">{fmtDate(`${day}T12:00:00`, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                <ul className="grid grid-cols-3 sm:grid-cols-7 gap-2" aria-label="Available times">{slots(pool, day).map((x) => <li key={x.t}><button disabled={!x.free} onClick={() => setSlot(x)} aria-pressed={slot?.start === x.start} className={clsx('w-full h-10 rounded-lg border text-sm font-medium num', slot?.start === x.start ? 'bg-wine border-wine text-white' : x.free ? 'bg-paper border-line hover:border-ink' : 'bg-mist/60 border-transparent text-slate/45 line-through')}>{fmtTime(x.start)}</button></li>)}</ul>
              </div>}
              <fieldset><legend className="font-semibold mb-2">How would you like to meet?</legend>
                <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Meeting format">{FORMATS.map(([f, I]) => <button key={f} role="radio" aria-checked={format === f} onClick={() => setFormat(f)} className={clsx('flex items-center justify-center gap-2 rounded-xl border h-12 font-medium', format === f ? 'border-ink bg-ink text-white' : 'border-line bg-paper hover:border-ink/40')}><I className="h-4 w-4" />{f}</button>)}</div>
              </fieldset>
              {err.slot && <p className="text-sm text-bad" role="alert">{err.slot}</p>}
            </div>
          )}
          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-xl bg-mist/70 p-3.5 text-sm"><b>{practiceById(practice).name}</b> · {fmtDateTime(slot.start)} · {attorneyById(slot.attorneyId).name} · {format}</div>
              <div className="grid sm:grid-cols-3 gap-4">
                <Field label="Full name" id="b-name" error={err.name}><input id="b-name" className="field" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} autoComplete="name" /></Field>
                <Field label="Email" id="b-email" error={err.email}><input id="b-email" type="email" className="field" value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} autoComplete="email" /></Field>
                <Field label="Mobile (optional)" id="b-phone" error={err.phone}><input id="b-phone" type="tel" className="field" value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} autoComplete="tel" /></Field>
              </div>
              <Field label="Anything you’d like the attorney to know? (optional)" id="b-note" hint="One or two sentences. You can share details privately in the consultation."><textarea id="b-note" rows={2} className="field" value={c.note} onChange={(e) => setC({ ...c, note: e.target.value })} /></Field>
              <ConsentBoxes email={c.consent.email} sms={c.consent.sms} hasPhone={!!c.phone.trim()} onChange={(x) => setC({ ...c, consent: x })} />
            </div>
          )}
        </div>
        <div className="mt-7 flex items-center justify-between gap-3 border-t border-line pt-5">
          <button className="btn btn-ghost" onClick={() => setStep(step - 1)} disabled={step === 0}><ArrowLeft className="h-4 w-4" />Back</button>
          <button className={clsx('btn', step === 3 ? 'btn-wine' : 'btn-primary')} onClick={next}>{step === 3 ? 'Confirm booking' : 'Continue'}<ArrowRight className="h-4 w-4" /></button>
        </div>
      </div>
      <p className="mt-3 text-xs text-slate text-center">A consultation does not create an attorney-client relationship until you and the firm agree to one.</p>
    </div>
  )
}

export function ics(c, lead) {
  const f = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const a = attorneyById(c.attorneyId)
  const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LegalFlow demo//EN', 'BEGIN:VEVENT', `UID:${c.id}@ashfordlane.example`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(c.start)}`, `DTEND:${f(new Date(new Date(c.start).getTime() + c.minutes * 6e4))}`, `SUMMARY:Consultation with ${a.name} (sample)`, `DESCRIPTION:Concept demonstration booking for ${lead.name}.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const el = document.createElement('a'); el.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); el.download = `${c.id}.ics`; el.click(); setTimeout(() => URL.revokeObjectURL(el.href), 1000)
}

function Confirmation({ r, onAgain }) {
  const s = useLF()
  const c = s.consults.find((x) => x.id === r.consult.id)
  const lead = s.leads.find((l) => l.id === c.leadId)
  const a = attorneyById(c.attorneyId)
  const sent = s.notifications.filter((n) => n.consultId === c.id && n.kind === 'Consultation confirmed')
  const office = OFFICES.find((o) => o.id === a.office)
  return (
    <div className="animate-rise max-w-2xl mx-auto">
      <div className="card overflow-hidden">
        <div className="bg-ink text-white px-6 py-6 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-sage/25 text-white"><CheckCircle2 className="h-7 w-7" /></span>
          <h1 className="mt-3 text-2xl font-semibold">Your consultation is booked</h1>
          <p className="mt-1 text-white/70">Confirmation {c.id}</p>
        </div>
        <dl className="divide-y divide-line px-6">
          {[['Practice area', practiceById(c.practice).name], ['Attorney', `${a.name}, ${a.title.toLowerCase()}`], ['When', `${fmtDateTime(c.start)} (30 minutes)`], ['Format', c.format === 'In office' ? `In office · ${office.name}, ${office.address}` : c.format], ['Name', lead.name], ['Confirmation sent', sent.filter((n) => n.status === 'Sent').map((n) => n.channel).join(' and ') || 'Not sent (no permission given)']].map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-slate text-sm">{k}</dt><dd className="text-right font-medium text-[15px]">{v}</dd></div>)}
        </dl>
        <div className="border-t border-line bg-mist/50 px-6 py-5">
          <p className="font-semibold">Save time before your call</p>
          <p className="text-sm text-slate">Complete the intake form now so {a.name.split(' ')[0]} can prepare. It takes about five minutes.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to={`/intake?practice=${c.practice}&lead=${lead.id}`} className="btn btn-wine"><ClipboardList className="h-4 w-4" />Continue to intake</Link>
            <button className="btn btn-outline" onClick={() => ics(c, lead)}><Download className="h-4 w-4" />Add to calendar</button>
            <button className="btn btn-ghost" onClick={onAgain}>Book another</button>
          </div>
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-slate">This booking now appears in the <Link to="/dashboard?tab=consults" className="font-semibold text-ink underline underline-offset-2">Lawyer Dashboard</Link>. <Badge tone="sage">Recorded</Badge></p>
    </div>
  )
}
