import Decor from '../components/Decor'
import { gsap } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../hooks/useGsap'
import { EVENT } from '../data/content'
import Roll from '../components/Roll'
import { addToCalendar } from '../lib/invite'

const ROWS = [
  ['Dates', 'Fri 25 – Sun 27 December 2026'],
  ['Doors', `Every night, ${EVENT.time}`],
  ['Venue', EVENT.venue ?? 'Announced soon'],
  ['Entry', EVENT.entry],
  ['Who', 'Families, friends and kids of every age'],
]

// One big admit-one ticket. It lands crooked and straightens as it scrolls into place;
// the stub on the right tilts as if about to tear off when you hover it.
export default function Venue() {
  const root = useGsap((mm) => {
    mm.add(MOTION_OK, () => {
      gsap.fromTo('[data-ticket]', { rotation: -7, y: 120, scale: 0.9 }, {
        rotation: 0, y: 0, scale: 1, ease: 'none',
        scrollTrigger: { trigger: '#venue', start: 'top bottom', end: 'center center', scrub: true },
      })
    })
  })

  return (
    <section id="venue" ref={root} className="on-dark relative overflow-hidden bg-night py-[clamp(88px,12vw,160px)] text-snow">
      <div className="wrap">
        <p className="t-label text-pop">The details</p>
        <h2 className="t-h2 mt-4 font-night text-[clamp(2.125rem,1rem+4.4vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">Keep this <span className="block text-pop">handy.</span></h2>

        <div data-ticket className="group mt-12 flex max-md:flex-col">
          <div className="ticket relative flex-1 overflow-hidden rounded-[28px] bg-red p-6 text-snow [--tear:100%] md:p-10 max-md:[--tear:50%] max-md:[mask:none]">
            <Decor name="star" className="absolute -right-5 -top-9 w-20 animate-[spin_24s_linear_infinite] sm:-right-6 sm:-top-8 sm:w-32 md:w-44" />
            <p className="t-label text-snow">Admit one family · Invite only</p>
            <p className="mt-4 font-night text-[clamp(2.5rem,0.5rem+7vw,6.5rem)] font-bold leading-none tracking-[-0.03em]">25—27 <span className="text-gold">Dec</span></p>
            <dl className="mt-6 grid grid-cols-2 gap-x-5 md:mt-8 md:gap-x-10">
              {ROWS.map(([k, v]) => (
                <div key={k} className={`border-t-2 border-dashed border-snow/35 py-3 ${k === 'Who' || k === 'Dates' || k === 'Entry' ? 'max-sm:col-span-2' : ''}`}>
                  <dt className="t-label text-snow/80">{k}</dt>
                  <dd className="m-0 mt-1 text-base font-semibold sm:text-[1.125rem]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          {/* on-light: the section is dark, but the stub is gold, so its button takes the light-ground (red) style. */}
          <div className="ticket on-light relative grid shrink-0 grid-cols-[auto_1fr] items-end gap-x-5 gap-y-5 rounded-[28px] md:flex md:flex-col md:justify-between md:gap-6 border-l-4 border-dashed border-red-900 bg-gold p-6 text-ink transition-transform duration-500 ease-[var(--ease-spring)] [--tear:0%] md:w-[min(30%,300px)] md:origin-bottom-left md:p-8 md:group-hover:rotate-[4deg] max-md:border-l-0 max-md:border-t-4 max-md:[mask:none]">
            <div>
              <p className="t-label">No.</p>
              <p className="font-night text-[2.75rem] font-bold leading-none tracking-[-0.03em] md:text-[3.25rem]">2026</p>
            </div>
            <div className="barcode mb-2 h-12 w-full text-ink md:mb-0 md:h-16" aria-hidden="true" />
            <button type="button" onClick={() => addToCalendar()} className="btn btn-primary col-span-2 w-full"><Roll>Save the dates</Roll></button>
          </div>
        </div>
      </div>
    </section>
  )
}
