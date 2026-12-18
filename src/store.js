import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { makeHistory, featured, FIRM, ATTORNEYS, DOCS, STAGES, STAGE_TEXT, OPPOSING, attorneyById, practiceById } from './data/seed'
import { uid, firstName, fmtDateTime } from './lib/format'

const H = 36e5
const iso = (ms) => new Date(ms).toISOString()
const clone = (o) => JSON.parse(JSON.stringify(o))
export const matterRef = (m) => m.id

// ---------- conflict check (Module 4A.3): compares a name against every client and opposing party on file
const norm = (n) => (n || '').toLowerCase().replace(/\b(llc|inc|co|corp|ltd|the)\b\.?/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
export function conflictCheck(state, name) {
  const q = norm(name)
  if (q.length < 3) return { checked: !!name?.trim(), matches: [] }
  const matches = []
  state.matters.forEach((m) => {
    if (norm(m.client) === q) matches.push({ kind: 'Current or former client', name: m.client, matter: m.id })
    if (m.opposing && norm(m.opposing) === q) matches.push({ kind: 'Opposing party in another matter', name: m.opposing, matter: m.id })
  })
  OPPOSING.forEach((o) => { if (norm(o) === q && !matches.some((x) => norm(x.name) === q)) matches.push({ kind: 'Name on the firm’s conflict list', name: o, matter: null }) })
  return { checked: true, matches }
}

// ---------- client notifications (simulated email and SMS) with consent and opt-out
function notifyClient(s, lead, { kind, subject, body, at, scheduledFor, matterId, consultId }) {
  if (!lead) return
  ;['Email', 'SMS'].forEach((ch) => {
    const allowed = ch === 'Email' ? lead.consent?.email && lead.email : lead.consent?.sms && lead.phone
    if (!allowed && ch === 'SMS') return // SMS only exists for people who gave a number and permission
    const status = lead.optedOut ? 'Not sent: opted out' : !allowed ? 'Not sent: no consent' : scheduledFor ? 'Scheduled' : 'Sent'
    s.notifications.unshift({ id: uid('n'), leadId: lead.id, matterId: matterId || lead.matterId || null, consultId: consultId || null, kind, channel: ch, to: ch === 'Email' ? lead.email : lead.phone, subject: ch === 'Email' ? subject : '', body: ch === 'SMS' ? `${body.split('\n')[0]} Reply STOP to opt out.` : `${body}\n\nUnsubscribe: ashfordlane.example/unsubscribe`, at, dueAt: scheduledFor || null, status })
  })
}
function alertTeam(s, text, link, at) { s.alerts.unshift({ id: uid('a'), text, link, at, read: false }) }
function act(m, text, by, at) { m.activity.push({ at, text, by }) }

function initial() {
  const now = Date.now()
  const { leads, consults, matters } = makeHistory()
  const ft = featured(now)
  const st = { leads: [...ft.leads, ...leads], consults, matters: [...ft.matters, ...matters], notifications: [], alerts: [], draft: null, chat: null, portalMatter: 'M-2481', toasts: [], counter: 0 }
  st.leads.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  // upcoming consultations for the featured clients and the calendar
  consults.filter((c) => c.status === 'Booked').forEach((c) => {
    const l = st.leads.find((x) => x.id === c.leadId)
    notifyClient(st, l, { kind: 'Consultation reminder', subject: 'Reminder: your consultation tomorrow', body: `Hi ${firstName(l.name)}, a reminder of your consultation with ${attorneyById(c.attorneyId).name} on ${fmtDateTime(c.start)}.`, at: c.createdAt, scheduledFor: iso(new Date(c.start).getTime() - 24 * H), consultId: c.id })
  })
  // pending intakes waiting for review (recent leads with a submitted intake and no matter)
  st.leads.filter((l) => l.stage === 'Intake submitted' && !l.matterId && now - new Date(l.intakeSubmittedAt) < 6 * 864e5).slice(0, 3).forEach((l, i) => {
    const m = pendingMatter(st, l, { opposing: i === 0 ? 'Mark Delaney' : '', intake: {}, at: l.intakeSubmittedAt })
    st.matters.unshift(m)
  })
  // a short message history
  st.leads.slice(0, 12).forEach((l) => notifyClient(st, l, { kind: 'Enquiry received', subject: `We received your enquiry, ${firstName(l.name)}`, body: `Thanks for contacting ${FIRM.short}. A member of our team will be in touch shortly.`, at: iso(new Date(l.createdAt).getTime() + 6e4) }))
  st.notifications.sort((a, b) => (b.at || '').localeCompare(a.at || ''))
  st.alerts = [
    { id: 'a1', text: `New intake submitted: ${st.matters.find((m) => m.status === 'Pending')?.client || 'a client'}`, link: '/dashboard?tab=intakes', at: iso(now - 40 * 6e4), read: false },
    { id: 'a2', text: 'Maya Torres uploaded a document: Medical summary', link: '/dashboard?matter=M-2481', at: iso(now - 2 * 864e5 - 5 * H), read: false },
  ]
  return st
}

function pendingMatter(s, lead, { opposing, intake, at }) {
  s.counter = (s.counter || 0) + 1
  const id = `M-${2500 + s.matters.length + s.counter}`
  const conflict = opposing ? conflictCheck(s, opposing) : { checked: false, matches: [] }
  const atts = ATTORNEYS.filter((a) => a.practices.includes(lead.practice))
  const load = (a) => s.matters.filter((m) => m.leadAttorney === a.id && m.status !== 'Closed').length
  const leadAttorney = (s.consults.find((c) => c.id === lead.consultId)?.attorneyId) || atts.sort((a, b) => load(a) - load(b))[0].id
  return {
    id, leadId: lead.id, client: lead.name, practice: lead.practice, title: lead.summary || `${practiceById(lead.practice).name} enquiry`, status: 'Pending', stage: 'Intake',
    openedAt: null, createdAt: at, leadAttorney, supporting: [], opposing: opposing || '', conflict, intake: intake || {},
    docs: DOCS[lead.practice].map((name) => ({ name, status: 'Not uploaded', files: [], note: '' })), notes: [], messages: [],
    updates: [{ at, stage: 'Intake', text: 'We received your intake form. Your legal team will review it and confirm next steps.', by: leadAttorney }],
    milestones: [], activity: [{ at, text: `Intake form submitted${conflict.matches.length ? '. Possible conflict flagged' : ''}`, by: 'Client' }], demo: true,
  }
}

const safe = createJSONStorage(() => ({
  getItem: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { /* storage full: keep working in memory */ } },
  removeItem: (k) => { try { localStorage.removeItem(k) } catch { /* ignore */ } },
}))

export const useLF = create(persist((set, get) => {
  const mutate = (fn) => { const s = clone({ ...get(), toasts: [] }); const r = fn(s); delete s.toasts; set(s); return r }
  const now = () => Date.now()
  const leadOf = (s, m) => s.leads.find((l) => l.id === m.leadId)
  return {
    ...initial(),
    toast: (text, tone = 'ok') => { const id = uid('t'); set((s) => ({ toasts: [...s.toasts, { id, text, tone }] })); setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4200) },
    resetDemo: () => { set({ ...initial(), toasts: [] }); get().toast('Demo data restored to the clean sample dataset.') },
    markRead: (id) => set((s) => ({ alerts: s.alerts.map((n) => (id === 'all' || n.id === id ? { ...n, read: true } : n)) })),
    setChat: (chat) => set({ chat }),
    setPortalMatter: (id) => set({ portalMatter: id }),

    /** Send any scheduled reminders that are now due. */
    tick: () => mutate((s) => { const t = now(); s.notifications.forEach((n) => { if (n.status === 'Scheduled' && new Date(n.dueAt).getTime() <= t) { n.status = 'Sent'; n.at = n.dueAt } }) }),

    // ---------- leads
    /** AI Consultation Assistant (bonus) and other sources create a lead in the pipeline. */
    createLead: (input) => mutate((s) => {
      const t = now()
      const lead = { id: `LD-${4000 + s.leads.length}`, createdAt: iso(t), stage: 'New', firstResponseAt: null, intakeStartedAt: null, intakeSubmittedAt: null, consultId: null, matterId: null, optedOut: false, city: '', phone: '', summary: '', urgency: 'Standard', ...input }
      lead.consent = { email: !!input.consent?.email && !!lead.email, sms: !!input.consent?.sms && !!lead.phone }
      s.leads.unshift(lead)
      notifyClient(s, lead, { kind: 'Enquiry received', subject: `We received your enquiry, ${firstName(lead.name)}`, body: `Thanks for contacting ${FIRM.short} about your ${practiceById(lead.practice).name.toLowerCase()} matter. ${lead.urgency === 'Urgent' ? 'We have marked it as time-sensitive and will call you as soon as possible.' : 'A member of our team will be in touch shortly.'}`, at: iso(t) })
      alertTeam(s, `${lead.urgency === 'Urgent' ? 'Urgent ' : ''}new enquiry from ${lead.name} (${practiceById(lead.practice).name}, ${lead.source})`, `/dashboard?tab=leads&lead=${lead.id}`, iso(t))
      return lead
    }),
    markContacted: (id) => mutate((s) => { const l = s.leads.find((x) => x.id === id); if (!l.firstResponseAt) l.firstResponseAt = iso(now()); if (l.stage === 'New') l.stage = 'Contacted' }),
    setLeadStage: (id, stage) => mutate((s) => { const l = s.leads.find((x) => x.id === id); l.stage = stage; if (!l.firstResponseAt && stage !== 'New') l.firstResponseAt = iso(now()) }),
    setConsent: (leadId, ch, v) => mutate((s) => { const l = s.leads.find((x) => x.id === leadId); l.consent[ch] = v }),
    /** Opt-out: stops every scheduled message for this person at once. */
    setOptOut: (leadId, v) => mutate((s) => {
      const l = s.leads.find((x) => x.id === leadId); l.optedOut = v
      let n = 0
      if (v) s.notifications.forEach((x) => { if (x.leadId === leadId && x.status === 'Scheduled') { x.status = 'Cancelled: opted out'; n++ } })
      if (v) s.notifications.unshift({ id: uid('n'), leadId, matterId: l.matterId, kind: 'Opt-out received', channel: 'System', to: l.email, subject: '', body: 'Client opted out of email and text updates. Portal messages still work.', at: iso(now()), status: `Opt-out: ${n} scheduled message${n === 1 ? '' : 's'} cancelled`, inbound: true })
      const m = s.matters.find((x) => x.id === l.matterId); if (m) act(m, v ? 'Client opted out of email and text updates' : 'Client turned email and text updates back on', 'Client', iso(now()))
      return n
    }),

    // ---------- Module 4A.2 consultation booking
    book: ({ practice, attorneyId, office, start, format, contact, leadId, note }) => mutate((s) => {
      const busy = (aid) => s.consults.some((c) => c.attorneyId === aid && c.start === start && c.status === 'Booked')
      let aid = attorneyId
      if (!aid) aid = ATTORNEYS.find((a) => a.practices.includes(practice) && a.office === office && !busy(a.id))?.id
      if (!aid || busy(aid)) return { error: 'That time was just taken. Please choose another.' }
      const t = now()
      let lead = s.leads.find((l) => l.id === leadId)
      if (!lead) {
        lead = { id: `LD-${4000 + s.leads.length}`, createdAt: iso(t), source: 'Booking page', practice, urgency: 'Standard', stage: 'New', firstResponseAt: null, intakeStartedAt: null, intakeSubmittedAt: null, consultId: null, matterId: null, optedOut: false, city: '', summary: note || `${practiceById(practice).name} consultation`, ...contact }
        lead.consent = { email: !!contact.consent?.email && !!contact.email, sms: !!contact.consent?.sms && !!contact.phone }
        s.leads.unshift(lead)
      }
      const a = attorneyById(aid)
      const c = { id: `C-${700 + s.consults.length}`, leadId: lead.id, matterId: lead.matterId, attorneyId: aid, office: a.office, practice, start, minutes: 30, format, status: 'Booked', createdAt: iso(t), note: note || '' }
      s.consults.push(c)
      lead.consultId = c.id
      if (!['Intake submitted', 'Retained'].includes(lead.stage)) lead.stage = 'Consultation booked'
      notifyClient(s, lead, { kind: 'Consultation confirmed', subject: `Your consultation with ${a.name} is booked`, body: `Hi ${firstName(lead.name)}, your ${format.toLowerCase()} consultation with ${a.name} is booked for ${fmtDateTime(start)}. Ref ${c.id}.`, at: iso(t), consultId: c.id })
      notifyClient(s, lead, { kind: 'Consultation reminder', subject: 'Reminder: your consultation tomorrow', body: `Hi ${firstName(lead.name)}, a reminder of your consultation with ${a.name} on ${fmtDateTime(start)}.`, at: iso(t), scheduledFor: iso(Math.max(t + 6e4, new Date(start).getTime() - 24 * H)), consultId: c.id })
      alertTeam(s, `New consultation: ${lead.name} with ${a.name}, ${fmtDateTime(start)}`, `/dashboard?tab=consults&consult=${c.id}`, iso(t))
      const m = s.matters.find((x) => x.id === lead.matterId)
      if (m) { m.milestones.push({ id: uid('ms'), label: `Consultation with ${a.name}`, at: start, kind: 'Appointment' }); act(m, `Consultation booked with ${a.name} for ${fmtDateTime(start)}`, 'Booking', iso(t)) }
      return { consult: c, lead }
    }),
    cancelConsult: (id) => mutate((s) => {
      const c = s.consults.find((x) => x.id === id); c.status = 'Cancelled'
      s.notifications.forEach((n) => { if (n.consultId === id && n.status === 'Scheduled') n.status = 'Cancelled: consultation cancelled' })
      const l = s.leads.find((x) => x.id === c.leadId)
      if (l && l.stage === 'Consultation booked') l.stage = 'Contacted'
      notifyClient(s, l, { kind: 'Consultation cancelled', subject: 'Your consultation was cancelled', body: `Hi ${firstName(l.name)}, your consultation on ${fmtDateTime(c.start)} was cancelled. You can book a new time at any point.`, at: iso(now()), consultId: id })
    }),
    rescheduleConsult: (id, start) => mutate((s) => {
      const c = s.consults.find((x) => x.id === id)
      if (s.consults.some((x) => x.id !== id && x.attorneyId === c.attorneyId && x.start === start && x.status === 'Booked')) return { error: 'That time is taken.' }
      c.start = start
      const l = s.leads.find((x) => x.id === c.leadId)
      s.notifications.forEach((n) => { if (n.consultId === id && n.status === 'Scheduled') n.status = 'Cancelled: rescheduled' })
      notifyClient(s, l, { kind: 'Consultation rescheduled', subject: 'Your consultation has a new time', body: `Hi ${firstName(l.name)}, your consultation is now on ${fmtDateTime(start)}.`, at: iso(now()), consultId: id })
      notifyClient(s, l, { kind: 'Consultation reminder', subject: 'Reminder: your consultation tomorrow', body: `A reminder of your consultation on ${fmtDateTime(start)}.`, at: iso(now()), scheduledFor: iso(Math.max(now() + 6e4, new Date(start).getTime() - 24 * H)), consultId: id })
      return {}
    }),
    setConsultStatus: (id, status) => mutate((s) => { const c = s.consults.find((x) => x.id === id); c.status = status; if (status !== 'Booked') s.notifications.forEach((n) => { if (n.consultId === id && n.status === 'Scheduled') n.status = `Cancelled: marked ${status.toLowerCase()}` }) }),

    // ---------- Module 4A.3 intake
    saveDraft: (draft) => set((s) => ({ draft: { ...draft, savedAt: iso(now()), startedAt: s.draft?.startedAt || draft.startedAt || iso(now()) } })),
    clearDraft: () => set({ draft: null }),
    submitIntake: (d) => mutate((s) => {
      const t = now()
      let lead = s.leads.find((l) => l.id === d.leadId) || s.leads.find((l) => l.email && l.email.toLowerCase() === d.email.trim().toLowerCase() && !l.matterId)
      if (!lead) {
        lead = { id: `LD-${4000 + s.leads.length}`, createdAt: d.startedAt || iso(t), source: 'Intake form', urgency: 'Standard', stage: 'New', firstResponseAt: null, consultId: null, matterId: null, optedOut: false, summary: '' }
        s.leads.unshift(lead)
      }
      Object.assign(lead, { practice: d.practice, name: d.name.trim(), email: d.email.trim(), phone: d.phone.trim(), city: d.city.trim(), intakeStartedAt: lead.intakeStartedAt || d.startedAt || iso(t), intakeSubmittedAt: iso(t), stage: lead.stage === 'Retained' ? 'Retained' : 'Intake submitted' })
      lead.consent = { email: !!d.consent?.email && !!lead.email, sms: !!d.consent?.sms && !!lead.phone }
      lead.summary = d.summary || lead.summary || `${practiceById(d.practice).name} intake`
      const m = pendingMatter(s, lead, { opposing: d.opposing, intake: d.answers, at: iso(t) })
      m.otherParties = d.otherParties || ''
      s.matters.unshift(m)
      lead.matterId = m.id
      s.consults.forEach((c) => { if (c.leadId === lead.id) c.matterId = m.id })
      const c = s.consults.find((x) => x.id === lead.consultId && x.status === 'Booked')
      if (c) m.milestones.push({ id: uid('ms'), label: `Consultation with ${attorneyById(c.attorneyId).name}`, at: c.start, kind: 'Appointment' })
      notifyClient(s, lead, { kind: 'Intake received', subject: `We received your intake form (${m.id})`, body: `Hi ${firstName(lead.name)}, thank you for completing your intake form. Your reference is ${m.id}. You can upload documents and follow progress in your client portal.`, at: iso(t), matterId: m.id })
      alertTeam(s, `New intake: ${lead.name}, ${practiceById(d.practice).name}${m.conflict.matches.length ? ' · possible conflict' : ''}`, `/dashboard?matter=${m.id}`, iso(t))
      s.draft = null
      s.portalMatter = m.id
      return m
    }),

    // ---------- Module 4A.6 lawyer dashboard actions
    acceptMatter: (id) => mutate((s) => {
      const m = s.matters.find((x) => x.id === id); const t = iso(now())
      m.status = 'Active'; m.openedAt = t
      const l = leadOf(s, m); l.stage = 'Retained'; if (!l.firstResponseAt) l.firstResponseAt = t
      m.updates.push({ at: t, stage: 'Intake', text: 'Your matter is open. Your legal team will be in touch about the next steps.', by: m.leadAttorney })
      act(m, 'Intake reviewed and matter opened', 'You', t)
      notifyClient(s, l, { kind: 'Matter opened', subject: `Your matter ${m.id} is open`, body: `Hi ${firstName(l.name)}, your matter is now open with ${attorneyById(m.leadAttorney).name}. Please upload the documents on your checklist in the client portal.`, at: t, matterId: m.id })
    }),
    declineMatter: (id) => mutate((s) => {
      const m = s.matters.find((x) => x.id === id); const t = iso(now())
      m.status = 'Declined'; const l = leadOf(s, m); l.stage = 'Not a fit'
      act(m, 'Intake declined (not taken on)', 'You', t)
      notifyClient(s, l, { kind: 'Intake update', subject: 'An update on your enquiry', body: `Hi ${firstName(l.name)}, thank you for contacting us. After review, we are not able to take on this matter. This is not a judgment about your situation, and you may wish to speak with another firm promptly.`, at: t, matterId: m.id })
    }),
    clearConflict: (id) => mutate((s) => { const m = s.matters.find((x) => x.id === id); m.conflict = { ...m.conflict, cleared: true }; act(m, 'Possible conflict reviewed and cleared', 'You', iso(now())) }),
    /** Stage change: the Client Portal tracker updates at once and the client gets a plain-language update. */
    setStage: (id, stage, text) => mutate((s) => {
      const m = s.matters.find((x) => x.id === id); if (m.stage === stage) return
      const t = iso(now()); const from = m.stage
      m.stage = stage; if (m.status === 'Pending') { m.status = 'Active'; m.openedAt = t }
      if (stage === 'Resolved') m.status = 'Closed'; else if (m.status === 'Closed') m.status = 'Active'
      m.updates.push({ at: t, stage, text: text || STAGE_TEXT[stage], by: m.leadAttorney })
      act(m, `Stage moved from ${from} to ${stage}`, 'You', t)
      const l = leadOf(s, m)
      notifyClient(s, l, { kind: 'Case update', subject: `Update on your matter ${m.id}: ${stage}`, body: `Hi ${firstName(l.name)}, your matter has moved to ${stage}. ${text || STAGE_TEXT[stage]} See details in your client portal.`, at: t, matterId: m.id })
    }),
    assign: (id, leadAttorney, supporting) => mutate((s) => {
      const m = s.matters.find((x) => x.id === id); const t = iso(now())
      if (leadAttorney !== m.leadAttorney) { act(m, `Lead attorney changed from ${attorneyById(m.leadAttorney).name} to ${attorneyById(leadAttorney).name}`, 'You', t); m.updates.push({ at: t, stage: null, text: `${attorneyById(leadAttorney).name} is now your lead attorney.`, by: leadAttorney }) }
      const added = supporting.filter((x) => !m.supporting.includes(x)), removed = m.supporting.filter((x) => !supporting.includes(x))
      if (added.length) act(m, `Added to the team: ${added.map((x) => attorneyById(x).name).join(', ')}`, 'You', t)
      if (removed.length) act(m, `Removed from the team: ${removed.map((x) => attorneyById(x).name).join(', ')}`, 'You', t)
      m.leadAttorney = leadAttorney; m.supporting = supporting.filter((x) => x !== leadAttorney)
    }),
    addNote: (id, text, by) => mutate((s) => { const m = s.matters.find((x) => x.id === id); m.notes.unshift({ at: iso(now()), by, text }) }),
    postUpdate: (id, text) => mutate((s) => { const m = s.matters.find((x) => x.id === id); m.updates.push({ at: iso(now()), stage: null, text, by: m.leadAttorney }); act(m, 'Posted an update to the client portal', 'You', iso(now())) }),
    addMilestone: (id, ms) => mutate((s) => { const m = s.matters.find((x) => x.id === id); m.milestones.push({ id: uid('ms'), ...ms }); act(m, `Added ${ms.kind.toLowerCase()}: ${ms.label}`, 'You', iso(now())) }),

    // ---------- Module 4A.4 documents (synced both ways)
    uploadFiles: (id, docName, files) => mutate((s) => {
      const m = s.matters.find((x) => x.id === id); const d = m.docs.find((x) => x.name === docName); const t = iso(now())
      d.files.push(...files.map((f) => ({ id: uid('F'), uploadedAt: t, ...f })))
      d.status = 'Pending Review'; d.note = ''
      act(m, `Client uploaded ${files.length === 1 ? files[0].name : `${files.length} files`} to ${docName}`, 'Client', t)
      alertTeam(s, `${m.client} uploaded a document: ${docName}`, `/dashboard?matter=${m.id}`, t)
    }),
    removeFile: (id, docName, fileId) => mutate((s) => { const m = s.matters.find((x) => x.id === id); const d = m.docs.find((x) => x.name === docName); d.files = d.files.filter((f) => f.id !== fileId); if (!d.files.length) d.status = 'Not uploaded' }),
    setDocStatus: (id, docName, status, note) => mutate((s) => {
      const m = s.matters.find((x) => x.id === id); const d = m.docs.find((x) => x.name === docName); const t = iso(now())
      d.status = status; d.note = status === 'Reupload Needed' ? (note || 'Please upload a clearer or complete copy.') : ''
      act(m, `${docName}: marked ${status}`, 'You', t)
      if (status === 'Reupload Needed') {
        m.updates.push({ at: t, stage: null, text: `Please upload a new copy of "${docName}". ${d.note}`, by: m.leadAttorney })
        notifyClient(s, leadOf(s, m), { kind: 'Document needed', subject: `Please re-upload: ${docName}`, body: `Hi ${firstName(m.client)}, your legal team needs a new copy of "${docName}". ${d.note} Upload it in your client portal.`, at: t, matterId: m.id })
      }
    }),
    requestDocs: (id) => mutate((s) => {
      const m = s.matters.find((x) => x.id === id); const missing = m.docs.filter((d) => ['Not uploaded', 'Reupload Needed'].includes(d.status)).map((d) => d.name)
      if (!missing.length) return { error: 'Nothing is outstanding.' }
      notifyClient(s, leadOf(s, m), { kind: 'Document reminder', subject: `Documents needed for ${m.id}`, body: `Hi ${firstName(m.client)}, to keep your matter moving please upload: ${missing.join(', ')}.`, at: iso(now()), matterId: m.id })
      act(m, `Document reminder sent (${missing.length} item${missing.length > 1 ? 's' : ''})`, 'You', iso(now()))
      return { n: missing.length }
    }),

    // ---------- bonus: client and attorney message thread
    sendMessage: (id, from, text, attorneyId) => mutate((s) => {
      const m = s.matters.find((x) => x.id === id); const t = iso(now())
      m.messages.push({ at: t, from, attorneyId, text })
      if (from === 'client') alertTeam(s, `New message from ${m.client} (${m.id})`, `/dashboard?matter=${m.id}&tab=messages`, t)
      else notifyClient(s, leadOf(s, m), { kind: 'New portal message', subject: `New message from ${attorneyById(attorneyId).name}`, body: `Hi ${firstName(m.client)}, you have a new message about your matter ${m.id}. Sign in to your client portal to read it.`, at: t, matterId: m.id })
    }),
  }
}, { name: 'legalflow-v1', version: 1, storage: safe, partialize: (s) => { const { toasts, ...rest } = s; return rest } }))

export { STAGES }
