import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { reducedMotion } from '../lib/scroll'
import { EVENT } from '../data/content'
import { loaded } from '../lib/loaded'

const target = new Date(EVENT.start).getTime()
const pad = (n) => String(n).padStart(2, '0')

function parts() {
  const ms = Math.max(0, target - Date.now())
  return [
    [Math.floor(ms / 864e5), 'days'],
    [Math.floor(ms / 36e5) % 24, 'hrs'],
    [Math.floor(ms / 6e4) % 60, 'min'],
    [Math.floor(ms / 1e3) % 60, 'sec'],
  ]
}

// A digit is a strip of 0-9 written three times. It rests in the middle copy (index 10-19).
// Counting down rolls the strip toward the lower copy, then quietly jumps back to the middle,
// so 0 -> 9 rolls one step like a real odometer. On load it spins one full turn and lands.
// CSS transitions, not GSAP: they run on the compositor, so a busy main thread can't stutter them.
const STRIP = Array.from({ length: 30 }, (_, i) => i % 10)
const SPIN = 'cubic-bezier(0.87, 0, 0.13, 1)' // expo in-out
const ROLL = 'cubic-bezier(0.16, 1, 0.3, 1)' // expo out

function move(el, idx, ms = 0, ease = ROLL, delay = 0) {
  el.style.transition = ms ? `transform ${ms}ms ${ease} ${delay}s` : 'none'
  el.style.transform = `translate3d(0, ${(-idx / 30) * 100}%, 0)`
}

// memo: a tick re-renders only the digits that changed (usually just the last one).
const Digit = memo(function Digit({ d, delay }) {
  const strip = useRef(null)
  const idx = useRef(null)
  useLayoutEffect(() => {
    const n = Number(d)
    const el = strip.current
    if (idx.current === null) {
      idx.current = 10 + n
      if (reducedMotion()) return move(el, idx.current)
      move(el, 20 + n)
      loaded.then(() => {
        el.getBoundingClientRect() // commit the start position so the spin animates from it
        move(el, idx.current, 1800, SPIN, delay)
      })
      return
    }
    const steps = (idx.current - 10 - n + 10) % 10
    if (!steps) return
    idx.current -= steps
    if (reducedMotion()) return move(el, (idx.current = 10 + n))
    move(el, idx.current, 600)
  }, [d, delay])
  // Back in the lower copy: jump to the same digit in the middle copy, invisibly.
  const settle = () => { if (idx.current < 10) move(strip.current, (idx.current += 10)) }
  return (
    <span className="relative inline-block h-[1.05em] w-[1ch] overflow-hidden text-center">
      <span ref={strip} aria-hidden="true" onTransitionEnd={settle} className="block will-change-transform">
        {STRIP.map((n, i) => <span key={i} className="block h-[1.05em]">{n}</span>)}
      </span>
      <span className="sr-only">{d}</span>
    </span>
  )
})

// Four equal columns, white on the hero picture. The numbers are in Unbounded, the lineup's display face; each digit
// box is 1ch wide, so it follows the font. Lining figures so every digit sits on one line.
// The two digits overlap by 0.07em: Unbounded's "1" is narrow, so in a full 1ch box "10" looked gapped.
export default function Countdown(props) {
  const [units, setUnits] = useState(parts)
  const box = useRef(null)
  // Ticks on the whole second, and only while the countdown is on screen and the tab is visible.
  useEffect(() => {
    let timer, onScreen = true
    const tick = () => {
      clearTimeout(timer)
      if (!onScreen || document.hidden) return
      setUnits(parts())
      timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 5)
    }
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; tick() })
    io.observe(box.current)
    document.addEventListener('visibilitychange', tick)
    return () => { clearTimeout(timer); io.disconnect(); document.removeEventListener('visibilitychange', tick) }
  }, [])
  return (
    <div ref={box} role="timer" aria-label="Time until the first night, 25 December at 7 PM" {...props}>
      <p className="text-left text-[0.9375rem] font-medium text-white/80">First night starts in</p>
      {/* gap-x keeps the groups apart on narrow phones (justify-between alone let them touch and read as one number). */}
      <div className="flex w-full justify-between gap-x-3 lg:grid lg:max-w-[28rem] lg:grid-cols-4 lg:gap-4">
        {units.map(([v, label], i) => (
          <span key={label} className="flex flex-col items-center lg:justify-self-start">
            <b className="flex font-night text-[min(2.5rem,10vw)] font-bold [&>span+span]:-ml-[0.07em] leading-[1.05] tracking-[-0.02em] lining-nums tabular-nums sm:text-[3rem]">{[...pad(v)].map((d, j) => <Digit key={j} d={d} delay={1 + i * 0.12 + j * 0.06} />)}</b>
            <small className="mt-1 text-[0.875rem] font-medium text-white/80">{label}</small>
          </span>
        ))}
      </div>
    </div>
  )
}
