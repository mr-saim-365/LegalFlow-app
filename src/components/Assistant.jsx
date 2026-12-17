import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, X, Send, RotateCcw, AlertTriangle, CalendarClock, ClipboardList } from 'lucide-react'
import clsx from 'clsx'
import { useLF } from '../store'
import { FIRM, practiceById } from '../data/seed'
import { initialChat, greeting, respond } from '../lib/assistant'
import { ConsentBoxes, Badge } from './ui'
import { fmtTime } from '../lib/format'

const afterHours = () => { const d = new Date(); const h = d.getHours(); return d.getDay() === 0 || d.getDay() === 6 || h < 8 || h >= 18 }
const fresh = () => ({ conv: initialChat(), msgs: greeting(FIRM.short, afterHours()).map((m, i) => ({ ...m, id: `g${i}`, at: new Date().toISOString() })), leadId: null })

export default function Assistant({ open, setOpen }) {
  const s = useLF()
  const chat = s.chat || fresh()
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const [consent, setConsent] = useState({ email: true, sms: false })
  const list = useRef(null)
  const save = (c) => s.setChat(c)
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }) }, [chat.msgs.length, typing, open])
  const last = [...chat.msgs].reverse().find((m) => m.from === 'bot')
  const lead = s.leads.find((l) => l.id === chat.leadId)

  const send = (input, shown) => {
    if (typing || chat.conv.done) return
    const label = shown ?? input
    const base = { ...chat, msgs: label ? [...chat.msgs, { id: `u${Date.now()}`, from: 'user', text: label, at: new Date().toISOString() }] : chat.msgs }
    save(base); setText('')
    const r = respond(chat.conv, input)
    setTyping(true)
    const out = [...base.msgs]
    let i = 0
    const next = () => {
      if (i < r.replies.length) {
        out.push({ ...r.replies[i], from: 'bot', id: `b${Date.now()}${i}`, at: new Date().toISOString() }); i++
        save({ ...base, conv: r.state, msgs: [...out] })
        return setTimeout(next, 500 + Math.min(800, (r.replies[i]?.text?.length || 0) * 7))
      }
      if (r.finished) {
        const c = r.state
        const created = s.createLead({ source: 'Website chat', practice: c.practice, name: c.name, email: c.email, phone: c.phone, summary: c.summary.slice(0, 160), urgency: c.urgency, consent: c.consent })
        out.push({ from: 'bot', kind: 'done', id: `d${Date.now()}`, at: new Date().toISOString(), text: `Thank you, ${c.name.split(' ')[0]}. Your enquiry is with our ${practiceById(c.practice).name.toLowerCase()} team${c.urgency === 'Urgent' ? ' and marked as urgent' : ''}. The quickest next step is to book a consultation.` })
        save({ ...base, conv: r.state, msgs: out, leadId: created.id })
      }
      setTyping(false)
    }
    setTimeout(next, 600)
  }

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-wine pl-4 pr-5 h-12 text-white font-semibold shadow-float hover:bg-wine-dark animate-pop" aria-label="Chat with the intake assistant">
          <MessageCircle className="h-5 w-5" /><span className="hidden sm:inline">Questions? Chat with us</span><span className="sm:hidden">Chat</span>
        </button>
      )}
      {open && (
        <section className="fixed z-[60] inset-x-2 bottom-2 top-[72px] sm:inset-auto sm:bottom-4 sm:right-4 sm:w-[400px] sm:h-[min(640px,calc(100vh-140px))] flex flex-col rounded-2xl border border-line bg-paper shadow-float animate-pop" aria-label="Intake assistant">
          <header className="flex items-center gap-3 rounded-t-2xl bg-ink px-4 py-3 text-white">
            <span className="relative grid h-9 w-9 place-items-center rounded-full bg-wine"><MessageCircle className="h-4.5 w-4.5" /><span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full bg-sage ring-2 ring-ink" /></span>
            <div className="min-w-0 flex-1"><p className="font-semibold leading-tight">{FIRM.short} intake assistant</p><p className="text-xs text-white/65">{afterHours() ? 'After hours · a person follows up next business day' : 'Replies instantly · a person follows up'}</p></div>
            <button className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/10" onClick={() => { save(fresh()); setConsent({ email: true, sms: false }) }} aria-label="Restart" title="Restart"><RotateCcw className="h-4 w-4" /></button>
            <button className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/10" onClick={() => setOpen(false)} aria-label="Close chat"><X className="h-5 w-5" /></button>
          </header>
          <ol ref={list} className="flex-1 overflow-y-auto px-3.5 py-4 space-y-2.5 bg-page" aria-live="polite">
            {chat.msgs.map((m) => (
              <li key={m.id} className={clsx('flex', m.from === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={clsx('max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-snug', m.from === 'user' ? 'bg-ink text-white rounded-br-md' : m.kind === 'guard' ? 'bg-wine-light border border-wine/25 rounded-bl-md' : m.kind === 'urgent' ? 'bg-warn/10 border border-warn/30 rounded-bl-md' : 'bg-paper border border-line rounded-bl-md')}>
                  {m.kind === 'guard' && <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-wine">No legal advice in chat</p>}
                  {m.kind === 'urgent' && <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-warn"><AlertTriangle className="h-3.5 w-3.5" />Time-sensitive</p>}
                  <p>{m.text}</p>
                  {m.kind === 'consent' && m === last && !chat.conv.done && (
                    <div className="mt-2.5 space-y-2">
                      <ConsentBoxes compact email={consent.email} sms={consent.sms} hasEmail={!!chat.conv.email} hasPhone={!!chat.conv.phone} onChange={setConsent} />
                      <button className="btn btn-sm btn-primary w-full" disabled={typing} onClick={() => send({ type: 'consent', email: consent.email && !!chat.conv.email, sms: consent.sms && !!chat.conv.phone }, [consent.email && chat.conv.email && 'Email is fine', consent.sms && chat.conv.phone && 'texts are fine'].filter(Boolean).join(', ') || 'Please don’t send me messages')}>Continue</button>
                    </div>
                  )}
                  {m.kind === 'done' && lead && (
                    <div className="mt-3 space-y-2">
                      <div className="flex flex-wrap gap-1.5"><Badge tone="wine">{practiceById(lead.practice).name}</Badge>{lead.urgency === 'Urgent' && <Badge tone="amber">Urgent</Badge>}<Badge>{lead.id}</Badge></div>
                      <Link to={`/booking?practice=${lead.practice}&lead=${lead.id}`} className="btn btn-wine btn-sm w-full"><CalendarClock className="h-4 w-4" />Book a consultation</Link>
                      <Link to={`/intake?practice=${lead.practice}&lead=${lead.id}`} className="btn btn-outline btn-sm w-full"><ClipboardList className="h-4 w-4" />Start the intake form</Link>
                    </div>
                  )}
                  {m.at && <p className={clsx('mt-1 text-[10px]', m.from === 'user' ? 'text-white/55' : 'text-slate')}>{fmtTime(m.at)}</p>}
                </div>
              </li>
            ))}
            {typing && <li className="flex"><div className="rounded-2xl rounded-bl-md bg-paper border border-line px-4 py-3" aria-label="Assistant is typing"><span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 rounded-full bg-slate/60 animate-bounce" style={{ animationDelay: `${i * 140}ms` }} />)}</span></div></li>}
          </ol>
          <div className="border-t border-line p-3">
            {last?.quick && !typing && !chat.conv.done && <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2.5">{last.quick.map((q) => <button key={q} className="chip h-8 shrink-0 border border-line bg-paper hover:border-ink/40 text-[13px]" onClick={() => send(q)}>{q}</button>)}</div>}
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) send(text.trim()) }}>
              <label htmlFor="as-in" className="sr-only">Message</label>
              <input id="as-in" className="field h-10" value={text} onChange={(e) => setText(e.target.value)} placeholder={chat.conv.done ? 'Thanks! Restart to begin again.' : 'Type a message'} disabled={chat.conv.done} autoComplete="off" />
              <button className="btn btn-primary h-10 px-3" disabled={!text.trim() || typing || chat.conv.done} aria-label="Send"><Send className="h-4 w-4" /></button>
            </form>
            <p className="mt-1.5 text-[11px] text-slate">Concept demo. The assistant never gives legal advice or predicts outcomes. In an emergency, call 911.</p>
          </div>
        </section>
      )}
    </>
  )
}
