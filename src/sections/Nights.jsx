import { useState } from 'react'
import Decor from '../components/Decor'
import { gsap } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../hooks/useGsap'
import { HOST, NIGHTS } from '../data/content'

const WIDE = '(min-width: 1024px) and (min-height: 600px)'
// Phones tall enough to hold a whole card get the pinned sideways strip; shorter ones (landscape) keep the swipe rail.
const PHONE_PIN = '(max-width: 1023px) and (min-height: 540px)'

function NightPanel({ night, i }) {
  const words = night.title.split(' ')
  return (
    <article data-night id={`night-${i}`} style={{ background: night.tone }}
      className="on-dark relative flex shrink-0 overflow-hidden text-snow max-lg:w-[min(86vw,460px)] max-lg:snap-center max-lg:rounded-[28px] lg:h-full lg:w-screen lg:items-center">
      <div className="snow" />
      {/* Desktop only: on a phone card it crowds the character and only repeats the date in the label. */}
      <span data-num aria-hidden="true" className="poster pointer-events-none absolute -bottom-[0.12em] left-[-0.04em] select-none text-[min(78vh,62vw)] leading-[0.8] text-transparent [-webkit-text-stroke:2px_rgb(255_248_236/0.22)] max-lg:hidden">
        {night.date.slice(0, 2)}
      </span>

      {/* Phones: a flex column, so when the rail stretches a card to its tallest neighbour the spare room goes around the character, not under the list. */}
      <div className="wrap relative flex flex-col gap-4 pb-6 pt-5 max-lg:w-[calc(100%-40px)] lg:grid lg:grid-cols-[0.9fr_1fr] lg:items-center lg:gap-[6vw] lg:p-0">
        <div data-pic className="relative mx-auto flex w-[62%] items-center justify-center max-lg:flex-1 lg:block lg:w-[min(100%,52vh)]">
          <Decor name={night.decor} eager imgClassName="mx-auto h-auto max-h-[min(22svh,180px)] w-auto max-w-full lg:max-h-[64svh]" />
        </div>
        <div className="relative z-[1]">
          <p data-tag className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="t-label rounded-full bg-gold px-3 py-1.5 text-ink">Night 0{i + 1}</span>
            <span className="t-label text-snow/80">{night.weekday} {night.date} · 7:30 PM</span>
          </p>
          <h3 className="t-display mt-3 text-[clamp(3rem,min(7vw,13vh),7.5rem)] leading-[1.02] max-lg:text-[clamp(2.5rem,12vw,3.25rem)] lg:mt-5">
            {words.map((w, n) => (
              <span key={n}>
                <span className="rw"><span data-word className={`rw-i ${n === words.length - 1 ? 'font-semibold italic text-gold' : ''}`}>{w}</span></span>{n < words.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h3>
          {/* The night's setlist. From lg up it sits in its own tinted card with serif act names; on phones the
              panel is already the card, so the list goes plain: sans names and quiet details read better at this size. */}
          <ol className="mt-4 grid lg:mt-7 lg:rounded-[28px] lg:border-2 lg:border-snow/15 lg:bg-snow/[0.05] lg:px-6 lg:py-2">
            {night.acts.map((a, n) => (
              <li key={a.name} data-act className="relative flex items-start gap-3 py-3 lg:items-center lg:gap-5 lg:py-5">
                {n > 0 && <span data-rule aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left bg-snow/15 lg:h-[2px]" />}
                <span aria-hidden="true" className="t-label w-6 shrink-0 pt-[3px] text-gold tabular-nums lg:grid lg:size-12 lg:place-items-center lg:rounded-full lg:border-2 lg:border-gold/60 lg:pt-0">0{n + 1}</span>
                <span className="min-w-0">
                  <span className="block text-[1.0625rem] font-bold leading-[1.3] lg:font-serif lg:text-[clamp(1.35rem,2.1vw,2.15rem)] lg:font-semibold lg:leading-none lg:tracking-[-0.025em]">{a.name}</span>
                  <span className="mt-0.5 block text-pretty text-[0.9375rem] leading-[1.4] text-snow/75 lg:mt-1.5 lg:font-serif lg:text-[1.3rem] lg:italic lg:leading-tight lg:tracking-[-0.02em] lg:text-gold">{a.by}</span>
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
// character drifts against it and its title and acts play in. Phones get the same idea as a pinned
// rail of cards that stops on each night; with reduced motion (or a very short screen) it is a swipe rail.
export default function Nights() {
  const [at, setAt] = useState(0)
  const [pinned, setPinned] = useState(false)
  // Which card is centred in the phone rail (card width + gap).
  const onRail = (e) => {
    const r = e.currentTarget
    setAt(Math.round(r.scrollLeft / (r.firstElementChild.offsetWidth + 12)))
  }
  const root = useGsap((mm, el) => {
    // Each night plays its entrance once it is mostly on screen: label wipes in, title words rise
    // from their masks, the act rules draw and the acts follow. `at` is the night's own trigger;
    // without one the entrance is returned paused, for the phone strip to play itself.
    const enter = (p, at) => {
      const tl = gsap.timeline({ ...(at ? { scrollTrigger: { ...at, toggleActions: 'play none none reverse' } } : { paused: true }), defaults: { ease: 'expo.out' } })
      tl.from(p.querySelector('[data-tag]'), { clipPath: 'inset(0 100% 0 0)', duration: 1 })
        .from(p.querySelectorAll('[data-word]'), { yPercent: 115, rotate: 6, duration: 1.2, stagger: 0.08 }, 0.1)
        .from(p.querySelectorAll('[data-rule]'), { scaleX: 0, duration: 1.1, stagger: 0.1 }, 0.35)
        .from(p.querySelectorAll('[data-act] > span:not([data-rule])'), { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.06 }, 0.45)
      return tl
    }

    mm.add(`${WIDE} and ${MOTION_OK}`, () => {
      const track = el.querySelector('[data-track]')
      const dist = () => track.scrollWidth - innerWidth
      const slide = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: el, pin: true, scrub: true, end: () => `+=${dist()}`, invalidateOnRefresh: true, anticipatePin: 1 },
      })
      // The intro drifts slower than the strip and dims as the first night covers it.
      gsap.to('[data-intro]', { xPercent: 35, autoAlpha: 0.15, ease: 'none', scrollTrigger: { trigger: '[data-intro-panel]', containerAnimation: slide, start: 'left left', end: 'right left', scrub: true } })
      el.querySelectorAll('[data-night]').forEach((p) => {
        const within = { trigger: p, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true }
        // The character grows and swings in as its night arrives, then keeps drifting against the strip.
        gsap.fromTo(p.querySelector('[data-pic]'), { xPercent: 30, scale: 0.7, rotation: 12 }, { xPercent: -12, scale: 1, rotation: -4, ease: 'none', scrollTrigger: within })
        gsap.fromTo(p.querySelector('[data-num]'), { xPercent: 60 }, { xPercent: -40, ease: 'none', scrollTrigger: within })
        // The panel's colour opens from a rounded card as it arrives: played once, not scrubbed, since a clip-path repaints the whole panel each frame.
        gsap.fromTo(p, { clipPath: 'inset(8% 0% 8% 0% round 48px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.2, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left 85%', once: true } })
        enter(p, { trigger: p, containerAnimation: slide, start: 'left 45%' })
      })
      gsap.to('[data-hint-arrow]', { x: 12, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    })

    mm.add(`${PHONE_PIN} and ${MOTION_OK}`, () => {
      const wrap = el.querySelector('[data-rail-wrap]')
      const rail = el.querySelector('[data-rail]')
      const cards = [...rail.children]
      // Rail offset that centres card i on screen; the strip runs from the first card centred to the last.
      const centre = (i) => rail.clientWidth / 2 - (cards[i].offsetLeft + cards[i].offsetWidth / 2)
      const last = cards.length - 1
      gsap.set(rail, { overflow: 'visible' })
      setPinned(true)

      // Night 1 plays in as it comes up the page, before the pin.
      gsap.from(cards[0].querySelector('[data-pic]'), { yPercent: 20, scale: 0.85, rotation: -6, ease: 'none', scrollTrigger: { trigger: cards[0], start: 'top bottom', end: 'top 25%', scrub: true } })
      enter(cards[0], { trigger: cards[0].querySelector('h3'), start: 'top 85%' })
      const entrances = cards.map((p, i) => (i ? enter(p, null) : null))

      // One scrubbed timeline with rests built in: night 1 holds, slides out as night 2 slides in, night 2
      // holds, and so on. Each card stays put for a stretch of scroll, so it is fully readable without snapping
      // (snap auto-scrolled the page after a tap or a short swipe, which felt like a jump).
      const HOLD = 0.7
      let shown = 0
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          // pinSpacing must be explicit: GSAP turns it off by default when the pin's parent is flex (data-track is).
          trigger: wrap, pin: true, pinSpacing: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
          // Centred on screen when it fits; if a card is taller than the screen, keep its bottom (the acts) in view.
          start: () => (wrap.offsetHeight > innerHeight ? 'bottom bottom' : 'center center'),
          // About 1.7px of scroll per px of slide, shared out between the slides and the rests.
          end: () => `+=${(centre(0) - centre(last)) * 1.7}`,
          onUpdate: () => {
            // A night counts as arrived once its slide is half done; play (or rewind) its entrance then.
            const t = tl.time()
            const now = cards.reduce((n, _, i) => (i && t >= tl.labels[`in${i}`] + 0.5 ? i : n), 0)
            if (now === shown) return
            for (let i = shown + 1; i <= now; i++) entrances[i].play()
            for (let i = shown; i > now; i--) entrances[i].reverse()
            shown = now
            setAt(now)
          },
        },
      })
      tl.to({}, { duration: HOLD * 0.4 })
      for (let i = 1; i <= last; i++) {
        const move = { x: () => centre(i), duration: 1, ease: 'power1.inOut' }
        tl.addLabel(`in${i}`)
        // The first slide is a fromTo, so night 1 is centred from the start (a fromTo renders immediately).
        if (i === 1) tl.fromTo(rail, { x: () => centre(0) }, move, 'in1')
        else tl.to(rail, move, `in${i}`)
        // The character swings in as its card slides to the centre.
        tl.from(cards[i].querySelector('[data-pic]'), { xPercent: 35, scale: 0.8, rotation: 10, duration: 1, ease: 'power2.out' }, `in${i}`)
          .to({}, { duration: i === last ? HOLD * 0.5 : HOLD })
      }
      return () => setPinned(false)
    })

    mm.add(`(not ${WIDE}) and (not (${PHONE_PIN})) and ${MOTION_OK}`, () => {
      el.querySelectorAll('[data-night]').forEach((p) => {
        gsap.from(p.querySelector('[data-pic]'), { yPercent: 20, scale: 0.85, rotation: -6, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top 25%', scrub: true } })
        enter(p, { trigger: p.querySelector('h3'), start: 'top 85%' })
      })
    })
  })

  return (
    <section id="nights" ref={root} className="relative overflow-hidden pb-[clamp(72px,14vw,96px)] lg:h-[100svh] lg:pb-0">
      <div data-track className="flex flex-col lg:h-full lg:w-max lg:flex-row">
        <div data-intro-panel className="relative flex shrink-0 items-center pb-10 pt-[clamp(72px,14vw,96px)] lg:h-full lg:w-[62vw] lg:py-0">
          <div data-intro className="wrap lg:ml-[var(--gutter)] lg:w-auto lg:pr-16">
            <p className="t-label text-red">The lineup</p>
            <h2 className="t-h2 t-display mt-4 text-[clamp(2.75rem,1rem+7vw,6.5rem)] leading-[1]">Three nights. <span className="mt-[0.04em] block font-semibold italic text-red">Three shows.</span></h2>
            <p className="t-lead mt-6">Every night opens at 7:30 PM with your host, <b>{HOST.name}</b>, stand-up comedian and the opening act for Zakir Khan. Then the night's own show takes the stage.</p>
            <p className="t-label mt-10 flex items-center gap-3 max-lg:hidden">Keep scrolling <span data-hint-arrow aria-hidden="true" className="text-xl">→</span></p>
          </div>
        </div>
        {/* Phones: the nights are cards in a rail (pinned and scroll-driven, or a swipe rail). From lg up the
            wrapper and rail dissolve into the pinned strip. */}
        <div data-rail-wrap className="py-2 lg:contents">
          <div data-rail onScroll={onRail} className="relative flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] pb-2 [scrollbar-width:none] max-lg:scroll-px-[var(--gutter)] lg:contents">
            {NIGHTS.map((n, i) => <NightPanel key={n.id} night={n} i={i} />)}
          </div>
          <div aria-hidden="true" className="wrap mt-4 flex items-center justify-between lg:hidden">
            <span className="flex gap-1.5">
              {NIGHTS.map((n, i) => <span key={n.id} className={`h-2 rounded-full transition-all duration-500 ease-[var(--ease-soft)] ${i === at ? 'w-8 bg-red' : 'w-2 bg-ink/25'}`} />)}
            </span>
            <span className="t-label text-ink-2">
              {pinned
                ? (at < NIGHTS.length - 1 ? `Scroll for night ${at + 2} ↓` : 'Keep scrolling ↓')
                : (at < NIGHTS.length - 1 ? `Swipe for night ${at + 2} →` : '← Swipe back')}
            </span>
          </div>
        </div>
      </div>

    </section>
  )
}
