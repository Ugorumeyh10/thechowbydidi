// Lightweight, dependency-free protections for the public form endpoints.
//
// NOTE: the rate limiter is in-memory and per-instance. On serverless it resets
// when an instance is recycled and isn't shared across instances — good enough to
// blunt casual abuse for a small site. For strong limits use Upstash Ratelimit
// (free tier) or a Postgres-backed counter later.

const HITS = new Map() // key -> [timestamps]

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for']
  if (fwd) return String(fwd).split(',')[0].trim()
  return req.socket?.remoteAddress || 'unknown'
}

const recent = (key, windowMs) => (HITS.get(key) || []).filter((t) => Date.now() - t < windowMs)

export function recordHit(key, { windowMs = 60_000 } = {}) {
  const now = Date.now()
  const arr = recent(key, windowMs)
  arr.push(now)
  HITS.set(key, arr)
  // Opportunistic cleanup so the map doesn't grow unbounded.
  if (HITS.size > 5000) {
    for (const [k, v] of HITS) {
      if (!v.length || now - v[v.length - 1] > 15 * 60_000) HITS.delete(k)
    }
  }
  return arr.length
}

export function isOverLimit(key, { max = 5, windowMs = 60_000 } = {}) {
  return recent(key, windowMs).length >= max
}

// Counts this request and returns true if the caller is now over the limit.
export function rateLimited(key, { max = 5, windowMs = 60_000 } = {}) {
  return recordHit(key, { windowMs }) > max
}

// Honeypot: a hidden field bots tend to fill. Real users leave it empty.
export function isBot(body, field = 'company') {
  return Boolean(body && body[field])
}

// Validate a file's real type by its magic bytes (not just the claimed MIME).
// `base64` is the raw base64 (no data: prefix). Returns the detected type or null.
export function detectFileType(base64) {
  let head
  try {
    head = Buffer.from(String(base64).slice(0, 32), 'base64')
  } catch {
    return null
  }
  const startsWith = (...bytes) => bytes.every((b, i) => head[i] === b)
  if (startsWith(0xff, 0xd8, 0xff)) return 'image/jpeg'
  if (startsWith(0x89, 0x50, 0x4e, 0x47)) return 'image/png'
  if (startsWith(0x25, 0x50, 0x44, 0x46)) return 'application/pdf' // %PDF
  // WEBP: "RIFF"...."WEBP"
  if (startsWith(0x52, 0x49, 0x46, 0x46) && head[8] === 0x57 && head[9] === 0x45 && head[10] === 0x42 && head[11] === 0x50) {
    return 'image/webp'
  }
  return null
}

// ── Cleaning visitor input ────────────────────────────────────────────────────
// One line of plain text: no control characters, trimmed, capped in length.
export function cleanLine(v, max = 120) {
  if (typeof v !== 'string' && typeof v !== 'number') return ''
  return String(v).replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim().slice(0, max)
}

// Multi-line text: keeps line breaks, drops other control characters.
export function cleanText(v, max = 4000) {
  if (typeof v !== 'string') return ''
  return v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max)
}

export function cleanEmail(v) {
  const s = cleanLine(v, 254)
  return /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(s) ? s : ''
}

export function escapeHtml(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ))
}

// Name used in emails to an address the visitor typed. Anything that looks like
// a link is dropped, so our mailbox can't be used to send strangers bad links.
export function greetingName(name) {
  return /[/\\@:]|\.\S/.test(name) ? 'there' : cleanLine(name, 60)
}

export function safeFileName(name, type, base = 'file') {
  const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' }[type] || 'bin'
  const stem = cleanLine(name, 80).replace(/\.[A-Za-z0-9]{1,5}$/, '').replace(/[^A-Za-z0-9 _-]+/g, '-').trim()
  return `${stem || base}.${ext}`
}

// Vercel rejects any request over 4.5 MB, and base64 adds a third.
export const MAX_FILE_BYTES = 3 * 1024 * 1024

// Checks an uploaded base64 file. Returns { base64, type } or { error, status }.
export function checkUpload(data, allowed) {
  const base64 = typeof data === 'string' ? data.split(',').pop() : ''
  if (!base64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) return { status: 400, error: 'That file could not be read' }
  if (Math.floor((base64.length * 3) / 4) > MAX_FILE_BYTES) return { status: 413, error: 'That file is too large (max 3 MB)' }
  const type = detectFileType(base64)
  if (!type || !allowed.includes(type)) return { status: 400, error: 'That file type is not accepted' }
  return { base64, type }
}

// Stops a spreadsheet from running a visitor's text as a formula.
export function csvCell(v) {
  if (v === null || v === undefined) return ''
  let s = v instanceof Date ? v.toISOString() : String(v)
  if (/^[=+\-@\t\r]/.test(s) && !/^\+?[\d\s()-]+$/.test(s)) s = `'${s}`
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

// ── Spam checks for the booking form ──────────────────────────────────────────
// These return a message the visitor can act on, never a silent drop, so a real
// customer who trips one can simply correct it or press send again.
const MIN_FILL_MS = 4000

export function badPhone(phone) {
  const d = String(phone).replace(/\D/g, '')
  if (d.length < 7 || d.length > 15 || /^(\d)\1+$/.test(d)) return true
  // US numbers 555-0100 to 555-0199 are reserved for fiction. Ten digits starting
  // with 7, 8 or 9 may be a Nigerian mobile without its 0, so those are allowed.
  return /^1\d{3}55501\d{2}$/.test(d) || /^[2-6]\d{2}55501\d{2}$/.test(d)
}

export function filledTooFast(elapsed) {
  return !(typeof elapsed === 'number' && elapsed >= MIN_FILL_MS)
}

// Today `pg` treats sslmode=require as "check the certificate", but its next major
// version won't. Asking for verify-full by name keeps the strict check.
export function strictSsl(url) {
  return String(url).replace(/([?&]sslmode=)(prefer|require|verify-ca)(?=&|$)/, '$1verify-full')
}
