// Tosses a pasta dish: the pieces leave the plate with a splash of sauce, hang
// in the air, then drop back one by one, each exactly where it was in the photo.
// Drawn on one canvas. Returns a function that stops it.
import PIECES from './toss.json'

export const canToss = (id) => Boolean(PIECES[id])

const UP = 620, HANG = 420, FALL = 430, STAGGER = 38, BOUNCE = 200 // milliseconds
const clamp = (v) => Math.min(1, Math.max(0, v))
const easeOut = (t) => 1 - (1 - t) ** 3
const easeIn = (t) => t * t * t
const between = (a, b) => a + Math.random() * (b - a)

export function toss({ id, canvas, sheet, plate, onLift, onDone, onLand }) {
  const box = canvas.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(box.width * dpr)
  canvas.height = Math.round(box.height * dpr)
  const ctx = canvas.getContext('2d')

  // Where the photo of the dish sits inside the canvas.
  const r = plate.getBoundingClientRect()
  const side = Math.min(r.width, r.height)
  const left = r.left - box.left + (r.width - side) / 2
  const top = r.top - box.top + (r.height - side) / 2
  const cx = left + side / 2, cy = top + side / 2

  const pieces = PIECES[id].map(([sx, sy, sw, sh, x, y, w, h], i, all) => {
    const hx = left + (x + w / 2) * side, hy = top + (y + h / 2) * side
    const angle = Math.atan2(hy - cy, hx - cx) + between(-0.5, 0.5)
    const reach = side * between(0.04, 0.62)
    return {
      sx, sy, sw, sh, w: w * side, h: h * side, hx, hy,
      ax: hx + Math.cos(angle) * reach * 0.85, ay: hy + Math.sin(angle) * reach * 0.7 - side * between(0.05, 0.22),
      drift: between(-0.03, 0.03) * side,
      spin: (Math.random() < 0.5 ? -1 : 1) * Math.PI * 2 * (Math.random() < 0.7 ? 1 : 2),
      flip: Math.PI * 2 * (Math.random() < 0.5 ? 1 : 2),
      round: id === 'dinner' && w / h > 0.65 && w / h < 1.3 && Math.max(w, h) < 0.17, // a ball looks round from any side
      height: between(0.35, 0.85),
      start: between(0, 110),
      fall: UP + HANG + i * STAGGER, // the bottom layer lands first
      landed: false,
      order: i / all.length,
    }
  })
  const sauce = id === 'dinner' ? ['#d9561c', '#e4702a', '#b83c12'] : ['#c2541f', '#a8431b', '#d3692f']
  const drops = []
  const splash = (x, y, n, power) => {
    for (let i = 0; i < n; i++) {
      const a = between(0, Math.PI * 2), v = side * between(0.25, 1) * power
      drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - side * 0.5 * power, size: side * between(0.004, 0.014), color: sauce[i % 3], age: 0, life: between(0.5, 1.15) })
    }
  }

  let frame = 0, began = 0, before = 0
  const end = pieces[pieces.length - 1].fall + FALL + BOUNCE

  const draw = (now) => {
    if (!began) { began = before = now; onLift(); splash(cx, cy, 46, 1.5) }
    const t = now - began, dt = Math.min(0.04, (now - before) / 1000)
    before = now
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, box.width, box.height)

    const seen = pieces.map((p) => {
      const up = easeOut(clamp((t - p.start) / UP))
      const down = clamp((t - p.fall) / FALL)
      const drop = easeIn(down)
      const float = clamp((t - p.start - UP) / (p.fall - p.start - UP))
      const air = up * (1 - drop)
      const turn = clamp((t - p.start) / (p.fall + FALL - p.start))
      if (down === 1 && !p.landed) { p.landed = true; splash(p.hx, p.hy, 3, 0.45); onLand() }
      const settle = down === 1 ? Math.sin(clamp((t - p.fall - FALL) / BOUNCE) * Math.PI) * 0.07 : 0
      return {
        p, z: air * p.height, settle,
        x: p.hx + (p.ax - p.hx) * air + p.drift * Math.sin(float * Math.PI) * (1 - drop),
        y: p.hy + (p.ay - p.hy) * air - side * 0.05 * Math.sin(float * Math.PI) * (1 - drop),
        spin: p.spin * turn, tilt: p.round ? 0.96 + 0.04 * Math.cos(p.flip * turn) : 0.62 + 0.38 * Math.cos(p.flip * turn),
      }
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
