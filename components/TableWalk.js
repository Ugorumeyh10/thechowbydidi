import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { waLink } from './Layout'

// The camera moves along a real Chowby table as the visitor scrolls. The picture
// keeps its upright shape and each stop names the dish it is showing. `frame` is the
// picture for that stop; `high` puts the words at the top on phones, clear of the dish.
const LAST = 63
const STOPS = [
  { frame: 3, high: true, name: 'Whole fish', text: 'Under chopped tomato and herbs, ringed with potatoes and citrus.' },
  { frame: 27, name: 'Rigatoni and meatballs', text: 'In tomato sauce, finished with grated cheese and rocket.' },
  { frame: 42, name: 'Berry pastry', text: 'Golden, dusted with sugar and tied with a red ribbon.' },
  { frame: 54, name: 'Sliced beef', text: 'Served pink on a bed of chopped greens.' },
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
  const [at, setAt] = useState(0)

  useEffect(() => {
    const cv = canvas.current
    const ctx = cv.getContext('2d')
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

    // How far through the section decides the stop, and the picture between stops.
    // The curve lingers on each dish and moves faster in between.
    const target = () => {
      const r = root.current.getBoundingClientRect()
      const room = r.height - cv.closest('.walk__stage').offsetHeight
      const pos = Math.min(1, Math.max(0, -r.top / room)) * (KEYS.length - 1)
      const near = Math.round(pos)
      setAt(near)
      if (stills) return KEYS[near]
      const i = Math.min(Math.floor(pos), KEYS.length - 2)
      const f = pos - i
      return KEYS[i] + f * f * (3 - 2 * f) * (KEYS[i + 1] - KEYS[i])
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

  const show = (i, high) => `walk__words${high ? ' walk__words--high' : ''}${at === i ? ' on' : ''}`
  return (
    <section className="walk" ref={root}>
      <div className={`walk__stage ${at < 2 ? 'walk__stage--high' : ''}`}>
        <div className="walk__view">
        <picture>
          <source media="(min-width: 880px)" srcSet={url('l', 0)} />
          <img src={url('s', 0)} fetchPriority="high" alt="A Chowby Didi Haus table with whole fish, rigatoni and meatballs, a berry pastry and sliced beef" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        </div>
        <div className="wrap walk__in">
          <div className={show(0, true)}>
            <h1 className="display">Made to hit different</h1>
            <p className="lead">Canapés, private dining and styled event tables, by Chef Blessing in Lagos.</p>
            <div className="walk__btns">
              <Link href="/book" className="btn btn--auto">Book your event</Link>
              <a href={waLink('Hi Chowby Didi Haus! I found you on your website (Home page) and would like to enquire.')} className="btn btn--ghost btn--auto" target="_blank" rel="noopener">Ask on WhatsApp</a>
            </div>
          </div>
          {STOPS.map((s, i) => (
            <div key={s.name} className={show(i + 1, s.high)}>
              <h2 className="h1">{s.name}</h2>
              <p className="lead">{s.text}</p>
            </div>
          ))}
          <div className={show(STOPS.length + 1)}>
            <h2 className="h1">What should we put on yours?</h2>
            <div className="walk__btns"><Link href="/book" className="btn btn--auto">Book your event</Link></div>
          </div>
        </div>
      </div>
    </section>
  )
}
