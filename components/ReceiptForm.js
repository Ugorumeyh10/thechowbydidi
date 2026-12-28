import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { prepareUpload } from '../lib/upload'

const BANK = {
  name: process.env.NEXT_PUBLIC_BANK_NAME || 'First Bank',
  account: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME || 'Christopher Blessing',
  number: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NUMBER || '3114512287',
}

export default function ReceiptForm() {
  const [f, setF] = useState({ name: '', email: '', reference: '', amount: '', company: '' })
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState({ state: 'idle', msg: '' })
  const box = useRef(null)
  const fileInput = useRef(null)
  // Links to /book#pay land here with the section already open.
  useEffect(() => {
    const openIfLinked = () => {
      if (window.location.hash === '#pay' && box.current) box.current.open = true
    }
    openIfLinked()
    window.addEventListener('hashchange', openIfLinked)
    return () => window.removeEventListener('hashchange', openIfLinked)
  }, [])
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  const submit = async (ev) => {
    ev.preventDefault()
    if (status.state === 'loading') return
    if (!f.name || !file) { setStatus({ state: 'err', msg: 'Add your name and a receipt file.' }); return }
    setStatus({ state: 'loading', msg: 'Uploading…' })
    try {
      let ready
      try { ready = await prepareUpload(file) } catch (err) {
        setStatus({ state: 'err', msg: err.message }); return
      }
      const res = await fetch('/api/receipt', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, fileName: ready.name, fileData: ready.data }),
      })
      const j = await res.json().catch(() => ({}))
      if (res.status === 400 || res.status === 413) {
        setStatus({ state: 'err', msg: j.error || 'Please check your details.' }); return
      }
      if (!res.ok) throw new Error(j.error || 'Failed')
      setStatus({ state: 'ok', msg: `✓ Received — reference ${j.id}. We’ll verify within 24 hours.` })
      setF({ name: '', email: '', reference: '', amount: '', company: '' }); setFile(null)
      if (fileInput.current) fileInput.current.value = ''
    } catch {
      setStatus({ state: 'err', msg: 'Upload failed — please WhatsApp us the receipt.' })
    }
  }

  return (
    <details ref={box} className="card extra extra--card">
      <summary>Already have a quote? Pay your deposit <span>Bank transfer</span></summary>
      <form className="extra__body" onSubmit={submit} noValidate>
      <p className="lead">Send your deposit to the account below, then upload your receipt. We verify and confirm within 24 hours. (Card payment coming soon.)</p>

      <div className="bank">
        <div className="bank__cell"><div className="bank__k">Bank</div><div className="bank__v">{BANK.name}</div></div>
        <div className="bank__cell"><div className="bank__k">Account name</div><div className="bank__v">{BANK.account}</div></div>
        <div className="bank__cell" style={{ gridColumn: '1 / -1' }}><div className="bank__k">Account number</div><div className="bank__v" style={{ letterSpacing: 1 }}>{BANK.number}</div></div>
      </div>

      <div className="grid2">
        <div className="field"><label htmlFor="r-name">Your name</label><input id="r-name" autoComplete="name" required value={f.name} onChange={set('name')} placeholder="Full name" /></div>
        <div className="field"><label htmlFor="r-email">Email</label><input id="r-email" type="email" autoComplete="email" value={f.email} onChange={set('email')} placeholder="you@email.com" /></div>
        <div className="field"><label htmlFor="r-reference">Booking reference</label><input id="r-reference" value={f.reference} onChange={set('reference')} placeholder="ENQ-… (optional)" /></div>
        <div className="field"><label htmlFor="r-amount">Amount paid</label><input id="r-amount" value={f.amount} onChange={set('amount')} placeholder="e.g. ₦150,000" /></div>
      </div>
      <div className="field">
        <label htmlFor="r-file">Receipt (photo or PDF · PDF max 3 MB)</label>
        <input id="r-file" ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </div>
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.company} onChange={set('company')} />

      <button type="submit" className="btn" disabled={status.state === 'loading'}>
        {status.state === 'loading' ? 'Uploading…' : 'Upload receipt'}
      </button>
      <p role="status" className={`note ${status.state === 'ok' ? 'msg-ok' : status.state === 'err' ? 'msg-err' : ''}`}>{status.msg}</p>
      <p className="note">See <Link href="/privacy" className="link">how we use your details</Link>.</p>
      </form>
    </details>
  )
}
