import { useEffect, useRef, useState } from 'react'
import Photo from './Photo'

const SIZES = '(min-width: 880px) 440px, 82vw'

// The still photo shows first and stays if the video can't play. The video loads
// only once the page is ready, and never by itself for visitors who have asked
// for less movement or less data. Phones get a lighter copy.
export default function HeroVideo({ alt }) {
  const video = useRef(null)
  const [src, setSrc] = useState('')
  const [playing, setPlaying] = useState(false)
  const [shown, setShown] = useState(false) // stays on the paused frame

  const start = () => {
    setSrc((s) => s || (window.matchMedia('(min-width: 880px)').matches ? '/media/hero_table.mp4' : '/media/hero_table-s.mp4'))
  }
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData
    if (!calm) start()
  }, [])
  useEffect(() => { if (src) video.current?.play().catch(() => {}) }, [src])

  const toggle = () => {
    if (!src) { start(); return }
    const v = video.current
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  return (
    <div className="hero__table">
      <div className="hero__plate">
        <Photo priority src="/media/hero_table_poster.jpg" alt={alt} sizes={SIZES} />
        <video ref={video} src={src || undefined} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
          className={shown ? 'on' : ''} onPlaying={() => { setPlaying(true); setShown(true) }} onPause={() => setPlaying(false)} />
      </div>
      <button type="button" className="hero__toggle" onClick={toggle} aria-label={playing ? 'Pause video' : 'Play video'}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
          {playing ? <path d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" /> : <path d="M6 3l11 7-11 7z" />}
        </svg>
      </button>
    </div>
  )
}
