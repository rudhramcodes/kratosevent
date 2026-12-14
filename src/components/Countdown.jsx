import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, reducedMotion } from '../lib/scroll'
import { EVENT } from '../data'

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
const STRIP = Array.from({ length: 30 }, (_, i) => i % 10)
const at = (idx) => ({ yPercent: (-idx / 30) * 100 })

function Digit({ d, delay }) {
  const strip = useRef(null)
  const idx = useRef(null)
  useLayoutEffect(() => {
    const n = Number(d)
    const el = strip.current
    if (idx.current === null) {
      idx.current = 10 + n
      if (reducedMotion()) return void gsap.set(el, at(idx.current))
      gsap.fromTo(el, at(20 + n), { ...at(idx.current), duration: 1.8, delay, ease: 'expo.inOut' })
      return
    }
    const steps = (idx.current - 10 - n + 10) % 10
    if (!steps) return
    idx.current -= steps
    if (reducedMotion()) return void gsap.set(el, at((idx.current = 10 + n)))
    gsap.to(el, {
      ...at(idx.current), duration: 0.9, ease: 'expo.out', overwrite: true,
      onComplete: () => { if (idx.current < 10) gsap.set(el, at((idx.current += 10))) },
    })
  }, [d, delay])
  return (
    <span className="relative inline-block h-[1.05em] w-[0.53em] overflow-hidden text-center">
      <span ref={strip} aria-hidden="true" className="block will-change-transform">
        {STRIP.map((n, i) => <span key={i} className="block h-[1.05em]">{n}</span>)}
      </span>
      <span className="sr-only">{d}</span>
    </span>
  )
}

// Four ticket cells, one per unit.
export default function Countdown(props) {
  const [units, setUnits] = useState(parts)
  useEffect(() => {
    const id = setInterval(() => setUnits(parts()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <div role="timer" aria-label="Time until the first night, 25 December at 7:30 PM" {...props}>
      <p className="t-label">First night starts in</p>
      <div className="mt-3 flex gap-2">
        {units.map(([v, label], i) => (
          <span key={label} className={`flex min-w-[4.25rem] flex-1 flex-col items-center rounded-2xl border-2 px-2 pb-1.5 pt-2.5 sm:flex-none border-ink`}>
            <b className="poster flex text-[2.25rem] leading-[1.05]">{[...pad(v)].map((d, j) => <Digit key={j} d={d} delay={1.1 + i * 0.12 + j * 0.06} />)}</b>
            <small className={`mt-0.5 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-2`}>{label}</small>
          </span>
        ))}
      </div>
    </div>
  )
}
