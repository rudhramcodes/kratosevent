import Countdown from '../components/Countdown'
import XmasWord from '../components/XmasWord'
import Roll from '../components/Roll'
import { EVENT } from '../data/content'
import { addToCalendar } from '../lib/invite'
import { loaded, xmasFontReady } from '../lib/loaded'
import { gsap, SCRUB as SMOOTH } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../hooks/useGsap'

// The night scene: a tall one for phones and tablets (images-raw/christmas-bg.png: avifenc -q 56 -d 10 -s 4, cwebp -q 82 -m 6)
// and a wide one from lg up (images-raw/christmas-bg-wide.webp, AVIF and WebP made with Pillow). One <picture> picks by
// width, so each screen downloads only its own; index.html preloads the matching AVIF the same way.
const WIDE = '(min-width: 1024px)'

// Where each letter drifts as you scroll away: the headline comes apart like loose paper letters.
const SCRUB = { trigger: '#home', start: 'top top', end: 'bottom top', scrub: SMOOTH }
const DRIFT = [[-40, -6], [-10, 4], [-65, -3], [-25, 8], [-75, -5], [-15, 3], [-55, -7], [-30, 5], [-45, -4]]

// A Christmas card poster in white type. Phones and tablets: the tall moonlit sleigh scene fills the screen,
// the title sits in the sky and the countdown on the snow. Desktop: the wide version of the scene fills the hero,
// the text keeps to a left column over a soft shade, and the moon and sleigh stay clear on the right.
export default function Hero() {
  const root = useGsap((mm) => {
    mm.add(MOTION_OK, () => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
        .from('[data-bg]', { scale: 1.25, duration: 2.6 }, 0)
        .from('[data-the]', { yPercent: 60, autoAlpha: 0, duration: 1 }, 0.3)
        .from('[data-char]', { y: 40, autoAlpha: 0, duration: 1.2, stagger: 0.05 }, 0.35)
        .from('[data-escape]', { yPercent: 40, autoAlpha: 0, duration: 1.2 }, 0.75)
        .from('[data-rise]', { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.95)
        // Then the word is dressed: the hat drops on, the beard swings into place, the bells hang, the lights come on and twinkle three rounds, then rest lit.
        .from('[data-hat]', { y: -50, rotation: -18, autoAlpha: 0, transformOrigin: '42% 75%', duration: 1, stagger: 0.15, ease: 'power3.out' }, 1)
        .from('[data-hat-shade]', { autoAlpha: 0, duration: 0.5 }, 1.6)
        .from('[data-beard]', { y: -16, rotation: 10, autoAlpha: 0, transformOrigin: '50% 10%', duration: 1.8, ease: 'elastic.out(1, 0.4)' }, 1.45)
        .from('[data-bells]', { scale: 0.4, autoAlpha: 0, transformOrigin: '50% 30%', duration: 0.9 }, 1.15)
        .from('[data-bulb]', { autoAlpha: 0.15, duration: 0.3, stagger: 0.03, ease: 'power1.out' }, 1.3)
        .to('[data-bulb]', { autoAlpha: 0.35, duration: 0.35, ease: 'sine.inOut', yoyo: true, repeat: 5, stagger: { each: 0.05, from: 'random' } }, '>')
      Promise.all([loaded, xmasFontReady]).then(() => tl.play())

      gsap.to('[data-bg-wrap]', { scale: 1.12, ease: 'none', scrollTrigger: SCRUB })
    })
    // Letters drifting apart repaint the whole word SVG every frame: desktop only. Phones lift the word as one layer.
    mm.add(`(min-width: 1024px) and ${MOTION_OK}`, () => {
      gsap.to('[data-drift]', { yPercent: (i) => DRIFT[i][0], rotation: (i) => DRIFT[i][1], transformOrigin: '50% 50%', ease: 'none', scrollTrigger: SCRUB })
    })
    mm.add(`(max-width: 1023px) and ${MOTION_OK}`, () => {
      gsap.to('#home h1', { yPercent: -30, autoAlpha: 0.3, ease: 'none', force3D: true, scrollTrigger: SCRUB })
    })
  })

  return (
    <section id="home" ref={root} className="on-dark relative isolate flex min-h-[max(100lvh,720px)] flex-col overflow-hidden bg-midnight text-white lg:bg-sky text-shadow-sm text-shadow-night/40 md:max-lg:min-h-[max(100lvh,177.78vw)] lg:min-h-[max(100lvh,600px)]">
      {/* Safari on iPhone (iOS 26 and later) draws the page under its floating toolbar, so the hero is the large viewport
          (lvh, the whole screen) and the picture bleeds under the glass; the bottom padding adds back the toolbar's height
          (lvh - svh) so the countdown sits above it. On desktop lvh = svh, so nothing changes there. */}
      <div data-bg-wrap className="absolute inset-0 -z-10">
        <picture>
          <source media={WIDE} srcSet="/christmas-bg-wide.avif" type="image/avif" />
          <source media={WIDE} srcSet="/christmas-bg-wide.webp" type="image/webp" />
          <source srcSet="/christmas-bg.avif" type="image/avif" />
          <img data-bg src="/christmas-bg.webp" width="941" height="1672" fetchPriority="high" decoding="async"
            alt="Santa's sleigh crossing the full moon over a snowy forest, with presents in the snow"
            className="h-full w-full object-cover object-bottom lg:object-[15%_70%]" />
        </picture>
        {/* Phones: darkens the snow under the countdown. Desktop: shades the left, where the title and countdown sit. */}
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-night/75 to-transparent lg:hidden" />
        <div className="absolute inset-0 bg-linear-to-r from-midnight/75 via-midnight/30 via-40% to-transparent to-60% max-lg:hidden" />
        <div className="absolute inset-0 bg-linear-to-l from-midnight/70 via-midnight/25 via-25% to-transparent to-45% max-lg:hidden" />
      </div>
      <div className="snow -z-10" aria-hidden="true" />

      <div className="wrap grid flex-1 grid-cols-1 content-between gap-8 pb-[calc(100lvh-100svh+env(safe-area-inset-bottom)+2rem)] pt-[max(clamp(24px,5dvh,48px),calc(env(safe-area-inset-top)+16px))] lg:mx-[clamp(40px,4vw,80px)] lg:w-auto lg:grid-cols-[minmax(0,min(38vw,780px,80vh))_1fr] lg:grid-rows-[1fr_auto] lg:content-stretch lg:gap-x-16 lg:gap-y-10 lg:py-10">
        <div className="flex flex-col items-center text-center lg:items-start lg:self-center lg:text-left">
          {/* A Z to read along: The at the left over the hat, Escape at the right, ending under the last s (the word's
              box runs 4% past it). % margins and padding follow the word's width; mb clears the beard hanging off the a. */}
          <h1 aria-label="The Christmas Escape" className="w-full font-festive leading-none">
            <span data-the aria-hidden="true" className="block text-left text-[clamp(1.75rem,7vw,3.25rem)]">The</span>
            <XmasWord className="mt-[0.1em] mb-[6%] block w-full" />
            <span data-escape aria-hidden="true" className="block pr-[4%] text-right text-[clamp(1.75rem,7vw,3.25rem)]">Escape</span>
          </h1>
        </div>

        {/* Phones: the lead line and countdown stand together, centred on the darkened snow. Desktop: the wrapper dissolves
            (contents), the lead line takes the right column over its own shade and the countdown the bottom left. */}
        <div className="flex flex-col gap-6 max-lg:items-center max-lg:text-center lg:contents">
          <p data-rise className="max-w-[22ch] self-center text-center text-[clamp(1.625rem,1.3rem+1vw,2.25rem)] leading-[1.25] text-pretty text-white lg:col-start-2 lg:row-start-1 lg:max-w-[18ch] lg:self-end xl:self-center lg:justify-self-end lg:text-right lg:text-[clamp(1.75rem,0.6rem+1.6vw,2.75rem)] lg:leading-[1.15]">Live music, magic, games and Santa himself, for the whole family.</p>
          <Countdown data-rise className="flex w-full flex-col gap-3 lg:hidden" />
        </div>

        {/* Desktop: the details bar. When, where, the countdown and the one action, split by dashed perforations on frosted
            night blue. Phones keep their own countdown above (this whole strip is display:none there, so one timer runs). */}
        <div data-rise className="flex items-center divide-x divide-dashed divide-snow/25 rounded-[28px] border border-snow/15 bg-night/65 py-5 backdrop-blur-md max-lg:hidden lg:col-span-2 lg:row-start-2 [&>*]:px-[clamp(20px,2.2vw,40px)]">
          <div>
            <p className="text-[0.9375rem] font-medium text-white/80">When</p>
            <p className="mt-1 whitespace-nowrap font-night text-[clamp(1.375rem,0.6rem+1.1vw,2rem)] font-bold leading-[1.1] tracking-[-0.02em]">25–27 Dec</p>
            <p className="mt-1 whitespace-nowrap text-[0.9375rem] text-white/80">{EVENT.time}</p>
          </div>
          <div>
            <p className="text-[0.9375rem] font-medium text-white/80">Where</p>
            <p className="mt-1 whitespace-nowrap font-night text-[clamp(1.375rem,0.6rem+1.1vw,2rem)] font-bold leading-[1.1] tracking-[-0.02em]">{EVENT.venue}</p>
            <p className="mt-1 whitespace-nowrap text-[0.9375rem] text-white/80">Invite only</p>
          </div>
          {/* The digits follow the bar's width here (2.25rem at 1024px up to 3.5rem), centred in the space between where and the button. */}
          <div className="flex flex-1 justify-center">
            <Countdown className="flex flex-col gap-2 [&_b]:text-[clamp(1.75rem,0.2rem+2.6vw,3.5rem)]" />
          </div>
          <div className="flex justify-end">
            <button type="button" onClick={() => addToCalendar()} className="btn btn-primary whitespace-nowrap [--bd-b:var(--color-red)] [--bg-b:var(--color-red)] [--fg-b:var(--color-snow)] [--fg-h:var(--color-red)]"><Roll>Add to calendar</Roll></button>
          </div>
        </div>
      </div>
    </section>
  )
}
