import { useCallback, useEffect, useRef, useState } from 'react'
import { canToss, toss } from '../lib/toss'

const pic = (name) => `/media/dishes/${name}.webp`
const load = (src) => { const img = new Image(); img.src = src; return img.decode().then(() => img) }

// Sits over the hero plate. Plays once when a pasta dish arrives, and again from
// its button. Visitors who ask for less movement or less data just see the dish.
export default function PastaToss({ id, stage, first }) {
  const canvas = useRef(null)
  const stop = useRef(null)
  const [sheet, setSheet] = useState(null) // { id, img }
  const [busy, setBusy] = useState(false)
  const can = canToss(id)

  const finish = useCallback(() => {
    stop.current?.(); stop.current = null
    const c = canvas.current
    c?.getContext('2d').clearRect(0, 0, c.width, c.height)
    if (stage.current) delete stage.current.dataset.toss
    setBusy(false)
  }, [stage])

  const play = useCallback((img) => {
    const plate = stage.current?.querySelector('.spread__dish.on')
    if (!plate || stop.current) return
    setBusy(true)
    stop.current = toss({
      id, canvas: canvas.current, sheet: img, plate: plate.querySelector('img'),
      onLift: () => { stage.current.dataset.toss = 'air' },
      onLand: () => {
        const c = stage.current?.querySelector('.spread__charger')
        c?.animate?.([{ scale: 1 }, { scale: 1.006 }, { scale: 1 }], 120)
      },
      onDone: () => {
        // Bring the photo back under the landed pieces, then clear them.
        if (stage.current) stage.current.dataset.toss = 'landed'
        const t = setTimeout(finish, 260)
        stop.current = () => clearTimeout(t)
      },
    })
  }, [id, stage, finish])

  useEffect(() => {
    setSheet(null)
    if (!can || window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return
    let live = true, timer
    const wait = new Promise((r) => { timer = setTimeout(r, first ? 1100 : 950) }) // let the plate roll in
    Promise.all([load(pic(`${id}-pieces`)), load(pic(`${id}-empty`)), wait])
      .then(([img]) => {
        if (!live) return
        setSheet({ id, img })
        // Not while the visitor is reading further down, or has the tab hidden.
        const r = stage.current.getBoundingClientRect()
        if (!document.hidden && r.bottom > 80 && r.top < window.innerHeight * 0.7) play(img)
      })
      .catch(() => {}) // no pieces, no toss: the photo is already there
    return () => { live = false; clearTimeout(timer); finish() }
  }, [id, can]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <canvas ref={canvas} className="spread__air" aria-hidden="true" />
      {sheet?.id === id && (
        <button type="button" className="spread__toss" disabled={busy} onPointerDown={(e) => e.stopPropagation()} onClick={() => play(sheet.img)}>
          Toss the pasta
        </button>
      )}
    </>
  )
}
