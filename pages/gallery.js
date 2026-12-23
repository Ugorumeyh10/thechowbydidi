import Layout from '../components/Layout'
import Photo, { posterFor } from '../components/Photo'
import Seo from '../components/Seo'
import { GALLERY } from '../lib/content'

export default function Gallery() {
  return (
    <>
      <Seo title="Gallery · Chowby Didi Haus" description="A look at Chowby Didi Haus — canapés, fruit tablescapes and styled grazing tables." />
      <Layout>
        <div className="page">
          <div className="center">
            <div className="eyebrow">Our Work</div>
            <h1 className="h1">Gallery</h1>
            <div className="rule" style={{ margin: '0 auto 8px' }} />
            <p className="lead" style={{ maxWidth: 560, margin: '0 auto' }}>Real events, real spreads — styled by Chef Blessing.</p>
          </div>

          <div className="gallery section">
            {GALLERY.map((g, i) =>
              g.type === 'video' ? (
                <video key={i} src={g.src} poster={posterFor(g.poster)} aria-label={g.alt || 'Event video'} controls playsInline muted loop preload="none" />
              ) : (
                <Photo key={i} src={g.src} alt={g.alt} sizes="(min-width: 880px) 360px, 50vw" />
              )
            )}
          </div>
        </div>
      </Layout>
    </>
  )
}
