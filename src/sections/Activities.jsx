import { useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../hooks/useGsap'
import { ACTIVITIES, CATEGORIES } from '../data/content'
import Roll from '../components/Roll'

// Door fronts cycle through the poster colours; the numbers on gold are ink, the rest snow.
// No night-blue door: the section itself is night blue, so that one is deep holly instead.
const FRONTS = ['bg-red text-snow', 'bg-pine text-snow', 'bg-red-900 text-snow', 'bg-gold text-ink']
const LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]))

// An advent calendar: 21 numbered doors, one for each thing to do. Opening a door shows it.
// Hovering peeks a door open; the filter dims the doors outside the chosen category.
export default function Activities() {
  const [opened, setOpened] = useState(() => new Set())
  const [cat, setCat] = useState('all')
  // The door opened last; on phones its full text shows in a note pinned to the bottom of the screen.
  const [last, setLast] = useState(null)

  const root = useGsap((mm) => {
    mm.add(MOTION_OK, () => {
      gsap.set('[data-door]', { autoAlpha: 0, y: 60, rotation: () => gsap.utils.random(-8, 8) })
      ScrollTrigger.batch('[data-door]', {
        start: 'top 92%', once: true,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.9, stagger: 0.05, ease: 'back.out(1.5)' }),
      })
    })
  })

  const toggle = (i) => {
    const closing = opened.has(i)
    setOpened((s) => {
      const next = new Set(s)
      if (closing) next.delete(i)
      else next.add(i)
      return next
    })
    setLast(closing ? (l) => (l === i ? null : l) : i)
  }

  const allOpen = opened.size === ACTIVITIES.length
  // Every door at once, opening one after another like falling dominoes.
  const openAll = () => {
    setLast(null)
    if (allOpen) return setOpened(new Set())
    ACTIVITIES.forEach((_, i) => setTimeout(() => setOpened((s) => new Set(s).add(i)), i * 45))
  }

  return (
    <section id="activities" ref={root} className="on-dark relative bg-night py-[clamp(88px,12vw,160px)] text-snow">
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="t-label text-pop">All three nights</p>
            <h2 className="t-h2 mt-4 font-night text-[clamp(2.125rem,1rem+4.4vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">21 doors. <span className="block text-pop">21 things to do.</span></h2>
          </div>
          <div className="flex flex-col gap-4 lg:items-end">
            <p className="t-lead text-snow/80 lg:text-right">Games, a kids zone, magic and Santa's friends run between the shows. Open a door for the details.</p>
            <div className="flex flex-wrap items-center gap-4">
              <p aria-live="polite" className="t-label tabular-nums"><b className="text-pop">{opened.size}</b> of 21 opened</p>
              <button type="button" onClick={openAll} className="btn btn-secondary !min-h-11"><Roll>{allOpen ? 'Close all doors' : 'Open all doors'}</Roll></button>
            </div>
          </div>
        </div>

        <div role="group" aria-label="Show activities for" className="-mx-[var(--gutter)] mt-10 flex gap-2 overflow-x-auto px-[var(--gutter)] pb-2 [scrollbar-width:none]">
          {CATEGORIES.map((c) => (
            <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className="chip">{c.label}</button>
          ))}
        </div>

        <ul className="mt-6 grid grid-cols-3 gap-2 sm:gap-2.5 md:grid-cols-5 lg:grid-cols-7">
          {ACTIVITIES.map((a, i) => {
            const open = opened.has(i)
            const dim = cat !== 'all' && a.cat !== cat
            return (
              <li key={a.name} data-door className="min-w-0">
                <button type="button" onClick={() => toggle(i)} aria-pressed={open} data-dim={dim || undefined}
                  aria-label={`Door ${i + 1}: ${a.name}${open ? `. ${a.text}` : ''}`}
                  className="door relative block aspect-square w-full cursor-pointer rounded-2xl text-left sm:aspect-[3/4]">
                  {/* Behind the door */}
                  <span className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border-2 border-ink bg-cream-2 p-2.5 text-ink sm:p-3">
                    <span className="t-label text-[0.625rem] text-red sm:text-[0.6875rem]">{LABEL[a.cat]}</span>
                    <span className="mt-auto block text-[clamp(0.875rem,0.8rem+0.4vw,1.2rem)] font-bold leading-[1.1]">{a.name}</span>
                    <span className="mt-1.5 line-clamp-4 max-sm:hidden sm:block text-[0.8125rem] leading-snug text-ink-2">{a.text}</span>
                  </span>
                  {/* The door */}
                  <span className={`door-front absolute inset-0 flex flex-col justify-between rounded-2xl p-2.5 sm:p-3 ${FRONTS[i % 4]}`}>
                    <span aria-hidden="true" className="flex items-center justify-between text-sm"><span>✶</span><span className="size-2.5 rounded-full border-2 border-current" /></span>
                    <span>
                      <span className="block font-night text-[clamp(1.75rem,4.2vw,3.75rem)] font-bold leading-[0.85] tracking-[-0.03em]">{String(i + 1).padStart(2, '0')}</span>
                      <span className="mt-1.5 line-clamp-2 block text-[0.75rem] font-bold leading-tight sm:text-[0.8125rem]">{a.name}</span>
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        {last !== null && (
          <div aria-hidden="true" className="sticky bottom-3 z-10 mt-4 flex items-start gap-3 rounded-2xl bg-cream p-4 text-ink sm:hidden">
            <span className="font-night text-[2rem] font-bold leading-[0.9] text-red">{String(last + 1).padStart(2, '0')}</span>
            <span className="min-w-0">
              <span className="block font-bold leading-tight">{ACTIVITIES[last].name}</span>
              <span className="mt-0.5 block text-sm leading-snug text-ink-2">{ACTIVITIES[last].text}</span>
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
