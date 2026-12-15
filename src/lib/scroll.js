import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
// Phones: the address bar showing/hiding must not re-measure the page (that causes jumps).
ScrollTrigger.config({ ignoreMobileResize: true })

export { gsap, ScrollTrigger }

let lenis = null
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Lenis drives the page; GSAP's ticker drives Lenis so ScrollTrigger stays in sync.
// `until`: a promise; the page stays still until it resolves (the loader is up).
export function startSmoothScroll(until) {
  if (reducedMotion()) return () => {}
  // A short glide: a lower lerp felt like the page was dragging behind the wheel. Touch keeps native scrolling.
  lenis = new Lenis({ lerp: 0.14, touchMultiplier: 1 })
  lenis.on('scroll', ScrollTrigger.update)
  if (until) { lenis.stop(); until.then(() => lenis?.start()) }
  const raf = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(raf)
    lenis.destroy()
    lenis = null
  }
}

export function scrollToId(id, offset = -64) {
  const el = id === 'top' ? 0 : document.getElementById(id)
  if (el === null) return
  if (lenis) lenis.scrollTo(el, { offset: id === 'top' ? 0 : offset, duration: 1.4 })
  else if (el === 0) window.scrollTo({ top: 0, behavior: 'smooth' })
  else el.scrollIntoView({ behavior: 'smooth' })
}
