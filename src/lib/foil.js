import { gsap } from './scroll'

// The scratch ticket's foil (NewYear.jsx): painting it, scraping it off, and the shavings that fall.

// One stroke's width: a finger on phones, broader on a wide poster so it takes the same few strokes.
export const brush = (canvas) => gsap.utils.clamp(56, 100, canvas.clientWidth * 0.17)

const color = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`)
const scaled = (canvas) => {
  const dpr = Math.min(devicePixelRatio, 2)
  canvas.width = canvas.clientWidth * dpr
  canvas.height = canvas.clientHeight * dpr
  const ctx = canvas.getContext('2d')
  ctx.scale(dpr, dpr)
  return ctx
}

// The gold foil: flat two-tone rays from behind the date, like a firework, and what to do (`label`) written under it.
export function paintFoil(canvas, label) {
  const { clientWidth: w, clientHeight: h } = canvas
  const ctx = scaled(canvas)
  const ink = color('ink')
  const gold = color('gold')
  const [x, y] = [w / 2, h / 2]
  ctx.fillStyle = gold
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = 'rgb(255 248 236 / 0.24)'
  const RAYS = 20
  for (let i = 0; i < RAYS; i++) {
    const a = (i / RAYS) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.arc(x, y, w + h, a, a + Math.PI / RAYS)
    ctx.fill()
  }
  const size = Math.min(w * 0.19, 116)
  ctx.textAlign = 'center'
  ctx.fillStyle = ink
  ctx.font = `700 ${size}px Unbounded, sans-serif`
  ctx.fillText('31 Dec', x, y + size * 0.2)
  // The pill under it, in the site's button shape.
  const pill = y + size * 0.62
  ctx.beginPath()
  ctx.roundRect(x - 84, pill, 168, 44, 22)
  ctx.fill()
  ctx.fillStyle = gold
  ctx.font = '700 17px "Rethink Sans", sans-serif'
  ctx.fillText(label, x, pill + 28)
}

// The coin's middle takes everything off, this much of the stroke's width. Past it the rough rim only tears slivers
// out along the way it goes, fewer the further out, so the edge is ragged like real foil.
const CORE = 0.62

// A stroke is where the coin is, plus what the next piece needs to join on without a corner.
export function startStroke(canvas, { x, y }, size) {
  const ctx = canvas.getContext('2d')
  ctx.globalCompositeOperation = 'destination-out'
  ctx.beginPath()
  for (let a = 0; a < 6.28; a += 0.12) {
    const d = size * (CORE / 2) * (0.96 + Math.random() ** 2 * 0.2)
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d)
  }
  ctx.fill()
  return { x, y, mid: { x, y }, side: null }
}

// Scrapes on to the next point, as a curve through the middles between points. Returns how far the coin went.
export function scrape(canvas, stroke, to, size) {
  const dx = to.x - stroke.x
  const dy = to.y - stroke.y
  const far = Math.hypot(dx, dy)
  if (far < 2) return 0
  const { mid: a, x, y } = stroke
  const b = { x: x + dx / 2, y: y + dy / 2 }
  // Which way the rim points. Rubbing back does not turn the coin round.
  let side = { x: -dy / far, y: dx / far }
  const was = stroke.side ?? side
  if (was.x * side.x + was.y * side.y < 0) side = { x: -side.x, y: -side.y }

  const ctx = canvas.getContext('2d')
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineCap = 'round'
  ctx.lineWidth = size * CORE
  ctx.beginPath()
  ctx.moveTo(a.x, a.y)
  ctx.quadraticCurveTo(x, y, b.x, b.y)
  ctx.stroke()

  const { random } = Math
  const long = Math.hypot(b.x - a.x, b.y - a.y)
  ctx.beginPath()
  for (let i = long * 2.2; i > 0; i--) {
    const t = random()
    const u = 1 - t
    const out = random() ** 2.4
    const at = (random() < 0.5 ? -1 : 1) * size * (CORE / 2 - 0.03 + out * 0.2)
    // Its place on the curve, out to the side, and the way the coin was going there.
    const nx = was.x * u + side.x * t
    const ny = was.y * u + side.y * t
    const px = a.x * u * u + 2 * x * u * t + b.x * t * t + nx * at
    const py = a.y * u * u + 2 * y * u * t + b.y * t * t + ny * at
    const half = (2 + random() * 9) * (1 - out * 0.6)
    const thick = (0.5 + random() * 1.7) * (1 - out * 0.5)
    const skew = (random() - 0.5) * 0.5
    const lx = (ny + nx * skew) * half
    const ly = (-nx + ny * skew) * half
    const cut = (random() - 0.5) * 1.4 // the widest point is anywhere along it
    ctx.moveTo(px - lx, py - ly)
    ctx.lineTo(px + lx * cut + nx * thick, py + ly * cut + ny * thick)
    ctx.lineTo(px + lx, py + ly)
    ctx.lineTo(px - lx * cut - nx * thick, py - ly * cut - ny * thick)
  }
  ctx.fill()
  Object.assign(stroke, to, { mid: b, side })
  return far
}

// Shavings: chips of foil that jump off the coin, tumble down over the ticket and are gone.
export function makeShavings(canvas) {
  let bits = []
  let ctx
  const golds = [color('gold'), '#f7d488', '#c98f1f']
  const draw = (_, ms) => {
    const dt = Math.min(ms / 1000, 0.05)
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
    bits = bits.filter((b) => (b.life -= dt) > 0 && b.y < canvas.clientHeight + 10)
    for (const b of bits) {
      b.vy += 1100 * dt
      b.vx *= 1 - 1.6 * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.turn += b.spin * dt
      ctx.save()
      ctx.globalAlpha = Math.min(1, b.life * 4)
      ctx.translate(b.x, b.y)
      ctx.rotate(b.turn)
      ctx.scale(1, Math.cos(b.turn * 1.7)) // tumbling
      ctx.fillStyle = b.fill
      ctx.beginPath()
      ctx.moveTo(-b.size, 0)
      ctx.lineTo(-b.size * 0.2, -b.size * b.wide)
      ctx.lineTo(b.size, -b.size * 0.15)
      ctx.lineTo(b.size * 0.3, b.size * 0.4)
      ctx.fill()
      ctx.restore()
    }
    if (!bits.length) gsap.ticker.remove(draw)
  }
  return {
    // From a point, thrown a little the way the coin is going.
    shed(x, y, dx, dy, spread) {
      if (!bits.length) { ctx = scaled(canvas); gsap.ticker.add(draw) }
      for (let i = 0; i < 4; i++) {
        const r = Math.random
        bits.push({
          x: x + (r() - 0.5) * spread, y: y + (r() - 0.5) * spread,
          vx: dx * 90 + (r() - 0.5) * 200, vy: dy * 60 - 60 - r() * 160,
          turn: r() * 7, spin: (r() - 0.5) * 16, size: 1.5 + r() ** 2 * 5, wide: 0.3 + r() * 0.6, life: 0.7 + r() * 0.6, fill: golds[Math.floor(r() * 3)],
        })
      }
    },
    stop: () => gsap.ticker.remove(draw),
  }
}
