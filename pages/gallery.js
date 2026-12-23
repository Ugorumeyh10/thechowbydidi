import Layout from '../components/Layout'
import Invite from '../components/Invite'
import Photo, { posterFor } from '../components/Photo'
import Seo from '../components/Seo'
import { GALLERY } from '../lib/content'

export default function Gallery() {
  return (
    <>
      <Seo title="Gallery · Chowby Didi Haus" description="A look at Chowby Didi Haus — canapés, fruit tablescapes and styled grazing tables." />
      <Layout>
        <div className="wrap head">
          <h1 className="h1">Gallery</h1>
          <p className="lead">Real events and real food, styled by Chef Blessing. Press play on the videos.</p>
        </div>
        <div className="wrap" style={{ paddingBottom: 'var(--gap)' }}>
          <div className="gallery">
            {GALLERY.map((g) => g.type === 'video' ? (
              <video key={g.src} src={g.src} poster={posterFor(g.poster)} aria-label={g.alt} controls playsInline muted loop preload="none" style={{ aspectRatio: '9 / 16', objectFit: 'cover' }} />
            ) : (
              <Photo key={g.src} src={g.src} alt={g.alt} sizes="(min-width: 880px) 370px, 48vw" />
            ))}
          </div>
        </div>
        <Invite />
      </Layout>
    </>
  )
}
