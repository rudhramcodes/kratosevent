import Decor from '../components/Decor'
import Countdown from '../components/Countdown'
import { gsap } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../lib/useGsap'
import { useFit } from '../lib/useFit'
import Roll from '../components/Roll'

const WORD = 'Christmas'
// Where each letter drifts as you scroll away: the headline comes apart like loose paper letters.
const DRIFT = [[-40, -6], [-10, 4], [-65, -3], [-25, 8], [-75, -5], [-15, 3], [-55, -7], [-30, 5], [-45, -4]]
const STARS = [['8%', '22%', '0s'], ['46%', '14%', '1.1s'], ['92%', '40%', '0.6s'], ['30%', '62%', '1.7s'], ['70%', '86%', '0.3s']]

// A gig poster. CHRISTMAS spans the full width with a Santa hat on the C,
// "Escape" is written in under it and Santa's sleigh flies in from the right.
export default function Hero() {
  const fit = useFit()
  const root = useGsap((mm) => {
    mm.add(MOTION_OK, () => {
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from('[data-char]', { yPercent: 110, duration: 1.1, stagger: 0.045 }, 0.1)
        .from('[data-the]', { xPercent: -30, autoAlpha: 0, duration: 0.9 }, 0.3)
        .fromTo('[data-escape]', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.4, ease: 'power3.inOut' }, 0.6)
        .from('[data-hat]', { y: -80, rotation: -40, autoAlpha: 0, duration: 1.2, ease: 'back.out(1.8)' }, 0.8)
        .from('[data-sleigh-in]', { x: () => innerWidth, y: 60, duration: 2.2, ease: 'power3.out' }, 0.5)
        .from('[data-rise]', { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 1.1)

      gsap.to('[data-bob]', { y: -10, rotation: 1.5, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1 })

      const scrub = { trigger: '#top', start: 'top top', end: 'bottom top', scrub: 0.6 }
      gsap.to('[data-drift]', { yPercent: (i) => DRIFT[i][0], rotation: (i) => DRIFT[i][1], ease: 'none', scrollTrigger: scrub })
      gsap.to('[data-escape]', { xPercent: 12, ease: 'none', scrollTrigger: scrub })
      gsap.to('[data-sleigh]', { x: () => -innerWidth * 0.9, y: -220, rotation: -10, ease: 'none', scrollTrigger: scrub })
      gsap.to('[data-depth]', { yPercent: (i, t) => -Number(t.dataset.depth) * 30, ease: 'none', scrollTrigger: scrub })
    })

    // The pictures lean towards the pointer, nearer ones more.
    mm.add(`${MOTION_OK} and (hover: hover)`, () => {
      const items = gsap.utils.toArray('[data-depth]').map((t) => ({
        d: Number(t.dataset.depth), x: gsap.quickTo(t, 'x', { duration: 0.8, ease: 'power3' }), y: gsap.quickTo(t, 'y', { duration: 0.8, ease: 'power3' }),
      }))
      const move = (e) => {
        const nx = e.clientX / innerWidth - 0.5
        const ny = e.clientY / innerHeight - 0.5
        items.forEach(({ d, x, y }) => { x(nx * 40 * d); y(ny * 24 * d) })
      }
      addEventListener('pointermove', move)
      return () => removeEventListener('pointermove', move)
    })
  })

  return (
    <section id="top" ref={root} className="relative flex min-h-[100svh] flex-col overflow-hidden pb-8 pt-[clamp(28px,4vh,48px)]">
      {STARS.map(([l, t, d]) => (
        <span key={l} aria-hidden="true" style={{ left: l, top: t, animationDelay: d }} className="absolute text-gold animate-[twinkle_2.6s_ease-in-out_infinite] max-md:hidden">✶</span>
      ))}

      <div className="wrap relative flex items-start justify-between gap-4">
        <p data-rise className="t-label">You're invited · 25 – 27 Dec 2026</p>
      </div>

      <h1 className="wrap relative mt-5 md:mt-3" aria-label="The Christmas Escape">
        <span data-the aria-hidden="true" className="serif -mb-[0.12em] block pl-[11%] text-[clamp(2rem,5vw,4.5rem)] leading-[0.8] text-red">The</span>
        <span aria-hidden="true" className="block">
          <span ref={fit} className="poster inline-block whitespace-nowrap pt-[0.04em]">
            {[...WORD].map((ch, i) => (
              <span key={i} data-drift className="relative inline-block align-bottom">
                <span className="inline-block overflow-hidden align-bottom"><span data-char className="inline-block">{ch}</span></span>
                {i === 0 && (
                  <span data-hat className="absolute left-[-10%] top-[-14%] w-[90%] -rotate-[14deg]">
                    <Decor name="hat" eager />
                  </span>
                )}
              </span>
            ))}
          </span>
        </span>
        <span aria-hidden="true" className="relative mt-[-1.5vw] flex justify-end">
          <span data-escape className="serif block pb-[0.05em] pr-[0.08em] text-[clamp(4.5rem,19vw,17rem)] leading-[0.78] text-red max-md:text-[22vw]">Escape</span>
        </span>
      </h1>

      {/* Phones: the sleigh sits in the flow. From md up the row dissolves and it flies over the poster. */}
      <div className="wrap relative flex items-center gap-4 max-md:my-auto max-md:pt-8 md:contents">
        <div data-sleigh className="pointer-events-none min-w-0 flex-1 md:absolute md:right-[17%] md:top-[2vh] md:w-[min(28vw,380px)]">
          <div data-depth="1.4"><div data-bob><Decor data-sleigh-in name="santa-sleigh" eager imgClassName="h-auto w-full -scale-x-100" /></div></div>
        </div>
      </div>

      <div className="wrap grid items-end gap-6 pt-8 md:mt-auto md:pt-10 md:grid-cols-[1.2fr_auto_auto] md:gap-10">
        <p data-rise className="t-lead font-medium">Three nights of live music, magic, games and Santa himself, for the whole family. Every night from 7:30 PM.</p>
        <Countdown data-rise />
        <div data-rise className="flex gap-2 max-sm:flex-col">
          <a href="#invite" className="btn btn-primary"><Roll>Open your invite</Roll> <span className="arrow" aria-hidden="true">→</span></a>
          <a href="#nights" className="btn btn-secondary"><Roll>See the nights</Roll></a>
        </div>
      </div>
    </section>
  )
}
