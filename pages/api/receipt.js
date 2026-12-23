// POST /api/receipt
// Receives a bank-transfer payment receipt (image/PDF as base64), stores it,
// emails it to Didi, and confirms to the customer.

import { saveReceipt } from '../../lib/db'
import { sendMail, emailConfigured } from '../../lib/mailer'
import { notifyTeam } from '../../lib/notify'
import { randomBytes } from 'crypto'
import {
  getClientIp, rateLimited, isBot, cleanLine, cleanEmail,
  escapeHtml as h, greetingName, checkUpload, safeFileName,
} from '../../lib/security'

// Receipts (photos/PDFs) can exceed Next's default 1mb body limit.
export const config = {
  api: { bodyParser: { sizeLimit: '4.4mb' } },
  maxDuration: 30,
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // Spam protection: honeypot + per-IP rate limit
  if (isBot(req.body)) {
    return res.status(200).json({ success: true, id: 'RCP-ignored' })
  }
  if (rateLimited(`receipt:${getClientIp(req)}`, { max: 5, windowMs: 60_000 })) {
    return res.status(429).json({ error: 'Too many requests. Please try again shortly.' })
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {}
  const name = cleanLine(body.name, 100)
  const email = cleanEmail(body.email)
  const reference = cleanLine(body.reference, 40)
  const amount = cleanLine(body.amount, 40)

  if (!name || !body.fileData) {
    return res.status(400).json({ error: 'Name and a receipt file are required' })
  }
  if (body.email && !email) {
    return res.status(400).json({ error: 'Please check your email address' })
  }

  // Checks size and the actual file content — the claimed type isn't trusted.
  const file = checkUpload(body.fileData, ALLOWED_TYPES)
  if (file.error) return res.status(file.status).json({ error: file.error })

  const receipt = {
    id: `RCP-${randomBytes(5).toString('hex').toUpperCase()}`,
    timestamp: new Date().toISOString(),
    name,
    email,
    reference,
    amount,
    fileName: safeFileName(body.fileName, file.type, 'receipt'),
    fileType: file.type,
    fileData: file.base64,
    status: 'pending',
  }
  // Only a well-formed reference is repeated in the customer's email.
  const knownRef = /^(ENQ|ACA|GVC)-[A-Z0-9]+$/i.test(reference) ? reference : ''

  try {
    await saveReceipt(receipt)

    // ── Alert the team (Slack / WhatsApp Cloud API — no-op if unconfigured)
    await notifyTeam(`💸 New payment receipt — ${name}${amount ? ' · ' + amount : ''}${reference ? ' · ref ' + reference : ''} (${receipt.id})`)

    // Email is best-effort — must NEVER fail the receipt upload.
    try {
    if (emailConfigured()) {
      // Notify Didi with the receipt attached
      await sendMail({
        to: process.env.DIDI_EMAIL || 'chef@chowbydidihaus.com',
        subject: `Payment receipt: ${receipt.amount || 'transfer'} — ${name}`,
        html: `
          <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;padding:32px;background:#f7f4f0;color:#1a1a1a;">
            <h1 style="font-style:italic;color:#e24b4a;margin-bottom:4px;">Chowby Didi Haus</h1>
            <p style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:rgba(226,75,74,0.5);margin-bottom:32px;">New Payment Receipt</p>
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:10px 0;border-bottom:1px solid #e8e4df;font-weight:600;width:140px;">Receipt ID</td><td style="padding:10px 0;border-bottom:1px solid #e8e4df;">${receipt.id}</td></tr>
              <tr><td style="padding:10px 0;border-bottom:1px solid #e8e4df;font-weight:600;">Name</td><td style="padding:10px 0;border-bottom:1px solid #e8e4df;">${h(name)}</td></tr>
              <tr><td style="padding:10px 0;border-bottom:1px solid #e8e4df;font-weight:600;">Booking Ref</td><td style="padding:10px 0;border-bottom:1px solid #e8e4df;">${h(receipt.reference || '—')}</td></tr>
              <tr><td style="padding:10px 0;border-bottom:1px solid #e8e4df;font-weight:600;">Amount</td><td style="padding:10px 0;border-bottom:1px solid #e8e4df;color:#e24b4a;font-weight:600;">${h(receipt.amount || '—')}</td></tr>
              <tr><td style="padding:10px 0;font-weight:600;">Email</td><td style="padding:10px 0;">${h(receipt.email || '—')}</td></tr>
            </table>
            <p style="margin-top:24px;color:rgba(26,26,26,0.65);">The receipt file is attached. Confirm the transfer before securing the date.</p>
          </div>
        `,
        attachments: [{ filename: receipt.fileName, content: receipt.fileData }],
      })

      // Confirm to the customer if they gave an email
      if (receipt.email) {
        await sendMail({
          to: receipt.email,
          subject: `We received your payment receipt — ${receipt.id}`,
          html: `
            <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;padding:32px;background:#f7f4f0;color:#1a1a1a;">
              <h1 style="font-style:italic;color:#e24b4a;margin-bottom:4px;">Chowby Didi Haus</h1>
              <p style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:rgba(226,75,74,0.5);margin-bottom:32px;">Made to Hit Different</p>
              <p>Dear ${h(greetingName(name))},</p>
              <p style="line-height:1.8;color:rgba(26,26,26,0.65);margin:16px 0;">Thank you — we've received your payment receipt${knownRef ? ` for booking <strong>${knownRef}</strong>` : ''}. Our team will verify the transfer and confirm your booking within 24 hours.</p>
              <p style="line-height:1.8;color:rgba(26,26,26,0.65);">Your receipt reference is <strong>${receipt.id}</strong>.</p>
              <p style="line-height:1.8;color:rgba(26,26,26,0.65);margin-top:16px;font-style:italic;">With love,<br/>Chef Didi &amp; the Chowby Didi Haus team</p>
            </div>
          `,
        })
      }
    }
    } catch (mailErr) {
      console.error('Email send failed (receipt was saved):', mailErr?.message)
    }

    return res.status(200).json({
      success: true,
      id: receipt.id,
      message: 'Receipt received. We will verify and confirm within 24 hours.',
    })
  } catch (error) {
    console.error('Receipt handler error:', error)
    return res.status(500).json({ error: 'Failed to upload receipt. Please WhatsApp us directly.' })
  }
}
