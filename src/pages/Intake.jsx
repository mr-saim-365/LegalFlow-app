import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Pencil, CheckCircle2, CloudCheck, Loader2, ShieldAlert, ShieldCheck, FolderLock, CalendarClock, RotateCcw, Mail, Phone, MessageSquare } from 'lucide-react'
import clsx from 'clsx'
import { useLF, conflictCheck } from '../store'
import { PRACTICES, INTAKE_FIELDS, practiceById, attorneyById } from '../data/seed'
import { Steps, Field, ConsentBoxes, Disclaimer, Badge } from '../components/ui'
import Select from '../components/Select'
import { ago, fmtDate } from '../lib/format'

const STEPS = ['Practice area', 'About you', 'Matter details', 'Other parties', 'Review']
const blank = (practice = '') => ({ step: practice ? 1 : 0, practice, name: '', email: '', phone: '', city: '', contactPref: 'Email', consent: { email: true, sms: false }, answers: {}, opposing: '', otherParties: '', heard: '', leadId: null })

export default function Intake() {
  const s = useLF()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const lead = s.leads.find((l) => l.id === sp.get('lead'))
  const seed = () => {
    const b = blank(sp.get('practice') || lead?.practice || '')
    if (lead) Object.assign(b, { leadId: lead.id, name: lead.name, email: lead.email, phone: lead.phone || '', city: lead.city || '', consent: lead.consent || b.consent })
    return b
  }
  const resumable = s.draft && (!sp.get('lead') || s.draft.leadId === sp.get('lead'))
  const [v, setV] = useState(() => (resumable ? s.draft : seed()))
  const [resumed] = useState(!!resumable && s.draft.step > 0)
  const [err, setErr] = useState({})
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(null)
  const first = useRef(true)
  // autosave (the "save progress" indicator)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    setSaving(true)
    const t = setTimeout(() => { s.saveDraft(v); setSaving(false) }, 450)
    return () => clearTimeout(t)
  }, [v]) // eslint-disable-line
  const set = (p) => { setV((x) => ({ ...x, ...p })); setErr({}) }
  const fields = INTAKE_FIELDS[v.practice] || []
  const conflict = useMemo(() => conflictCheck(s, v.opposing), [v.opposing, s.matters]) // eslint-disable-line
  const step = v.step

  const check = () => {
    const e = {}
    if (step === 0 && !v.practice) e.practice = 'Choose a practice area.'
    if (step === 1) {
      if (v.name.trim().split(/\s+/).length < 2) e.name = 'Enter your first and last name.'
      if (!/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(v.email.trim())) e.email = 'Enter a valid email address.'
      if (v.phone.trim() && v.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a 10-digit number, or leave it empty.'
      if (!v.city.trim()) e.city = 'Add your city.'
    }
    if (step === 2) fields.forEach((f) => {
      const val = v.answers[f.key]
      if (f.required && !String(val || '').trim()) e[f.key] = f.type === 'choice' ? 'Choose one.' : 'This is required.'
      if (f.type === 'date' && val && new Date(val) > new Date() && !/court|hearing/i.test(f.label)) e[f.key] = 'This date can’t be in the future.'
      if (f.type === 'textarea' && f.required && val && val.trim().length < 10) e[f.key] = 'Please add a little more detail (at least 10 characters).'
    })
    setErr(e)
    if (Object.keys(e).length) { setTimeout(() => document.querySelector('[role=alert]')?.closest('div,fieldset')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); return false }
    return true
  }
  const go = (n) => { set({ step: n }); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const submit = () => {
    const summary = v.answers.injuryDescription || v.answers.whatHappened || v.answers.summary || v.answers.goals || v.answers.matterType || v.answers.planningNeed || ''
    const m = s.submitIntake({ ...v, summary: summary.slice(0, 140), startedAt: s.draft?.startedAt })
    setDone(m)
  }

  if (done) return <Done m={done} />
  return (
    <div className="animate-rise max-w-3xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-1.5">Module 4A.3 · Client intake</p>
          <h1 className="text-3xl font-semibold">Tell us about your matter</h1>
          <p className="mt-1.5 text-slate text-[15px]">About five minutes. The questions adapt to your situation, and your progress saves as you go.</p>
        </div>
        <p className={clsx('inline-flex items-center gap-1.5 rounded-full px-3 h-8 text-xs font-semibold', saving ? 'bg-mist text-slate' : 'bg-sage/12 text-sage')} aria-live="polite">
          {saving ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Saving…</> : s.draft ? <><CloudCheck className="h-3.5 w-3.5" />Progress saved {ago(s.draft.savedAt)}</> : <><CloudCheck className="h-3.5 w-3.5" />Progress saves automatically</>}
        </p>
      </div>
      {resumed && step > 0 && <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper px-4 py-3 text-sm"><span>Welcome back. We restored the answers you saved {ago(s.draft?.savedAt)}.</span><button className="btn btn-ghost btn-sm" onClick={() => { s.clearDraft(); setV(seed()); first.current = true }}><RotateCcw className="h-4 w-4" />Start over</button></div>}
      <div className="card mt-5 p-5 sm:p-7">
        <Steps steps={STEPS} current={step} />
        <p className="mt-4 text-sm text-slate">Step {step + 1} of {STEPS.length}: <span className="font-semibold text-ink">{STEPS[step]}</span></p>
        <form className="mt-5" noValidate onSubmit={(e) => { e.preventDefault(); if (!check()) return; step === 4 ? submit() : go(step + 1) }}>
          <div key={step} className="animate-rise">
            {step === 0 && (
              <fieldset><legend className="font-semibold mb-3">Which area best describes your matter?</legend>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" role="radiogroup" aria-label="Practice area">
                  {PRACTICES.map((p) => <button key={p.id} type="button" role="radio" aria-checked={v.practice === p.id} onClick={() => set({ practice: p.id, answers: v.practice === p.id ? v.answers : {} })} className={clsx('rounded-xl border px-3.5 py-3 text-left min-h-[76px]', v.practice === p.id ? 'border-ink bg-ink text-white' : 'border-line bg-paper hover:border-ink/40')}><span className="block font-semibold leading-tight">{p.name}</span><span className={clsx('block mt-1 text-xs', v.practice === p.id ? 'text-white/70' : 'text-slate')}>{p.group}</span></button>)}
                </div>{err.practice && <p className="mt-2 text-sm text-bad" role="alert">{err.practice}</p>}
              </fieldset>
            )}
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Full name" id="i-name" error={err.name}><input id="i-name" className="field" value={v.name} onChange={(e) => set({ name: e.target.value })} autoComplete="name" /></Field>
                  <Field label="City" id="i-city" error={err.city}><input id="i-city" className="field" value={v.city} onChange={(e) => set({ city: e.target.value })} placeholder="For example: Columbus, OH" /></Field>
                  <Field label="Email" id="i-email" error={err.email}><input id="i-email" type="email" className="field" value={v.email} onChange={(e) => set({ email: e.target.value })} autoComplete="email" /></Field>
                  <Field label="Mobile (optional)" id="i-phone" error={err.phone}><input id="i-phone" type="tel" className="field" value={v.phone} onChange={(e) => set({ phone: e.target.value })} autoComplete="tel" /></Field>
                </div>
                <Field label="Preferred way to contact you" id="i-pref"><div className="sm:max-w-xs"><Select id="i-pref" full value={v.contactPref} onChange={(x) => set({ contactPref: x })} options={[{ value: 'Email', label: 'Email', icon: <Mail className="h-4 w-4 text-wine" /> }, { value: 'Phone call', label: 'Phone call', icon: <Phone className="h-4 w-4 text-wine" /> }, { value: 'Text message', label: 'Text message', icon: <MessageSquare className="h-4 w-4 text-wine" /> }]} /></div></Field>
                <ConsentBoxes email={v.consent.email} sms={v.consent.sms} hasPhone={!!v.phone.trim()} onChange={(c) => set({ consent: c })} />
              </div>
            )}
            {step === 2 && (
              <div className="space-y-5">
                <p className="text-sm text-slate">Questions for <b className="text-ink">{practiceById(v.practice).name}</b>. Share what you’re comfortable with; your attorney will go through the rest privately.</p>
                {fields.map((f) => <Question key={f.key} f={f} value={v.answers[f.key] || ''} error={err[f.key]} onChange={(val) => set({ answers: { ...v.answers, [f.key]: val } })} />)}
              </div>
            )}
            {step === 3 && (
              <div className="space-y-4">
                <Field label="Name of the other party (person or company), if any" id="i-opp" hint="We check this name against our records before your consultation (a conflict check)."><input id="i-opp" className="field" value={v.opposing} onChange={(e) => set({ opposing: e.target.value })} placeholder="For example: the other driver, an employer or a spouse" /></Field>
                {v.opposing.trim().length >= 3 && (conflict.matches.length
                  ? <p className="flex items-start gap-2.5 rounded-xl border border-warn/30 bg-warn/10 px-3.5 py-3 text-sm" role="status"><ShieldAlert className="h-5 w-5 text-warn shrink-0" /><span><b>Conflict review needed.</b> This name matches our records, so our team will review it before discussing details with you. You can still submit your intake.</span></p>
                  : <p className="flex items-start gap-2.5 rounded-xl border border-sage/30 bg-sage/10 px-3.5 py-3 text-sm" role="status"><ShieldCheck className="h-5 w-5 text-sage shrink-0" /><span><b>No match found</b> in a first automatic check. An attorney confirms this before your matter is opened.</span></p>)}
                <Field label="Anyone else involved? (optional)" id="i-other" hint="Witnesses, insurers, other family members."><textarea id="i-other" rows={2} className="field" value={v.otherParties} onChange={(e) => set({ otherParties: e.target.value })} /></Field>
                <Field label="How did you hear about us? (optional)" id="i-heard"><div className="sm:max-w-xs"><Select id="i-heard" full value={v.heard} onChange={(x) => set({ heard: x })} options={['Search engine', 'Friend or family', 'Another attorney', 'Social media', 'Other'].map((x) => ({ value: x, label: x }))} /></div></Field>
              </div>
            )}
            {step === 4 && (
              <div className="space-y-5">
                <Review title="Practice area" onEdit={() => go(0)} rows={[['Area', practiceById(v.practice).name]]} />
                <Review title="About you" onEdit={() => go(1)} rows={[['Name', v.name], ['City', v.city], ['Email', v.email], ['Mobile', v.phone || 'Not given'], ['Contact by', v.contactPref], ['Messages allowed', [v.consent.email && 'Email', v.consent.sms && v.phone && 'Text'].filter(Boolean).join(' and ') || 'None']]} />
                <Review title="Matter details" onEdit={() => go(2)} rows={fields.map((f) => [f.label, f.type === 'date' && v.answers[f.key] ? fmtDate(`${v.answers[f.key]}T12:00:00`, { month: 'long', day: 'numeric', year: 'numeric' }) : v.answers[f.key] || 'Not given'])} />
                <Review title="Other parties" onEdit={() => go(3)} rows={[['Other party', v.opposing || 'None given'], ['Conflict check', !v.opposing.trim() ? 'Not needed' : conflict.matches.length ? 'Review needed' : 'No match found'], ['Others involved', v.otherParties || 'None given']]} />
                <Disclaimer>Submitting this form does not create an attorney-client relationship. Please don’t include anything you’d prefer to tell an attorney in person.</Disclaimer>
              </div>
            )}
          </div>
          <div className="mt-7 flex items-center justify-between gap-3 border-t border-line pt-5">
            <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)} disabled={step === 0}><ArrowLeft className="h-4 w-4" />Back</button>
            <button className={clsx('btn', step === 4 ? 'btn-wine' : 'btn-primary')}>{step === 4 ? 'Submit intake' : 'Continue'}<ArrowRight className="h-4 w-4" /></button>
          </div>
        </form>
      </div>
      {step === 3 && <p className="mt-3 text-center text-xs text-slate">Demo tip: type “Brightline Logistics” to see a conflict flag.</p>}
      <p className="mt-2 text-center text-xs text-slate">Prefer to talk first? <button className="underline underline-offset-2" onClick={() => nav(`/booking${v.practice ? `?practice=${v.practice}` : ''}`)}>Book a consultation</button></p>
    </div>
  )
}

function Question({ f, value, onChange, error }) {
  const id = `q-${f.key}`
  if (f.type === 'choice') return (
    <fieldset><legend className="label">{f.label}{!f.required && <span className="font-normal text-slate"> (optional)</span>}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={f.label}>{f.options.map((o) => <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(o)} className={clsx('rounded-lg border px-3.5 h-10 text-sm font-medium', value === o ? 'border-ink bg-ink text-white' : 'border-line bg-paper hover:border-ink/40')}>{o}</button>)}</div>
      {error && <p className="mt-1 text-sm text-bad" role="alert">{error}</p>}
    </fieldset>
  )
  return (
    <Field label={<>{f.label}{!f.required && <span className="font-normal text-slate"> (optional)</span>}</>} id={id} error={error}>
      {f.type === 'textarea' ? <textarea id={id} rows={3} className="field" value={value} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} />
        : <input id={id} type={f.type === 'date' ? 'date' : 'text'} className={clsx('field', f.type === 'date' && 'sm:max-w-xs')} value={value} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} />}
    </Field>
  )
}

function Review({ title, rows, onEdit }) {
  return (
    <section className="rounded-xl border border-line">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5"><h3 className="font-sans text-sm font-semibold">{title}</h3><button type="button" onClick={onEdit} className="inline-flex items-center gap-1 text-sm text-slate hover:text-ink"><Pencil className="h-3.5 w-3.5" />Edit</button></div>
      <dl className="divide-y divide-line px-4">{rows.map(([k, v]) => <div key={k} className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4 py-2.5"><dt className="text-sm text-slate">{k}</dt><dd className="sm:text-right text-[15px] font-medium whitespace-pre-line">{v}</dd></div>)}</dl>
    </section>
  )
}

function Done({ m }) {
  const s = useLF()
  const matter = s.matters.find((x) => x.id === m.id)
  const lead = s.leads.find((l) => l.id === matter.leadId)
  const c = s.consults.find((x) => x.leadId === lead.id && x.status === 'Booked')
  const a = attorneyById(matter.leadAttorney)
  return (
    <div className="animate-rise max-w-2xl mx-auto">
      <div className="card p-6 sm:p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sage/12 text-sage"><CheckCircle2 className="h-7 w-7" /></span>
        <h1 className="mt-4 text-2xl font-semibold">Thank you, {matter.client.split(' ')[0]}. Your intake is in.</h1>
        <p className="mt-2 text-slate">Reference <b className="text-ink">{matter.id}</b> · {practiceById(matter.practice).name} · reviewed by {a.name}</p>
        <div className="mt-4 flex justify-center gap-2"><Badge tone="amber">Pending review</Badge>{matter.conflict.matches.length > 0 && <Badge tone="red">Conflict review</Badge>}</div>
        <ol className="mt-6 text-left space-y-3 rounded-xl bg-mist/60 p-4">
          {[['Review', `${a.name} reviews your answers${matter.opposing ? ' and confirms the conflict check' : ''}.`], ['Documents', `Upload the ${matter.docs.length} documents on your checklist in your client portal.`], ['Consultation', c ? `Your consultation is on ${new Date(c.start).toLocaleString('en-US', { weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}.` : 'Book a consultation if you haven’t yet.']].map(([t, d], i) => <li key={t} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-white">{i + 1}</span><span className="text-[15px]"><b>{t}.</b> {d}</span></li>)}
        </ol>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to="/portal" onClick={() => s.setPortalMatter(matter.id)} className="btn btn-wine"><FolderLock className="h-4 w-4" />Open my client portal</Link>
          {!c && <Link to={`/booking?practice=${matter.practice}&lead=${lead.id}`} className="btn btn-outline"><CalendarClock className="h-4 w-4" />Book a consultation</Link>}
          <Link to={`/dashboard?matter=${matter.id}`} className="btn btn-ghost">See it in the Lawyer Dashboard</Link>
        </div>
      </div>
    </div>
  )
}
