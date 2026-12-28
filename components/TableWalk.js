import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { waLink } from './Layout'

// The camera moves along a real Chowby table as the visitor scrolls. Each stop
// names the dish the plate is showing. `frame` is the picture for that stop.
const LAST = 71
const STOPS = [
  { frame: 4, name: 'Whole fish', text: 'Under chopped tomato and herbs, ringed with potatoes and citrus.' },
  { frame: 30, name: 'Rigatoni and meatballs', text: 'In tomato sauce, finished with grated cheese and rocket.' },
  { frame: 43, name: 'Berry pastry', text: 'Golden, dusted with sugar and tied with a red ribbon.' },
  { frame: 57, name: 'Sliced beef', text: 'Served pink on a bed of chopped greens.' },
]
const KEYS = [0, ...STOPS.map((s) => s.frame), LAST]
const url = (size, i) => `/media/walk/${size}-${String(i).padStart(2, '0')}.webp`

// Rough pass first, so a fast scroll always has something close to show.
const loadOrder = () => {
  const seen = new Set(KEYS)
  for (const step of [8, 4, 2, 1]) for (let i = 0; i <= LAST; i += step) seen.add(i)
  return [...seen]
}

export default function TableWalk() {
  const root = useRef(null)
  const canvas = useRef(null)

  useEffect(() => {
    const cv = canvas.current
    const ctx = cv.getContext('2d')
    const stops = [...root.current.querySelectorAll('[data-stop]')]
    const wide = window.matchMedia('(min-width: 880px)')
    // Less movement or less data: one still per dish, no in-between pictures.
    const stills = window.matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(navigator.connection?.saveData)
    const size = wide.matches ? 'l' : 's'
    const images = []
    let stopped = false
    let raf = 0
    let now = 0
    let drawn = -1

    const draw = () => {
      let best = -1
      images.forEach((_, i) => { if (best < 0 || Math.abs(i - now) < Math.abs(best - now)) best = i })
      if (best < 0 || best === drawn) return
      const img = images[best]
      if (cv.width !== img.naturalWidth) { cv.width = img.naturalWidth; cv.height = img.naturalHeight }
      ctx.drawImage(img, 0, 0)
      drawn = best
    }

    // Where the visitor is between two stops decides which picture shows.
    const target = () => {
      const eye = window.innerHeight * (wide.matches ? 0.5 : 0.77)
      const at = stops.map((el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2 - eye })
      if (at[0] >= 0) return KEYS[0]
      for (let i = 1; i < at.length; i++) {
        if (at[i] >= 0) {
          const part = -at[i - 1] / (at[i] - at[i - 1])
          return stills ? KEYS[part < 0.5 ? i - 1 : i] : KEYS[i - 1] + part * (KEYS[i] - KEYS[i - 1])
        }
      }
      return LAST
    }
    const tick = () => {
      raf = 0
      const to = target()
      now = stills || Math.abs(to - now) < 0.3 ? to : now + (to - now) * 0.22
      draw()
      if (now !== to) wake()
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick) }

    const load = async () => {
      const queue = stills ? [...KEYS] : loadOrder()
      const worker = async () => {
        while (queue.length && !stopped) {
          const i = queue.shift()
          const img = new Image()
          img.src = url(size, i)
          try { await img.decode() } catch { continue }
          images[i] = img
          wake()
        }
      }
      await Promise.all(Array.from({ length: 4 }, worker))
    }
    // The rest of the page comes first.
    if (document.readyState === 'complete') load()
    else window.addEventListener('load', load, { once: true })
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      window.removeEventListener('load', load)
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
    }
  }, [])

  return (
    <section className="walk" ref={root}>
      <div className="wrap walk__in">
        <div className="walk__intro" data-stop>
          <h1 className="display">Made to hit different</h1>
          <p className="lead">Canapés, private dining and styled event tables, by Chef Blessing in Lagos.</p>
          <div className="walk__btns">
            <Link href="/book" className="btn btn--auto">Book your event</Link>
            <a href={waLink('Hi Chowby Didi Haus! I found you on your website (Home page) and would like to enquire.')} className="btn btn--ghost btn--auto" target="_blank" rel="noopener">Ask on WhatsApp</a>
          </div>
        </div>
        <div className="walk__stage">
          <div className="walk__plate">
            <img src={url('l', 0)} srcSet={`${url('s', 0)} 420w, ${url('l', 0)} 640w`} sizes="(min-width: 880px) 480px, 80vw" width="640" height="853"
              fetchPriority="high" alt="A Chowby Didi Haus table with whole fish, rigatoni and meatballs, a berry pastry and sliced beef" />
            <canvas ref={canvas} aria-hidden="true" />
          </div>
        </div>
        <div className="walk__stops">
          {STOPS.map((s) => (
            <div key={s.name} className="walk__stop" data-stop>
              <h2 className="h2">{s.name}</h2>
              <p className="lead">{s.text}</p>
            </div>
          ))}
          <div className="walk__stop" data-stop>
            <h2 className="h2">What should we put on yours?</h2>
            <div className="walk__btns"><Link href="/book" className="btn btn--auto">Book your event</Link></div>
          </div>
        </div>
      </div>
    </section>
  )
}
