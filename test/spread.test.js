import test from 'node:test'
import assert from 'node:assert/strict'
import { DISHES, TABLES, SPREAD_EXTRAS, SPREAD_THEMES, clampGuests, parseSpread, spreadQuery, startingPrice } from '../lib/spread.js'
import { ACCESSORIES, COLOR_THEMES, EVENT_MIN, LIGHTING, SERVICES, SERVICE_OPTIONS } from '../lib/content.js'

test('spread: every choice matches a real booking option', () => {
  for (const d of [...DISHES, ...TABLES]) assert.ok(SERVICE_OPTIONS.includes(d.service), d.id)
  for (const t of SPREAD_THEMES) assert.ok(COLOR_THEMES.some((c) => c.name === t.name), t.id)
  const groups = { lighting: LIGHTING, accessories: ACCESSORIES }
  for (const x of SPREAD_EXTRAS) if (x.group) assert.ok(groups[x.group].includes(x.value), x.id)
})
test('spread: choices reach the form unchanged', () => {
  const s = parseSpread(spreadQuery({ dish: 'dinner', guests: 6, theme: 'blush-gold', extras: ['flowers', 'candles', 'lamps'] }))
  assert.equal(s.service, 'Private Dining')
  assert.equal(s.guests, '6')
  assert.equal(s.notes, 'Interested in: Private Dinner, with fresh flowers')
  assert.equal(s.style.theme, 'Blush & Gold')
  assert.deepEqual(s.style.lighting, ['Candles & candelabras'])
  assert.deepEqual(s.style.accessories, ['Heat lamps'])
})
test('spread: an edited link cannot add its own text', () => {
  assert.equal(parseSpread({ dish: '<script>' }), null)
  assert.equal(parseSpread({ dish: ['dinner', 'fruit'] }), null)
  const s = parseSpread({ dish: 'rice', guests: 'call 0800', theme: 'evil', extras: ['x'] })
  assert.equal(s.guests, '2')
  assert.equal(s.style.theme, '')
  assert.equal(s.notes, 'Interested in: Fried Rice')
})
test('spread: a menu link picks the dish and leaves guests blank', () => {
  const s = parseSpread({ dish: 'box' })
  assert.equal(s.service, 'Celebration Boxes')
  assert.equal(s.guests, '')
  assert.equal(s.notes, 'Interested in: Celebration Box')
})
test('spread: a visitor\'s own colours reach the notes, and only as colour codes', () => {
  const s = parseSpread(spreadQuery({ dish: 'fruit', guests: 20, theme: '', colors: ['#112233', '#AABBCC'] }))
  assert.equal(s.style.theme, '')
  assert.equal(s.notes, 'Interested in: Fruit Tablescape\nTable colours: main #112233, accent #AABBCC')
  assert.equal(parseSpread({ dish: 'fruit', main: 'call me', accent: '112233' }).notes, 'Interested in: Fruit Tablescape')
  assert.equal(new Set(SPREAD_THEMES.map((t) => t.id)).size, SPREAD_THEMES.length)
})
test('prices: no event starts below the minimum', () => {
  for (const d of [...DISHES, ...TABLES]) if (d.from && d.id !== 'box') assert.ok(startingPrice(d, 2) >= EVENT_MIN, d.id)
  for (const s of SERVICES) if (s.name !== 'Celebration Boxes') assert.ok(s.from >= EVENT_MIN, s.name)
})
test('spread: guests and prices stay in range', () => {
  const [dinner, fruit] = DISHES
  assert.equal(clampGuests(dinner, 40), 12)
  assert.equal(clampGuests(fruit, -3), 2)
  assert.equal(startingPrice(dinner, 8), 400000)
  assert.equal(startingPrice(fruit, 200), 400000)
  assert.equal(startingPrice(dinner, 2), 400000) // the minimum
  assert.equal(startingPrice(dinner, 12), 600000)
  assert.equal(startingPrice(DISHES.find((d) => d.id === 'rice'), 20), null)
})
