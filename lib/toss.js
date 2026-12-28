// Tosses a dish: the pieces leave the plate with a splash, hang in the air, then
// drop back one by one, each exactly where it was in the photo. Drawn on one
// canvas. Returns a function that stops it.
//
// toss.json holds, for each dish, the photo's shape and its pieces: where each
// one is on the sheet of cut-outs, where it sits on the plate, and 1 if it is a
// ball (which looks round from any side, so it never flattens as it turns).
import DISHES from './toss.json'

// drops: what splashes. grains: loose rice, scattered over an oval of the plate.
const STYLE = {
  dinner: { button: 'Toss the pasta', drops: ['#d9561c', '#e4702a', '#b83c12'] },
  penne: { button: 'Toss the pasta', drops: ['#c2541f', '#a8431b', '#d3692f'] },
  fruit: { button: 'Toss the fruit', drops: ['#e8505b', '#f4a23a', '#b9c93f'] },
  canape: { button: 'Toss the canapés', drops: ['#c99a55', '#e0b876', '#5f7a35'], crumbs: true },
  jollof: { button: 'Toss the jollof', drops: ['#c8611f', '#d9772c'], grains: { colors: ['#c8611f', '#dd8038', '#b04f1b'], at: [0.45, 0.48, 0.23, 0.36] } },
  rice: { button: 'Toss the rice', drops: ['#e3b82c', '#c79a1e'], grains: { colors: ['#e6bd34', '#f3d765', '#cda124'], at: [0.5, 0.5, 0.36, 0.36] } },
}

export const canToss = (id) => Boolean(DISHES[id] && STYLE[id])
export const tossLabel = (id) => STYLE[id]?.button

const UP = 620, HANG = 420, FALL = 430, BOUNCE = 200, REVEAL = 420 // milliseconds
const clamp = (v) => Math.min(1, Math.max(0, v))
const easeOut = (t) => 1 - (1 - t) ** 3
const easeIn = (t) => t * t * t
const between = (a, b) => a + Math.random() * (b - a)
const pick = (list) => list[Math.floor(Math.random() * list.length)]

export function toss({ id, canvas, sheet, plate, onLift, onReveal, onDone, onLand }) {
  const { ratio, pieces: cuts } = DISHES[id]
  const style = STYLE[id]
  const box = canvas.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(box.width * dpr)
  canvas.height = Math.round(box.height * dpr)
  const ctx = canvas.getContext('2d')

  // Where the photo of the dish sits inside the canvas.
  const r = plate.getBoundingClientRect()
  const wide = Math.min(r.width, r.height * ratio), high = wide / ratio
  const left = r.left - box.left + (r.width - wide) / 2
  const top = r.top - box.top + (r.height - high) / 2
  const cx = left + wide / 2, cy = top + high / 2
  const side = Math.min(wide, high)

  // A dish of many small pieces lands faster, so every dish takes about as long.
  const gap = Math.min(38, 920 / cuts.length)
  const flight = (hx, hy, reach) => {
    const angle = Math.atan2(hy - cy, hx - cx) + between(-0.5, 0.5)
    return { hx, hy, ax: hx + Math.cos(angle) * reach * 0.85, ay: hy + Math.sin(angle) * reach * 0.7 - side * between(0.05, 0.22), drift: between(-0.03, 0.03) * side }
  }
  const pieces = cuts.map(([sx, sy, sw, sh, x, y, w, h, ball], i) => {
    const pw = w * wide, ph = h * high
    const heavy = Math.max(pw, ph) > side * 0.36 // a chicken leg turns once and stays low
    return {
      ...flight(left + x * wide + pw / 2, top + y * high + ph / 2, side * (heavy ? between(0.04, 0.22) : between(0.04, 0.62))),
      sx, sy, sw, sh, w: pw, h: ph, ball,
      spin: (Math.random() < 0.5 ? -1 : 1) * Math.PI * 2 * (heavy || Math.random() < 0.7 ? 1 : 2),
      flip: Math.PI * 2 * (heavy || Math.random() < 0.5 ? 1 : 2),
      flat: heavy ? 0.22 : 0.38,
      height: heavy ? between(0.2, 0.35) : between(0.35, 0.85),
      start: between(0, 110),
      fall: UP + HANG + i * gap, // the bottom layer lands first
      landed: false,
      order: i / cuts.length,
    }
  })
  const lastFall = pieces[pieces.length - 1].fall
  const grains = !style.grains ? [] : Array.from({ length: 190 }, () => {
    const [gx, gy, rx, ry] = style.grains.at
    const a = between(0, Math.PI * 2), d = Math.sqrt(Math.random())
    return {
      ...flight(left + (gx + Math.cos(a) * d * rx) * wide, top + (gy + Math.sin(a) * d * ry) * high, side * between(0.05, 0.75)),
      long: side * between(0.013, 0.02), color: pick(style.grains.colors), turn: between(0, Math.PI), spin: between(-9, 9),
      start: between(0, 160), fall: between(UP + HANG * 0.6, lastFall),
    }
  })
  const drops = []
  const splash = (x, y, n, power) => {
    for (let i = 0; i < n; i++) {
      const a = between(0, Math.PI * 2), v = side * between(0.25, 1) * power
      drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - side * 0.5 * power, size: side * between(0.004, style.crumbs ? 0.008 : 0.014), color: pick(style.drops), age: 0, life: between(0.5, 1.15) })
    }
  }

  let frame = 0, began = 0, before = 0, revealed = false
  const end = lastFall + FALL + BOUNCE
  // Shared by pieces and grains: where one is at time t.
  const place = (p, t) => {
    const down = clamp((t - p.fall) / FALL), drop = easeIn(down)
    const air = easeOut(clamp((t - p.start) / UP)) * (1 - drop)
    const float = Math.sin(clamp((t - p.start - UP) / (p.fall - p.start - UP)) * Math.PI) * (1 - drop)
    return { down, air, x: p.hx + (p.ax - p.hx) * air + p.drift * float, y: p.hy + (p.ay - p.hy) * air - side * 0.05 * float }
  }

  const draw = (now) => {
    if (!began) { began = before = now; onLift(); splash(cx, cy, 46, 1.5) }
    const t = now - began, dt = Math.min(0.04, (now - before) / 1000)
    before = now
    if (!revealed && t > end - REVEAL) { revealed = true; onReveal() }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, box.width, box.height)

    ctx.lineCap = 'round'
    for (const g of grains) {
      const { air, x, y } = place(g, t)
      const a = g.turn + g.spin * air, s = 1 + air * 0.5
      const dx = Math.cos(a) * g.long * s, dy = Math.sin(a) * g.long * s
      ctx.strokeStyle = g.color
      ctx.lineWidth = g.long * 0.62 * s
      ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.lineTo(x + dx, y + dy); ctx.stroke()
    }

    const seen = pieces.map((p) => {
      const at = place(p, t)
      const turn = clamp((t - p.start) / (p.fall + FALL - p.start))
      if (at.down === 1 && !p.landed) { p.landed = true; splash(p.hx, p.hy, gap < 20 ? 1 : 3, 0.45); onLand() }
      const settle = at.down === 1 ? Math.sin(clamp((t - p.fall - FALL) / BOUNCE) * Math.PI) * 0.07 : 0
      const flat = p.ball ? 0.04 : p.flat
      return { p, x: at.x, y: at.y, z: at.air * p.height, settle, spin: p.spin * turn, tilt: 1 - flat + flat * Math.cos(p.flip * turn) }
    })
    // Pieces on the plate first, then the ones in the air, nearest last.
    seen.sort((a, b) => a.z - b.z || a.p.order - b.p.order)
    for (const { p, z, x, y, spin, tilt, settle } of seen) {
      const s = 1 + z * 0.6 - settle
      if (z > 0.02) {
        ctx.save()
        ctx.globalAlpha = 0.26 * (1 - z * 0.7)
        ctx.fillStyle = '#1c0209'
        ctx.translate(x + z * side * 0.05, y + z * side * 0.26)
        ctx.rotate(spin)
        ctx.beginPath()
        ctx.ellipse(0, 0, (p.w / 2) * 0.8, (p.h / 2) * 0.8 * tilt, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(spin)
      ctx.scale(s, s * tilt)
      ctx.drawImage(sheet, p.sx, p.sy, p.sw, p.sh, -p.w / 2, -p.h / 2, p.w, p.h)
      ctx.restore()
    }
    for (const d of drops) {
      d.age += dt
      if (d.age > d.life) continue
      d.vy += side * 2.6 * dt; d.x += d.vx * dt; d.y += d.vy * dt
      ctx.globalAlpha = clamp((d.life - d.age) / 0.25)
      ctx.fillStyle = d.color
      ctx.beginPath()
      ctx.ellipse(d.x, d.y, d.size * (1 + Math.min(1.4, Math.hypot(d.vx, d.vy) / side)), d.size, Math.atan2(d.vy, d.vx), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    if (t < end) frame = requestAnimationFrame(draw)
    else onDone()
  }
  frame = requestAnimationFrame(draw)
  return () => cancelAnimationFrame(frame)
}
