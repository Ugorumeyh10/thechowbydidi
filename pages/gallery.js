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
          <p className="lead">Real events and real food, styled by Chef Blessing. Press play on the videos, or open the full clip on TikTok.</p>
        </div>
        <div className="wrap" style={{ paddingBottom: 'var(--gap)' }}>
          <div className="gallery">
            {GALLERY.map((g) => g.type === 'video' ? (
              <video key={g.src} src={g.src} poster={posterFor(g.poster)} aria-label={g.alt} controls playsInline muted loop preload="none" style={{ aspectRatio: '9 / 16', objectFit: 'cover' }} />
            ) : g.post ? (
              <a key={g.src} className="gallery__post" href={g.post} target="_blank" rel="noopener noreferrer" aria-label={`Watch on TikTok: ${g.alt}`}>
                <Photo src={g.src} alt="" sizes="(min-width: 880px) 370px, 48vw" />
                <span><svg aria-hidden="true" width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path d="M6 3l11 7-11 7z" /></svg>Watch on TikTok</span>
              </a>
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
