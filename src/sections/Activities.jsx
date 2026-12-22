import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../hooks/useGsap'
import { photoProps } from '../lib/photos'
import { ACTIVITIES, CATEGORIES, NIGHTS } from '../data/content'

const SIZES = '(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw'
const RATIO = 5 / 4 // the cards are 4:5 portraits
const DAY = NIGHTS.map((n) => n.date.slice(0, 2))
const when = (nights) => (nights.length === NIGHTS.length ? 'All nights' : nights.map((n) => DAY[n]).join(' · ') + ' Dec')

// One thing to do: its photo fills the card, the name and a line about it sit on the blurred caption.
function Card({ a }) {
  return (
    <li data-card className="relative isolate aspect-[4/5] overflow-hidden rounded-[24px] bg-snow/[0.06] text-snow">
      <img {...photoProps(a.img, SIZES, RATIO)} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.hidden = true }} style={a.pos ? { objectPosition: a.pos } : undefined} className="absolute inset-0 size-full object-cover" />
      <span className="absolute left-3 top-3 z-[1] rounded-full bg-snow px-2.5 py-1 text-[0.75rem] font-bold leading-none text-ink tabular-nums">{when(a.nights)}</span>
      <div className="absolute inset-x-0 bottom-0 z-[1] px-3.5 pb-3 sm:px-4 sm:pb-4">
        <div aria-hidden="true" className="frost"><i /><i /><i /></div>
        <h4 className="text-balance text-[1rem] font-bold leading-[1.15] tracking-[-0.01em] sm:text-[1.125rem]">{a.name}</h4>
        <p className="mt-1 line-clamp-2 text-pretty text-[0.8125rem] leading-snug text-snow/80 max-sm:hidden">{a.text}</p>
      </div>
    </li>
  )
}

// Everything that runs between the shows, grouped (mascots, art, games, roaming artists, rides).
// The night chips show only what is on that night.
export default function Activities() {
  const [night, setNight] = useState(null) // null: all nights
  const shown = ACTIVITIES.filter((a) => night === null || a.nights.includes(night))
  const first = useRef(true)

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

        <div role="group" aria-label="Show what is on" className="-mx-[var(--gutter)] mt-10 flex gap-2 overflow-x-auto px-[var(--gutter)] pb-2 [scrollbar-width:none]">
          <button type="button" aria-pressed={night === null} onClick={() => setNight(null)} className="chip">All nights</button>
          {NIGHTS.map((n, i) => (
            <button key={n.id} type="button" aria-pressed={night === i} onClick={() => setNight(i)} className="chip">{n.date} · {n.title}</button>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">{shown.length} things to do</p>

        {CATEGORIES.map((c) => {
          const items = shown.filter((a) => a.cat === c.id)
          if (!items.length) return null
          return (
            <div key={c.id} className="mt-12">
              <h3 className="flex items-baseline gap-3 border-t border-snow/15 pt-5 text-[1.25rem] font-bold tracking-[-0.01em]">
                {c.label} <span className="text-[0.875rem] font-medium text-snow/60 tabular-nums">{items.length}</span>
              </h3>
              <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
                {items.map((a) => <Card key={a.name} a={a} />)}
              </ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}
