import Decor from '../components/Decor'
import { gsap, SCRUB } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../hooks/useGsap'
import { useFit } from '../hooks/useFit'
import { EVENT } from '../data/content'
import Roll from '../components/Roll'
import Contacts from '../components/Contacts'
import { addToCalendar, shareInvite } from '../lib/invite'

// The last poster: MERRY across the full width in the lineup's Unbounded, letters rising as the footer comes up,
// "Christmas" written in over it in the hero's Bagel Fat One (the page ends as it opens), and the gifts popping up beside.
export default function Footer() {
  const fit = useFit()
  const root = useGsap((mm) => {
    mm.add(MOTION_OK, () => {
      const scrub = { trigger: '[data-word-set]', start: 'top bottom', end: 'bottom bottom', scrub: SCRUB }
      gsap.from('[data-letter]', { yPercent: 105, stagger: 0.06, ease: 'none', scrollTrigger: scrub })
      gsap.from('[data-xmas]', { xPercent: -20, rotation: -8, autoAlpha: 0, ease: 'none', scrollTrigger: scrub })
      gsap.from('[data-gift]', { yPercent: 80, stagger: 0.1, ease: 'none', scrollTrigger: scrub })
    })
  })

  return (
    <footer id="contact" ref={root} className="on-dark overflow-hidden bg-midnight pt-[clamp(88px,10vw,140px)] text-snow">
      <div className="wrap flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="t-label text-pop">See you there</p>
          <h2 className="t-h2 mt-4 font-night text-[clamp(2.125rem,1rem+4.4vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">One night, <span className="block text-pop">or all three.</span></h2>
          <p className="mt-4 font-semibold text-snow/80">{EVENT.dates} · {EVENT.time}</p>
          <p className="mt-4 text-snow/80">Kratos Management Team</p>
          <p className="flex flex-wrap gap-x-6"><Contacts className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" /></p>
        </div>
        <div className="flex flex-col items-start gap-6 sm:items-end">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-1">
            {[['lineup', 'Nights'], ['new-year', '31 Dec'], ['activities', 'Activities'], ['faq', 'FAQ'], ['home', 'Back to top ↑']].map(([id, label]) => (
              <a key={id} href={`#${id}`} className="link inline-flex min-h-11 min-w-11 items-center justify-center font-semibold">{label}</a>
            ))}
          </nav>
          <div className="grid w-full gap-2 sm:flex sm:w-auto sm:justify-end">
            <button type="button" onClick={() => addToCalendar()} className="btn btn-primary"><Roll>Add to calendar</Roll></button>
            <button type="button" onClick={shareInvite} className="btn btn-secondary"><Roll>Share</Roll></button>
          </div>
        </div>
      </div>

      <div data-word-set className="wrap relative mt-28 md:mt-36 lg:mt-48">
        <div aria-hidden="true" className="pointer-events-none absolute bottom-[98%] right-0 flex w-[min(16rem,42%)] items-end gap-2 md:w-[min(16rem,30%)]">
          <Decor data-gift name="stocking" className="w-[30%]" />
          <Decor data-gift name="gingerbread" className="w-[30%]" />
          <Decor data-gift name="bauble" className="w-[30%]" />
        </div>
        <p aria-label="Merry Christmas" className="relative">
          <span aria-hidden="true" className="block">
            <span ref={fit} className="inline-block whitespace-nowrap pb-[0.02em] font-night font-bold uppercase leading-[0.9] tracking-[-0.03em] text-pop">
              {[...'Merry'].map((ch, i) => <span key={i} className="inline-block overflow-hidden align-bottom"><span data-letter className="inline-block">{ch}</span></span>)}
            </span>
          </span>
          <span data-xmas aria-hidden="true" className="absolute bottom-[14%] left-[14%] font-festive text-[clamp(2.25rem,10vw,10rem)] leading-none text-gold [paint-order:stroke_fill] [-webkit-text-stroke:0.08em_var(--color-midnight)]">Christmas</span>
        </p>
      </div>

      <div className="wrap flex flex-wrap justify-between gap-3 border-t-2 border-snow/30 py-6 text-sm font-semibold">
        <span>{EVENT.name} · invite only</span>
        <span>See you under the lights.</span>
      </div>
    </footer>
  )
}
