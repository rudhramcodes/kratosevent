import { useRef, useState } from 'react'
import Decor from '../components/Decor'
import { gsap, ScrollTrigger, scrollToY, SCRUB } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../hooks/useGsap'
import { addToCalendar, shareInvite } from '../lib/invite'
import { EVENT, NIGHTS } from '../data/content'
import Roll from '../components/Roll'
import Contacts from '../components/Contacts'

// will-change: GSAP moves these with plain transforms, which the browser would otherwise repaint (gradients, clip-paths, shadow) every scroll frame.
const ENVELOPE = '[grid-area:1/1] w-[min(calc(100vw-2*var(--gutter)),520px)] aspect-[1.56] invisible will-change-transform'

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

// Who can come: a gold member pass. The notches sit on the tear line, in the section's midnight.
function MemberPass({ className = '' }) {
  return (
    <aside aria-label="Members only" className={`@container on-light w-full max-w-[500px] overflow-hidden rounded-[20px] bg-gold px-6 py-6 text-ink xl:px-10 xl:py-7 ${className}`}>
      <h3 className="font-night text-[clamp(1rem,7.5cqw,1.75rem)] font-bold uppercase leading-[1.1] tracking-[-0.02em]">Exclusive for <span className="block">Kratos members</span></h3>
      <div aria-hidden="true" className="relative my-5 border-t-2 border-dashed border-ink/35 before:absolute before:-left-[37px] before:-top-[14px] before:size-[26px] before:rounded-full before:bg-midnight after:absolute after:-right-[37px] after:-top-[14px] after:size-[26px] after:rounded-full after:bg-midnight xl:before:-left-[53px] xl:after:-right-[53px]" />
      <p className="text-[1.125rem] font-semibold leading-snug">Entry is <b>FREE</b> for Kratos members only.</p>
      <p className="mt-2">Want to invite a friend? Please connect with the Kratos Management Team.</p>
      <div className="mt-4 grid gap-2 @min-[300px]:grid-cols-2"><Contacts className="btn btn-secondary !px-2" /></div>
    </aside>
  )
}

// Midnight, right after the hero, before the lineup. Scroll opens the envelope: the green wax seal pops off, the flap lifts, the card slides
// out and grows while the envelope drops away. Tapping the envelope glides the page to the end of that same scroll, so tap
// and scroll play one animation. With reduced motion the open card sits on the page.
export default function Invite() {
  const openTo = useRef(null)
  const root = useGsap((mm, el) => {
    mm.add(MOTION_OK, () => {
      const stage = el.querySelector('[data-stage]')
      const card = el.querySelector('[data-card]')
      const env = el.querySelectorAll('[data-env]')
      const flap = el.querySelector('[data-flap]')
      const box = () => env[0].getBoundingClientRect()
      const fit = () => Math.min((box().width * 0.82) / card.offsetWidth, (box().height * 0.8) / card.offsetHeight)

      // The open card's scale. Sized to the stage (100svh), not innerHeight: on phones that also counts the space under the browser's
      // bars, and the card would run over the pass below. Phones keep less room around it, as the pass brings its own space.
      const open = () => Math.min(1, (stage.offsetHeight - (innerWidth < 768 ? 112 : 160)) / card.offsetHeight)
      // The pass under the card is as wide as the open card, set before each measure since its height moves everything below.
      const pass = el.querySelector('[data-pass]')
      const fitPass = () => { pass.style.width = `${card.offsetWidth * open()}px` }
      fitPass()
      ScrollTrigger.addEventListener('refreshInit', fitPass)

      gsap.set([...env, '[data-seal]', '[data-hint]', '[data-tap]'], { autoAlpha: 1 })
      const tl = gsap.timeline({
        scrollTrigger: { trigger: stage, start: 'top top', end: '+=170%', pin: true, scrub: SCRUB, invalidateOnRefresh: true, anticipatePin: 1 },
      })
        .fromTo(card, { scale: fit, y: () => box().height * 0.06, zIndex: 2 }, { scale: fit, y: () => box().height * 0.06, duration: 0.01 }, 0)
        .to(['[data-hint]', '[data-tap]'], { autoAlpha: 0, duration: 0.3 }, 0)
        // The wax seal presses in, then pops off and fades before the flap lifts.
        .to('[data-seal]', { scale: 1.1, duration: 0.12, ease: 'power1.out' }, 0)
        .to('[data-seal]', { scale: 0.85, rotation: -12, autoAlpha: 0, duration: 0.25, ease: 'power2.in' }, 0.12)
        .to(flap, { rotateX: 180, duration: 1, ease: 'power2.inOut' }, 0.4)
        .set(flap, { zIndex: 1 }, 0.9)
        .to(card, { y: () => -box().height * 0.8, duration: 1, ease: 'power2.out' }, 1.2)
        .set(card, { zIndex: 6 }, 2.2)
        .to(card, { y: 32, scale: open, duration: 1.2, ease: 'power2.inOut' }, 2.2)
        .to(env, { y: () => innerHeight * 0.7, autoAlpha: 0, duration: 1.1, ease: 'power2.in' }, 2.2)
        // Both buttons fade in together, with no slide: stopping mid-scroll must never leave them out of line.
        .from('[data-card-action]', { autoAlpha: 0, duration: 0.4 }, 3)
      // A slow, even glide (about 4s) so each step of the opening reads: seal, flap, card out, card grows.
      openTo.current = () => scrollToY(tl.scrollTrigger.end, 4.2)
      return () => { openTo.current = null; ScrollTrigger.removeEventListener('refreshInit', fitPass); pass.style.width = '' }
    })
  })

  return (
    <section id="invite" ref={root} className="on-dark relative overflow-hidden bg-midnight pb-20 text-snow lg:pb-12">
      <div className="snow" />
      <div className="wrap relative grid gap-8 pt-24 md:pt-32 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="t-label text-pop">For you and yours</p>
          <h2 className="t-h2 mt-4 font-night text-[clamp(2.125rem,1rem+4.4vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">Your invite <span className="block text-pop">is sealed.</span></h2>
          <p className="t-lead mt-4 text-snow/80">Tap it or scroll to open it, then save the dates.</p>
        </div>
        <MemberPass className="max-lg:hidden lg:w-[400px] lg:rotate-2 xl:w-[500px]" />
      </div>

      <div data-stage className="relative grid h-[100svh] min-h-[620px] place-items-center overflow-hidden [perspective:1400px]">
        <Decor name="mistletoe" className="absolute left-1/2 top-[76px] w-16 -translate-x-1/2 origin-top animate-[sway_4s_ease-in-out_infinite] md:w-20" />

        {/* Back: its gold-dotted liner shows once the flap lifts. */}
        <div data-env className={`${ENVELOPE} z-[1] rounded-b-[14px] bg-[#4a0d12] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] [background-image:radial-gradient(rgba(242,181,58,0.28)_1.5px,transparent_1.6px)] [background-size:14px_14px]`} />

        {/* The card names the three nights by their shows, so the invite says what each evening is. */}
        <article data-card className="on-light relative z-[2] [grid-area:1/1] w-[min(88vw,440px)] rounded-[18px] bg-cream px-6 pb-6 pt-7 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] sm:px-8 sm:pb-8 sm:pt-9">
          <Decor name="bells" className="absolute -right-5 -top-9 w-20 md:-right-8 md:w-24" />
          <p className="t-label text-red">You're invited</p>
          <p className="mt-3 font-night text-[clamp(1.875rem,8vw,2.625rem)] font-bold leading-[1] tracking-[-0.03em]">
            The Christmas <span className="block text-red">Escape</span>
          </p>
          <p className="mt-3 text-[0.9375rem] text-ink-2">Live music, magic and games for the whole family.</p>
          <ol className="mt-6 border-y border-ink/15">
            {NIGHTS.map((n) => {
              const [day, month] = n.date.split(' ')
              return (
                <li key={n.id} className="flex items-center gap-4 border-t border-ink/10 py-3 first:border-t-0">
                  <span className="w-9 shrink-0 text-center leading-none">
                    <span className="block font-night text-[1.5rem] font-bold tabular-nums">{day}</span>
                    <span className="mt-1 block text-[0.625rem] uppercase tracking-[0.16em] text-ink-2">{month}</span>
                  </span>
                  <span className="min-w-0 flex-1 font-medium">{n.title}</span>
                  <span className="text-[0.8125rem] text-ink-2">{n.weekday.slice(0, 3)}</span>
                </li>
              )
            })}
          </ol>
          <p className="mt-4 flex justify-between gap-4 text-[0.875rem]">
            <span><span className="font-medium">{EVENT.time}</span><span className="text-ink-2"> each night</span></span>
            <span className="font-medium">{EVENT.venue}</span>
          </p>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <ActionButton label="Add to calendar" done="Saved to calendar ✓" run={addToCalendar} className="btn btn-primary !px-4" />
            <ActionButton label="Share the invite" done="Opening share…" run={shareInvite} className="btn btn-secondary !px-4" />
          </div>
        </article>

        {/* Front pocket: side folds a shade darker than the bottom fold, a gold trim, and the addressee. */}
        <div data-env className={`${ENVELOPE} z-[3] overflow-hidden rounded-b-[14px] [clip-path:polygon(0_0,50%_54%,100%_0,100%_100%,0_100%)]`}>
          <div className="absolute inset-0 bg-[#a3161f]" />
          <div className="absolute inset-0 bg-[linear-gradient(160deg,#8c121a,#a3161f)] [clip-path:polygon(0_100%,50%_54%,100%_100%)]" />
          <div className="absolute bottom-[7%] left-1/2 -translate-x-1/2 whitespace-nowrap text-center text-snow">
            <p className="text-[0.625rem] uppercase tracking-[0.18em] text-gold sm:text-[0.6875rem]">Specially for</p>
            <p className="mt-1 font-night text-[clamp(0.9375rem,3.6vw,1.375rem)] font-bold leading-none">You &amp; your family</p>
          </div>
        </div>
        <div data-env data-flap className={`${ENVELOPE} z-[4] origin-top bg-[linear-gradient(180deg,#c4202b,#b01b25_60%,#96161f)] [clip-path:polygon(0_0,100%_0,50%_56%)]`} />
        {/* Green "Merry Christmas" wax seal on the flap's tip (the tip sits 6% of the envelope's height below its middle). */}
        <div data-seal aria-hidden="true" className="invisible will-change-transform relative z-[5] [grid-area:1/1] w-[clamp(54px,13vw,74px)] translate-y-[calc(min(calc(100vw-2*var(--gutter)),520px)/1.56*0.06)]">
          <Decor name="seal" eager className="w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] pointer-coarse:drop-shadow-none" />
        </div>
        <button type="button" data-tap onClick={() => openTo.current?.()} aria-label="Open your invite" className={`${ENVELOPE} z-[7] cursor-pointer rounded-b-[14px]`} />
        <p data-hint className="t-label invisible motion-reduce:hidden absolute bottom-10 left-0 right-0 text-center">Tap the envelope or scroll ↓</p>
      </div>

      {/* Phones and tablets: the pass comes after the card, so the heading leads straight to the envelope. Desktop has it beside the heading. */}
      <div data-pass className="relative mx-auto w-[min(88vw,440px)] max-md:mt-6 lg:hidden"><MemberPass /></div>
    </section>
  )
}
