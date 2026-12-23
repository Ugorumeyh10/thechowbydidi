import Link from 'next/link'

export default function Invite() {
  return (
    <section className="invite">
      <div className="wrap block invite__in">
        <div>
          <h2 className="h2">Tell us the date and how many are coming</h2>
          <p className="lead" style={{ marginTop: 14 }}>We’ll reply within 24 hours to confirm we’re free.</p>
        </div>
        <div className="invite__btns"><Link href="/book" className="btn btn--auto">Book your event</Link></div>
      </div>
    </section>
  )
}
