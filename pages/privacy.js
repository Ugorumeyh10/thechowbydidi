import Layout from '../components/Layout'
import Seo from '../components/Seo'

const EMAIL = 'Chowbydidi@gmail.com'
const PARTS = [
  ['What we collect', [
    'Booking form: your name, phone number, service, and anything else you choose to add, such as your email, event date, guest count, budget, notes and an inspiration photo.',
    'Payment receipts: your name, the receipt you upload, and your email, booking reference and amount if you add them.',
    'Mailing list: your email address.',
  ]],
  ['Why we use it', [
    'To reply to you, prepare your quote, plan your event and confirm your payment.',
    'To send news about e-books and classes, only if you joined the list.',
    'To protect our forms from spam. For this we briefly check your internet address.',
  ]],
  ['Who handles it', [
    'The Chowby Didi Haus team.',
    'The companies that run our website, database and email for us. Some of them may store information outside Nigeria.',
    'WhatsApp, if you choose to message us there.',
    'We don’t sell your information.',
  ]],
  ['Your choices', [
    'You can ask to see, correct or delete your information, or to leave the mailing list.',
    'We keep booking and payment records for as long as we need them for your event and our accounts.',
    'If you’re unhappy with how we handle your information, you can complain to the Nigeria Data Protection Commission.',
  ]],
]

export default function Privacy() {
  return (
    <>
      <Seo title="Privacy · Chowby Didi Haus" description="What Chowby Didi Haus does with the details you send through our website, and how to have them corrected or deleted." />
      <Layout>
        <div className="wrap head">
          <h1 className="h1">Privacy</h1>
          <p className="lead">What happens to the details you send us through this website.</p>
        </div>
        <div className="wrap" style={{ paddingBottom: 'var(--gap)' }}>
          {PARTS.map(([title, items]) => (
            <section key={title} style={{ maxWidth: 760, marginBottom: 48 }}>
              <h2 className="h3">{title}</h2>
              <ul className="ticks" style={{ marginTop: 14 }}>{items.map((t) => <li key={t}>{t}</li>)}</ul>
            </section>
          ))}
          <p className="lead">For any of this, email <a className="link" href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
        </div>
      </Layout>
    </>
  )
}
