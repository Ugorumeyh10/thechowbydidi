import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { waLink } from './Layout'

// The video fills the right side on wide screens (cut square, following each dish)
// and the whole screen on phones (upright, as filmed).
// The first picture shows until it is ready. It never starts by itself for
// visitors who have asked for less movement or less data.
export default function HeroVideo() {
  const section = useRef(null)
  const video = useRef(null)
  const [src, setSrc] = useState('')
  const [playing, setPlaying] = useState(false)
  const [shown, setShown] = useState(false) // stays on the paused picture

  const start = () => setSrc((s) => s || (window.matchMedia('(min-width: 880px)').matches ? '/media/hero.mp4' : '/media/hero-s.mp4'))
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData
    if (calm || !section.current) return
    // It sits below the first screen, so it loads only once it is scrolled into view.
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start() } }, { threshold: 0.15 })
    io.observe(section.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => { if (src) video.current?.play().catch(() => {}) }, [src])

  const toggle = () => {
    if (!src) { start(); return }
    if (video.current.paused) video.current.play().catch(() => {})
    else video.current.pause()
  }

  return (
    <section className="hero" ref={section}>
      <div className="wrap hero__in">
        <div className="hero__words">
          <h2 className="display">Made to hit different</h2>
          <p className="lead">Canapés, private dining and styled event tables, by Chef Blessing in Lagos.</p>
          <div className="hero__btns">
            <Link href="/book" className="btn btn--auto">Book your event</Link>
            <a href={waLink('Hi Chowby Didi Haus! I found you on your website (Home page) and would like to enquire.')} className="btn btn--ghost btn--auto" target="_blank" rel="noopener">Ask on WhatsApp</a>
          </div>
        </div>
        <div className="hero__video">
          <picture>
            <source media="(min-width: 880px)" srcSet="/media/hero.webp" />
            <img src="/media/hero-s.webp" width="720" height="1280" loading="lazy" alt="A Chowby Didi Haus table with whole fish, rigatoni and meatballs, a berry pastry and sliced beef" />
          </picture>
          <video ref={video} src={src || undefined} className={shown ? 'on' : ''} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
            onPlaying={() => { setPlaying(true); setShown(true) }} onPause={() => setPlaying(false)} />
          <button type="button" className="hero__toggle" onClick={toggle} aria-label={playing ? 'Pause video' : 'Play video'}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
              {playing ? <path d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" /> : <path d="M6 3l11 7-11 7z" />}
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}
