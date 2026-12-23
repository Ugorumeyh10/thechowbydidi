import Link from 'next/link'
import Layout from '../components/Layout'
import Photo, { posterFor } from '../components/Photo'
import Seo from '../components/Seo'
import { SERVICES, naira } from '../lib/content'

export default function Services() {
  return (
    <>
      <Seo title="Services · Chowby Didi Haus" description="Canapés & cocktail catering, private dining, event setup & tablescape, and celebration boxes by Chowby Didi Haus." />
      <Layout>
        <div className="page">
          <div className="center">
            <div className="eyebrow">What We Do</div>
            <h1 className="h1">Services</h1>
            <div className="rule" style={{ margin: '0 auto 8px' }} />
            <p className="lead" style={{ maxWidth: 600, margin: '0 auto' }}>From intimate dinners to 500-guest celebrations — every service styled like art.</p>
          </div>

          {/* Featured tablescape showreel */}
          <section className="section">
            <div className="hero" style={{ borderRadius: 22 }}>
              <video className="hero__media" style={{ height: 'clamp(300px, 52vh, 460px)' }}
                src="/media/video7.mp4" poster={posterFor('/media/video7_poster.jpg')} aria-label="Styled tablescape" autoPlay muted loop playsInline preload="metadata" />
              <div className="hero__overlay">
                <div className="eyebrow">Tablescape Styling</div>
                <h2 className="hero__title" style={{ fontSize: 'clamp(26px, 6vw, 42px)' }}>Styled to hit different</h2>
                <p className="hero__sub">Signature tablescapes — tiered displays, fresh fruit, floral accents, ambient lighting and bespoke menu cards.</p>
              </div>
            </div>
          </section>

          <section className="tiles section">
            {SERVICES.map((s) => (
              <div key={s.name} className="card tile">
                <Photo className="tile__img" src={s.img} alt={s.name} sizes="(min-width: 880px) 360px, 100vw" />
                <div className="tile__body">
                  <h3 className="tile__title">{s.name}</h3>
                  <div className="tile__price">From {naira(s.from)}</div>
                  <p className="tile__desc">{s.desc}</p>
                  <Link href={`/book?service=${encodeURIComponent(s.name)}`} className="btn" style={{ marginTop: 14 }}>Book this</Link>
                </div>
              </div>
            ))}
          </section>

          <section className="section card" style={{ padding: 22 }}>
            <h2 className="h2">Also available</h2>
            <p className="lead">Didi Academy courses & 1-on-1 chef consulting — see <Link href="/academy" style={{ color: 'var(--crimson)' }}>Academy</Link>. A non-refundable 50% deposit secures your date.</p>
          </section>
        </div>
      </Layout>
    </>
  )
}
