// File handling for the document portal (Module 4A.4). Files never leave the browser in this demo.
export const ACCEPT = '.pdf,.jpg,.jpeg,.png,.heic,.doc,.docx'
export const MAX_MB = 10
const OK_EXT = /\.(pdf|jpe?g|png|heic|docx?)$/i
const KEEP_BYTES = 300 * 1024 // small files keep a preview after a page reload; larger ones only for this session

const session = {} // file id -> object URL for this browser session
export const sessionUrl = (id) => session[id]

export function validate(file) {
  if (!OK_EXT.test(file.name)) return `${file.name}: only PDF, JPG, PNG, HEIC, DOC or DOCX files are accepted.`
  if (file.size > MAX_MB * 1024 * 1024) return `${file.name}: files must be ${MAX_MB} MB or smaller.`
  if (file.size === 0) return `${file.name}: this file is empty.`
  return null
}

/** Turns browser File objects into stored file records (with a preview where possible). */
export async function prepare(files) {
  const out = []
  for (const f of files) {
    const id = `F-${Math.random().toString(36).slice(2, 10)}`
    const rec = { id, name: f.name, size: f.size, type: f.type || guessType(f.name) }
    session[id] = URL.createObjectURL(f)
    if (f.size <= KEEP_BYTES && /^(image\/(png|jpe?g)|application\/pdf)$/.test(rec.type)) rec.dataUrl = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(null); r.readAsDataURL(f) })
    out.push(rec)
  }
  return out
}
const guessType = (n) => (/\.pdf$/i.test(n) ? 'application/pdf' : /\.png$/i.test(n) ? 'image/png' : /\.jpe?g$/i.test(n) ? 'image/jpeg' : 'application/octet-stream')
export const sizeText = (b) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)
export const urlFor = (f) => sessionUrl(f.id) || f.dataUrl || null

/** A real, minimal one-page PDF so sample files can be downloaded and opened. */
export function samplePdf(lines) {
  const esc = (t) => t.replace(/[\\()]/g, (c) => `\\${c}`)
  const body = ['BT', '/F1 20 Tf', '72 730 Td', `(${esc(lines[0])}) Tj`, '/F1 11 Tf', ...lines.slice(1).flatMap((l) => ['0 -22 Td', `(${esc(l)}) Tj`]), 'ET'].join('\n')
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${body.length} >>\nstream\n${body}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let pdf = '%PDF-1.4\n'
  const offs = objs.map((o, i) => { const at = pdf.length; pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; return at })
  const x = pdf.length
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`
  return new Blob([pdf], { type: 'application/pdf' })
}

export function download(f, matter, docName) {
  let href = urlFor(f), revoke = false
  let name = f.name
  if (!href) {
    href = URL.createObjectURL(samplePdf(['Sample document (fictional)', `Matter ${matter.id} · ${matter.client}`, `Checklist item: ${docName}`, `File name: ${f.name}`, 'Concept Demonstration: Sample Data Only.', 'This placeholder stands in for a client upload.']))
    revoke = true
    name = f.name.replace(/\.\w+$/, '') + '-sample.pdf'
  }
  const a = document.createElement('a'); a.href = href; a.download = name; a.click()
  if (revoke) setTimeout(() => URL.revokeObjectURL(href), 1500)
}
