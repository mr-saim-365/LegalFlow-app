import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, ClipboardList, FolderLock, LineChart, Phone, Mail, MapPin, Clock, ArrowRight, MessageCircle, Check } from 'lucide-react'
import clsx from 'clsx'
import { useLF } from '../store'
import { FIRM, OFFICES, PRACTICES, ATTORNEYS, practiceById } from '../data/seed'
import { Portrait, Field, ConsentBoxes } from '../components/ui'
import Select from '../components/Select'
import Assistant from '../components/Assistant'

const wrap = 'mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8'

export default function Website() {
  const [chat, setChat] = useState(false)
  return (
    <div className="animate-fade">
      <SiteNav onChat={() => setChat(true)} />
      <Hero onChat={() => setChat(true)} />
      <Practices />
      <Attorneys />
      <Process />
      <Contact />
      <section className="border-t border-line bg-mist/60"><p className={clsx(wrap, 'py-5 text-xs text-slate')}>The information on this website is general and is not legal advice. Contacting {FIRM.short} does not create an attorney-client relationship. Please don’t send confidential details until you have spoken with an attorney.</p></section>
      <Assistant open={chat} setOpen={setChat} />
    </div>
  )
}

function SiteNav({ onChat }) {
  return (
    <div className="border-b border-line bg-paper/95 backdrop-blur md:sticky md:top-[100px] z-30">
      <div className={clsx(wrap, 'flex h-14 items-center gap-6')}>
        <a href="#top" className="font-display text-lg font-semibold whitespace-nowrap">{FIRM.short}<span className="text-wine">.</span></a>
        <nav className="hidden md:flex items-center gap-5 text-sm text-slate" aria-label="Firm website">
          {[['#practice-areas', 'Practice areas'], ['#attorneys', 'Attorneys'], ['#process', 'How it works'], ['#contact', 'Contact']].map(([h, t]) => <a key={h} href={h} className="hover:text-ink">{t}</a>)}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <a href={`tel:${FIRM.phone}`} className="hidden lg:inline-flex items-center gap-1.5 text-sm font-semibold"><Phone className="h-4 w-4 text-wine" />{FIRM.phone}</a>
          <button onClick={onChat} className="btn btn-outline btn-sm hidden sm:inline-flex"><MessageCircle className="h-4 w-4" />Ask a question</button>
          <Link to="/booking" className="btn btn-wine btn-sm">Book a consultation</Link>
        </div>
      </div>
    </div>
  )
}

function Hero({ onChat }) {
  return (
    <section id="top" className="relative overflow-hidden border-b border-line bg-[radial-gradient(ellipse_at_top_right,#f3e6d3_0%,transparent_55%)]">
      <svg className="pointer-events-none absolute -right-16 top-6 hidden lg:block h-[420px] w-[420px] text-wine/[0.07]" viewBox="0 0 200 200" aria-hidden><g fill="none" stroke="currentColor" strokeWidth="1.2">{Array.from({ length: 9 }, (_, i) => <circle key={i} cx="100" cy="100" r={20 + i * 10} />)}</g></svg>
      <div className={clsx(wrap, 'relative grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-10 py-14 sm:py-20 items-center')}>
        <div>
          <p className="eyebrow">{FIRM.city} · Injury, family, criminal, immigration and estate law</p>
          <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold leading-[1.05]">Clear answers and a steady hand when it matters most.</h1>
          <p className="mt-5 text-lg text-slate max-w-xl">{FIRM.name} helps individuals and families through injuries, family changes, criminal charges, immigration and estate planning. Book a consultation online in under a minute, any time of day.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/booking" className="btn btn-wine h-12 px-5"><CalendarClock className="h-5 w-5" />Book a consultation</Link>
            <Link to="/intake" className="btn btn-outline h-12 px-5"><ClipboardList className="h-5 w-5" />Start your intake</Link>
          </div>
          <p className="mt-4 text-sm text-slate">Already a client? <Link to="/portal" className="font-semibold text-ink underline underline-offset-2">Open your client portal</Link></p>
        </div>
        <div className="card p-6 shadow-lift">
          <p className="font-display text-xl font-semibold">Talk to us today</p>
          <ul className="mt-4 space-y-3 text-[15px]">
            <li className="flex gap-3"><Phone className="h-5 w-5 text-wine shrink-0" /><span><b>{FIRM.phone}</b><span className="block text-sm text-slate">{FIRM.hours}</span></span></li>
            <li className="flex gap-3"><MapPin className="h-5 w-5 text-wine shrink-0" /><span>Offices in Downtown Columbus and Westerville</span></li>
            <li className="flex gap-3"><Clock className="h-5 w-5 text-wine shrink-0" /><span>Online booking and our intake assistant are available around the clock</span></li>
          </ul>
          <button onClick={onChat} className="btn btn-primary w-full mt-5"><MessageCircle className="h-5 w-5" />Chat with our intake assistant</button>
          <p className="mt-2 text-xs text-slate">The assistant collects details and helps you book. It does not give legal advice.</p>
        </div>
      </div>
    </section>
  )
}

function Practices() {
  const [sel, setSel] = useState('car')
  const p = practiceById(sel)
  const team = ATTORNEYS.filter((a) => a.practices.includes(sel))
  return (
    <section id="practice-areas" className={clsx(wrap, 'py-16 scroll-mt-40')}>
      <p className="eyebrow">Practice areas</p>
      <h2 className="mt-2 text-3xl sm:text-4xl font-semibold">How we can help</h2>
      <div className="mt-8 grid lg:grid-cols-[300px_minmax(0,1fr)] gap-6">
        <div className="space-y-5" role="tablist" aria-label="Practice areas">
          {['Injury', 'Family and personal'].map((g) => (
            <div key={g}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate">{g}</p>
              <div className="flex flex-wrap lg:flex-col gap-1.5">
                {PRACTICES.filter((x) => x.group === g).map((x) => (
                  <button key={x.id} role="tab" aria-selected={sel === x.id} onClick={() => setSel(x.id)} className={clsx('flex items-center justify-between gap-2 rounded-xl px-4 h-11 text-left text-[15px] font-medium transition-colors', sel === x.id ? 'bg-ink text-white' : 'bg-paper border border-line hover:border-ink/40')}>
                    {x.name}<ArrowRight className={clsx('h-4 w-4 hidden lg:block', sel === x.id ? 'text-rose' : 'text-slate/50')} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div key={sel} role="tabpanel" className="card p-6 sm:p-8 animate-rise">
          <h3 className="text-2xl font-semibold">{p.name}</h3>
          <p className="mt-2 text-lg text-slate">{p.blurb}</p>
          <div className="mt-6 grid md:grid-cols-2 gap-6">
            <div>
              <p className="font-semibold">In your first consultation</p>
              <ul className="mt-3 space-y-2">{p.expect.map((e) => <li key={e} className="flex gap-2.5 text-[15px]"><Check className="h-5 w-5 text-sage shrink-0" />{e}</li>)}</ul>
            </div>
            <div>
              <p className="font-semibold">Attorneys in this area</p>
              <ul className="mt-3 space-y-2.5">{team.map((a) => <li key={a.id} className="flex items-center gap-3"><Portrait a={a} className="h-11 w-11" /><span><span className="block font-medium">{a.name}</span><span className="text-sm text-slate">{a.title}</span></span></li>)}</ul>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap gap-2 border-t border-line pt-6">
            <Link to={`/booking?practice=${sel}`} className="btn btn-wine">Book a {p.name.toLowerCase()} consultation</Link>
            <Link to={`/intake?practice=${sel}`} className="btn btn-outline">Start intake</Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function Attorneys() {
  return (
    <section id="attorneys" className="border-y border-line bg-paper scroll-mt-40">
      <div className={clsx(wrap, 'py-16')}>
        <p className="eyebrow">Our attorneys</p>
        <h2 className="mt-2 text-3xl sm:text-4xl font-semibold">The people you’ll work with</h2>
        <p className="mt-2 text-slate">Sample attorney profiles with placeholder portraits.</p>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ATTORNEYS.map((a) => (
            <article key={a.id} className="rounded-2xl border border-line bg-page overflow-hidden flex flex-col">
              <Portrait a={a} label className="h-44 rounded-none" />
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-xl font-semibold">{a.name}</h3>
                <p className="text-sm text-slate">{a.title} · {OFFICES.find((o) => o.id === a.office).name}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">{a.practices.map((p) => <span key={p} className="rounded-md bg-mist px-2 h-6 inline-flex items-center text-xs font-medium">{practiceById(p).name}</span>)}</div>
                <p className="mt-3 text-[15px] text-ink/85 flex-1">{a.bio}</p>
                <Link to={`/booking?attorney=${a.id}`} className="btn btn-outline btn-sm mt-4 self-start">Book with {a.name.split(' ')[0]}</Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Process() {
  const steps = [
    [CalendarClock, 'Book a consultation', 'Pick a practice area, an attorney or office, and a time that suits you. Phone, video or in person.', '/booking'],
    [ClipboardList, 'Complete your intake', 'A short form that adapts to your situation, so your attorney is prepared before you speak.', '/intake'],
    [FolderLock, 'Share your documents', 'Upload files to your client portal instead of sending email attachments, and see which ones are still needed.', '/portal'],
    [LineChart, 'Follow your case', 'See your case stage, upcoming dates and updates in plain language, and message your attorney.', '/portal'],
  ]
  return (
    <section id="process" className={clsx(wrap, 'py-16 scroll-mt-40')}>
      <p className="eyebrow">How it works</p>
      <h2 className="mt-2 text-3xl sm:text-4xl font-semibold">From first call to case updates</h2>
      <ol className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {steps.map(([I, t, d, to], i) => (
          <li key={t} className="card p-5 flex flex-col">
            <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-wine-light text-wine"><I className="h-5 w-5" /></span><span className="font-display text-3xl font-semibold text-line">{i + 1}</span></div>
            <h3 className="mt-4 text-lg font-semibold">{t}</h3>
            <p className="mt-1.5 text-[15px] text-slate flex-1">{d}</p>
            <Link to={to} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-wine hover:underline">Open<ArrowRight className="h-4 w-4" /></Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Contact() {
  const s = useLF()
  const [v, setV] = useState({ name: '', email: '', phone: '', practice: '', message: '', consent: { email: true, sms: false } })
  const [err, setErr] = useState({})
  const [sent, setSent] = useState(null)
  const submit = (e) => {
    e.preventDefault()
    const x = {}
    if (v.name.trim().split(/\s+/).length < 2) x.name = 'Enter your first and last name.'
    if (!/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(v.email.trim())) x.email = 'Enter a valid email address.'
    if (!v.practice) x.practice = 'Choose a practice area.'
    setErr(x); if (Object.keys(x).length) return
    const lead = s.createLead({ source: 'Website form', practice: v.practice, name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(), summary: v.message.trim().slice(0, 140) || 'Contact form enquiry', consent: v.consent })
    setSent(lead)
  }
  return (
    <section id="contact" className="border-t border-line bg-ink text-white scroll-mt-40">
      <div className={clsx(wrap, 'py-16 grid lg:grid-cols-2 gap-10')}>
        <div>
          <p className="eyebrow !text-rose">Contact</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold">Visit or call either office</h2>
          <div className="mt-8 grid sm:grid-cols-2 gap-5">
            {OFFICES.map((o) => <div key={o.id} className="rounded-2xl border border-white/15 p-5"><p className="font-display text-lg font-semibold">{o.name}</p><p className="mt-1 text-white/70 text-[15px]">{o.address}</p><p className="mt-1 text-white/70 text-[15px]">{o.area}, Ohio</p></div>)}
          </div>
          <ul className="mt-6 space-y-2 text-[15px]">
            <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-rose" />{FIRM.phone}</li>
            <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-rose" />{FIRM.email}</li>
            <li className="flex items-center gap-2.5"><Clock className="h-4 w-4 text-rose" />{FIRM.hours}</li>
          </ul>
        </div>
        <div className="rounded-2xl bg-paper text-ink p-6">
          {sent ? (
            <div className="py-8 text-center animate-rise">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-sage/15 text-sage"><Check className="h-6 w-6" /></span>
              <p className="mt-3 font-display text-xl font-semibold">Thank you, {sent.name.split(' ')[0]}</p>
              <p className="mt-1 text-slate">Your message is with our intake team. You can book a time now if you prefer.</p>
              <div className="mt-5 flex justify-center gap-2"><Link to={`/booking?practice=${sent.practice}&lead=${sent.id}`} className="btn btn-wine">Book a consultation</Link><button className="btn btn-ghost" onClick={() => { setSent(null); setV({ ...v, message: '', name: '', email: '', phone: '' }) }}>Send another</button></div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              <p className="font-display text-xl font-semibold">Send us a message</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full name" id="ct-name" error={err.name}><input id="ct-name" className="field" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} autoComplete="name" /></Field>
                <Field label="Practice area" id="ct-pa" error={err.practice}><Select id="ct-pa" full invalid={!!err.practice} value={v.practice} onChange={(x) => setV({ ...v, practice: x })} options={PRACTICES.map((p) => ({ value: p.id, label: p.name }))} /></Field>
                <Field label="Email" id="ct-email" error={err.email}><input id="ct-email" type="email" className="field" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} autoComplete="email" /></Field>
                <Field label="Phone (optional)" id="ct-phone"><input id="ct-phone" type="tel" className="field" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} autoComplete="tel" /></Field>
              </div>
              <Field label="How can we help? (optional)" id="ct-msg" hint="A sentence is enough. Please keep confidential details for your consultation."><textarea id="ct-msg" rows={3} className="field" value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} /></Field>
              <ConsentBoxes compact email={v.consent.email} sms={v.consent.sms} hasPhone={!!v.phone.trim()} onChange={(c) => setV({ ...v, consent: c })} />
              <button className="btn btn-wine w-full">Send message</button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
