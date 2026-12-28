// Shared catalogue used across the standalone pages.

// The least any event starts from. Celebration boxes are priced on their own.
export const EVENT_MIN = 400000

export const SERVICES = [
  {
    name: 'Canapés & Cocktail Catering', from: EVENT_MIN, img: '/media/img1.jpg', shape: 'tray',
    desc: 'Gourmet canapé platters, brioche mini sliders, cocktail snack stations and themed buffets — from intimate gatherings to 500+ guest events. The service that built the name.',
  },
  {
    name: 'Private Dining', from: EVENT_MIN, img: '/media/video2_poster.jpg', shape: 'dining',
    desc: 'Curated 2–12 person dinner experiences. Bespoke menu design, live cooking and full table styling — every detail intentional and immaculate.',
  },
  {
    name: 'Tablescape Styling', from: EVENT_MIN, img: '/media/event_spread.jpg', shape: 'table',
    desc: 'Elevated tablescape experiences featuring signature styling, tiered displays, fresh fruit arrangements, floral accents, ambient lighting, and bespoke menu cards — crafted for weddings, corporate events, brand activations, and luxury celebrations.',
  },
  {
    name: 'Celebration Boxes', from: 80000, img: '/media/celebration_box_poster.jpg', shape: 'box',
    desc: 'Branded food hampers — clear-lid kraft boxes, organza ribbons, custom tags and signature canapés & bakes. Valentine’s, Christmas, Eid, Corporate. Lagos delivery + shipping.',
  },
]

// Service options for the booking form — EVENTS ONLY (no courses/training)
export const SERVICE_OPTIONS = [
  'Canapés & Cocktail Catering',
  'Private Dining',
  'Tablescape Styling',
  'Celebration Boxes',
]

// "From" prices for the deposit calculator (events only)
export const SERVICE_FROM = Object.fromEntries(SERVICES.map((s) => [s.name, s.from]))

export const COURSES = [
  { name: 'Canapés Masterclass', meta: '6 modules · Online · Certificate', price: '₦25,000' },
  { name: 'Event Setup & Styling 101', meta: '8 modules · Online + Live · Certificate', price: '₦35,000' },
  { name: 'Nigerian Gourmet Essentials', meta: '5 modules · Online · Certificate', price: '₦20,000' },
  { name: 'Catering Business Blueprint', meta: '10 modules · Online · Certificate', price: '₦75,000' },
  { name: '1-on-1 Mentorship Session', meta: '60 min · Video call · Recording', price: '₦80,000' },
  { name: 'Small Chops Saturday Workshop', meta: 'Live · Lagos pop-up · Virtual stream', price: '₦15,000' },
]

// `post` is the full clip on TikTok. It opens there, so no TikTok code runs here.
const TIKTOK = 'https://www.tiktok.com/@chowbydidi/video/'
export const GALLERY = [
  { type: 'img', src: '/media/jollof_plantain.jpg', alt: 'Jollof rice with two roast chicken legs and fried plantain' },
  { type: 'img', src: '/media/flowers_table.jpg', alt: 'Tiered table of sliders and skewers with white flowers and green fruit', post: `${TIKTOK}7607826322261413141` },
  { type: 'img', src: '/media/small_chops_cups.jpg', alt: 'Paper cups of small chops and chicken topped with strawberries' },
  { type: 'video', src: '/media/video7.mp4', poster: '/media/video7_poster.jpg', alt: 'Evening table with lilies and cocktails' },
  { type: 'img', src: '/media/pink_table.jpg', alt: 'Pink dining table with mini burgers, fruit and penne', post: `${TIKTOK}7713887920599387393` },
  { type: 'img', src: '/media/event_spread.jpg', alt: 'Party table with pink flowers, cakes, sliders and rice' },
  { type: 'img', src: '/media/whole_chicken.jpg', alt: 'Whole roast chicken with orange slices, tomatoes and rocket' },
  { type: 'img', src: '/media/unboxing.jpg', alt: 'Open celebration box with fried rice, penne, salad, chicken and fruit', post: `${TIKTOK}7664978463027203348` },
  { type: 'img', src: '/media/step_cups.jpg', alt: 'Peppered meat cups on wooden steps with a pink lamp and white flowers' },
  { type: 'video', src: '/media/celebration_box.mp4', poster: '/media/celebration_box_poster.jpg', alt: 'Celebration box tied with burgundy ribbon' },
  { type: 'img', src: '/media/img4.jpg', alt: 'Fruit platter by a pool' },
  { type: 'img', src: '/media/launch_skewers.jpg', alt: 'Chicken and beef skewers with crostini, pears and white flowers', post: `${TIKTOK}7607472202069462293` },
  { type: 'img', src: '/media/penne_beef.jpg', alt: 'Penne in tomato sauce with beef strips and peppers' },
  { type: 'img', src: '/media/date_night.jpg', alt: 'Date night table with red heart balloons and rose petals', post: `${TIKTOK}7602754252313808135` },
  { type: 'img', src: '/media/mince_cups.jpg', alt: 'Clear cups of minced beef, peppers and lettuce' },
  { type: 'video', src: '/media/video1.mp4', poster: '/media/video1_poster.jpg', alt: 'Daytime spread on pale blue linen' },
  { type: 'img', src: '/media/jollof_plate.jpg', alt: 'Close view of jollof rice, glazed chicken, plantain and green chilli', post: `${TIKTOK}7691370749172387093` },
  { type: 'img', src: '/media/biscoff_salad.jpg', alt: 'Biscoff cake beside a rocket, tomato and date salad' },
  { type: 'img', src: '/media/jollof_finished.jpg', alt: 'Smoky jollof rice with chicken in individual pans' },
  { type: 'video', src: '/media/video6.mp4', poster: '/media/video6_poster.jpg', alt: 'Juices and canapés with pink lilies' },
  { type: 'img', src: '/media/feast_table.jpg', alt: 'Family table with roast chicken, salad and minced beef' },
  { type: 'img', src: '/media/fish_rice.jpg', alt: 'White bowl of golden rice with fish' },
  { type: 'img', src: '/media/img1.jpg', alt: 'Tray of spring rolls by a pool' },
  { type: 'video', src: '/media/video3.mp4', poster: '/media/video3_poster.jpg', alt: 'Dark dinner table with grapefruit and flowers' },
  { type: 'img', src: '/media/jollof_wings.jpg', alt: 'Tray of jollof rice topped with grilled wings and herbs' },
  { type: 'img', src: '/media/peppered_fish.jpg', alt: 'Tray of peppered fish with lime and herbs' },
  { type: 'video', src: '/media/video4.mp4', poster: '/media/video4_poster.jpg', alt: 'Box of jollof rice, pasta, chicken and fruit' },
  { type: 'img', src: '/media/party_trays.jpg', alt: 'Buffet trays of fried plantain, penne and chicken', post: `${TIKTOK}7593387522672168199` },
  { type: 'img', src: '/media/wine_pour.jpg', alt: 'Red wine being poured at a private dinner' },
  { type: 'video', src: '/media/video5.mp4', poster: '/media/video5_poster.jpg', alt: 'Welcome sign and balloons at a brand event' },
]

export const naira = (n) => '₦' + Number(n).toLocaleString('en-NG')

// ── Event styling options (booking form) ──────────────────────────────────────
export const COLOR_THEMES = [
  { name: 'Blush & Gold', colors: ['#f3c6bd', '#c9a84c'] },
  { name: 'Burgundy & Cream', colors: ['#7b2233', '#efe7db'] },
  { name: 'Royal Blue & Silver', colors: ['#20347e', '#c7cbd1'] },
  { name: 'Emerald & Gold', colors: ['#1f6f54', '#c9a84c'] },
  { name: 'All White', colors: ['#ffffff', '#ece7df'] },
  { name: 'Coral & Peach', colors: ['#ff6f5e', '#ffd6b0'] },
  { name: 'Lavender & Silver', colors: ['#9c86d0', '#d6d9dd'] },
  { name: 'Black & Gold', colors: ['#1a1a1a', '#c9a84c'] },
  { name: 'Dusty Rose & Sage', colors: ['#c78a8a', '#9caf88'] },
  { name: 'Terracotta & Ivory', colors: ['#c96f4a', '#efe7db'] },
  { name: 'Champagne & Nude', colors: ['#e6cfa8', '#e3c9b8'] },
  { name: 'Wine & Rose Gold', colors: ['#5e1f2d', '#d8a48f'] },
]

export const FLOWERS = [
  'Roses', 'Lilies', 'Orchids', 'Anthurium', 'Chrysanthemums', 'Baby’s Breath',
  'Sunflowers', 'Tulips', 'Carnations', 'Peonies', 'Hydrangeas', 'Gerbera Daisies',
  'Calla Lilies', 'Eucalyptus Greenery',
]

export const ACCESSORIES = [
  'Tiered risers', 'Chafing dishes', 'Heat lamps', 'Floral arch / backdrop',
  'Charger plates', 'Table runners & linen', 'Menu cards', 'Balloon garland',
  'Grazing boards', 'Fresh fruit display', 'Dessert table', 'Cake stand',
  'Napkin styling', 'Signage / name cards',
]

export const LIGHTING = [
  'Warm ambient lighting', 'Fairy / string lights', 'LED uplighting',
  'Candles & candelabras', 'Neon sign', 'Spotlights', 'Lanterns',
]

export const VENUES = [
  'Indoor', 'Outdoor', 'Terrace', 'Poolside', 'Garden',
  'Hall / Banquet', 'Rooftop', 'Marquee / Tent', 'Beach',
]

// One-tap decor bundles that pre-select a whole look
export const PRESETS = [
  {
    name: 'Intimate Birthday', theme: 'Blush & Gold',
    flowers: ['Roses', 'Baby’s Breath'],
    accessories: ['Cake stand', 'Balloon garland', 'Dessert table'],
    lighting: ['Fairy / string lights', 'Candles & candelabras'], venue: ['Indoor'],
  },
  {
    name: 'Luxe Wedding', theme: 'Champagne & Nude',
    flowers: ['Peonies', 'Hydrangeas', 'Eucalyptus Greenery'],
    accessories: ['Floral arch / backdrop', 'Charger plates', 'Table runners & linen', 'Menu cards'],
    lighting: ['Warm ambient lighting', 'LED uplighting'], venue: ['Hall / Banquet'],
  },
  {
    name: 'Corporate Elegant', theme: 'Black & Gold',
    flowers: ['Orchids', 'Anthurium'],
    accessories: ['Menu cards', 'Signage / name cards', 'Grazing boards'],
    lighting: ['Spotlights', 'LED uplighting'], venue: ['Indoor'],
  },
  {
    name: 'Garden Party', theme: 'Dusty Rose & Sage',
    flowers: ['Sunflowers', 'Gerbera Daisies', 'Eucalyptus Greenery'],
    accessories: ['Grazing boards', 'Fresh fruit display', 'Table runners & linen'],
    lighting: ['Fairy / string lights', 'Lanterns'], venue: ['Outdoor', 'Garden'],
  },
]
