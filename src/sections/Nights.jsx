import Decor from '../components/Decor'
import { gsap } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../lib/useGsap'
import { HOST, NIGHTS } from '../data'

const WIDE = '(min-width: 1024px) and (min-height: 600px)'

function NightPanel({ night, i }) {
  const words = night.title.split(' ')
  return (
    <article data-night id={`night-${i}`} style={{ background: night.tone }}
      className="on-dark relative flex min-h-[100svh] shrink-0 items-center overflow-hidden text-snow lg:h-full lg:w-screen">
      <div className="snow" />
      <span data-num aria-hidden="true" className="poster pointer-events-none absolute -bottom-[0.12em] left-[-0.04em] select-none text-[min(78vh,62vw)] leading-[0.8] text-transparent [-webkit-text-stroke:2px_rgb(255_248_236/0.22)] max-lg:text-[70vw]">
        {night.date.slice(0, 2)}
      </span>

      <div className="wrap relative grid items-center gap-8 py-28 lg:grid-cols-[0.9fr_1fr] lg:gap-[6vw] lg:py-0">
        <div data-pic className="relative mx-auto w-[min(78%,460px)] lg:w-[min(100%,52vh)]">
          <Decor name={night.decor} eager imgClassName="mx-auto h-auto max-h-[64svh] w-auto max-w-full" />
        </div>
        <div className="relative z-[1]">
          <p data-tag className="t-label text-gold">Night 0{i + 1} · {night.weekday} {night.date} · 7:30 PM</p>
          <h3 className="poster mt-4 text-[clamp(3.5rem,8vw,8.5rem)]">
            {words.map((w, n) => (
              <span key={n}>
                <span className="rw"><span data-word className={`rw-i ${n === words.length - 1 ? 'serif text-gold' : ''}`}>{w}</span></span>{n < words.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h3>
          <ol className="mt-8 grid gap-1">
            {night.acts.map((a, n) => (
              <li key={a.name} data-act className="relative flex items-baseline gap-4 pt-3">
                <span data-rule aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] origin-left bg-snow/20" />
                <span className="t-label w-6 shrink-0 text-snow/70">0{n + 1}</span>
                <span>
                  <span className="poster block text-[clamp(1.75rem,2.6vw,2.6rem)] leading-[0.95]">{a.name}</span>
                  <span className="serif mt-1 block text-[1.35rem] text-gold">{a.by}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </article>
  )
}

// Three nights on one long sideways strip. Scrolling down slides the strip left; each night's
// character drifts against it and its title and acts play in. On phones the nights simply stack.
export default function Nights() {
  const root = useGsap((mm, el) => {
    // Each night plays its entrance once it is mostly on screen: label wipes in, title words rise
    // from their masks, the act rules draw and the acts follow. `at` is the night's own trigger.
    const enter = (p, at) => {
      const tl = gsap.timeline({ scrollTrigger: { ...at, toggleActions: 'play none none reverse' }, defaults: { ease: 'expo.out' } })
      tl.from(p.querySelector('[data-tag]'), { clipPath: 'inset(0 100% 0 0)', duration: 1 })
        .from(p.querySelectorAll('[data-word]'), { yPercent: 115, rotate: 6, duration: 1.2, stagger: 0.08 }, 0.1)
        .from(p.querySelectorAll('[data-rule]'), { scaleX: 0, duration: 1.1, stagger: 0.1 }, 0.35)
        .from(p.querySelectorAll('[data-act] > span:not([data-rule])'), { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.06 }, 0.45)
    }

    mm.add(`${WIDE} and ${MOTION_OK}`, () => {
      const track = el.querySelector('[data-track]')
      const dist = () => track.scrollWidth - innerWidth
      const slide = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: el, pin: true, scrub: 1, end: () => `+=${dist()}`, invalidateOnRefresh: true, anticipatePin: 1 },
      })
      // The intro drifts slower than the strip and dims as the first night covers it.
      gsap.to('[data-intro]', { xPercent: 35, autoAlpha: 0.15, ease: 'none', scrollTrigger: { trigger: '[data-intro-panel]', containerAnimation: slide, start: 'left left', end: 'right left', scrub: true } })
      el.querySelectorAll('[data-night]').forEach((p) => {
        const within = { trigger: p, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true }
        // The character grows and swings in as its night arrives, then keeps drifting against the strip.
        gsap.fromTo(p.querySelector('[data-pic]'), { xPercent: 30, scale: 0.7, rotation: 12 }, { xPercent: -12, scale: 1, rotation: -4, ease: 'none', scrollTrigger: within })
        gsap.fromTo(p.querySelector('[data-num]'), { xPercent: 60 }, { xPercent: -40, ease: 'none', scrollTrigger: within })
        // The panel's colour opens from a rounded card as it slides in.
        gsap.fromTo(p, { clipPath: 'inset(8% 0% 8% 0% round 48px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left right', end: 'left 30%', scrub: true } })
        enter(p, { trigger: p, containerAnimation: slide, start: 'left 45%' })
      })
      gsap.to('[data-hint-arrow]', { x: 12, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    })

    mm.add(`(not ${WIDE}) and ${MOTION_OK}`, () => {
      el.querySelectorAll('[data-night]').forEach((p) => {
        gsap.from(p.querySelector('[data-pic]'), { yPercent: 20, scale: 0.85, rotation: -6, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top 25%', scrub: true } })
        enter(p, { trigger: p.querySelector('h3'), start: 'top 85%' })
      })
    })
  })

  return (
    <section id="nights" ref={root} className="relative overflow-hidden lg:h-[100svh]">
      <div data-track className="flex flex-col lg:h-full lg:w-max lg:flex-row">
        <div data-intro-panel className="relative flex shrink-0 items-center py-24 lg:h-full lg:w-[62vw] lg:py-0">
          <div data-intro className="wrap lg:ml-[var(--gutter)] lg:w-auto lg:pr-16">
            <p className="t-label text-red">The lineup</p>
            <h2 className="t-h2 mt-4">Three nights. <span className="serif block text-red">Three shows.</span></h2>
            <p className="t-lead mt-6">Every night opens at 7:30 PM with your host, <b>{HOST.name}</b>, stand-up comedian and the opening act for Zakir Khan. Then the night's own show takes the stage.</p>
            <p className="t-label mt-10 flex items-center gap-3 max-lg:hidden">Keep scrolling <span data-hint-arrow aria-hidden="true" className="text-xl">→</span></p>
          </div>
        </div>
        {NIGHTS.map((n, i) => <NightPanel key={n.id} night={n} i={i} />)}
      </div>

    </section>
  )
}
