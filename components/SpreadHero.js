import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import { COLOR_THEMES, naira } from '../lib/content'
import { DISHES, SPREAD_EXTRAS, SPREAD_THEMES, clampGuests, priceLabel, spreadQuery, startingPrice } from '../lib/spread'

const pic = (name) => `/media/dishes/${name}.webp`
const swatch = (name) => {
  const [a, b] = COLOR_THEMES.find((t) => t.name === name).colors
  return { background: `linear-gradient(90deg, ${a} 50%, ${b} 50%)` }
}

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
  const [extras, setExtras] = useState([])

  const dish = DISHES[at]
  const count = clampGuests(dish, guests)
  const price = startingPrice(dish, count)
  const step = dish.max > 50 ? 5 : 1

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
    router.push({ pathname: '/book', query: spreadQuery({ dish: dish.id, guests: count, theme, extras }) })
  }

  return (
    <section className="spread" style={{ '--bg': dish.bg, '--on': dish.ink }} aria-label="Dishes">
      <div className="spread__in">
        <div className="spread__stage" ref={stage} onPointerDown={(e) => { swipe.current = e.clientX }} onPointerUp={onUp} onPointerCancel={() => { swipe.current = null }}>
          {DISHES.map((d, i) => (ready || i === 0) && (
            <div key={d.id} aria-hidden={i !== at}>
              <div className={`spread__dish ${i === at ? 'on' : i === last ? 'gone' : ''}`}>
                <img src={pic(d.id)} srcSet={`${pic(`${d.id}-640`)} 640w, ${pic(d.id)} ${d.size[0]}w`} sizes="(min-width: 1000px) 640px, 92vw"
                  width={d.size[0]} height={d.size[1]} alt={d.alt} draggable="false" fetchPriority={i === 0 ? 'high' : 'low'} />
              </div>
              {d.bits.map(([name, x, y, w, depth]) => (
                <div key={`${name}${x}`} className={`spread__bit ${i === at ? 'on' : ''}`} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, '--d': depth }}>
                  <img src={pic(name)} alt="" draggable="false" />
                </div>
              ))}
            </div>
          ))}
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

        <form className="spread__panel" onSubmit={submit}>
          <h2 className="h3">Build your spread</h2>
          <fieldset>
            <legend>Guests</legend>
            <div className="spread__step">
              <button type="button" aria-label="Fewer guests" onClick={() => setGuests(String(clampGuests(dish, count - step)))}>−</button>
              <input aria-label="Number of guests" inputMode="numeric" maxLength={3} value={guests}
                onChange={(e) => setGuests(e.target.value.replace(/\D/g, ''))} onBlur={() => setGuests(String(count))} />
              <button type="button" aria-label="More guests" onClick={() => setGuests(String(clampGuests(dish, count + step)))}>+</button>
            </div>
          </fieldset>
          <fieldset>
            <legend>Colours</legend>
            <div className="spread__row">
              {SPREAD_THEMES.map((t) => (
                <label key={t.id}><input type="radio" name="spread-theme" checked={theme === t.id} onChange={() => setTheme(t.id)} /><span><i style={swatch(t.name)} />{t.name}</span></label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Extras</legend>
            <div className="spread__row">
              {SPREAD_EXTRAS.map((x) => (
                <label key={x.id}><input type="checkbox" checked={extras.includes(x.id)}
                  onChange={() => setExtras((s) => (s.includes(x.id) ? s.filter((v) => v !== x.id) : [...s, x.id]))} /><span>{x.name}</span></label>
              ))}
            </div>
          </fieldset>
          <div className="spread__total" aria-live="polite">
            <strong>{price ? `From ${naira(price)}` : 'Price on request'}</strong>
            <small>{dish.perHead ? `${naira(dish.from)} per head for ${count} guests${count * dish.from < dish.min ? `, with a ${naira(dish.min)} minimum` : ''}. Styling and extras are quoted.`
              : `${price ? 'Starting price. ' : ''}We quote for ${count} guests, styling and extras.`}</small>
          </div>
          <button type="submit" className="btn">Request this spread</button>
        </form>
      </div>
    </section>
  )
}
