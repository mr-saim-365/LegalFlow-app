# LegalFlow™ — Track 4A concept demo

A law firm growth platform: public website, online consultation booking, dynamic client intake, a client
document portal, a client case tracker, a lawyer dashboard and analytics. Built by Pen Technologies (Team 4)
as a **concept demonstration with sample data only**. The firm (“Ashford & Lane Law Group”), its attorneys,
clients, matters, phone numbers and figures are all fictional. Portraits are illustrated placeholders.

> No screen makes claims about case results, rankings, settlement amounts or guaranteed outcomes, and none claims
> compliance with bar rules, ethics standards or security certifications. The intake assistant never gives
> legal advice. Email and SMS are simulated in the browser.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5177
npm run build      # production build in dist/
npm run preview    # serve the build on :5177
```

Node 20+. No accounts, keys or backend. There is no login wall: the top bar switches between the **Public**,
**Client** and **Firm team** views. Deploy to any static host; `public/_redirects` (Netlify) and `vercel.json`
(Vercel) send every route to `index.html`.

## Views and modules

| View | Module | What it covers |
|---|---|---|
| Public Website `/` | 4A.1 + bonus | Hero, practice area selector, attorney profiles, how intake works, offices and a contact form; the **AI Consultation Assistant** chat (bottom right) |
| Consultation Booking `/booking` | 4A.2 | Practice area → attorney or office → day, time and format → contact details → confirmation with “Continue to intake”; no double booking; .ics download |
| Client Intake `/intake` | 4A.3 | Five steps with questions that change by practice area, autosave with a “Progress saved” indicator, validation, opposing-party conflict check, review screen; creates a **pending matter** |
| Client Portal `/portal` | 4A.4, 4A.5 + bonus | Stage tracker (Intake → Document Review → Investigation → Negotiation → Resolved), updates feed, upcoming dates, document checklist with drag-and-drop upload, preview and download, **message thread**, email/SMS settings and opt-out |
| Lawyer Dashboard `/dashboard` | 4A.6 + bonus | Overview counts, matters table with filters, new intakes (conflict review, accept, decline), lead pipeline, document review queue, consultations (complete, reschedule, cancel), message log; matter slide-over with stage changes, **multi-attorney assignment**, private notes, documents, messages and activity |
| Analytics `/analytics` | 4A.7 | Monthly enquiries, intake completion rate, consultation to retainer conversion, average response time, active matters by practice area, monthly trend, practice area breakdown, time period filter |

Use the selector at the top of the Client Portal to view it as any sample client, including ones you create.

## The connected flow (all custom code, in `src/store.js`)

1. **Enquiry** from the assistant, the contact form, booking or intake → `createLead()` adds it to the pipeline,
   sends the client an acknowledgement (if they allowed messages) and alerts the firm (bell icon).
2. **Booking** → `book()` checks the slot is still free, records the consultation in the dashboard, sends a
   confirmation and schedules a reminder 24 hours before.
3. **Intake** → `submitIntake()` runs the conflict check, creates a **Pending** matter with the practice area’s
   document checklist and links it to the lead and any booking.
4. **Review** → `acceptMatter()` opens the matter (lead becomes Retained); `declineMatter()` closes it politely.
5. **Documents** → client `uploadFiles()` sets the item to Pending Review and alerts the firm; staff
   `setDocStatus()` to Verified or Reupload Needed (with a note the client sees). Both sides read the same record.
6. **Stage** → `setStage()` moves the matter, posts a plain-language update to the portal and notifies the client.
7. **Messages** → `sendMessage()` adds to the thread; a client message alerts the firm, an attorney reply
   notifies the client.

Open the portal and the dashboard in two browser windows: they stay in sync (storage events).

### Consent and opt-out
Every form that leads to email or SMS has explicit permission boxes. `notifyClient()` checks permission per
channel and records “Not sent: no consent” otherwise. The **Stop all email and text messages** switch in the
Client Portal sets `optedOut`, cancels every scheduled message at once and logs the opt-out.
Every message carries “Reply STOP” or an unsubscribe link.

### Conflict check
`conflictCheck()` compares the opposing party name with every client and opposing party on file plus a sample
conflict list (`OPPOSING` in `src/data/seed.js`), ignoring case, punctuation and suffixes like LLC or Inc.
Try **Brightline Logistics** on the intake form.

### AI Consultation Assistant (`src/lib/assistant.js`)
A coded rules engine, not a model: it detects the practice area from free text, takes a one-line summary,
flags urgency (arrests, court dates, deadlines, recent injuries), asks for name, contact and message
permission, then creates the lead and offers booking or intake. Questions about case value, outcomes or what to
do get a fixed reply that offers an attorney instead; emergencies get a “call 911” message first.

### Documents in the demo
Uploads stay in the browser. PDF, JPG, PNG, HEIC, DOC and DOCX up to 10 MB are accepted; files up to 300 KB
keep a preview after reloading, larger ones only for the session. Sample files open as a placeholder preview and
download as a small generated PDF labelled as sample data.

## Testing the flows

1. **Website → assistant:** “Questions? Chat with us”, then “I was arrested last night for OVI” (urgent) or ask
   “How much is my case worth?” (guardrail).
2. **Booking:** book any time, then try to book the same attorney at the same time: it is no longer offered.
3. **Intake:** “Continue to intake”, fill the steps, type “Brightline Logistics” as the other party, submit.
4. **Dashboard → New intakes:** clear the conflict, accept the matter.
5. **Client Portal → Documents:** drop a PDF or photo on an item. **Dashboard → Documents:** verify it or ask
   for a new copy, and watch the portal change.
6. **Dashboard → matter → Advance stage:** the portal tracker and updates feed change at once.
7. **Messages:** write from the portal, reply from the matter’s Messages tab.
8. **Portal → Notifications:** switch on “Stop all email and text messages”; scheduled reminders are cancelled
   (see Dashboard → Messages log → Stopped).
9. **Analytics:** totals include your test enquiry, intake and booking.

## Sign-in (switchable)

The Team 4 spec asks for **no login wall** on the QA demo link, so sign-in is controlled by one setting:

| `VITE_REQUIRE_LOGIN` | What happens |
|---|---|
| `true` (or unset under `npm run dev`) | Sign-in is on for firm staff (every view) and clients (Client Portal, own matter only). The public website, Consultation Booking and Client Intake stay open to everyone. |
| `false` | No login. The role switcher opens every view straight away, exactly as the spec requires. |

- If the setting isn't set, `npm run dev` has sign-in **on**.
- `npm run build` and Vercel leave it **off**, unless you add `VITE_REQUIRE_LOGIN=true` to the Vercel environment variables.
- Every person's email and password is listed in **`CREDENTIALS.md`**. 

How it works:
- Code lives in `src/auth.js`, `src/pages/Login.jsx` and `src/components/Auth.jsx`. Accounts are in `src/data/accounts.js`, stored as SHA-256 hashes of `email|password`.
- Opening a protected view while signed out goes to `/login` and returns to that view afterwards. Staff land on `/dashboard` and clients on `/portal`.
- Five wrong passwords pause sign-in for 30 seconds.
- "Keep me signed in" keeps the session for 30 days. Without it, the session lasts until the browser tab closes, up to 12 hours.
- Reset demo restores the data and leaves you signed in.
- This is a front-end demo sign-in for the concept build. A real deployment needs server-side authentication.

### Who sees what (data isolation)

| Account | Sees |
|---|---|
| Attorney | Only the matters they lead or support, their own consultations, the enquiries linked to those, and the client notices and alerts for them. The dashboard becomes My workspace and Analytics is worked out from their own work. They can't switch to another attorney's work or reassign a matter's team, and they don't see the client Portal or the public pages in the bar. New enquiries that no attorney has yet go to the administrator. A note at the top of each page says so. |
| Firm administrator | Everything: Every matter, enquiry and consultation, the "Show work for" switch, team assignment, the client views and Reset demo. |
| Client | Their own file only (see above). |

The rules live in `src/auth.js` (`canSee`, `useViewer`) and `src/scope.js`, which hands each firm page only the signed-in person's records. Opening another person's record by link shows nothing. Store actions, such as the conflict check, still run on the full data. With sign-in off, everyone sees everything, as the spec's role switcher requires.

## Seed and reset
Sample data comes from a fixed seed in `src/data/seed.js`: 168 enquiries over six months, their consultations
and matters, plus four detailed client matters (Maya Torres, Daniel Kim, Sofia Alvarez, Robert Hale).
**Reset demo** in the top bar restores it. State is kept in `localStorage` under `legalflow-v1`.

## QA checklist (spec)
- [x] All 7 core modules present and working; both bonus features included
- [x] One-click role switcher, no login
- [x] All workflows and the assistant are custom code (no visual automation builders)
- [x] Booking, intake, uploads, stage changes and messages update the dashboard, portal and analytics
- [x] Fictional data only; Reset demo restores the clean state
- [x] Concept label on every screen; no outcome, ranking, settlement or certification claims
- [x] Consent captured on every form; opting out stops remaining messages
- [x] Desktop, tablet and phone layouts without sideways scrolling; no console errors
