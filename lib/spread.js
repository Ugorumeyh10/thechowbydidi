// Everything on the menu, and the hand-over to the booking form. DISHES are also
// the home page hero, and their pages alternate the two brand colours:
// burgundy, then soft pink.
//
// Choices travel to /book as short ids in the address (never personal details).
// parseSpread() only accepts ids listed here, so an edited link can't put its
// own words into the form. No price is ever sent: the team quotes every booking.

import { COLOR_THEMES, EVENT_MIN, naira } from './content.js'

export const DISHES = [
  { id: 'dinner', name: 'Private Dinner', text: 'Bespoke multi-course, cooked live at your table.', service: 'Private Dining',
    from: 50000, perHead: true, min: EVENT_MIN, guests: 8, max: 12, bg: '#4a1328', ink: '#fff', size: [1100, 1100],
    alt: 'Plate of rigatoni and meatballs with rocket and grated cheese', bits: [['grapefruit', 2, 4, 21, 22], ['orange', 80, 70, 17, -30]] },
  { id: 'fruit', name: 'Fruit Tablescape', text: 'Watermelon, grapes, kiwi and coconut bowls.', service: 'Tablescape Styling',
    from: EVENT_MIN, guests: 20, max: 500, bg: '#f6bfae', ink: '#4a1328', size: [1250, 980],
    alt: 'Oval platter of watermelon, grapes, kiwi, berries and a coconut bowl', bits: [['kiwi', 6, 70, 17, 26], ['citrus', 76, 4, 17, -24]] },
  { id: 'canape', name: 'Canapé Platter', text: 'Brioche sliders, spring rolls and snack stations.', service: 'Canapés & Cocktail Catering',
    from: EVENT_MIN, guests: 30, max: 500, bg: '#4a1328', ink: '#fff', size: [1100, 1100],
    alt: 'Round wooden tray of spring rolls around an orange half', bits: [['citrus', 2, 6, 18, 24], ['kiwi', 82, 72, 15, -28]] },
  // Rice and pasta have no agreed prices yet. Add `from` once Chef Blessing confirms it.
  { id: 'penne', name: 'Penne & Beef', text: 'Penne in rich tomato sauce with beef strips and peppers.', service: 'Canapés & Cocktail Catering',
    guests: 20, max: 500, bg: '#f6bfae', ink: '#4a1328', size: [1200, 1200],
    alt: 'Round dish of penne in tomato sauce with beef strips and red and green peppers', bits: [['chilli', 3, 8, 15, 24], ['orange', 82, 74, 15, -28]] },
  { id: 'jollof', name: 'Smoky Jollof', text: 'Party jollof with roast chicken and fried plantain.', service: 'Canapés & Cocktail Catering',
    guests: 20, max: 500, bg: '#4a1328', ink: '#fff', size: [1400, 1078],
    alt: 'White plate of jollof rice with two roast chicken legs, fried plantain and green chilli', bits: [['chilli', 4, 4, 15, 26], ['chilli', 84, 80, 11, -30]] },
  { id: 'rice', name: 'Fried Rice', text: 'Golden long-grain rice, served by the bowl.', service: 'Canapés & Cocktail Catering',
    guests: 20, max: 500, bg: '#f6bfae', ink: '#4a1328', size: [1150, 1063],
    alt: 'White bowl of golden fried rice with fish and peppers', bits: [['citrus', 1, 5, 17, 24], ['orange', 81, 74, 16, -28]] },
]

// On the menu only, shown as photos.
export const TABLES = [
  { id: 'grazing', name: 'Grazing Table', text: 'Charcuterie, fresh fruit and warm bites.', service: 'Canapés & Cocktail Catering', from: EVENT_MIN, max: 500,
    img: '/media/video2_poster.jpg', alt: 'Tiered table of fruit, pastries and sliders under copper heat lamps' },
  { id: 'sliders', name: 'Mini Slider Bar', text: 'Beef, chicken and veggie, under live heat lamps.', service: 'Canapés & Cocktail Catering', from: EVENT_MIN, max: 500,
    img: '/media/slider_bar.jpg', alt: 'Tray of mini sliders with name flags beside orange slices' },
  { id: 'box', name: 'Celebration Box', text: 'Branded hamper with ribbons and custom tags.', service: 'Celebration Boxes', from: 80000, max: 500,
    img: '/media/celebration_box_poster.jpg', alt: 'Clear-lid celebration box tied with burgundy ribbon' },
]

export const bookHref = (id) => `/book?dish=${id}`

// Every colour theme from the booking form, burgundy first.
const slug = (name) => name.toLowerCase().replace(/[^a-z]+/g, '-')
export const SPREAD_THEMES = [...COLOR_THEMES]
  .sort((a, b) => (b.name === 'Burgundy & Cream') - (a.name === 'Burgundy & Cream'))
  .map((t) => ({ id: slug(t.name), ...t }))

const isHex = (c) => typeof c === 'string' && /^[0-9a-f]{6}$/i.test(c)

// `group` and `value` tick the matching option in the booking form.
export const SPREAD_EXTRAS = [
  { id: 'flowers', name: 'Fresh flowers' },
  { id: 'candles', name: 'Candles', group: 'lighting', value: 'Candles & candelabras' },
  { id: 'cards', name: 'Menu cards', group: 'accessories', value: 'Menu cards' },
  { id: 'lamps', name: 'Heat lamps', group: 'accessories', value: 'Heat lamps' },
]

export function clampGuests(dish, n) {
  const g = Math.round(Number(n))
  return Number.isFinite(g) ? Math.min(dish.max, Math.max(2, g)) : 2
}

export function startingPrice(dish, guests) {
  if (!dish.from) return null
  const price = dish.perHead ? dish.from * clampGuests(dish, guests) : dish.from
  return Math.max(price, dish.min || 0)
}

export function priceLabel(dish) {
  if (!dish.from) return 'Price on request'
  if (!dish.perHead) return `From ${naira(dish.from)}`
  return `${naira(dish.from)} per head, minimum ${naira(dish.min)}`
}

// A ready-made theme goes by name; a visitor's own mix goes as two colour codes.
export function spreadQuery({ dish, guests, theme, colors = [], extras = [] }) {
  const q = { dish, guests: String(guests) }
  if (theme) q.theme = theme
  else if (colors.length === 2) { q.main = colors[0].replace('#', ''); q.accent = colors[1].replace('#', '') }
  if (extras.length) q.extras = extras.join(',')
  return q
}

// Turns the address of /book back into form values, or null if there is no dish.
export function parseSpread(q = {}) {
  const dish = [...DISHES, ...TABLES].find((d) => d.id === q.dish)
  if (!dish) return null
  const picked = typeof q.extras === 'string' ? q.extras.split(',') : []
  const extras = SPREAD_EXTRAS.filter((x) => picked.includes(x.id))
  const values = (group) => extras.filter((x) => x.group === group).map((x) => x.value)
  const loose = extras.filter((x) => !x.group).map((x) => x.name.toLowerCase())
  const mix = !q.theme && isHex(q.main) && isHex(q.accent) ? `\nTable colours: main #${q.main}, accent #${q.accent}` : ''
  return {
    service: dish.service,
    guests: q.guests ? String(clampGuests(dish, q.guests)) : '', // menu links leave it blank
    notes: `Interested in: ${dish.name}${loose.length ? `, with ${loose.join(', ')}` : ''}${mix}`,
    style: {
      theme: SPREAD_THEMES.find((t) => t.id === q.theme)?.name || '',
      venue: [], flowers: [], accessories: values('accessories'), lighting: values('lighting'),
    },
  }
}
