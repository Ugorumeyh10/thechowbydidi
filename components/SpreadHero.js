import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import DishToss from './DishToss'
import SpreadPanel from './SpreadPanel'
import { DISHES, SPREAD_THEMES, clampGuests, priceLabel, spreadQuery } from '../lib/spread'
import { canToss } from '../lib/toss'

const pic = (name) => `/media/dishes/${name}.webp`

// One dish at a time. Choosing another rolls it in and changes the page colour,
// and the panel carries the visitor's choices over to the booking form.
export default function SpreadHero() {
  const router = useRouter()
  const stage = useRef(null)
  const swipe = useRef(null)
  const [at, setAt] = useState(0)
  const [last, setLast] = useState(-1)
  const [ready, setReady] = useState(false) // the other dishes load after the first
  const [guests, setGuests] = useState(String(DISHES[0].guests))
  const [theme, setTheme] = useState(SPREAD_THEMES[0].id)
  const [colors, setColors] = useState(SPREAD_THEMES[0].colors)
  const [extras, setExtras] = useState([])

  const dish = DISHES[at]
  const count = clampGuests(dish, guests)

  useEffect(() => { setReady(true) }, [])
  // The menu bar sits over the hero, so its text follows the dish.
  useEffect(() => {
    const root = document.documentElement.style
    root.setProperty('--over', dish.ink)
    return () => root.removeProperty('--over')
  }, [dish])
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    const move = (e) => {
      stage.current?.style.setProperty('--px', (e.clientX / window.innerWidth - 0.5).toFixed(3))
      stage.current?.style.setProperty('--py', (e.clientY / window.innerHeight - 0.5).toFixed(3))
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])

  const show = (i) => {
    const to = (i + DISHES.length) % DISHES.length
    if (to === at) return
    setLast(at); setAt(to); setGuests(String(DISHES[to].guests))
  }
  const onUp = (e) => {
    const dx = swipe.current === null ? 0 : e.clientX - swipe.current
    swipe.current = null
    if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1))
  }
  const onKey = (e) => {
    const go = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (go) { e.preventDefault(); show(at + go) }
  }
  const submit = (e) => {
    e.preventDefault()
    router.push({ pathname: '/book', query: spreadQuery({ dish: dish.id, guests: count, theme, colors, extras }) })
  }

  return (
    <section className="spread" style={{ '--bg': dish.bg, '--on': dish.ink }} aria-label="Dishes">
      <div className="spread__in">
        <div className="spread__stage" ref={stage} onPointerDown={(e) => { swipe.current = e.clientX }} onPointerUp={onUp} onPointerCancel={() => { swipe.current = null }}>
          <div className="spread__charger" style={{ '--a': colors[0], '--b': colors[1] }} aria-hidden="true" />
          {DISHES.map((d, i) => (ready || i === 0) && (
            <div key={d.id} aria-hidden={i !== at}>
              <div className={`spread__dish ${i === at ? 'on' : i === last ? 'gone' : ''}`}>
                <img className="spread__photo" src={pic(d.id)} srcSet={`${pic(`${d.id}-640`)} 640w, ${pic(d.id)} ${d.size[0]}w`} sizes="(min-width: 1000px) 640px, 92vw"
                  width={d.size[0]} height={d.size[1]} alt={d.alt} draggable="false" fetchPriority={i === 0 ? 'high' : 'low'} />
                {ready && i === at && canToss(d.id) && <img className="spread__empty" src={pic(`${d.id}-empty`)} alt="" draggable="false" />}
              </div>
              {d.bits.map(([name, x, y, w, depth]) => (
                <div key={`${name}${x}`} className={`spread__bit ${i === at ? 'on' : ''}`} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, '--d': depth }}>
                  <img src={pic(name)} alt="" draggable="false" />
                </div>
              ))}
            </div>
          ))}
          <DishToss id={dish.id} stage={stage} first={last < 0} />
        </div>

        <div className="spread__words">
          <h1>Luxury catering in Lagos, by Chef Blessing</h1>
          <div className="spread__swap" key={dish.id} aria-live="polite">
            <h2 className="display">{dish.name}</h2>
            <p className="lead">{dish.text}</p>
            <p className="spread__cost">{priceLabel(dish)}</p>
          </div>
        </div>

        <div className="spread__picks" role="group" aria-label="Choose a dish" onKeyDown={onKey}>
          {DISHES.map((d, i) => (
            <button type="button" key={d.id} aria-pressed={i === at} onClick={() => show(i)}>
              <img src={pic(`${d.id}-160`)} width="58" height="58" alt="" />{d.name}
            </button>
          ))}
        </div>

        <SpreadPanel dish={dish} guests={guests} setGuests={setGuests} theme={theme} setTheme={setTheme}
          colors={colors} setColors={setColors} extras={extras} setExtras={setExtras} onSubmit={submit} />
      </div>
    </section>
  )
}
