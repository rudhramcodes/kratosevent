import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Decor from '../components/Decor'
import Roll from '../components/Roll'
import { gsap, ScrollTrigger, scrollToId } from '../lib/scroll'
import { useGsap, MOTION_OK } from '../hooks/useGsap'
import { addToCalendar } from '../lib/invite'
import { EVENT, HOST, NIGHTS } from '../data/content'

// Unsplash photos are cropped and sized by their server (w, h, fit=crop), so each card loads only what it shows.
const sized = (src, w, h) => `${src}?w=${w}&h=${h}&fit=crop&crop=entropy&auto=format&q=70`
// A local photo ('/images/x.avif') loads one of its sized copies in public/images/sized/ (made by
// scripts/size-photos.py): the originals are up to 15 megapixels, far more than a card shows, and slow to decode on phones.
const WIDTHS = [640, 1200] // must match WIDTHS in scripts/size-photos.py
const CARD_SIZES = '(min-width: 1024px) 560px, calc(100vw - 100px)'
function photoProps(src, ratio, sizes = CARD_SIZES) {
  if (src.startsWith('https://images.unsplash.com/')) {
    return { src: sized(src, 700, Math.round(700 * ratio)), srcSet: [400, 700, 1100].map((w) => `${sized(src, w, Math.round(w * ratio))} ${w}w`).join(', '), sizes }
  }
  const name = src.match(/^\/images\/([^/]+)\.\w+$/)?.[1]
  if (!name) return { src }
  const at = (w) => `/images/sized/${name}-${w}.avif`
  return { src: at(WIDTHS[0]), srcSet: WIDTHS.map((w) => `${at(w)} ${w}w`).join(', '), sizes }
}
const cardRatio = (act) => (act.featured ? 1.25 : 11 / 16)

// Only the chosen night's cards are on the page, so the other nights' photos would start loading on the tap.
// Once the lineup comes near, fetch them all in the background (same srcset and sizes, so the browser picks the
// same file and the tap finds it cached).
function preloadPhotos() {
  for (const night of NIGHTS) {
    for (const act of night.acts) {
      if (!act.img) continue
      const { src, srcSet, sizes } = photoProps(act.img, cardRatio(act))
      const im = new Image()
      if (srcSet) { im.sizes = sizes; im.srcset = srcSet }
      im.src = src
    }
  }
}

// pos: object-position for a local photo (the Unsplash ones are already cropped to the card by their server).
function Photo({ src, ratio, pos }) {
  return <img {...photoProps(src, ratio)} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.hidden = true }} style={pos ? { objectPosition: pos } : undefined} className="absolute inset-0 size-full object-cover" />
}

// One act: a photo filling the whole card, its bottom blurred out under the caption.
// Without a photo yet, the card shows the night's colour, falling snow and a cut-out character.
function ActCard({ act, night, i }) {
  const big = act.featured
  return (
    <article className={`relative isolate overflow-hidden rounded-[28px] text-snow ${big ? 'aspect-[4/5]' : 'aspect-[5/4] sm:aspect-[16/11]'}`} style={{ background: night.tone }}>
      {act.img ? (
        <Photo src={act.img} ratio={cardRatio(act)} pos={act.pos} />
      ) : (
        <>
          <div className="snow" />
          <Decor
            name={act.decor ?? night.decor}
            imgClassName="h-full w-auto max-w-none"
            className={`absolute left-1/2 -translate-x-1/2 [&_picture]:block [&_picture]:h-full ${big ? 'top-[7%] h-[58%]' : 'top-[8%] h-[50%]'}`}
          />
        </>
      )}

      {act.badge && (
        <span className="absolute left-4 top-4 z-[1] inline-flex items-center gap-1.5 rounded-full bg-snow px-3 py-1.5 text-[0.8125rem] font-bold leading-none text-ink">
          {big && <span aria-hidden="true" className="text-pop">★</span>}
          {act.badge}
        </span>
      )}

      {/* Phones: the short cards are 5/4 (16/11 left too little photo above a wrapped caption), with a tighter caption. */}
      <div className={`absolute inset-x-0 bottom-0 z-[1] ${big ? 'px-4 pb-4 sm:px-6 sm:pb-5' : 'px-4 pb-3.5 sm:px-5 sm:pb-4'}`}>
        {/* The blur sits behind the caption itself, so it is the same on every card (see .frost). */}
        <div aria-hidden="true" className="frost" />
        <h4 className={`text-balance font-bold leading-[1.12] tracking-[-0.02em] ${big ? 'text-[clamp(1.5rem,6.4vw,2rem)]' : 'text-[1.0625rem] sm:text-[1.25rem]'}`}>{act.name}</h4>
        <p className="mt-1 text-pretty text-[0.875rem] leading-snug text-snow/80 sm:text-[0.9375rem]">{act.by}</p>
        {/* The detail row only on the tall card: on the short ones it would push the caption into the picture. */}
        {big && (
          <p className="mt-3 flex items-center justify-between gap-3 border-t border-snow/20 pt-3 text-[0.8125rem] font-medium text-snow/75">
            <span>{act.kind}</span>
            <span className="tabular-nums">Night 0{i + 1} · {night.date}</span>
          </p>
        )}
      </div>
    </article>
  )
}

// The night's acts on a timeline: time and a dot on the left, the act's card on the right.
const STEP = 'grid grid-cols-[56px_minmax(0,1fr)] gap-2 sm:grid-cols-[72px_minmax(0,1fr)] sm:gap-4'

// The night ends on the timeline too: the rail runs past the last act to 11 PM, so it closes instead of stopping short.
// Scrolling down the night draws a red line over the grey rail, 1:1 with the scroll (transform only), and each dot
// lights up as the line reaches it: where you are in the night. Reduced motion: the line is drawn and the dots lit.
// The line and the dots light at the same height on screen (70%), so they stay in step. Scroll positions are worked
// out from where the dots sit at rest: the cards slide in from 48px lower, which would throw measured triggers off.
function Timeline({ night, i }) {
  const rail = useGsap((mm, el) => {
    const dots = [...el.querySelectorAll('[data-dot]')]
    const fill = el.querySelector('[data-rail-fill]')
    // A dot's centre within the list, at rest: offsetTop ignores the cards' entrance transforms. It is summed up to the
    // list because a card row becomes the offsetParent while it is transformed.
    const centre = (d) => { let y = d.offsetHeight / 2; for (let n = d; n && n !== el; n = n.offsetParent) y += n.offsetTop; return y }
    const place = () => { fill.style.top = `${centre(dots[0])}px`; fill.style.height = `${centre(dots.at(-1)) - centre(dots[0])}px` }
    place()
    ScrollTrigger.addEventListener('refreshInit', place)
    const at = (d) => () => el.getBoundingClientRect().top + scrollY + centre(d) - innerHeight * 0.7
    mm.add(MOTION_OK, () => {
      gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { start: at(dots[0]), end: at(dots.at(-1)), scrub: true } })
      dots.forEach((d) => ScrollTrigger.create({ start: at(d), end: 'max', toggleClass: { targets: d, className: 'is-lit' } }))
    })
    mm.add('(prefers-reduced-motion: reduce)', () => {
      dots.forEach((d) => d.classList.add('is-lit'))
      return () => dots.forEach((d) => d.classList.remove('is-lit'))
    })
    return () => ScrollTrigger.removeEventListener('refreshInit', place)
  })
  return (
    <ol ref={rail} className="relative mt-6">
      {/* The drawn line, in the rail column's middle; its top and height are set from the dots (see place above). */}
      <span aria-hidden="true" data-rail-fill className="pointer-events-none absolute left-[27px] top-0 w-[2px] origin-top rounded-full bg-pop sm:left-[35px]" />
      {night.acts.map((act) => (
        <li key={act.name} data-act className={STEP}>
          <div aria-hidden={!act.time} className="flex flex-col items-center pt-1">
            {act.time && <span className="mb-2 whitespace-nowrap text-[0.8125rem] font-bold tabular-nums text-snow">{act.time}</span>}
            <span data-dot className={`relative z-[1] shrink-0 rounded-full ${act.featured ? 'size-4 bg-red ring-4 ring-red/20' : 'size-3 border-2 border-red bg-night'}`} />
            <span className="mt-2 w-[2px] flex-1 rounded-full bg-snow/15" />
          </div>
          <div className="pb-5"><ActCard act={act} night={night} i={i} /></div>
        </li>
      ))}
      <li data-act className={STEP}>
        {/* The rail runs on into a closing dot; the time sits with its label (too wide for the time column). */}
        <div aria-hidden="true" className="flex flex-col items-center">
          <span className="h-2 w-[2px] rounded-full bg-snow/15" />
          <span data-dot className="relative z-[1] size-3 shrink-0 rounded-full bg-snow/40" />
        </div>
        <p className="pt-[5px] text-[0.9375rem] leading-tight text-snow/70"><b className="font-bold tabular-nums text-snow">{EVENT.ends}</b> · Night ends</p>
      </li>
    </ol>
  )
}

// The lineup: pick a night (25, 26 or 27) and its acts play down a timeline.
// Phones: the date strip sticks to the top while you read the night. From lg up the strip is a column on the left.
export default function Nights() {
  const [at, setAt] = useState(0)
  const night = NIGHTS[at]
  const panel = useRef(null)
  const tabs = useRef(null)
  const first = useRef(true)

  const root = useGsap((mm, el) => {
    mm.add(MOTION_OK, () => {
      const once = { trigger: el.querySelector('[data-host]'), start: 'top 90%', once: true }
      gsap.from(el.querySelector('[data-host]'), { y: 24, autoAlpha: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: once })
      // The date tabs only fade: they live in a strip that sticks to the top, and a tab caught mid-slide hung below
      // the strip on phones. clearProps leaves no offset behind once they are in.
      gsap.from(el.querySelectorAll('[data-tabs] [role="tab"]'), {
        autoAlpha: 0, duration: 0.8, stagger: 0.06, ease: 'power2.out', clearProps: 'transform,opacity,visibility', scrollTrigger: once,
      })
      el.querySelectorAll('[data-act]').forEach((a) => gsap.from(a, {
        y: 48, autoAlpha: 0, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: a, start: 'top 92%', once: true },
      }))
    })
  })

  // Fetch every night's photos in the background once the lineup is about a screen away (see preloadPhotos).
  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { preloadPhotos(); io.disconnect() }
    }, { rootMargin: '1000px 0px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [root])

  // Switching nights: the new acts rise in, and the page re-measures (nights differ in height,
  // and the sections below pin on scroll).
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return }
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      gsap.from(panel.current.querySelectorAll('[data-head] > *, [data-act]'), { y: 28, autoAlpha: 0, duration: 0.7, stagger: 0.06, ease: 'expo.out' })
    })
    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [at])

  const pick = (i) => {
    if (i === at) return
    setAt(i)
    // If the strip is stuck to the top (you've scrolled into the night), go back to the new night's first act.
    // Phones: land just under the stuck strip. lg: the strip sits beside the night, so land near the top.
    const bar = tabs.current.getBoundingClientRect()
    const wide = matchMedia('(min-width: 1024px)').matches
    if (panel.current.getBoundingClientRect().top < (wide ? 0 : bar.bottom)) scrollToId('night-panel', wide ? -40 : -(bar.height + 8))
  }
  const onKeys = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = (at + step + NIGHTS.length) % NIGHTS.length
    pick(next)
    e.currentTarget.querySelectorAll('[role="tab"]')[next].focus()
  }

  const words = night.title.split(' ')

  return (
    <section id="nights" ref={root} className="on-dark relative bg-night text-snow pb-[clamp(72px,12vw,140px)] pt-[clamp(72px,12vw,140px)]">
      <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16">
        <div>
          <p className="t-label text-pop">The lineup</p>
          <h2 className="t-h2 mt-4 font-night text-[clamp(2.125rem,1rem+4.4vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">Three nights. <span className="block text-pop">Three shows.</span></h2>
          <p className="t-lead mt-5 text-snow/80">Every night opens at 7 PM with your host. Then the night's own show takes the stage.</p>
        </div>
        {/* The host's photo fills the card's left side, edge to edge (a portrait panel, so nearly the whole photo shows). */}
        <div data-host className="flex overflow-hidden rounded-[24px] bg-snow/[0.06] ring-1 ring-inset ring-snow/10">
          <div className="relative aspect-[2/3] w-[104px] shrink-0 bg-pine sm:w-[120px]">
            {HOST.img
              ? <img {...photoProps(HOST.img, 1.5, '120px')} alt="" decoding="async" style={HOST.pos ? { objectPosition: HOST.pos } : undefined} className="absolute inset-0 size-full object-cover" />
              : <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-night text-[1.5rem] font-bold text-pop">RS</span>}
          </div>
          <div className="min-w-0 self-center px-4 py-4 sm:px-5">
            <p className="text-[0.8125rem] font-bold text-pop">Your host, every night</p>
            <p className="text-[1.1875rem] font-bold leading-tight tracking-[-0.01em]">{HOST.name}</p>
            <p className="text-pretty text-[0.9375rem] leading-snug text-snow/70">{HOST.role}</p>
          </div>
        </div>
      </div>

      <div className="wrap mt-10 lg:mt-16 lg:grid lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16 xl:gap-24">
        {/* The date strip. Phones: full width, stuck to the top. lg: a column that stays in view beside the night. */}
        <div ref={tabs} className="sticky top-0 z-20 -mx-[var(--gutter)] bg-night px-[var(--gutter)] py-3 lg:top-10 lg:mx-0 lg:self-start lg:bg-transparent lg:p-0">
          <div data-tabs role="tablist" aria-label="Choose a night" onKeyDown={onKeys} className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-3">
            {NIGHTS.map((n, i) => {
              const on = i === at
              return (
                <button
                  key={n.id} type="button" role="tab" id={`night-tab-${i}`} aria-selected={on} aria-controls="night-panel" tabIndex={on ? 0 : -1}
                  onClick={() => pick(i)}
                  className={`group flex min-h-[44px] flex-col items-center rounded-[18px] px-2 py-2.5 text-center transition-[background-color,color,scale] duration-300 ease-[var(--ease-soft)] active:scale-[0.97] lg:flex-row lg:gap-4 lg:px-4 lg:py-4 lg:text-left ${on ? 'bg-red text-snow' : 'bg-night text-snow ring-1 ring-snow/15 ring-inset [@media(hover:hover)]:hover:bg-snow/[0.06]'}`}
                >
                  <span className="lg:order-2 lg:min-w-0 lg:flex-1">
                    <span className={`block text-[0.75rem] font-bold leading-none lg:text-[0.8125rem] ${on ? 'text-snow/80' : 'text-snow/60'}`}>{n.weekday.slice(0, 3)}<span className="max-lg:hidden"> · Night 0{i + 1}</span></span>
                    <span className="mt-1 block truncate text-[0.75rem] font-medium leading-tight max-lg:hidden lg:text-[1.0625rem] lg:font-bold">{n.title}</span>
                  </span>
                  <span className="mt-1 font-night text-[1.625rem] font-bold leading-none tracking-[-0.03em] tabular-nums lg:order-1 lg:mt-0 lg:text-[2.5rem]">{n.date.slice(0, 2)}</span>
                  <span className={`mt-1 block w-full truncate text-[0.75rem] font-medium leading-tight lg:hidden ${on ? 'text-snow/90' : 'text-snow/70'}`}>{n.title}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div ref={panel} id="night-panel" role="tabpanel" aria-labelledby={`night-tab-${at}`} className="mt-8 scroll-mt-28 lg:mt-0 lg:max-w-[620px]">
          <div data-head>
            <p className="text-[0.875rem] font-bold text-pop">Night 0{at + 1} · {night.weekday} {night.date} · {EVENT.time}</p>
            <h3 className="mt-2 font-night text-[clamp(2.125rem,1.2rem+3.6vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">
              {words.slice(0, -1).join(' ')}{words.length > 1 ? ' ' : ''}<span className="text-pop">{words.at(-1)}</span>
            </h3>
          </div>
          <Timeline key={night.id} night={night} i={at} />
          <div className="mt-8 pl-[64px] sm:pl-[88px]">
            <button type="button" onClick={() => addToCalendar(at)} className="btn btn-secondary w-full [--fill:var(--color-red)] [--fg-h:var(--color-snow)] sm:w-auto">
              <span aria-hidden="true" className="text-lg leading-none">＋</span>
              <Roll>{`Add ${night.date} to calendar`}</Roll>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
