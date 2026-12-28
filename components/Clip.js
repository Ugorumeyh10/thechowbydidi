import { useEffect, useRef, useState } from 'react'

// A short silent video that plays while it is on screen. It never starts by
// itself for visitors who have asked for less movement or less data.
export default function Clip({ src, poster, label }) {
  const video = useRef(null)
  const stopped = useRef(false) // paused by the visitor, so leave it alone
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const v = video.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause()
      else if (!stopped.current) v.play().catch(() => {})
    }, { threshold: 0.3 })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  const toggle = () => {
    const v = video.current
    stopped.current = !v.paused
    if (v.paused) v.play().catch(() => {}); else v.pause()
  }

  return (
    <div className="clip">
      <video ref={video} src={src} poster={poster} aria-label={label} muted loop playsInline preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" onClick={toggle} aria-label={playing ? 'Pause video' : 'Play video'}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
          {playing ? <path d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" /> : <path d="M6 3l11 7-11 7z" />}
        </svg>
      </button>
    </div>
  )
}
