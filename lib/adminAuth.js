// Shared bearer-token guard for /api/admin/* routes.
// Returns true if the request is authorised; otherwise writes the error response
// and returns false (caller should stop).
//
// The token is accepted ONLY in the Authorization header. Never put it in a URL:
// URLs end up in browser history, server logs and Referer headers.

import { createHash, timingSafeEqual } from 'crypto'
import { getClientIp, isOverLimit, recordHit } from './security.js'

const digest = (s) => createHash('sha256').update(String(s)).digest()
const LIMIT = { max: 10, windowMs: 15 * 60_000 }

export function requireAdmin(req, res) {
  const token = process.env.ADMIN_TOKEN
  if (!token) {
    res.status(500).json({ error: 'ADMIN_TOKEN is not configured' })
    return false
  }
  const key = `admin-fail:${getClientIp(req)}`
  if (isOverLimit(key, LIMIT)) {
    res.status(429).json({ error: 'Too many failed attempts. Try again in 15 minutes.' })
    return false
  }
  const auth = req.headers.authorization || ''
  const provided = auth.startsWith('Bearer ') ? auth.slice(7) : ''
  // Constant-time comparison, so response timing reveals nothing.
  if (!provided || !timingSafeEqual(digest(provided), digest(token))) {
    if (provided) recordHit(key, LIMIT)
    res.status(401).json({ error: 'Unauthorized' })
    return false
  }
  return true
}
