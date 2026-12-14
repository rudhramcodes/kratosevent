import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, reducedMotion } from '../lib/scroll'
import { markLoaded } from '../lib/loaded'

// TODO before pushing: set back to true to turn the loader on again.
const SHOW_LOADER = false

const DAYS = Array.from({ length: 25 }, (_, i) => String(i + 1).padStart(2, '0'))

const pageReady = () => Promise.race([
  Promise.all([
    document.fonts?.ready,
    new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }))),
  ]),
  new Promise((r) => setTimeout(r, 5000)), // a slow network never holds the page longer than this
])

// An advent counter: the days of December roll from 01 to 25 while the page loads,
// then a red and a pine curtain lift off the hero on a curved edge.
// Reduced motion skips it; the hero is simply there.
export default function Loader() {
  // Off, or reduced motion: no loader, and the hero starts straight away.
  const [gone, setGone] = useState(SHOW_LOADER ? reducedMotion : true)
  const root = useRef(null)

  useLayoutEffect(() => {
    if (gone) return void markLoaded()
    history.scrollRestoration = 'manual'
    scrollTo(0, 0)
    let live = true
    const ctx = gsap.context(() => {
      const count = gsap.timeline({ defaults: { ease: 'expo.inOut' } })
        .from('[data-in]', { yPercent: 110, duration: 1, stagger: 0.08, ease: 'expo.out' }, 0)
        .to('[data-days]', { yPercent: -96, duration: 2.4 }, 0.15)
        .to('[data-bar]', { scaleX: 1, duration: 2.4 }, 0.15)
      Promise.all([count, pageReady()]).then(() => {
        if (!live) return
        gsap.timeline({ defaults: { ease: 'expo.inOut' }, onComplete: () => setGone(true) })
          .to('[data-out]', { yPercent: -110, duration: 0.7, stagger: 0.05, ease: 'power3.in' })
          .to('[data-bar]', { scaleX: 0, transformOrigin: 'right', duration: 0.6, ease: 'power3.in' }, 0)
          .to('[data-curtain]', { clipPath: 'ellipse(150% 0% at 50% 0%)', duration: 1.25, stagger: { each: 0.14, from: 'end' } }, '-=0.15')
          .add(markLoaded, '-=0.95')
      })
    }, root)
    return () => { live = false; ctx.revert() }
  }, [gone])

  if (gone) return null
  const full = { clipPath: 'ellipse(150% 140% at 50% 0%)' }
  return (
    <div ref={root} role="status" aria-label="Loading the invite" className="fixed inset-x-0 top-0 z-[80] h-lvh">
      <div data-curtain style={full} className="absolute inset-0 bg-pine" />
      <div data-curtain style={full} aria-hidden="true" className="absolute inset-0 flex flex-col bg-red pb-[6svh] pt-[clamp(20px,3vh,40px)] text-snow">
        <p className="wrap overflow-hidden"><span data-in className="block"><span data-out className="serif block text-[clamp(1.5rem,3vw,2.25rem)] leading-tight">The Christmas Escape</span></span></p>

        <div className="wrap mt-auto flex flex-wrap items-end gap-x-6">
          <span className="block overflow-hidden"><span data-out className="block">
            <span className="poster block h-[0.82em] overflow-hidden leading-[0.82] text-[clamp(10rem,46vw,30rem)] tabular-nums">
              <span data-days className="block">{DAYS.map((d) => <span key={d} className="block h-[0.82em]">{d}</span>)}</span>
            </span>
          </span></span>
          <span className="block overflow-hidden pb-[0.12em]"><span data-in className="block"><span data-out className="serif block text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.9]">December</span></span></span>
        </div>

        <div className="wrap mt-6 h-0.5 bg-red-700"><div data-bar className="h-full origin-left scale-x-0 bg-gold" /></div>
      </div>
    </div>
  )
}
