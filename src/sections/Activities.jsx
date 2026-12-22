import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, scrollToId } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../hooks/useGsap'
import { photoProps } from '../lib/photos'
import { ACTIVITIES, CATEGORIES, NIGHTS } from '../data/content'

const SIZES = '(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw'
const WIDE_SIZES = SIZES.replace('50vw', '100vw')
const RATIO = 5 / 4 // the cards are 4:5 portraits
const DAY = NIGHTS.map((n) => n.date.slice(0, 2))
const when = (nights) => (nights.length === NIGHTS.length ? 'All nights' : nights.map((n) => DAY[n]).join(' · ') + ' Dec')

// One thing to do: its photo fills the card, the name and a line about it sit on the blurred caption.
// wide: the first card of an odd-numbered group fills the row on phones, so the two columns below end even (a.wide: which part of the photo shows then).
function Card({ a, eager = false, wide = false, className = '', ...rest }) {
  return (
    <li data-card={eager ? undefined : ''} className={`relative isolate aspect-[4/5] overflow-hidden rounded-[24px] bg-snow/[0.06] text-snow ${wide ? 'max-md:col-span-2 max-md:aspect-[3/2]' : ''} ${className}`} {...rest}>
      <img {...photoProps(a.img, wide ? WIDE_SIZES : SIZES, RATIO)} alt="" draggable="false" loading={eager ? 'eager' : 'lazy'} decoding="async" onError={(e) => { e.currentTarget.hidden = true }} style={{ '--pos': a.pos, '--wide': a.wide }} className={`absolute inset-0 size-full object-cover object-(--pos) ${wide ? 'max-md:object-[var(--wide,var(--pos))]' : ''}`} />
      <span className="absolute left-3 top-3 z-[1] rounded-full bg-snow px-2.5 py-1 text-[0.75rem] font-bold leading-none text-ink tabular-nums">{when(a.nights)}</span>
      <div className="absolute inset-x-0 bottom-0 z-[1] px-3.5 pb-3 sm:px-4 sm:pb-4">
        <div aria-hidden="true" className="frost"><i /><i /><i /></div>
        <h4 className="text-balance text-[1rem] font-bold leading-[1.15] tracking-[-0.01em] sm:text-[1.125rem]">{a.name}</h4>
        <p className="mt-1 line-clamp-2 text-pretty text-[0.8125rem] leading-snug text-snow/80 max-sm:hidden">{a.text}</p>
      </div>
    </li>
  )
}

const SPEED = 36 // px a second while it slides on its own
const RESUME = 900 // ms after a hand gesture before it slides again
const FRICTION = 325 // ms: how quickly a fling slows down (iOS-like)

// A row that slides on its own and loops forever, and can be swiped, dragged or trackpad-scrolled by hand.
// It moves one transformed track (no scrolling), so every frame is a compositor move with no layout or repaint,
// and the position wraps by one copy's width, so there is no end to run into and no blank gap, however fast it goes.
function Marquee({ items }) {
  const box = useRef(null)
  const track = useRef(null)

  useEffect(() => {
    const el = box.current, tr = track.current
    const auto = matchMedia(MOTION_OK).matches
    const hoverable = matchMedia('(hover: hover)').matches
    let L = 1 // one copy's width
    let x = 0, shown = -1 // position, and the last one written
    let autoV = 0, fling = 0 // px/s
    let last = 0, raf = 0, running = false
    let held = false, waitUntil = 0
    let id = null, sx = 0, sy = 0, px = 0, pt = 0, dragging = false, vx = 0

    const measure = () => { L = tr.children[items.length].offsetLeft - tr.children[0].offsetLeft || 1 }
    const draw = () => {
      const p = ((x % L) + L) % L
      if (Math.abs(p - shown) < 0.01) return
      shown = p
      tr.style.transform = `translate3d(${-p}px,0,0)`
    }
    const frame = (t) => {
      raf = requestAnimationFrame(frame)
      const dt = last ? Math.min(t - last, 64) : 16
      last = t
      if (!held) {
        // Ease in and out of the auto slide instead of starting and stopping dead.
        // :hover is read, not tracked with enter/leave events, which can be missed (a drag that ends off the row).
        const target = auto && !(hoverable && el.matches(':hover')) && t > waitUntil ? SPEED : 0
        autoV += (target - autoV) * (1 - Math.exp(-dt / 280))
        fling *= Math.exp(-dt / FRICTION)
        if (Math.abs(fling) < 2) fling = 0
        x += ((autoV + fling) * dt) / 1000
      }
      draw()
    }
    const start = () => { if (!running) { running = true; last = 0; raf = requestAnimationFrame(frame) } }
    const stop = () => { running = false; cancelAnimationFrame(raf) }
    const rest = () => { waitUntil = performance.now() + RESUME }

    // Hand: horizontal drags move it; vertical ones are left to the page (touch-action: pan-y).
    const down = (e) => {
      if (e.button > 0 || id !== null) return
      id = e.pointerId; sx = px = e.clientX; sy = e.clientY; pt = e.timeStamp; dragging = false; vx = 0
      held = true; fling = 0; autoV = 0
    }
    const move = (e) => {
      if (e.pointerId !== id) return
      if (!dragging) {
        const dx = e.clientX - sx, dy = e.clientY - sy
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
        if (Math.abs(dy) > Math.abs(dx)) return end(e) // a page scroll, not ours
        dragging = true
        el.setPointerCapture(id)
        el.dataset.drag = ''
      }
      const dt = Math.max(e.timeStamp - pt, 1), d = e.clientX - px
      vx = vx * 0.6 + (-d / dt) * 1000 * 0.4 // smoothed px/s, for the fling
      x -= d; px = e.clientX; pt = e.timeStamp
      draw()
    }
    const end = (e) => {
      if (e.pointerId !== id) return
      if (dragging && e.timeStamp - pt < 80) fling = Math.max(-4000, Math.min(4000, vx))
      id = null; held = false; dragging = false
      delete el.dataset.drag
      rest()
    }
    // Trackpads: a sideways swipe moves it (and doesn't trigger the browser's back gesture).
    const wheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      x += e.deltaX; fling = 0; autoV = 0
      rest(); draw()
    }

    measure(); draw()
    const ro = new ResizeObserver(() => { const p = x / L; measure(); x = p * L; shown = -1; draw() })
    ro.observe(tr)
    // Runs only while on screen and the tab is visible.
    let onScreen = false
    const sync = () => (onScreen && !document.hidden ? start() : stop())
    const io = new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; sync() }, { rootMargin: '100px 0px' })
    io.observe(el)
    document.addEventListener('visibilitychange', sync)

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
    // Only the row's own capture loss: on touch the card held the pointer first, and handing it to the row fires this on the card too.
    const lost = (e) => { if (e.target === el) end(e) }
    el.addEventListener('lostpointercapture', lost)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      stop(); ro.disconnect(); io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end); el.removeEventListener('lostpointercapture', lost)
      el.removeEventListener('wheel', wheel)
    }
  }, [items])

  const card = 'w-[44vw] shrink-0 sm:w-[30vw] lg:w-[min(23vw,300px)] mr-2.5 sm:mr-3'
  return (
    // data-card: the whole row fades up once, like the grids' cards.
    <div ref={box} data-card className="marquee -mx-[var(--gutter)] mt-5 overflow-hidden">
      <ul ref={track} className="flex w-max pl-[var(--gutter)] will-change-transform">
        {items.map((a) => <Card key={a.name} a={a} eager className={card} />)}
        {items.map((a) => <Card key={a.name + '~'} a={a} eager className={card} aria-hidden="true" />)}
      </ul>
    </div>
  )
}

// Everything that runs between the shows, grouped (mascots, art, games, roaming artists, rides).
// The night chips show only what is on that night.
export default function Activities() {
  const [night, setNight] = useState(null) // null: all nights
  const shown = ACTIVITIES.filter((a) => night === null || a.nights.includes(night))
  const first = useRef(true)
  const chips = useRef(null)
  const list = useRef(null)

  const root = useGsap((mm) => {
    mm.add(MOTION_OK, () => {
      gsap.set('[data-card]', { autoAlpha: 0, y: 40 })
      ScrollTrigger.batch('[data-card]', {
        start: 'top 92%', once: true,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05, ease: 'expo.out' }),
      })
    })
  })

  // Picking a night: the cards fade up, and the page re-measures (the pinned invite below moves with the height).
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return }
    if (matchMedia(MOTION_OK).matches) gsap.fromTo(root.current.querySelectorAll('[data-card]'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.02, ease: 'power2.out' })
    ScrollTrigger.refresh()
  }, [night, root])

  const pick = (n) => {
    setNight(n)
    // Phones: if the chips are stuck to the top (you've scrolled into the cards), go back to the first card of the new night.
    // The list's scroll margin leaves room for the stuck chips.
    if (list.current.getBoundingClientRect().top < chips.current.getBoundingClientRect().bottom) scrollToId('activities-list', 0)
  }

  return (
    <section id="activities" ref={root} className="on-dark relative bg-night py-[clamp(88px,12vw,160px)] text-snow">
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="t-label text-pop">Between the shows</p>
            <h2 className="t-h2 mt-4 font-night text-[clamp(2.125rem,1rem+4.4vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">Something on <span className="block text-pop">every corner.</span></h2>
          </div>
          <p className="t-lead max-w-[36ch] text-snow/80 lg:text-right">{ACTIVITIES.length} things to do across three nights: mascots, game counters, art stations and roaming artists. Pick a night to see what is on.</p>
        </div>

        {/* Phones: the chips stay stuck to the top while this section scrolls. */}
        <div ref={chips} role="group" aria-label="Show what is on" className="-mx-[var(--gutter)] mt-10 flex gap-2 overflow-x-auto px-[var(--gutter)] pb-2 [scrollbar-width:none] max-md:sticky max-md:top-0 max-md:z-20 max-md:mt-7 max-md:bg-night max-md:py-3">
          <button type="button" aria-pressed={night === null} onClick={() => pick(null)} className="chip">All nights</button>
          {NIGHTS.map((n, i) => (
            <button key={n.id} type="button" aria-pressed={night === i} onClick={() => pick(i)} className="chip">{n.date} · {n.title}</button>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">{shown.length} things to do</p>

        <div ref={list} id="activities-list" className="scroll-mt-20">
          {CATEGORIES.map((c) => {
            const items = shown.filter((a) => a.cat === c.id)
            if (!items.length) return null
            return (
              <div key={c.id} className="mt-12">
                <h3 className="flex items-baseline gap-3 border-t border-snow/15 pt-5 text-[1.25rem] font-bold tracking-[-0.01em]">
                  {c.label} <span className="text-[0.875rem] font-medium text-snow/60 tabular-nums">{items.length}</span>
                </h3>
                {c.id === 'mascots' && items.length > 4 ? <Marquee items={items} /> : (
                  <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
                    {items.map((a, i) => <Card key={a.name} a={a} wide={i === 0 && items.length % 2 === 1} />)}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
