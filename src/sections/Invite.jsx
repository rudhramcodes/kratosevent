import { useState } from 'react'
import Decor from '../components/Decor'
import { gsap } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../hooks/useGsap'
import { addToCalendar, shareInvite } from '../lib/invite'
import { EVENT } from '../data/content'
import Roll from '../components/Roll'

const ENVELOPE = '[grid-area:1/1] w-[min(calc(100vw-2*var(--gutter)),520px)] aspect-[1.56] invisible'

// A button that says what just happened, then goes back to its label.
function ActionButton({ label, done, run, className }) {
  const [state, setState] = useState(null)
  const click = async () => {
    const result = await run()
    setState(result === false ? null : done)
    setTimeout(() => setState(null), 2400)
  }
  return (
    <button type="button" data-card-action onClick={click} data-done={state ? '' : undefined} className={className}>
      <span aria-live="polite"><Roll>{state ?? label}</Roll></span>
    </button>
  )
}

// Midnight, between the night-blue 21 doors and the details. Scroll opens the envelope: the seal breaks, the flap lifts, the card slides
// out and grows while the envelope drops away. With reduced motion the open card sits on the page.
export default function Invite() {
  const root = useGsap((mm, el) => {
    mm.add(MOTION_OK, () => {
      const stage = el.querySelector('[data-stage]')
      const card = el.querySelector('[data-card]')
      const env = el.querySelectorAll('[data-env]')
      const flap = el.querySelector('[data-flap]')
      const box = () => env[0].getBoundingClientRect()
      const fit = () => Math.min((box().width * 0.82) / card.offsetWidth, (box().height * 0.8) / card.offsetHeight)

      gsap.set([...env, '[data-seal]', '[data-hint]'], { autoAlpha: 1 })
      gsap.timeline({
        scrollTrigger: { trigger: stage, start: 'top top', end: '+=170%', pin: true, scrub: true, invalidateOnRefresh: true, anticipatePin: 1 },
      })
        .fromTo(card, { scale: fit, y: () => box().height * 0.06, zIndex: 2 }, { scale: fit, y: () => box().height * 0.06, duration: 0.01 }, 0)
        .to('[data-hint]', { autoAlpha: 0, duration: 0.3 }, 0)
        .to('[data-seal]', { scale: 0.4, rotation: -30, autoAlpha: 0, duration: 0.35, ease: 'back.in(2)' }, 0)
        .to(flap, { rotateX: 180, duration: 1, ease: 'power2.inOut' }, 0.2)
        .set(flap, { zIndex: 1 }, 0.7)
        .to(card, { y: () => -box().height * 0.8, duration: 1, ease: 'power2.out' }, 1.2)
        .set(card, { zIndex: 6 }, 2.2)
        .to(card, { y: 32, scale: () => Math.min(1, (innerHeight - 160) / card.offsetHeight), duration: 1.2, ease: 'power2.inOut' }, 2.2)
        .to(env, { y: () => innerHeight * 0.7, autoAlpha: 0, duration: 1.1, ease: 'power2.in' }, 2.2)
        .from('[data-card-action]', { y: 16, autoAlpha: 0, stagger: 0.1, duration: 0.4 }, 3.1)
    })
  })

  return (
    <section id="invite" ref={root} data-open className="on-dark relative overflow-hidden bg-midnight pb-12 text-snow">
      <div className="snow" />
      <div className="wrap relative pt-24 md:pt-32">
        <p className="t-label text-pop">For you and yours</p>
        <h2 className="t-h2 mt-4 font-night text-[clamp(2.125rem,1rem+4.4vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">Your invite <span className="block text-pop">is sealed.</span></h2>
        <p className="t-lead mt-4 text-snow/80">Scroll to open it. Save the dates, then send it to the people you want there.</p>
      </div>

      <div data-stage className="relative grid h-[100svh] min-h-[620px] place-items-center overflow-hidden [perspective:1400px]">
        <Decor name="mistletoe" className="absolute left-1/2 top-[76px] w-16 -translate-x-1/2 origin-top animate-[sway_4s_ease-in-out_infinite] md:w-20" />

        <div data-env className={`${ENVELOPE} z-[1] rounded-[12px] bg-red-900`} />

        <article data-card className="on-light relative z-[2] [grid-area:1/1] w-[min(88vw,460px)] rounded-[16px] bg-cream p-3 text-ink">
          <Decor name="bells" className="absolute -right-5 -top-9 w-20 md:-right-8 md:w-24" />
          <div className="rounded-[10px] border-2 border-dashed border-ink/30 px-5 py-7 text-center sm:px-8 sm:py-9">
            <p className="t-label">You're invited to</p>
            <p className="mt-3 font-night text-[clamp(1.875rem,8vw,2.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
              The Christmas <span className="block text-red">Escape</span>
            </p>
            <p className="mx-auto mt-4 max-w-[30ch] text-ink-2">Three nights of live music, magic and games. Bring the whole family.</p>
            <dl className="mt-6 text-left text-[0.9375rem]">
              {[['When', EVENT.dates], ['Time', EVENT.time], ['Where', EVENT.venue ?? 'Venue announced soon']].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-t border-ink/15 py-2.5">
                  <dt className="text-ink-2">{k}</dt><dd className="m-0 text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              <ActionButton label="Add to calendar" done="Saved to calendar ✓" run={addToCalendar} className="btn btn-primary !px-4" />
              <ActionButton label="Share the invite" done="Opening share…" run={shareInvite} className="btn btn-secondary !px-4" />
            </div>
          </div>
        </article>

        <div data-env className={`${ENVELOPE} z-[3] rounded-[12px] bg-red-700 [clip-path:polygon(0_0,50%_54%,100%_0,100%_100%,0_100%)]`} />
        <div data-env data-flap className={`${ENVELOPE} z-[4] origin-top rounded-t-[12px] bg-red [clip-path:polygon(0_0,100%_0,50%_56%)]`} />
        <div data-seal aria-hidden="true" className="invisible z-[5] [grid-area:1/1] grid size-16 translate-y-[calc(min(calc(100vw-2*var(--gutter)),520px)/1.56*0.06)] place-items-center rounded-full bg-gold font-night text-lg font-bold text-ink">CE</div>
        <p data-hint className="t-label invisible motion-reduce:hidden absolute bottom-10 left-0 right-0 text-center">Scroll to open ↓</p>
      </div>
    </section>
  )
}
