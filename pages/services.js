import Link from 'next/link'
import Layout from '../components/Layout'
import Invite from '../components/Invite'
import Photo, { posterFor } from '../components/Photo'
import Seo from '../components/Seo'
import { SERVICES, naira } from '../lib/content'

export default function Services() {
  return (
    <>
      <Seo title="Services · Chowby Didi Haus" description="Canapés & cocktail catering, private dining, event setup & tablescape, and celebration boxes by Chowby Didi Haus." />
      <Layout>
        <div className="wrap head">
          <h1 className="h1">Services</h1>
          <p className="lead">From a dinner for two to a celebration for 500. A 50% deposit holds your date and is non-refundable.</p>
        </div>
        <div className="wrap" style={{ paddingBottom: 'var(--gap)' }}>
          <div className="dishes" style={{ marginTop: 0 }}>
            {SERVICES.map((s, i) => (
              <article key={s.name} className={`dish dish--${s.shape}`}>
                <Photo priority={i === 0} src={s.img} alt="" sizes="(min-width: 720px) 500px, 90vw" />
                <h2 className="h3">{s.name}</h2>
                <p className="price"><span>From</span> {naira(s.from)}</p>
                <p>{s.desc}</p>
                <Link href={`/book?service=${encodeURIComponent(s.name)}`} className="btn btn--auto btn--small" aria-label={`Book ${s.name}`}>Book this</Link>
              </article>
            ))}
          </div>
        </div>
        <section className="evening">
          <div className="wrap block evening__in">
            <div>
              <h2 className="h2">See a table come together</h2>
              <p className="lead">An evening spread with lilies, candles and copper heat lamps.</p>
              <Link href="/gallery" className="link">More in the gallery</Link>
            </div>
            <video src="/media/video7.mp4" poster={posterFor('/media/video7_poster.jpg')} aria-label="Video of a styled evening table" controls muted loop playsInline preload="none" style={{ width: '100%', maxWidth: 420, margin: '0 auto', aspectRatio: '9 / 16' }} />
          </div>
        </section>
        <Invite />
      </Layout>
    </>
  )
}
