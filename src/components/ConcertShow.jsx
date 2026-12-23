import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from '../lib/scroll'
import { concertLights, confetti } from '../lib/concertLights'
import { playConcert, CONFETTI, DROP, END, FADE } from '../lib/concertSound'

// Safari on iPhone keeps a fixed layer below the status bar (the clock, the battery and the notch) and paints a plain strip
// there, but lets the page itself run behind it. So on iPhones the show is laid into the page, taller than the screen at
// both ends, and moved along with the scroll. OVER: how far it goes past the top and the bottom, in px.
const IPHONE = CSS.supports('-webkit-touch-callout', 'none')
const OVER = 62

// The New Year reveal: ten seconds of concert light, fog, confetti and sound laid over the page, which stays where it is
// and can still be scrolled: the spotlights follow the ticket (`target`, a ref to its poster). Esc ends it early.
// onDrop: the lights have locked on and the ticket opens. onDone: the show is gone.
export default function ConcertShow({ target, onDrop, onDone }) {
  const root = useRef(null)
  const lights = useRef(null)
  const paper = useRef(null)

  useLayoutEffect(() => {
    const el = root.current
    // Opened from the home screen, the page already covers the whole screen and says how tall the status bar is.
    const over = IPHONE && !parseFloat(getComputedStyle(el).paddingTop) ? OVER : 0
    if (IPHONE) el.style.height = `calc(100lvh + ${over * 2}px)`
    const place = () => { if (IPHONE) el.style.transform = `translateY(${scrollY - over}px)` }
    place()
    const draw = concertLights(lights.current) // null without WebGL: confetti and sound still play
    const drawPaper = confetti(paper.current)
    const sound = playConcert()

    let leaving = false
    const leave = () => {
      if (leaving) return
      leaving = true
      sound.stop(FADE)
      onDrop()
      ctx.add(() => gsap.to(el, { opacity: 0, duration: FADE, ease: 'power2.inOut', onComplete: onDone }))
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ id: 'concert', onUpdate: () => {
        place()
        const layer = el.getBoundingClientRect()
        const box = (node) => { const b = node.getBoundingClientRect(); return new DOMRect(b.x, b.y - layer.y, b.width, b.height) }
        draw?.(tl.time(), box(target.current), box(target.current.closest('[data-ticket]')))
        drawPaper(tl.time())
      } })
      tl.to({}, { duration: END + FADE }, 0)
        .call(() => { onDrop(); navigator.vibrate?.(200) }, null, DROP)
        .call(() => navigator.vibrate?.(60), null, CONFETTI)
        .call(leave, null, END)
    }, el)
    const onKey = (e) => { if (e.key === 'Escape') leave() }
    addEventListener('keydown', onKey)
    return () => { removeEventListener('keydown', onKey); ctx.revert(); sound.stop(0) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return createPortal(
    <div ref={root} aria-hidden="true" className={`pointer-events-none inset-x-0 top-0 z-[90] pt-[env(safe-area-inset-top)] ${IPHONE ? 'absolute' : 'fixed h-lvh'}`}>
      <canvas ref={lights} className="absolute inset-0 size-full" />
      <canvas ref={paper} className="absolute inset-0 size-full" />
    </div>, document.body)
}
