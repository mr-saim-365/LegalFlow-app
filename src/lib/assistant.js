// AI Consultation Assistant (bonus, playbook 4A.1). A coded after-hours intake chat:
// it works out the practice area, checks urgency, refuses anything that would be legal advice or an outcome
// prediction, collects contact details with consent, then hands the visitor to the booking flow.
import { PRACTICES } from '../data/seed'

const low = (t) => ` ${t.toLowerCase().replace(/[’']/g, "'")} `

export const GUARD_REPLY = 'I can’t assess whether you have a case, predict an outcome or estimate what a matter is worth. An attorney can talk it through with you in a confidential consultation.'
const GUARD = /\b(do i have a (good |strong )?case|is my case|will i win|win my case|how much (is|could|would|will|can) (my|i|it|this)|worth|settlement|compensation|payout|guarantee|chances|odds|should i (sign|plead|accept|sue|settle|talk|say|leave|sign)|what should i do|is it legal|can i sue|am i going to jail|will i (go to jail|be deported|lose))\b/
const EMERGENCY = /\b(in danger|unsafe right now|threaten(ed|ing)? me|hurting me|suicid|emergency)\b/
const URGENT = /\b(arrest(ed)?|in custody|jail|detained|court (date|hearing)? ?(is )?(today|tomorrow|this week|on monday|on friday)|hearing (today|tomorrow|this week)|deadline|deported|deportation|removal proceedings|restraining order|protective order|served (with )?papers|summons|statute|yesterday|today|last night|this morning|hospital|still in pain)\b/

const KEYS = [
  ['car', /\b(car|truck|vehicle|crash|collision|rear.?ended|t-?boned|motorcycle|rideshare|uber|lyft|pedestrian|hit by a)\b/],
  ['medmal', /\b(malpractice|misdiagnos\w*|surgery|surgeon|surgical|doctor|hospital (error|mistake)|medication error|wrong (dose|medication)|birth injury)\b/],
  ['workers', /\b(at work|workplace|employer|on the job|workers'? ?comp\w*|warehouse|construction site|work injury)\b/],
  ['pi', /\b(slip(ped)?|fell|fall|dog bite|bitten|premises|defective|injur(y|ed)|hurt)\b/],
  ['family', /\b(divorce|custody|child support|alimony|separation|separated|adoption|prenup\w*|spouse|my wife|my husband|family law)\b/],
  ['criminal', /\b(arrest(ed)?|charged|charge|dui|ovi|misdemeanor|felony|police (stopped|pulled)|court date|criminal|speeding ticket|warrant)\b/],
  ['immigration', /\b(visa|green card|citizenship|naturali[sz]ation|immigration|asylum|deport\w*|h-?1b|i-?94|uscis|work permit)\b/],
  ['estate', /\b(will|wills|trust|estate|probate|power of attorney|inheritance|executor|beneficiar\w*)\b/],
]
export function detectPractice(text) {
  const t = low(text)
  const byName = PRACTICES.find((p) => t.includes(` ${p.name.toLowerCase()}`))
  if (byName) return byName.id
  for (const [id, re] of KEYS) if (re.test(t)) return id
  return null
}

export const initialChat = () => ({ step: 'practice', practice: null, summary: '', urgency: 'Standard', name: '', email: '', phone: '', consent: null, done: false, leadId: null })

export function greeting(firm, afterHours) {
  return [
    { from: 'bot', text: `Hello, I’m the ${firm} intake assistant.${afterHours ? ' Our office is closed right now, but I can take your details and help you book a consultation.' : ' I can take a few details and help you book a consultation.'}` },
    { from: 'bot', text: 'What kind of legal matter can we help with?', quick: PRACTICES.map((p) => p.name) },
  ]
}

const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/
const PHONE = /(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/

/** One turn. Returns the new state and the assistant's replies. */
export function respond(state, input) {
  const st = { ...state }
  const out = []
  if (input?.type === 'consent') { st.consent = { email: input.email, sms: input.sms }; st.step = null; st.done = true; return { state: st, replies: out, finished: true } }
  const text = String(input || '').trim()
  const t = low(text)
  if (EMERGENCY.test(t)) out.push({ text: 'If you are in danger or this is an emergency, please call 911 now. I can still pass your details to our team.', kind: 'urgent' })
  const guarded = GUARD.test(t)
  if (guarded) { out.push({ text: GUARD_REPLY, kind: 'guard' }) }
  const question = guarded || /\?\s*$/.test(text)

  if (st.step === 'practice') {
    const p = PRACTICES.find((x) => x.name.toLowerCase() === text.toLowerCase())?.id || detectPractice(text)
    if (p) {
      st.practice = p
      if (text.split(/\s+/).length > 4) { st.summary = text; st.step = 'urgency-check' } else st.step = 'summary'
    } else if (!GUARD.test(t)) out.push({ text: 'Thanks. Which of these is closest?', quick: PRACTICES.map((x) => x.name) })
  } else if (st.step === 'summary') {
    if (!GUARD.test(t) || text.split(/\s+/).length > 6) { st.summary = text; st.step = 'urgency-check' }
  } else if (st.step === 'name' && !question) {
    const n = text.replace(/^(i'?m|i am|my name is|it'?s|this is)\s+/i, '').replace(/[^A-Za-z' -]/g, '').trim()
    if (n.split(/\s+/).length >= 2 && n.split(/\s+/).length <= 4 && n.length < 50) { st.name = n.replace(/\b\w/g, (c) => c.toUpperCase()); st.step = 'contact' } else out.push({ text: 'Could you share your first and last name?', retry: true })
  } else if (st.step === 'contact' && !question) {
    const e = text.match(EMAIL)?.[0], ph = text.match(PHONE)?.[0]
    if (e) st.email = e
    if (ph) st.phone = ph
    if (e || ph) st.step = 'consent'; else out.push({ text: 'That doesn’t look like an email or phone number. Could you check it?', retry: true })
  }

  if (st.step === 'urgency-check') {
    st.urgency = URGENT.test(low(st.summary)) || EMERGENCY.test(low(st.summary)) ? 'Urgent' : 'Standard'
    out.push(st.urgency === 'Urgent'
      ? { text: 'Thank you. This sounds time-sensitive, so I’ll mark it as urgent for our team to call you back as soon as possible.', kind: 'urgent' }
      : { text: 'Thank you for explaining. That helps our team prepare.' })
    st.step = 'name'
  }
  const next = {
    practice: { text: 'What kind of legal matter is it?', quick: PRACTICES.map((x) => x.name) },
    summary: { text: 'In a sentence or two, what happened? Please don’t share anything you’d rather say to an attorney privately.' },
    name: { text: 'What’s your first and last name?' },
    contact: { text: 'What’s the best email or phone number to reach you?' },
    consent: { text: 'How may we contact you about your enquiry?', kind: 'consent' },
  }[st.step]
  if (next && !out.some((r) => r.text === next.text || r.retry) && !(out.length && out.at(-1).quick)) out.push(next)
  return { state: st, replies: out }
}
