// POST /api/enquiry
// Receives booking form submissions, stores them, sends confirmation email.
// Also handles academy enrolments and gift-voucher requests via `type`.

import { saveEnquiry } from '../../lib/db'
import { sendMail, emailConfigured } from '../../lib/mailer'
import { notifyTeam } from '../../lib/notify'
import { randomBytes } from 'crypto'
import {
  getClientIp, rateLimited, isBot, cleanLine, cleanText, cleanEmail,
  escapeHtml as h, greetingName, checkUpload, safeFileName, badPhone, filledTooFast,
} from '../../lib/security'
import { SERVICE_OPTIONS } from '../../lib/content'

// Give email time to send on a cold start, and allow an inspiration photo.
export const config = { maxDuration: 30, api: { bodyParser: { sizeLimit: '4.4mb' } } }

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // Spam protection: honeypot + per-IP rate limit
  if (isBot(req.body)) {
    return res.status(200).json({ success: true, id: 'ENQ-ignored' }) // silently drop bots
  }
  if (rateLimited(`enquiry:${getClientIp(req)}`, { max: 5, windowMs: 60_000 })) {
    return res.status(429).json({ error: 'Too many requests. Please try again shortly.' })
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {}
  const type = body.type
  const name = cleanLine(body.name, 100)
  const phone = cleanLine(body.phone, 40)
  const email = cleanEmail(body.email)
  const service = cleanLine(body.service, 80)
  const date = cleanLine(body.date, 40)
  const guests = cleanLine(body.guests, 60)
  const budget = cleanLine(body.budget, 60)
  const notes = cleanText(body.notes)

  if (!name || !phone || !service) {
    return res.status(400).json({ error: 'Name, phone and service are required' })
  }
  if (badPhone(phone)) {
    return res.status(400).json({ error: 'Please check your phone number, so we can reach you' })
  }
  if (filledTooFast(body.elapsed)) {
    return res.status(400).json({ error: 'Please wait a few seconds, then press send again. If this keeps showing, refresh the page or book on WhatsApp.' })
  }
  if (!SERVICE_OPTIONS.includes(service)) {
    return res.status(400).json({ error: 'Please choose a service from the list' })
  }
  if (body.email && !email) {
    return res.status(400).json({ error: 'Please check your email address' })
  }

  // Optional inspiration photo (base64) → emailed to Didi as an attachment.
  let inspirationAttachment
  if (body.inspirationData) {
    const file = checkUpload(body.inspirationData, ['image/jpeg', 'image/png', 'image/webp'])
    if (file.error) return res.status(file.status).json({ error: file.error })
    inspirationAttachment = [{ filename: safeFileName(body.inspirationName, file.type, 'inspiration'), content: file.base64 }]
  }

  const kind = ['enquiry', 'academy', 'voucher'].includes(type) ? type : 'enquiry'
  const prefix = kind === 'academy' ? 'ACA' : kind === 'voucher' ? 'GVC' : 'ENQ'

  const enquiryData = {
    id: `${prefix}-${randomBytes(5).toString('hex').toUpperCase()}`,
    timestamp: new Date().toISOString(),
    type: kind,
    name,
    email,
    phone,
    service,
    date: date || 'TBD',
    guests: guests || 'Not specified',
    budget: budget || 'Not specified',
    notes,
    status: 'new'
  }

  try {
    // ── Persist the enquiry (Postgres if DATABASE_URL set, else local file)
    await saveEnquiry(enquiryData)

    // ── Alert the team (Slack / WhatsApp Cloud API — no-op if unconfigured)
    await notifyTeam(`🍽️ New ${kind} — ${name} · ${service} · ${phone}${email ? ' · ' + email : ''} (ref ${enquiryData.id})`)

    // ── Email notifications (best-effort — must NEVER fail the booking)
    try {
    if (emailConfigured()) {
      // Notify Didi
      await sendMail({
        to: process.env.DIDI_EMAIL || 'chef@chowbydidihaus.com',
        subject: `New Enquiry: ${service} — ${name}`,
        html: `
          <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;padding:32px;background:#f7f4f0;color:#1a1a1a;">
            <h1 style="font-style:italic;color:#e24b4a;margin-bottom:4px;">Chowby Didi Haus</h1>
            <p style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:rgba(226,75,74,0.5);margin-bottom:32px;">New Booking Enquiry</p>
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:10px 0;border-bottom:1px solid #e8e4df;font-weight:600;width:140px;">Reference</td><td style="padding:10px 0;border-bottom:1px solid #e8e4df;">${enquiryData.id}</td></tr>
              <tr><td style="padding:10px 0;border-bottom:1px solid #e8e4df;font-weight:600;">Name</td><td style="padding:10px 0;border-bottom:1px solid #e8e4df;">${h(name)}</td></tr>
              <tr><td style="padding:10px 0;border-bottom:1px solid #e8e4df;font-weight:600;">Phone/WhatsApp</td><td style="padding:10px 0;border-bottom:1px solid #e8e4df;">${h(phone)}</td></tr>
              <tr><td style="padding:10px 0;border-bottom:1px solid #e8e4df;font-weight:600;">Service</td><td style="padding:10px 0;border-bottom:1px solid #e8e4df;color:#e24b4a;font-weight:600;">${h(service)}</td></tr>
              <tr><td style="padding:10px 0;border-bottom:1px solid #e8e4df;font-weight:600;">Event Date</td><td style="padding:10px 0;border-bottom:1px solid #e8e4df;">${h(enquiryData.date)}</td></tr>
              <tr><td style="padding:10px 0;border-bottom:1px solid #e8e4df;font-weight:600;">Guest Count</td><td style="padding:10px 0;border-bottom:1px solid #e8e4df;">${h(enquiryData.guests)}</td></tr>
              <tr><td style="padding:10px 0;border-bottom:1px solid #e8e4df;font-weight:600;">Budget</td><td style="padding:10px 0;border-bottom:1px solid #e8e4df;">${h(enquiryData.budget)}</td></tr>
              <tr><td style="padding:10px 0;font-weight:600;vertical-align:top;">Notes</td><td style="padding:10px 0;">${h(notes || '—').replace(/\n/g, '<br>')}</td></tr>
            </table>
            <div style="margin-top:32px;padding:16px;background:#e24b4a;text-align:center;">
              <p style="color:white;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin:0;">Reply within 24 hours to confirm availability</p>
            </div>
          </div>
        `,
        attachments: inspirationAttachment,
      })

      // Send confirmation to client — only if they gave us an email address.
      if (email) {
      await sendMail({
        to: email,
        subject: `We received your enquiry — ${enquiryData.id}`,
        html: `
          <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;padding:32px;background:#f7f4f0;color:#1a1a1a;">
            <h1 style="font-style:italic;color:#e24b4a;margin-bottom:4px;">Chowby Didi Haus</h1>
            <p style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:rgba(226,75,74,0.5);margin-bottom:32px;">Made to Hit Different</p>
            <p>Dear ${h(greetingName(name))},</p>
            <p style="line-height:1.8;color:rgba(26,26,26,0.65);margin:16px 0;">Thank you for your enquiry. We've received your request for <strong>${h(service)}</strong> and will be in touch within 24 hours to confirm availability and discuss next steps.</p>
            <p style="line-height:1.8;color:rgba(26,26,26,0.65);">Your reference number is <strong>${enquiryData.id}</strong> — please keep this for your records.</p>
            <p style="line-height:1.8;color:rgba(26,26,26,0.65);margin-top:16px;font-style:italic;">With love,<br/>Chef Didi &amp; the Chowby Didi Haus team</p>
          </div>
        `
      })
      }
    }
    } catch (mailErr) {
      console.error('Email send failed (enquiry was saved):', mailErr?.message)
    }

    return res.status(200).json({
      success: true,
      id: enquiryData.id,
      message: 'Enquiry received. We will contact you within 24 hours.'
    })

  } catch (error) {
    console.error('Enquiry handler error:', error)
    return res.status(500).json({ error: 'Failed to process enquiry. Please WhatsApp us directly.' })
  }
}
