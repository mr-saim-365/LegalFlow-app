import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CalendarClock, AlarmClock, FileCheck2, MessageSquare, Bell, ArrowRight, Info, UserRound } from 'lucide-react'
import clsx from 'clsx'
import { useLF } from '../store'
import { STAGES, STAGE_TEXT, attorneyById, practiceById, OFFICES } from '../data/seed'
import { Badge, Tracker, Portrait, Empty, DocBadge, StageBadge } from '../components/ui'
import Select from '../components/Select'
const DOTS = { Missing: '#a3392f', Uploaded: '#a86410', Reviewed: '#3f7a4f', Verified: '#3f7a4f', 'Action Required': '#a3392f', 'Not uploaded': '#a99a8c', 'Pending Review': '#a86410', 'Reupload Needed': '#a3392f' }
import { FileLine, DropZone, Thread } from '../components/shared'
import { fmtDate, fmtDateTime, fmtTime, ago } from '../lib/format'
import { useAuth, clientRef } from '../auth'

const TABS = [['status', 'Case status', Info], ['documents', 'Documents', FileCheck2], ['messages', 'Messages', MessageSquare], ['settings', 'Notifications', Bell]]

export default function Portal() {
  const s = useLF()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') || 'status'
  const setTab = (t) => setSp(t === 'status' ? {} : { tab: t }, { replace: true })
  const options = s.matters.filter((m) => m.status !== 'Declined')
  const mine = clientRef(useAuth((a) => a.user))
  const m = mine ? s.matters.find((x) => x.id === mine) : s.matters.find((x) => x.id === s.portalMatter) || options[0]
  if (!m) return mine ? <Empty title="We couldn't find your matter" text="It may have been removed when the demo data was reset. Please sign out and sign in again, or contact the firm." /> : <Empty title="No client matters" text="Submit an intake form to create one." />
  const lead = s.leads.find((l) => l.id === m.leadId)
  const a = attorneyById(m.leadAttorney)
  const outstanding = m.docs.filter((d) => ['Not uploaded', 'Reupload Needed'].includes(d.status))
  const now = Date.now()
  const upcoming = [
    ...m.milestones.filter((x) => new Date(x.at).getTime() > now).map((x) => ({ ...x })),
    ...s.consults.filter((c) => c.leadId === m.leadId && c.status === 'Booked' && new Date(c.start).getTime() > now && !m.milestones.some((x) => x.at === c.start)).map((c) => ({ id: c.id, label: `Consultation with ${attorneyById(c.attorneyId).name}`, at: c.start, kind: 'Appointment', format: c.format })),
  ].sort((x, y) => x.at.localeCompare(y.at))
  const unreadFromFirm = m.messages.filter((x) => x.from === 'attorney').length
  return (
    <div className="animate-rise">
      {!mine && <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-line bg-paper px-4 py-2.5">
        <p className="flex items-center gap-2 text-sm text-slate"><UserRound className="h-4 w-4" />Demo: viewing the portal as</p>
        <Select size="sm" menuWidth={320} value={m.id} onChange={s.setPortalMatter} ariaLabel="Sample client" options={options.slice(0, 40).map((x) => ({ value: x.id, label: x.client, hint: `${practiceById(x.practice).name} · ${x.id}` }))} />
      </div>}

      <header className="card overflow-hidden">
        <div className="bg-ink px-5 sm:px-7 py-6 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-rose">Module 4A.5 · Client portal</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-semibold">Hello, {m.client.split(' ')[0]}</h1>
              <p className="mt-1 text-white/70">{practiceById(m.practice).name} · {m.title} · Matter {m.id}</p>
            </div>
            <div className="flex items-center gap-3"><Portrait a={a} className="h-12 w-12" /><div><p className="text-xs text-white/60">Your lead attorney</p><p className="font-semibold">{a.name}</p></div></div>
          </div>
        </div>
        <div className="px-4 sm:px-7 py-6">
          {m.status === 'Pending' ? (
            <p className="mb-5 flex items-start gap-2 rounded-xl bg-warn/10 px-3.5 py-2.5 text-sm"><Info className="h-4 w-4 mt-0.5 text-warn shrink-0" />Your intake is being reviewed. Your legal team will confirm the next steps soon. You can upload documents now.</p>
          ) : null}
          <Tracker stages={STAGES} current={m.stage} />
          <p className="mt-5 text-center text-[15px]"><StageBadge s={m.stage} /> <span className="ml-1.5">{STAGE_TEXT[m.stage]}</span></p>
        </div>
      </header>

      <nav className="mt-5 flex gap-1 border-b border-line overflow-x-auto no-scrollbar" role="tablist" aria-label="Portal sections">
        {TABS.map(([k, t, I]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={clsx('shrink-0 flex items-center gap-1.5 px-4 h-11 text-sm font-medium border-b-2 -mb-px', tab === k ? 'border-wine text-ink' : 'border-transparent text-slate hover:text-ink')}><I className="h-4 w-4" />{t}{k === 'documents' && outstanding.length > 0 && <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-wine px-1 text-[11px] font-bold text-white">{outstanding.length}</span>}{k === 'messages' && unreadFromFirm > 0 && <span className="num text-xs text-slate">({m.messages.length})</span>}</button>)}
      </nav>

      <div className="pt-5">
        {tab === 'status' && (
          <div className="grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-5 items-start">
            <section className="card p-5">
              <h2 className="font-sans font-semibold">Recent updates</h2>
              <ol className="mt-4 relative border-l border-line ml-2 space-y-4">
                {[...m.updates].reverse().map((u, i) => <li key={i} className="ml-5"><span className={clsx('absolute -left-[6px] mt-1.5 h-3 w-3 rounded-full ring-4 ring-paper', u.stage ? 'bg-wine' : 'bg-rose')} /><p className="text-xs text-slate">{fmtDate(u.at, { month: 'long', day: 'numeric', year: 'numeric' })}{u.stage && <> · moved to <b className="text-ink">{u.stage}</b></>}</p><p className="mt-0.5 text-[15px]">{u.text}</p><p className="text-xs text-slate">{attorneyById(u.by)?.name}</p></li>)}
              </ol>
            </section>
            <div className="space-y-5">
              <section className="card p-5">
                <h2 className="font-sans font-semibold">Coming up</h2>
                {upcoming.length ? <ul className="mt-3 space-y-3">{upcoming.map((x) => <li key={x.id} className="flex gap-3"><span className={clsx('grid h-11 w-11 shrink-0 place-items-center rounded-xl', x.kind === 'Deadline' ? 'bg-warn/10 text-warn' : 'bg-wine-light text-wine')}>{x.kind === 'Deadline' ? <AlarmClock className="h-5 w-5" /> : <CalendarClock className="h-5 w-5" />}</span><span><span className="block font-medium leading-tight">{x.label}</span><span className="text-sm text-slate">{x.kind === 'Deadline' ? `Due ${fmtDate(x.at, { weekday: 'short', month: 'short', day: 'numeric' })}` : fmtDateTime(x.at)}{x.format ? ` · ${x.format}` : ''}</span></span></li>)}</ul> : <p className="mt-2 text-sm text-slate">Nothing scheduled right now.</p>}
              </section>
              <section className="card p-5">
                <div className="flex items-center justify-between"><h2 className="font-sans font-semibold">Document checklist</h2><span className="text-sm text-slate num">{m.docs.filter((d) => d.status === 'Verified').length} of {m.docs.length} verified</span></div>
                <div className="mt-3 h-2 rounded-full bg-mist overflow-hidden flex gap-[2px]">{m.docs.map((d) => <span key={d.name} className={clsx('flex-1', { Verified: 'bg-sage', 'Pending Review': 'bg-warn/70', 'Reupload Needed': 'bg-bad', 'Not uploaded': 'bg-line' }[d.status])} />)}</div>
                <ul className="mt-3 space-y-1.5">{m.docs.map((d) => <li key={d.name} className="flex items-center justify-between gap-2 text-sm"><span className="truncate">{d.name}</span><DocBadge s={d.status} /></li>)}</ul>
                <button className="btn btn-wine btn-sm mt-4 w-full" onClick={() => setTab('documents')}>{outstanding.length ? `Upload ${outstanding.length} outstanding document${outstanding.length > 1 ? 's' : ''}` : 'View documents'}<ArrowRight className="h-4 w-4" /></button>
              </section>
              <section className="card p-5">
                <h2 className="font-sans font-semibold">Your legal team</h2>
                <ul className="mt-3 space-y-3">{[m.leadAttorney, ...m.supporting].map((id, i) => { const x = attorneyById(id); return <li key={id} className="flex items-center gap-3"><Portrait a={x} className="h-11 w-11" /><span><span className="block font-medium">{x.name}</span><span className="text-sm text-slate">{i === 0 ? 'Lead attorney' : 'Supporting attorney'} · {OFFICES.find((o) => o.id === x.office).name}</span></span></li> })}</ul>
                <button className="btn btn-outline btn-sm mt-4 w-full" onClick={() => setTab('messages')}><MessageSquare className="h-4 w-4" />Message your team</button>
              </section>
            </div>
          </div>
        )}
        {tab === 'documents' && <Documents m={m} />}
        {tab === 'messages' && <section className="card p-5 max-w-3xl"><h2 className="font-sans font-semibold mb-3">Messages with your legal team</h2><Thread matter={m} as="client" /></section>}
        {tab === 'settings' && <Settings lead={lead} />}
      </div>
    </div>
  )
}

function Documents({ m }) {
  const s = useLF()
  const open = m.docs.filter((d) => d.status !== 'Verified')
  const [target, setTarget] = useState((m.docs.find((d) => ['Not uploaded', 'Reupload Needed'].includes(d.status)) || m.docs[0]).name)
  const up = (name) => (files) => { s.uploadFiles(m.id, name, files); s.toast(`${files.length === 1 ? files[0].name : `${files.length} files`} uploaded to “${name}”. Your legal team will review it.`) }
  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
      <section className="card divide-y divide-line">
        {m.docs.map((d) => (
          <div key={d.name} className="p-4 sm:p-5" id={`doc-${d.name.replace(/\W+/g, '-')}`}>
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{d.name}</p><DocBadge s={d.status} /></div>
            {d.status === 'Reupload Needed' && d.note && <p className="mt-2 rounded-lg bg-bad/8 px-3 py-2 text-sm text-bad">{d.note}</p>}
            {d.files.length > 0 && <ul className="mt-3 space-y-1.5">{d.files.map((f) => <FileLine key={f.id} f={f} matter={m} docName={d.name} onRemove={d.status === 'Verified' ? null : () => s.removeFile(m.id, d.name, f.id)} />)}</ul>}
            {d.status !== 'Verified' && <div className="mt-3"><DropZone compact onFiles={up(d.name)} label={d.status === 'Reupload Needed' ? 'Upload a new copy' : d.files.length ? 'Add another file' : 'Drop the file here'} /></div>}
          </div>
        ))}
      </section>
      <aside className="space-y-4 lg:sticky lg:top-32">
        <section className="card p-5">
          <h2 className="font-sans font-semibold">Upload documents</h2>
          <p className="mt-1 text-sm text-slate">Share files here instead of sending email attachments. Your team sees them right away.</p>
          {open.length > 0 ? <>
            <label className="label mt-4" htmlFor="doc-target">This upload is for</label>
            <div className="mb-3"><Select id="doc-target" full value={target} onChange={setTarget} options={open.map((d) => ({ value: d.name, label: d.name, hint: d.status, dot: DOTS[d.status] }))} /></div>
            <DropZone onFiles={up(target)} />
          </> : <p className="mt-4 rounded-lg bg-sage/10 px-3 py-2.5 text-sm text-sage font-medium">Every document is verified. Thank you.</p>}
        </section>
        <section className="card p-5 text-sm">
          <p className="font-semibold">What the labels mean</p>
          <ul className="mt-2 space-y-2">{[['Not uploaded', 'Still needed from you.'], ['Pending Review', 'Received. Your team is checking it.'], ['Verified', 'Checked and accepted.'], ['Reupload Needed', 'Please upload a new copy. See the note.']].map(([k, v]) => <li key={k} className="flex items-start gap-2"><DocBadge s={k} /><span className="text-slate">{v}</span></li>)}</ul>
        </section>
      </aside>
    </div>
  )
}

function Settings({ lead }) {
  const s = useLF()
  if (!lead) return null
  const sched = s.notifications.filter((n) => n.leadId === lead.id && n.status === 'Scheduled')
  const log = s.notifications.filter((n) => n.leadId === lead.id).slice(0, 8)
  return (
    <div className="grid lg:grid-cols-2 gap-5 items-start">
      <section className="card p-5">
        <h2 className="font-sans font-semibold">How we contact you</h2>
        <p className="mt-1 text-sm text-slate">Portal messages and updates always stay available here.</p>
        <div className="mt-4 space-y-3">
          <label className="flex items-center justify-between gap-3"><span><span className="block font-medium">Email updates</span><span className="text-sm text-slate">{lead.email || 'No email on file'}</span></span><input type="checkbox" className="h-5 w-5 accent-[var(--color-wine)]" checked={!!lead.consent.email} disabled={!lead.email || lead.optedOut} onChange={(e) => s.setConsent(lead.id, 'email', e.target.checked)} /></label>
          <label className="flex items-center justify-between gap-3"><span><span className="block font-medium">Text reminders</span><span className="text-sm text-slate">{lead.phone || 'No mobile on file'}</span></span><input type="checkbox" className="h-5 w-5 accent-[var(--color-wine)]" checked={!!lead.consent.sms} disabled={!lead.phone || lead.optedOut} onChange={(e) => s.setConsent(lead.id, 'sms', e.target.checked)} /></label>
          <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
            <span><span className="block font-medium">Stop all email and text messages</span><span className="text-sm text-slate">Same as replying STOP or unsubscribing. {sched.length ? `${sched.length} scheduled message${sched.length > 1 ? 's' : ''} would be cancelled.` : ''}</span></span>
            <button role="switch" aria-checked={lead.optedOut} aria-label="Stop all email and text messages" onClick={() => { const n = s.setOptOut(lead.id, !lead.optedOut); s.toast(lead.optedOut ? 'Messages turned back on.' : `Opted out. ${n} scheduled message${n === 1 ? '' : 's'} cancelled.`, lead.optedOut ? 'ok' : 'warn') }} className={clsx('relative h-6 w-11 shrink-0 rounded-full transition-colors', lead.optedOut ? 'bg-bad' : 'bg-line')}><span className={clsx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', lead.optedOut ? 'left-[22px]' : 'left-0.5')} /></button>
          </div>
        </div>
      </section>
      <section className="card p-5">
        <h2 className="font-sans font-semibold">Recent messages we sent you</h2>
        {log.length ? <ul className="mt-3 divide-y divide-line">{log.map((n) => <li key={n.id} className="py-2.5 flex items-start justify-between gap-3 text-sm"><span className="min-w-0"><span className="block font-medium">{n.kind} · {n.channel}</span><span className="block text-slate truncate">{n.subject || n.body}</span></span><span className="text-right shrink-0"><Badge tone={n.status === 'Sent' ? 'green' : n.status === 'Scheduled' ? 'blue' : 'grey'}>{n.status.split(':')[0]}</Badge><span className="block text-xs text-slate mt-0.5">{n.status === 'Scheduled' ? `${fmtDate(n.dueAt)} ${fmtTime(n.dueAt)}` : ago(n.at)}</span></span></li>)}</ul> : <p className="mt-2 text-sm text-slate">No messages yet.</p>}
      </section>
    </div>
  )
}
