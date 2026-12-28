import { useEffect, useRef, useState } from 'react'
import { naira } from '../lib/content'
import { SPREAD_EXTRAS, SPREAD_THEMES, clampGuests, startingPrice } from '../lib/spread'

// The "Build your spread" card. It folds away, leans towards the pointer, and
// its colours show on the plate beside it as they are picked.
export default function SpreadPanel({ dish, guests, setGuests, theme, setTheme, colors, setColors, extras, setExtras, onSubmit }) {
  const card = useRef(null)
  // Before the first tap the stylesheet decides: open on wide screens, folded on phones.
  const [open, setOpen] = useState(null)
  const [wide, setWide] = useState(true)
  const shown = open ?? wide

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1000px)')
    const read = () => setWide(mq.matches)
    read()
    mq.addEventListener('change', read)
    return () => mq.removeEventListener('change', read)
  }, [])

  const count = clampGuests(dish, guests)
  const price = startingPrice(dish, count)
  const step = dish.max > 50 ? 5 : 1
  const preset = SPREAD_THEMES.find((t) => t.id === theme)

  const lean = (e) => {
    if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = card.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    const s = card.current.style
    s.setProperty('--ry', `${((x - 0.5) * 14).toFixed(2)}deg`)
    s.setProperty('--rx', `${((0.5 - y) * 10).toFixed(2)}deg`)
    s.setProperty('--gx', `${(x * 100).toFixed(0)}%`)
    s.setProperty('--gy', `${(y * 100).toFixed(0)}%`)
  }
  const rest = () => ['--rx', '--ry', '--gx', '--gy'].forEach((p) => card.current.style.removeProperty(p))

  const choose = (t) => { setTheme(t.id); setColors(t.colors) }
  const mix = (i) => (e) => { setTheme(''); setColors(colors.map((c, n) => (n === i ? e.target.value : c))) }

  return (
    <div className="spread__space" onPointerMove={lean} onPointerLeave={rest}>
      <form ref={card} className={`spread__panel ${open === null ? '' : open ? 'is-open' : 'is-shut'}`} onSubmit={onSubmit}>
        <h2 className="h3">
          <button type="button" className="spread__toggle" aria-expanded={shown} aria-controls="spread-fold" onClick={() => setOpen(!shown)}>
            Build your spread
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
          </button>
        </h2>

        <div className="spread__fold" id="spread-fold">
          <div>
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
              <legend>Colours: <span className="spread__name">{preset ? preset.name : 'your own mix'}</span></legend>
              <div className="spread__discs">
                {SPREAD_THEMES.map((t) => (
                  <label key={t.id} title={t.name}>
                    <input type="radio" name="spread-theme" aria-label={t.name} checked={theme === t.id} onChange={() => choose(t)} />
                    <i style={{ '--a': t.colors[0], '--b': t.colors[1] }} />
                  </label>
                ))}
              </div>
              <div className="spread__mix">
                {['Main colour', 'Accent'].map((label, i) => (
                  <label key={label}>
                    <input type="color" value={colors[i]} onChange={mix(i)} />
                    <i style={{ '--a': colors[i], '--b': colors[i] }} />
                    <span>{label}<small>Tap to pick</small></span>
                  </label>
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
          </div>
        </div>

        <div className="spread__total" aria-live="polite">
          <strong>{price ? `From ${naira(price)}` : 'Price on request'}</strong>
          <small>{dish.perHead ? `${naira(dish.from)} per head for ${count} guests${count * dish.from < dish.min ? `, with a ${naira(dish.min)} minimum` : ''}. Styling and extras are quoted.`
            : `${price ? 'Starting price. ' : ''}We quote for ${count} guests, styling and extras.`}</small>
        </div>
        <button type="submit" className="btn">Request this spread</button>
      </form>
    </div>
  )
}
