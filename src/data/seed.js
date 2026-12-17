// LegalFlow sample data. Every firm, person, matter, phone number and figure is fictional.
// History is generated from a fixed seed, placed relative to today, so a reset always gives the same dataset.

export const FIRM = {
  name: 'Ashford & Lane Law Group', short: 'Ashford & Lane', city: 'Columbus, Ohio',
  phone: '(555) 014-3300', email: 'hello@ashfordlane.example', hours: 'Mon to Fri, 8:00 AM to 6:00 PM',
}
export const OFFICES = [
  { id: 'downtown', name: 'Downtown office', address: '41 Market Street, Suite 900 (sample address)', area: 'Columbus' },
  { id: 'westerville', name: 'Westerville office', address: '220 Maple Commons, Floor 2 (sample address)', area: 'Westerville' },
]

export const PRACTICES = [
  { id: 'car', name: 'Car Accident', group: 'Injury', blurb: 'Collisions involving cars, trucks, motorcycles, rideshare vehicles and pedestrians.', expect: ['A review of how the collision happened', 'Help gathering police and medical records', 'Communication with insurers handled for you'] },
  { id: 'pi', name: 'Personal Injury', group: 'Injury', blurb: 'Slip and fall, dog bites, unsafe property and defective products.', expect: ['A conversation about the incident and your injuries', 'A list of records that help your attorney understand it', 'Clear next steps after the consultation'] },
  { id: 'medmal', name: 'Medical Malpractice', group: 'Injury', blurb: 'Concerns about surgical errors, misdiagnosis, medication errors and birth injuries.', expect: ['A careful review of your treatment timeline', 'Help requesting medical records', 'An explanation of how these matters are reviewed'] },
  { id: 'workers', name: "Workers' Compensation", group: 'Injury', blurb: 'Injuries at work, denied claims and return-to-work questions.', expect: ['A review of how and when the injury was reported', 'Help with claim paperwork and deadlines', 'Guidance on what to keep for your records'] },
  { id: 'family', name: 'Family Law', group: 'Family and personal', blurb: 'Divorce, custody, child support, adoption and prenuptial agreements.', expect: ['A private conversation about your family situation', 'An outline of the process and key dates', 'A list of documents to gather'] },
  { id: 'criminal', name: 'Criminal Defense', group: 'Family and personal', blurb: 'Traffic offenses, DUI, misdemeanors and felony charges.', expect: ['A confidential review of the charge or investigation', 'An explanation of upcoming court dates', 'Clear next steps'] },
  { id: 'immigration', name: 'Immigration', group: 'Family and personal', blurb: 'Family and employment visas, green cards, citizenship and asylum.', expect: ['A review of your current status and goals', 'An outline of the forms and documents involved', 'A realistic view of the steps and timing'] },
  { id: 'estate', name: 'Estate Planning', group: 'Family and personal', blurb: 'Wills, trusts, powers of attorney and probate.', expect: ['A conversation about your family and wishes', 'An outline of the documents that fit your plan', 'A list of information to gather'] },
]
export const practiceById = (id) => PRACTICES.find((p) => p.id === id)

export const ATTORNEYS = [
  { id: 'at-elena', name: 'Elena Marsh', title: 'Managing partner', practices: ['car', 'pi', 'medmal'], office: 'downtown', since: 2009, initials: 'EM', tone: '#8b5a2b', bio: 'Leads the injury team and handles car accident and medical malpractice matters. Known for explaining each step in plain language.' },
  { id: 'at-james', name: 'James Okoro', title: 'Partner', practices: ['workers', 'car', 'pi'], office: 'westerville', since: 2012, initials: 'JO', tone: '#5f6b3a', bio: "Focuses on workers' compensation and workplace injuries, and works closely with clients through the claim process." },
  { id: 'at-priya', name: 'Priya Desai', title: 'Senior associate', practices: ['family', 'estate'], office: 'downtown', since: 2016, initials: 'PD', tone: '#a0642d', bio: 'Handles divorce, custody and estate planning, with a focus on calm, organized planning for families.' },
  { id: 'at-thomas', name: 'Thomas Reyes', title: 'Partner', practices: ['criminal'], office: 'downtown', since: 2011, initials: 'TR', tone: '#6b4a3a', bio: 'Leads the criminal defense practice, from traffic matters to felony charges.' },
  { id: 'at-nadia', name: 'Nadia Haddad', title: 'Associate', practices: ['immigration', 'family'], office: 'westerville', since: 2019, initials: 'NH', tone: '#b07a3a', bio: 'Works with individuals and families on visas, green cards and citizenship, and speaks English, Arabic and French.' },
  { id: 'at-grace', name: 'Grace Whitman', title: 'Of counsel', practices: ['estate', 'medmal'], office: 'westerville', since: 2006, initials: 'GW', tone: '#7a6758', bio: 'Advises on wills, trusts and probate, and supports the medical malpractice team on record reviews.' },
]
export const attorneyById = (id) => ATTORNEYS.find((a) => a.id === id)

export const STAGES = ['Intake', 'Document Review', 'Investigation', 'Negotiation', 'Resolved']
export const STAGE_TEXT = {
  Intake: 'We have your information and your legal team is reviewing it.',
  'Document Review': 'Your attorney is reviewing the documents you shared and may ask for a few more.',
  Investigation: 'Your legal team is gathering facts, records and statements.',
  Negotiation: 'Your attorney is in discussions with the other side and will keep you updated.',
  Resolved: 'Your matter is resolved. Your attorney will share closing documents and next steps.',
}
export const LEAD_STAGES = ['New', 'Contacted', 'Consultation booked', 'Intake submitted', 'Retained', 'Not a fit']
export const DOC_STATUSES = ['Not uploaded', 'Pending Review', 'Verified', 'Reupload Needed']

const ID = 'Government-issued photo ID'
const RETAINER = 'Signed retainer (preview)'
export const DOCS = {
  car: [ID, 'Police or incident report', 'Medical summary', 'Photos of vehicles or injuries', RETAINER],
  pi: [ID, 'Incident report', 'Medical summary', 'Photos of the scene or injuries', RETAINER],
  medmal: [ID, 'Medical records summary', 'List of treating providers', 'Medical bills', RETAINER],
  workers: [ID, 'Employer incident report', 'Medical summary', 'Recent pay stubs', RETAINER],
  family: [ID, 'Marriage certificate', 'Financial statement', 'Current custody or support order (if any)', RETAINER],
  criminal: [ID, 'Citation or charging document', 'Bail or release paperwork', RETAINER],
  immigration: ['Passport', 'Current visa or I-94 record', 'Birth certificate', RETAINER],
  estate: [ID, 'List of assets and accounts', 'Existing will or trust (if any)', RETAINER],
}

// Dynamic intake questions per practice area (Module 4A.3)
const TREAT = ['Yes, emergency room', 'Yes, doctor or clinic', 'Not yet']
export const INTAKE_FIELDS = {
  car: [
    { key: 'incidentDate', label: 'Date of the accident', type: 'date', required: true },
    { key: 'incidentLocation', label: 'Where did it happen?', type: 'text', placeholder: 'Street, city', required: true },
    { key: 'vehicleRole', label: 'You were the', type: 'choice', options: ['Driver', 'Passenger', 'Pedestrian', 'Cyclist'], required: true },
    { key: 'injuryDescription', label: 'Describe your injuries', type: 'textarea', placeholder: 'For example: neck and shoulder pain, a broken wrist', required: true },
    { key: 'treatment', label: 'Have you had medical treatment?', type: 'choice', options: TREAT, required: true },
    { key: 'policeReport', label: 'Was a police report made?', type: 'choice', options: ['Yes', 'No', 'Not sure'] },
  ],
  pi: [
    { key: 'incidentDate', label: 'Date of the incident', type: 'date', required: true },
    { key: 'incidentType', label: 'Type of incident', type: 'choice', options: ['Slip and fall', 'Dog bite', 'Unsafe property', 'Defective product', 'Other'], required: true },
    { key: 'incidentLocation', label: 'Where did it happen?', type: 'text', required: true },
    { key: 'injuryDescription', label: 'Describe your injuries', type: 'textarea', required: true },
    { key: 'treatment', label: 'Have you had medical treatment?', type: 'choice', options: TREAT, required: true },
  ],
  medmal: [
    { key: 'treatmentDate', label: 'Date of the treatment in question', type: 'date', required: true },
    { key: 'providerType', label: 'Who provided the treatment?', type: 'choice', options: ['Hospital', 'Surgeon', 'Physician', 'Pharmacy', 'Other'], required: true },
    { key: 'whatHappened', label: 'What happened?', type: 'textarea', required: true },
    { key: 'currentCondition', label: 'How are you doing now?', type: 'textarea' },
  ],
  workers: [
    { key: 'injuryDate', label: 'Date of the injury', type: 'date', required: true },
    { key: 'employer', label: 'Employer name', type: 'text', required: true },
    { key: 'reported', label: 'Did you report it to your employer?', type: 'choice', options: ['Yes, in writing', 'Yes, verbally', 'Not yet'], required: true },
    { key: 'injuryDescription', label: 'Describe the injury and how it happened', type: 'textarea', required: true },
    { key: 'missingWork', label: 'Are you missing work?', type: 'choice', options: ['Yes', 'Partly', 'No'] },
  ],
  family: [
    { key: 'matterType', label: 'What do you need help with?', type: 'choice', options: ['Divorce', 'Child custody', 'Child support', 'Adoption', 'Prenuptial agreement'], required: true },
    { key: 'familyStatus', label: 'Current family status', type: 'choice', options: ['Married', 'Separated', 'Divorced', 'Never married'], required: true },
    { key: 'children', label: 'Children under 18', type: 'choice', options: ['None', '1', '2', '3 or more'], required: true },
    { key: 'keyDates', label: 'Key dates', type: 'textarea', placeholder: 'For example: date of marriage, date of separation', required: true },
    { key: 'hearingDate', label: 'Upcoming court date, if any', type: 'date' },
  ],
  criminal: [
    { key: 'chargeType', label: 'What is the charge or concern?', type: 'choice', options: ['Traffic offense', 'DUI or OVI', 'Misdemeanor', 'Felony', 'Under investigation'], required: true },
    { key: 'courtDate', label: 'Next court date, if any', type: 'date' },
    { key: 'inCustody', label: 'Is anyone currently in custody?', type: 'choice', options: ['No', 'Yes'], required: true },
    { key: 'summary', label: 'Briefly, what happened?', type: 'textarea', placeholder: 'Share only what you are comfortable with. Your attorney will go through details privately.', required: true },
  ],
  immigration: [
    { key: 'visaCategory', label: 'Visa or application type', type: 'choice', options: ['Family-based', 'Employment-based', 'Student', 'Citizenship', 'Asylum', 'Other'], required: true },
    { key: 'currentStatus', label: 'Your current status in the US', type: 'choice', options: ['Visitor', 'Student', 'Work visa', 'Permanent resident', 'Outside the US', 'Prefer to discuss'], required: true },
    { key: 'targetTimeline', label: 'Target timeline', type: 'choice', options: ['Within 3 months', '3 to 6 months', '6 to 12 months', 'No fixed date'], required: true },
    { key: 'summary', label: 'What would you like to achieve?', type: 'textarea', required: true },
  ],
  estate: [
    { key: 'planningNeed', label: 'What do you need?', type: 'choice', options: ['Will', 'Trust', 'Power of attorney', 'Probate help', 'Full estate plan'], required: true },
    { key: 'maritalStatus', label: 'Marital status', type: 'choice', options: ['Single', 'Married', 'Widowed', 'Divorced'], required: true },
    { key: 'minorChildren', label: 'Minor children?', type: 'choice', options: ['Yes', 'No'], required: true },
    { key: 'goals', label: 'Anything specific you want your plan to cover?', type: 'textarea' },
  ],
}

// ---------- deterministic generator
let s = 1
let mCount = 0
const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
const pick = (a) => a[Math.floor(rnd() * a.length)]
const between = (a, b) => Math.round(a + rnd() * (b - a))
const iso = (ms) => new Date(ms).toISOString()
const D = 864e5, H = 36e5, M = 6e4
const FIRST = ['Maya', 'Daniel', 'Sofia', 'Marcus', 'Aisha', 'Ethan', 'Grace', 'Luis', 'Hannah', 'Omar', 'Chloe', 'Andre', 'Leah', 'Tyler', 'Nina', 'Ryan', 'Fatima', 'Caleb', 'Zoe', 'Isaac', 'Rosa', 'Kevin', 'Jade', 'Samuel', 'Mei', 'Victor', 'Alana', 'Derek', 'Imani', 'Paul', 'Elif', 'Gavin', 'Lucia', 'Noah', 'Tessa', 'Hassan']
const LAST = ['Torres', 'Kim', 'Alvarez', 'Bennett', 'Rahman', 'Cole', 'Fischer', 'Morales', 'Price', 'Haddad', 'Nguyen', 'Carter', 'Brooks', 'Shah', 'Quinn', 'Ortiz', 'Patel', 'Lambert', 'Sullivan', 'Reyes', 'Grant', 'Okafor', 'Dunn', 'Ibrahim', 'Walsh', 'Hale', 'Mendez', 'Foster', 'Lin', 'Abbott', 'Yilmaz', 'Pierce']
const CITIES = ['Columbus, OH', 'Westerville, OH', 'Dublin, OH', 'Hilliard, OH', 'Grove City, OH', 'Gahanna, OH', 'Worthington, OH', 'Reynoldsburg, OH']
export const OPPOSING = ['Brightline Logistics LLC', 'Crestview Medical Group', 'Hollis Freight Co.', 'Northgate Property Management', 'Riverbend Market', 'Mark Delaney', 'Sandra Whitlock', 'Keystone Builders Inc.', 'Summit Ridge Apartments', 'Jordan Pell']
const SOURCES = ['Website chat', 'Booking page', 'Intake form', 'Phone call', 'Referral']
const phone = () => `(555) 0${between(10, 99)}-${between(1000, 9999)}`
const practiceForAttorney = (p) => ATTORNEYS.filter((a) => a.practices.includes(p))
const URGENT_SUMMARY = { criminal: 'Court date this week', immigration: 'Filing deadline soon', family: 'Hearing next week', car: 'Accident yesterday, still in pain', workers: 'Claim denied, appeal window closing' }
const SUMMARY = {
  car: ['Rear-ended at a red light, neck pain', 'T-bone collision at an intersection', 'Hit by a rideshare driver as a passenger', 'Motorcycle collision on the highway'],
  pi: ['Slipped on a wet floor at a store', 'Dog bite at a neighbor’s home', 'Fell on broken stairs at an apartment complex', 'Injured by a faulty space heater'],
  medmal: ['Concerned about a delayed diagnosis', 'Complications after a routine surgery', 'Given the wrong medication dose'],
  workers: ['Back injury lifting at a warehouse', 'Hand injury on a factory line', 'Claim denied after a fall at work'],
  family: ['Starting a divorce, two children', 'Wants to update a custody schedule', 'Questions about child support', 'Planning a stepparent adoption'],
  criminal: ['First-time OVI charge', 'Misdemeanor charge after a dispute', 'Speeding and license suspension'],
  immigration: ['Spouse green card application', 'H-1B to green card questions', 'Applying for citizenship'],
  estate: ['Wants a will and power of attorney', 'Setting up a family trust', 'Help with a parent’s probate'],
}

export function makeHistory() {
  s = 20261216
  mCount = 0
  const now = Date.now()
  const leads = [], consults = [], matters = []
  const used = new Set(['Maya Torres', 'Daniel Kim', 'Sofia Alvarez', 'Robert Hale'])
  const weights = ['car', 'car', 'car', 'pi', 'pi', 'medmal', 'workers', 'workers', 'family', 'family', 'family', 'criminal', 'criminal', 'immigration', 'immigration', 'estate', 'estate']
  for (let i = 0; i < 168; i++) {
    const daysAgo = Math.floor(Math.pow(rnd(), 1.15) * 182)
    let created = now - daysAgo * D - between(1, 9) * H - between(0, 59) * M
    const practice = pick(weights)
    let first = pick(FIRST), last = pick(LAST)
    for (let k = 0; used.has(`${first} ${last}`) && k < 60; k++) { first = pick(FIRST); last = pick(LAST) }
    used.add(`${first} ${last}`)
    const source = pick(SOURCES)
    const urgent = rnd() < 0.18
    const consent = rnd() < 0.85
    const lead = {
      id: `LD-${3000 + i}`, createdAt: iso(created), source, practice, name: `${first} ${last}`,
      email: `${first}.${last}`.toLowerCase() + '@example.com', phone: phone(), city: pick(CITIES),
      summary: urgent && URGENT_SUMMARY[practice] ? URGENT_SUMMARY[practice] : pick(SUMMARY[practice]),
      urgency: urgent ? 'Urgent' : 'Standard', consent: { email: consent, sms: consent && rnd() < 0.6 }, optedOut: false,
      stage: 'New', firstResponseAt: null, intakeStartedAt: null, intakeSubmittedAt: null, consultId: null, matterId: null, demo: true,
    }
    const age = now - created
    // response: most leads answered within hours; the newest may still be waiting
    if (age > 6 * H || rnd() < 0.4) lead.firstResponseAt = iso(created + (urgent ? between(4, 45) : between(12, 260)) * M)
    if (lead.firstResponseAt) lead.stage = 'Contacted'
    if (lead.firstResponseAt && new Date(lead.firstResponseAt).getTime() > now) { lead.firstResponseAt = null; lead.stage = 'New' }
    if (rnd() < 0.66) lead.intakeStartedAt = iso(created + between(5, 120) * M)
    if (lead.intakeStartedAt && rnd() < 0.78 && age > 3 * H) { lead.intakeSubmittedAt = iso(new Date(lead.intakeStartedAt).getTime() + between(6, 40) * M); lead.stage = 'Intake submitted' }
    const books = rnd() < (lead.intakeSubmittedAt ? 0.82 : 0.35)
    if (books) {
      const atts = practiceForAttorney(practice)
      const a = pick(atts)
      const start = new Date(created + between(1, 9) * D)
      if (start.getDay() === 0) start.setDate(start.getDate() + 1)
      if (start.getDay() === 6) start.setDate(start.getDate() + 2)
      start.setHours(pick([9, 10, 11, 13, 14, 15, 16]), pick([0, 30]), 0, 0)
      while (consults.some((c) => c.attorneyId === a.id && c.start === start.toISOString())) start.setTime(start.getTime() + H)
      const past = start.getTime() < now
      const c = { id: `C-${700 + consults.length}`, leadId: lead.id, matterId: null, attorneyId: a.id, office: a.office, practice, start: start.toISOString(), minutes: 30, format: pick(['Phone', 'Video', 'In office']), status: past ? (rnd() < 0.9 ? 'Completed' : 'No-show') : 'Booked', createdAt: iso(created + between(3, 90) * M), note: '' }
      consults.push(c)
      lead.consultId = c.id
      if (!lead.firstResponseAt) { lead.firstResponseAt = iso(created + between(10, 90) * M) }
      if (lead.stage !== 'Intake submitted' || !past) lead.stage = 'Consultation booked'
      if (c.status === 'Completed') {
        if (rnd() < 0.52) {
          lead.stage = 'Retained'
          const m = makeMatter(lead, c, now)
          matters.push(m); lead.matterId = m.id; c.matterId = m.id
        } else lead.stage = rnd() < 0.5 ? 'Not a fit' : 'Contacted'
      }
    }
    leads.push(lead)
  }
  leads.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return { leads, consults, matters }
}

function makeMatter(lead, c, now) {
  const opened = new Date(c.start).getTime() + between(1, 4) * D
  const age = (now - opened) / D
  const stageIdx = Math.max(0, Math.min(4, Math.floor(age / between(18, 34)) + (rnd() < 0.3 ? 1 : 0)))
  const stage = STAGES[stageIdx]
  const docs = DOCS[lead.practice].map((name, k) => {
    const done = stageIdx >= 2 || rnd() < 0.5 + stageIdx * 0.2
    const st = !done ? (rnd() < 0.6 ? 'Not uploaded' : 'Pending Review') : (rnd() < 0.9 ? 'Verified' : 'Reupload Needed')
    return { name, status: st, files: st === 'Not uploaded' ? [] : [sampleFile(name, opened + (k + 1) * D)], note: st === 'Reupload Needed' ? 'The scan is hard to read. Please upload a clearer copy.' : '' }
  })
  const opposing = ['car', 'pi', 'medmal', 'workers', 'family'].includes(lead.practice) ? pick(OPPOSING) : ''
  const updates = [{ at: iso(opened), stage: 'Intake', text: 'Your matter is open and your legal team has your information.', by: c.attorneyId }]
  STAGES.slice(1, stageIdx + 1).forEach((st, k) => updates.push({ at: iso(opened + (k + 1) * between(12, 26) * D), stage: st, text: STAGE_TEXT[st], by: c.attorneyId }))
  const fixed = updates.filter((u) => new Date(u.at).getTime() < now)
  return {
    id: `M-${2100 + (mCount++)}`, leadId: lead.id, client: lead.name, practice: lead.practice,
    title: lead.summary, status: stage === 'Resolved' ? 'Closed' : 'Active', stage, openedAt: iso(opened), createdAt: iso(opened - D),
    leadAttorney: c.attorneyId, supporting: [], opposing, conflict: null, intake: {}, docs, notes: [], messages: [], updates: fixed,
    milestones: stage === 'Resolved' ? [] : [{ id: 'ms1', label: pick(['Document review call', 'Records request follow-up', 'Status call with your attorney', 'Filing deadline']), at: iso(now + between(3, 30) * D + between(9, 15) * H), kind: pick(['Appointment', 'Deadline']) }],
    activity: [{ at: iso(opened), text: 'Matter opened after the consultation', by: 'System' }], demo: true,
  }
}

export function sampleFile(docName, at) {
  const slug = docName.toLowerCase().replace(/\(.*?\)/g, '').trim().replace(/[^a-z0-9]+/g, '-')
  const isImg = /photo/i.test(docName)
  return { id: `F-${Math.floor(rnd() * 1e8)}`, name: `${slug}${isImg ? '.jpg' : '.pdf'}`, size: between(180, 2400) * 1024, type: isImg ? 'image/jpeg' : 'application/pdf', uploadedAt: iso(at), sample: true }
}

// Four fully detailed matters for the Client Portal
export function featured(now) {
  const t = (days, hours = 0) => iso(now + days * D + hours * H)
  const f = (name, type, kb, at) => ({ id: `F-${name}`, name, size: kb * 1024, type, uploadedAt: at, sample: true })
  const m1 = {
    id: 'M-2481', leadId: 'LD-9001', client: 'Maya Torres', practice: 'car', title: 'Rear-end collision on Broad Street', status: 'Active', stage: 'Investigation',
    openedAt: t(-41), createdAt: t(-43), leadAttorney: 'at-elena', supporting: ['at-james'], opposing: 'Brightline Logistics LLC', conflict: { checked: true, matches: [] },
    intake: { incidentDate: t(-47).slice(0, 10), incidentLocation: 'E Broad St and 4th St, Columbus', vehicleRole: 'Driver', injuryDescription: 'Neck and lower back pain, bruised shoulder', treatment: 'Yes, emergency room', policeReport: 'Yes' },
    docs: [
      { name: ID, status: 'Verified', files: [f('drivers-license.jpg', 'image/jpeg', 412, t(-40))], note: '' },
      { name: 'Police or incident report', status: 'Verified', files: [f('police-report-2026-1104.pdf', 'application/pdf', 860, t(-38))], note: '' },
      { name: 'Medical summary', status: 'Pending Review', files: [f('er-visit-summary.pdf', 'application/pdf', 1290, t(-2, -5))], note: '' },
      { name: 'Photos of vehicles or injuries', status: 'Reupload Needed', files: [f('rear-bumper.jpg', 'image/jpeg', 2210, t(-12))], note: 'Thanks for the photo. Could you add one showing the full rear of the car?' },
      { name: RETAINER, status: 'Verified', files: [f('retainer-signed.pdf', 'application/pdf', 240, t(-41))], note: '' },
    ],
    notes: [{ at: t(-20), by: 'at-elena', text: 'Waiting on the other driver’s insurer to confirm the claim number.' }, { at: t(-6), by: 'at-james', text: 'Requested ER records from the hospital records office.' }],
    messages: [
      { at: t(-9, 2), from: 'client', text: 'Hi Elena, I have a follow-up appointment with my doctor next week. Should I send you the notes afterwards?' },
      { at: t(-9, 5), from: 'attorney', attorneyId: 'at-elena', text: 'Yes please, upload them to the Medical summary item after the appointment. Thank you, Maya.' },
      { at: t(-2, -4), from: 'client', text: 'Uploaded the ER summary today.' },
    ],
    updates: [
      { at: t(-41), stage: 'Intake', text: 'Your matter is open and your legal team has your information.', by: 'at-elena' },
      { at: t(-33), stage: 'Document Review', text: STAGE_TEXT['Document Review'], by: 'at-elena' },
      { at: t(-15), stage: 'Investigation', text: 'We have requested the police report and hospital records and are collecting witness details.', by: 'at-elena' },
      { at: t(-12), stage: null, text: 'One photo needs a clearer copy. See your document checklist.', by: 'at-elena' },
    ],
    milestones: [{ id: 'ms1', label: 'Status call with Elena Marsh', at: t(4, 1), kind: 'Appointment' }, { id: 'ms2', label: 'Medical records request follow-up', at: t(11), kind: 'Deadline' }],
    activity: [{ at: t(-41), text: 'Matter opened after the consultation', by: 'System' }], demo: true,
  }
  const m2 = {
    id: 'M-2490', leadId: 'LD-9002', client: 'Daniel Kim', practice: 'workers', title: 'Back injury at a distribution warehouse', status: 'Active', stage: 'Document Review',
    openedAt: t(-16), createdAt: t(-18), leadAttorney: 'at-james', supporting: [], opposing: 'Hollis Freight Co.', conflict: { checked: true, matches: [] },
    intake: { injuryDate: t(-24).slice(0, 10), employer: 'Hollis Freight Co.', reported: 'Yes, in writing', injuryDescription: 'Lower back injury while lifting pallets', missingWork: 'Yes' },
    docs: [
      { name: ID, status: 'Verified', files: [f('state-id.jpg', 'image/jpeg', 380, t(-15))], note: '' },
      { name: 'Employer incident report', status: 'Pending Review', files: [f('incident-report.pdf', 'application/pdf', 640, t(-1, -3))], note: '' },
      { name: 'Medical summary', status: 'Not uploaded', files: [], note: '' },
      { name: 'Recent pay stubs', status: 'Not uploaded', files: [], note: '' },
      { name: RETAINER, status: 'Verified', files: [f('retainer-signed.pdf', 'application/pdf', 236, t(-16))], note: '' },
    ],
    notes: [], messages: [{ at: t(-3), from: 'attorney', attorneyId: 'at-james', text: 'Hi Daniel, when you have a moment please upload your last two pay stubs.' }],
    updates: [{ at: t(-16), stage: 'Intake', text: 'Your matter is open and your legal team has your information.', by: 'at-james' }, { at: t(-8), stage: 'Document Review', text: STAGE_TEXT['Document Review'], by: 'at-james' }],
    milestones: [{ id: 'ms1', label: 'Upload pay stubs', at: t(5), kind: 'Deadline' }, { id: 'ms2', label: 'Claim review call', at: t(9, 2), kind: 'Appointment' }],
    activity: [{ at: t(-16), text: 'Matter opened after the consultation', by: 'System' }], demo: true,
  }
  const m3 = {
    id: 'M-2496', leadId: 'LD-9003', client: 'Sofia Alvarez', practice: 'immigration', title: 'Spouse green card application', status: 'Active', stage: 'Document Review',
    openedAt: t(-9), createdAt: t(-11), leadAttorney: 'at-nadia', supporting: [], opposing: '', conflict: { checked: true, matches: [] },
    intake: { visaCategory: 'Family-based', currentStatus: 'Work visa', targetTimeline: '3 to 6 months', summary: 'Spouse is a US citizen; wants to apply for permanent residence.' },
    docs: [
      { name: 'Passport', status: 'Verified', files: [f('passport.pdf', 'application/pdf', 520, t(-8))], note: '' },
      { name: 'Current visa or I-94 record', status: 'Pending Review', files: [f('i94-record.pdf', 'application/pdf', 140, t(-1))], note: '' },
      { name: 'Birth certificate', status: 'Not uploaded', files: [], note: '' },
      { name: RETAINER, status: 'Verified', files: [f('retainer-signed.pdf', 'application/pdf', 230, t(-9))], note: '' },
    ],
    notes: [], messages: [],
    updates: [{ at: t(-9), stage: 'Intake', text: 'Your matter is open and your legal team has your information.', by: 'at-nadia' }, { at: t(-4), stage: 'Document Review', text: STAGE_TEXT['Document Review'], by: 'at-nadia' }],
    milestones: [{ id: 'ms1', label: 'Document checklist call', at: t(6, 3), kind: 'Appointment' }],
    activity: [{ at: t(-9), text: 'Matter opened after the consultation', by: 'System' }], demo: true,
  }
  const m4 = {
    id: 'M-2463', leadId: 'LD-9004', client: 'Robert Hale', practice: 'estate', title: 'Family trust and updated will', status: 'Active', stage: 'Negotiation',
    openedAt: t(-70), createdAt: t(-72), leadAttorney: 'at-priya', supporting: ['at-grace'], opposing: '', conflict: { checked: true, matches: [] },
    intake: { planningNeed: 'Full estate plan', maritalStatus: 'Married', minorChildren: 'No', goals: 'Trust for grandchildren’s education' },
    docs: DOCS.estate.map((n) => ({ name: n, status: 'Verified', files: [f(n.toLowerCase().replace(/\(.*?\)/g, '').trim().replace(/[^a-z0-9]+/g, '-') + '.pdf', 'application/pdf', 300, t(-60))], note: '' })),
    notes: [], messages: [{ at: t(-5), from: 'attorney', attorneyId: 'at-priya', text: 'Hi Robert, the draft trust is ready for your review. Let’s go through it on our call.' }],
    updates: [{ at: t(-70), stage: 'Intake', text: 'Your matter is open and your legal team has your information.', by: 'at-priya' }, { at: t(-58), stage: 'Document Review', text: STAGE_TEXT['Document Review'], by: 'at-priya' }, { at: t(-40), stage: 'Investigation', text: 'Your attorney is confirming account details and beneficiary information.', by: 'at-priya' }, { at: t(-12), stage: 'Negotiation', text: 'Draft documents are being finalized with you and your family.', by: 'at-priya' }],
    milestones: [{ id: 'ms1', label: 'Draft trust review meeting', at: t(3, 2), kind: 'Appointment' }, { id: 'ms2', label: 'Signing appointment', at: t(17, 1), kind: 'Appointment' }],
    activity: [{ at: t(-70), text: 'Matter opened after the consultation', by: 'System' }], demo: true,
  }
  const leads = [
    ['LD-9001', 'Maya Torres', 'car', 'Rear-ended on Broad Street', -47, { email: true, sms: true }],
    ['LD-9002', 'Daniel Kim', 'workers', 'Back injury at work', -22, { email: true, sms: false }],
    ['LD-9003', 'Sofia Alvarez', 'immigration', 'Spouse green card', -13, { email: true, sms: true }],
    ['LD-9004', 'Robert Hale', 'estate', 'Family trust and will', -75, { email: true, sms: false }],
  ].map(([id, name, practice, summary, d, consent]) => ({ id, createdAt: t(d), source: 'Booking page', practice, name, email: name.toLowerCase().replace(' ', '.') + '@example.com', phone: phone(), city: 'Columbus, OH', summary, urgency: 'Standard', consent, optedOut: false, stage: 'Retained', firstResponseAt: t(d, 1), intakeStartedAt: t(d, 0.3), intakeSubmittedAt: t(d, 0.6), consultId: null, matterId: null, demo: true }))
  ;[m1, m2, m3, m4].forEach((m, i) => { leads[i].matterId = m.id })
  return { matters: [m1, m2, m3, m4], leads }
}
