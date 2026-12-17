import { useEffect, useRef, useState } from 'react'
import { FileText, Image as ImageIcon, Eye, Download, UploadCloud, Send, X } from 'lucide-react'
import clsx from 'clsx'
import { useLF } from '../store'
import { attorneyById } from '../data/seed'
import { DocBadge, Modal, Portrait } from './ui'
import { ACCEPT, MAX_MB, validate, prepare, sizeText, urlFor, download } from '../lib/files'
import { fmtDateTime, ago } from '../lib/format'

export function FileLine({ f, matter, docName, onRemove }) {
  const [open, setOpen] = useState(false)
  const img = /^image\//.test(f.type)
  return (
    <li className="flex items-center gap-2.5 rounded-lg bg-mist/60 px-2.5 py-1.5 text-sm">
      {img ? <ImageIcon className="h-4 w-4 text-slate shrink-0" /> : <FileText className="h-4 w-4 text-slate shrink-0" />}
      <span className="min-w-0 flex-1"><span className="block truncate font-medium">{f.name}</span><span className="block text-xs text-slate">{sizeText(f.size)} · uploaded {fmtDateTime(f.uploadedAt)}{f.sample && ' · sample file'}</span></span>
      <button className="grid h-8 w-8 place-items-center rounded-md hover:bg-paper" onClick={() => setOpen(true)} aria-label={`Preview ${f.name}`} title="Preview"><Eye className="h-4 w-4" /></button>
      <button className="grid h-8 w-8 place-items-center rounded-md hover:bg-paper" onClick={() => download(f, matter, docName)} aria-label={`Download ${f.name}`} title="Download"><Download className="h-4 w-4" /></button>
      {onRemove && <button className="grid h-8 w-8 place-items-center rounded-md hover:bg-paper text-slate" onClick={onRemove} aria-label={`Remove ${f.name}`} title="Remove"><X className="h-4 w-4" /></button>}
      {open && <Preview f={f} matter={matter} docName={docName} onClose={() => setOpen(false)} />}
    </li>
  )
}

function Preview({ f, matter, docName, onClose }) {
  const url = urlFor(f)
  const img = /^image\//.test(f.type)
  return (
    <Modal open onClose={onClose} title={f.name} wide>
      {url && img && <img src={url} alt={`Preview of ${f.name}`} className="max-h-[65vh] mx-auto rounded-lg" />}
      {url && f.type === 'application/pdf' && <iframe src={url} title={f.name} className="w-full h-[65vh] rounded-lg border border-line" />}
      {url && !img && f.type !== 'application/pdf' && <p className="text-slate">No preview for this file type. Use Download to open it.</p>}
      {!url && (
        <div className="mx-auto max-w-md aspect-[8.5/11] rounded-lg border border-line bg-paper p-8 shadow-lift">
          <p className="text-xs font-semibold uppercase tracking-wider text-wine">Sample document · fictional</p>
          <p className="mt-3 font-display text-xl font-semibold">{docName}</p>
          <p className="mt-1 text-sm text-slate">{matter.client} · Matter {matter.id}</p>
          <div className="mt-6 space-y-2">{Array.from({ length: 9 }, (_, i) => <div key={i} className="h-2.5 rounded bg-mist" style={{ width: `${92 - ((i * 17) % 35)}%` }} />)}</div>
          <p className="mt-8 text-xs text-slate">{f.sample ? 'This placeholder stands in for a client upload in the sample data.' : 'This file was uploaded earlier. Large files keep their preview only during the session they were uploaded in.'}</p>
        </div>
      )}
      <div className="mt-4 flex justify-end"><button className="btn btn-outline btn-sm" onClick={() => download(f, matter, docName)}><Download className="h-4 w-4" />Download</button></div>
    </Modal>
  )
}

/** Drag-and-drop zone. Calls onFiles with validated, prepared file records. */
export function DropZone({ onFiles, compact, label = 'Drag files here, or browse' }) {
  const [over, setOver] = useState(false)
  const [errors, setErrors] = useState([])
  const [busy, setBusy] = useState(false)
  const input = useRef(null)
  const take = async (list) => {
    const files = [...list]; const errs = files.map(validate).filter(Boolean); const good = files.filter((f) => !validate(f))
    setErrors(errs)
    if (good.length) { setBusy(true); onFiles(await prepare(good)); setBusy(false) }
  }
  return (
    <div>
      <div onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files) }}
        className={clsx('rounded-xl border-2 border-dashed text-center transition-colors', compact ? 'px-3 py-3' : 'px-4 py-7', over ? 'border-wine bg-wine-light/50' : 'border-line bg-paper hover:border-ink/30')}>
        <UploadCloud className={clsx('mx-auto text-wine', compact ? 'h-5 w-5' : 'h-8 w-8')} />
        <p className={clsx('font-medium', compact ? 'mt-1 text-sm' : 'mt-2')}>{busy ? 'Uploading…' : label}</p>
        <button type="button" className={clsx('btn btn-outline mt-2', compact ? 'btn-sm' : '')} onClick={() => input.current?.click()} disabled={busy}>Choose files</button>
        {!compact && <p className="mt-2 text-xs text-slate">PDF, JPG, PNG, HEIC, DOC or DOCX · up to {MAX_MB} MB each</p>}
        <input ref={input} type="file" multiple accept={ACCEPT} className="sr-only" onChange={(e) => { take(e.target.files); e.target.value = '' }} aria-label="Choose files to upload" />
      </div>
      {errors.length > 0 && <ul className="mt-2 space-y-1" role="alert">{errors.map((e) => <li key={e} className="text-sm text-bad">{e}</li>)}</ul>}
    </div>
  )
}

export function DocHeader({ d }) {
  return <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{d.name}</p><DocBadge s={d.status} /></div>
}

/** Bonus: in-portal message thread between client and the assigned attorneys. */
export function Thread({ matter, as, attorneyId }) {
  const s = useLF()
  const [text, setText] = useState('')
  const list = useRef(null)
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }) }, [matter.messages.length])
  const send = (e) => { e.preventDefault(); if (!text.trim()) return; s.sendMessage(matter.id, as, text.trim(), as === 'attorney' ? attorneyId : undefined); setText('') }
  return (
    <div className="flex flex-col">
      <ol ref={list} className="max-h-[420px] min-h-[160px] overflow-y-auto space-y-3 rounded-xl bg-mist/50 p-3" aria-live="polite">
        {matter.messages.length === 0 && <li className="py-10 text-center text-sm text-slate">No messages yet. {as === 'client' ? 'Ask your legal team a question here.' : 'Send the client a message.'}</li>}
        {matter.messages.map((m, i) => {
          const mine = m.from === as
          const a = m.attorneyId && attorneyById(m.attorneyId)
          return (
            <li key={i} className={clsx('flex gap-2', mine ? 'justify-end' : 'justify-start')}>
              {!mine && a && <Portrait a={a} className="h-8 w-8 shrink-0 mt-4" />}
              <div className={clsx('max-w-[80%]')}>
                <p className={clsx('mb-0.5 text-[11px] text-slate', mine && 'text-right')}>{m.from === 'client' ? matter.client : a?.name} · {ago(m.at)}</p>
                <p className={clsx('rounded-2xl px-3.5 py-2.5 text-[15px] leading-snug', mine ? 'bg-ink text-white rounded-br-md' : 'bg-paper border border-line rounded-bl-md')}>{m.text}</p>
              </div>
            </li>
          )
        })}
      </ol>
      <form onSubmit={send} className="mt-3 flex gap-2">
        <label htmlFor={`msg-${as}`} className="sr-only">Message</label>
        <input id={`msg-${as}`} className="field" value={text} onChange={(e) => setText(e.target.value)} placeholder={as === 'client' ? 'Write to your legal team' : `Reply to ${matter.client.split(' ')[0]}`} autoComplete="off" />
        <button className="btn btn-primary px-3.5" disabled={!text.trim()} aria-label="Send message"><Send className="h-4 w-4" /></button>
      </form>
      <p className="mt-1.5 text-xs text-slate">{as === 'client' ? 'Messages go to your assigned attorneys. For urgent matters, please call the office.' : 'The client sees this in their portal and gets a notification if they allowed messages.'}</p>
    </div>
  )
}
