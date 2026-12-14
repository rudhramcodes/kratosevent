import { gsap, ScrollTrigger } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../lib/useGsap'

const ROW_A = ['DJ Vyas & S Kumar', 'Hairat Live', 'Ramji Gulati', 'Magic Show', 'Joker Show']
const ROW_B = ['Santa & friends', 'Costume parade', 'Bouncy castle', 'Mind reader', 'Face painting', 'Robot battle']

function Ribbon({ items, className, dir }) {
  return (
    <div data-ribbon data-dir={dir} className={`absolute left-1/2 top-1/2 w-[130vw] -translate-x-1/2 -translate-y-1/2 overflow-hidden py-3 md:py-4 ${className}`}>
      <div data-track className="flex w-max">
        {[0, 1].map((k) => (
          <div key={k} aria-hidden={k ? 'true' : undefined} className="flex shrink-0 items-center">
            {items.map((t) => (
              <span key={t} className="poster flex items-center whitespace-nowrap text-[clamp(2.25rem,5.5vw,5.5rem)] leading-[0.9]">
                {t}<span aria-hidden="true" className="mx-[0.35em] text-[0.6em] text-gold">✶</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

// Two ribbons cross like the ribbon on a gift, each running its own way.
// Scrolling speeds them up, and scrolling back up turns them round.
export default function Marquee() {
  const root = useGsap((mm) => {
    mm.add(MOTION_OK, () => {
      const loops = gsap.utils.toArray('[data-ribbon]').map((r) => {
        const dir = Number(r.dataset.dir)
        return gsap.fromTo(r.querySelector('[data-track]'), { xPercent: dir > 0 ? -50 : 0 }, { xPercent: dir > 0 ? 0 : -50, duration: 38, ease: 'none', repeat: -1 })
      })
      let heading = 1
      const st = ScrollTrigger.create({
        trigger: '#marquee', start: 'top bottom', end: 'bottom top',
        onUpdate: (self) => {
          heading = self.direction
          const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 6)
          loops.forEach((l) => gsap.to(l, { timeScale: heading * boost, duration: 0.2, overwrite: true }))
          loops.forEach((l) => gsap.to(l, { timeScale: heading, duration: 1.2, delay: 0.2 }))
        },
      })
      // The cross starts wider and settles as the section scrolls in, so both ribbons always show. They stay 130vw wide, so the ends never show.
      gsap.from('[data-ribbon]', { rotation: (i) => (i ? -3 : 3), ease: 'none', scrollTrigger: { trigger: '#marquee', start: 'top bottom', end: 'center center', scrub: true } })
      return () => st.kill()
    })
  })

  return (
    <section id="marquee" ref={root} aria-label="On the lineup" className="relative h-[clamp(240px,42vw,460px)] overflow-hidden">
      <p className="sr-only">On the lineup: {ROW_A.join(', ')}. Also: {ROW_B.join(', ')}.</p>
      <Ribbon items={ROW_B} dir={1} className="rotate-[6deg] bg-pine text-snow max-md:rotate-[10deg]" />
      <Ribbon items={ROW_A} dir={-1} className="-rotate-[5deg] bg-red text-snow max-md:-rotate-[9deg]" />
    </section>
  )
}
