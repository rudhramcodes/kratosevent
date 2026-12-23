import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Contacts from '../components/Contacts'
import Roll from '../components/Roll'
import ConcertShow from '../components/ConcertShow'
import { gsap, ScrollTrigger, reducedMotion } from '../lib/scroll'
import { audioReady, scratchSound, tapOpensSound, unlockOnTouch } from '../lib/concertSound'
import { brush, makeShavings, paintFoil, scrape, startStroke } from '../lib/foil'
import { photoProps } from '../lib/photos'
import { NEW_YEAR } from '../data/content'

const ENOUGH = 0.7 // this much scratched and the little that is left scratches itself off
// The mouse pointer over the foil is a coin.
const COIN = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><circle cx="22" cy="22" r="20" fill="#fff8ec" stroke="#1b1611" stroke-width="2.5"/><circle cx="22" cy="22" r="14" fill="none" stroke="#1b1611" stroke-width="1.5" stroke-dasharray="2 3"/></svg>')}") 22 22, grab`

// New Year's Eve as a concert ticket. The poster is under gold foil; only the guest's own scratching takes it off, and a hand
// shows how until they start. Most of it gone (or the button on the stub) and the rest scratches itself off; only then
// does the concert start over the page (ConcertShow), whose spotlights find the ticket and open the stub. With reduced
// motion it opens straight away. Until then the answer is hidden from screen readers too.
export default function NewYear() {
  const [open, setOpen] = useState(false)
  const [show, setShow] = useState(false)
  const [tapFirst, setTapFirst] = useState(tapOpensSound) // Android: the foil waits for a tap, so even the first scratch is heard
  const [touched, setTouched] = useState(false)
  const [bare, setBare] = useState(false) // the foil is off
  const [held, setHeld] = useState(false) // the coin has stopped until the finger lifts
  const root = useRef(null)
  const foil = useRef(null)
  const title = useRef(null)
  const stroke = useRef(null) // the guest's, while a finger is down
  const lifted = useRef(false) // a finger has already been lifted from the foil
  const cells = useRef(new Set()) // squares the coin went through: each sheds its shavings once
  const clear = useRef(new Set()) // squares with no foil left, so also those beside the coin's path
  const opened = useRef(false)
  const rest = useRef(null) // the foil scratching itself off
  const dust = useRef(null)
  const shavings = useRef(null)

  useEffect(() => {
    const canvas = foil.current
    let stale = false
    const paint = () => {
      if (stale || opened.current) return
      cells.current.clear()
      clear.current.clear()
      paintFoil(canvas, tapFirst ? 'Tap to start' : 'Scratch to reveal')
    }
    const ro = new ResizeObserver(paint) // also fires once at the start
    ro.observe(canvas)
    // The canvas cannot swap its font in later by itself.
    document.fonts?.load('700 40px Unbounded').then(() => { if (!cells.current.size) paint() }, () => {})
    return () => { stale = true; ro.disconnect() }
  }, [tapFirst])
  useEffect(() => {
    if (!reducedMotion()) shavings.current = makeShavings(dust.current)
    return () => { rest.current?.kill(); shavings.current?.stop() }
  }, [])
  useEffect(() => unlockOnTouch(() => setTapFirst(false)), [])

  // The coin moves on: foil comes off and shavings fly wherever there still was some. Returns how far it went.
  const rub = (s, to, size) => {
    const canvas = foil.current
    const { x, y } = s
    const far = scrape(canvas, s, to, size)
    if (!far) return 0
    // The scratched area is counted in squares a little smaller than the stroke. A fast stroke arrives as a few
    // far-apart points, so count every square along the line.
    const cell = brush(canvas) * 0.66
    const steps = Math.ceil(far / (cell / 2))
    for (let i = 0; i <= steps; i++) {
      const [px, py] = [x + ((to.x - x) * i) / steps, y + ((to.y - y) * i) / steps]
      const inside = (cx, cy) => cx >= 0 && cy >= 0 && cx < canvas.clientWidth && cy < canvas.clientHeight
      const square = (cx, cy) => `${Math.floor(cx / cell)},${Math.floor(cy / cell)}`
      for (const side of [-0.33, 0, 0.33]) {
        const [cx, cy] = [px - ((to.y - y) / far) * size * side, py + ((to.x - x) / far) * size * side]
        if (inside(cx, cy)) clear.current.add(square(cx, cy))
      }
      const key = square(px, py)
      if (!inside(px, py) || cells.current.has(key)) continue
      cells.current.add(key)
      shavings.current?.shed(px, py, (to.x - x) / far, (to.y - y) / far, size * 0.7)
    }
    return far
  }

  const scratched = () => {
    const { clientWidth: w, clientHeight: h } = foil.current
    const cell = brush(foil.current) * 0.66
    return clear.current.size / (Math.ceil(w / cell) * Math.ceil(h / cell))
  }

  const reveal = () => {
    if (opened.current) return
    opened.current = true
    setTouched(true)
    if (reducedMotion()) { setBare(true); setOpen(true); return }
    // The same coin, quick and slanted from side to side as a hand would: from where the finger is to the nearer end,
    // then across the whole poster.
    const canvas = foil.current
    const { clientWidth: w, clientHeight: h } = canvas
    const size = brush(canvas) * 1.9
    const rows = Math.ceil((h * 1.3) / (size * 0.52))
    const { x, y } = stroke.current ?? { x: w, y: 0 }
    const upwards = y > h / 2
    const at = (p) => {
      const across = (1 - Math.cos(Math.PI * p * rows)) / 2 // slows at each end, like a hand turning back
      const down = -0.15 + 1.3 * p + (0.5 - across) * 0.3
      return { x: w * (across * 1.1 - 0.05), y: h * (upwards ? 1 - down : down) }
    }
    const s = startStroke(canvas, { x, y }, size)
    const hand = { p: 0 }
    rest.current = gsap.to(hand, {
      p: 1, duration: 1.9 - scratched(), ease: 'sine.inOut',
      onUpdate: () => { rub(s, at(hand.p), size) }, // silent: the sound is only for the guest's own hand
      onComplete: () => setBare(true),
    })
  }
  // On phones the browser only allows sound once a finger lifts, so a finger still on the ticket holds the show back.
  const begin = () => { if (!stroke.current || audioReady()) setShow(true) }
  useEffect(() => {
    if (!bare || reducedMotion()) return
    const wait = setTimeout(begin, 350) // a moment to see who it is before the lights go
    return () => clearTimeout(wait)
  }, [bare])

  useLayoutEffect(() => { if (open) title.current.focus({ preventScroll: true }) }, [open])
  // Phones got a taller stub, so the sections below are measured again, after the show so that it does not stutter.
  useLayoutEffect(() => { if (open && !show) ScrollTrigger.refresh() }, [open, show])

  // The stub's details come in one after the other.
  useLayoutEffect(() => {
    if (!open || reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('[data-details] > *', { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.06, delay: 0.1, ease: 'power3.out' })
    }, root)
    return () => ctx.revert()
  }, [open])

  const point = (e) => {
    const box = foil.current.getBoundingClientRect()
    return { x: e.clientX - box.left, y: e.clientY - box.top }
  }
  const scratch = (e) => {
    if (stroke.current?.id !== e.pointerId || held) return // not scratching, or a second finger, or stopped
    const canvas = foil.current
    // Every point the finger passed, not only the last one of the frame, so quick curves stay round.
    const points = e.nativeEvent.getCoalescedEvents?.() ?? []
    let far = 0
    for (const p of points.length ? points : [e]) far += rub(stroke.current, point(p), brush(canvas) * 1.15)
    if (far) {
      const s = stroke.current
      scratchSound(far / Math.max(e.timeStamp - s.time, 4))
      s.time = e.timeStamp
      s.far += far
      // Android only allows sound once a finger lifts, so a guest who never lifts would scratch it all in silence. The
      // first stroke stops after one pass across the ticket; lifting always frees it, with or without sound.
      if (e.pointerType !== 'mouse' && !lifted.current && !audioReady() && s.far > canvas.clientWidth) setHeld(true)
    }
    if (scratched() >= ENOUGH) reveal()
  }
  const start = (e) => {
    if (e.button || opened.current || stroke.current || tapFirst) return
    setTouched(true)
    e.currentTarget.setPointerCapture(e.pointerId)
    stroke.current = { ...startStroke(foil.current, point(e), brush(foil.current) * 1.15), id: e.pointerId, time: e.timeStamp, far: 0 }
  }
  const stop = (e) => {
    if (tapFirst && e.type === 'pointerup') { // the sound opens now; if it cannot, the scratching still can
      lifted.current = true
      setTapFirst(false)
    }
    if (stroke.current?.id !== e.pointerId) return
    stroke.current = null
    lifted.current = true
    setHeld(false)
    if (opened.current) { if (bare) begin(); return }
    if (cells.current.size <= 3) setTouched(false) // only a tap: the hand comes back
  }

  const [first, surname] = NEW_YEAR.artist.split(' ')

  return (
    <section id="new-year" ref={root} className="on-dark relative overflow-hidden bg-red-900 py-[clamp(72px,8vw,104px)] text-snow">
      <div className="snow" />
      <div className="wrap relative">
        <div>
          <p className="t-label text-gold">31 December</p>
          <h2 className="t-h2 mt-4 font-night text-[clamp(1.875rem,1rem+4vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em]">New Year's Eve <span className="block text-gold">is a secret.</span></h2>
          <p className="t-lead mt-4 text-snow/80">Scratch the gold ticket to see who is playing.</p>
        </div>

        <div data-ticket className="relative mt-8 grid overflow-hidden rounded-[28px] bg-cream text-ink lg:mt-10 lg:grid-cols-[1.45fr_1fr]">
          {/* The poster, and its foil. */}
          <div className="@container relative isolate aspect-[6/7] select-none overflow-hidden bg-midnight text-snow sm:aspect-[16/10] lg:aspect-auto">
            <div inert={!open} className="absolute inset-0">
              <img {...photoProps(NEW_YEAR.img, '(min-width: 1024px) 60vw, 130vw')} alt="" loading="lazy" decoding="async" draggable="false"
                className="absolute inset-0 size-full object-cover object-[50%_20%]" />
              <span className="absolute left-5 top-5 z-[1] inline-flex items-center gap-1.5 rounded-full bg-snow px-3 py-1.5 text-[0.8125rem] font-bold leading-none text-ink sm:left-8 sm:top-8">
                <span aria-hidden="true" className="text-pop">★</span>{NEW_YEAR.kind}
              </span>
              <button type="button" onClick={() => setShow(true)}
                className={`absolute right-5 top-3.5 z-[1] min-h-11 rounded-full border border-snow/30 bg-midnight/60 px-4 text-[0.875rem] font-semibold transition-colors hover:bg-midnight motion-reduce:hidden sm:right-8 sm:top-6 ${show || !open ? 'invisible' : ''}`}>Play again</button>
              <div className="absolute inset-x-0 bottom-0 z-[1] bg-linear-to-t from-midnight/90 via-midnight/55 to-transparent px-5 pb-5 pt-16 sm:px-8 sm:pb-7">
                <h3 ref={title} tabIndex={-1} className="font-night text-[clamp(1.875rem,12.2cqw,4.75rem)] font-bold leading-[1.04] tracking-[-0.04em] outline-none">
                  <span className="block">{first}</span>{' '}
                  <span className="block">{surname} <span className="text-gold">Live</span></span>
                </h3>
              </div>
            </div>
            <canvas ref={foil} aria-hidden="true" onPointerDown={start} onPointerMove={scratch} onPointerUp={stop} onPointerCancel={stop} style={{ cursor: COIN }}
              className={`absolute inset-0 z-[2] size-full touch-none drop-shadow-[0_1px_1px_rgb(0_0_0/0.45)] transition-opacity duration-300 ${bare ? 'pointer-events-none opacity-0' : ''}`} />
            {/* A hand rubbing the air over the foil: how to do it. It never scratches anything itself. */}
            <svg aria-hidden="true" viewBox="0 0 24 24" className={`rub-hand ${tapFirst ? 'tap' : ''} pointer-events-none absolute left-1/2 top-[74%] z-[3] w-[clamp(64px,13cqw,92px)] fill-snow stroke-ink stroke-[1.3] transition-opacity duration-300 [stroke-linejoin:round] ${touched ? 'opacity-0' : ''}`}>
              <path d="M7 15l-1.76-1.76a2 2 0 0 0-2.83 2.82l3.6 3.6C7.5 21.14 9.2 22 12 22h2a8 8 0 0 0 8-8v-3a2 2 0 1 0-4 0v-1a2 2 0 1 0-4 0V9a2 2 0 1 0-4 0V4a2 2 0 1 0-4 0v10z" />
              <path className="fill-none" d="M10 9v2.5M14 10v1.5M18 11v1" strokeLinecap="round" />
            </svg>
            <p role="status" className="pointer-events-none absolute inset-x-5 bottom-5 z-[3] text-center">
              {held && <span className="inline-block rounded-full bg-ink px-5 py-3 text-[1rem] font-semibold leading-tight text-snow">Lift your finger, then rub again</span>}
            </p>
          </div>

          {/* The stub, torn along the dashed edge: across on phones, down the side on lg. Both states share one cell, so on lg the ticket keeps its size. */}
          <div className="on-light relative grid border-t-2 border-dashed border-ink/35 px-5 py-7 sm:px-8 lg:border-l-2 lg:border-t-0 lg:px-10 lg:py-9">
            <span aria-hidden="true" className="absolute -left-[15px] -top-[15px] z-[3] size-7 rounded-full bg-red-900" />
            <span aria-hidden="true" className="absolute z-[3] size-7 rounded-full bg-red-900 max-lg:-right-3.5 max-lg:-top-[15px] lg:-bottom-3.5 lg:-left-[15px]" />

            <div className={`self-center [grid-area:1/1] ${open ? 'hidden' : ''}`}>
              <h3 className="font-night text-[clamp(1.375rem,1.1rem+1.2vw,2rem)] font-bold leading-[1.1] tracking-[-0.03em]">Who is on <span className="lg:block">stage?</span></h3>
              <p className="mt-3 max-w-[34ch] text-ink-2">Rub the gold with your finger or mouse. Turn your sound on first.</p>
              <button type="button" onClick={reveal} className="btn btn-secondary mt-5 w-full sm:w-auto"><Roll>Show me the ticket</Roll></button>
            </div>

            <div data-details className={`self-center [grid-area:1/1] ${open ? '' : 'max-lg:hidden lg:invisible'}`}>
              <p className="font-night text-[clamp(1.25rem,1.1rem+0.7vw,1.625rem)] font-bold leading-[1.1] tracking-[-0.03em]">{NEW_YEAR.date}</p>
              <p className="mt-1.5 text-[1.125rem] font-semibold">{NEW_YEAR.time}</p>
              <p className="mt-4 text-[1.125rem] font-semibold leading-snug">{NEW_YEAR.venue}<span className="mt-0.5 block text-[1rem] font-normal text-ink-2">{NEW_YEAR.address}</span></p>
              {/* Wrapped: the entrance moves the wrapper, as .btn has a transform transition of its own that would leave it out of place. */}
              <p className="mt-5"><a href={NEW_YEAR.map} target="_blank" rel="noopener" className="btn btn-primary w-full"><Roll>Get directions</Roll></a></p>
              <div className="@container mt-6 border-t border-ink/15 pt-5">
                <h4 className="font-night text-[1rem] font-bold uppercase leading-[1.2] tracking-[-0.02em]">Exclusive for <span className="inline-block">Kratos members</span></h4>
                <p className="mt-2 font-semibold">Entry is <b>FREE</b> for Kratos members only.</p>
                <p className="mt-1 text-ink-2">Want to invite a friend? Please connect with the Kratos Management Team.</p>
                <div className="mt-4 grid gap-2 @min-[300px]:grid-cols-2"><Contacts className="btn btn-secondary !px-2" /></div>
                <p className="mt-4 text-[0.8125rem] text-ink-2">Photo: {NEW_YEAR.photoBy}</p>
              </div>
            </div>
          </div>
          <canvas ref={dust} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[4] size-full" />
        </div>
      </div>
      {show && <ConcertShow target={foil} onDrop={() => setOpen(true)} onDone={() => setShow(false)} />}
    </section>
  )
}
