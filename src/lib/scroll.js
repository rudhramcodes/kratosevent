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
export function startSmoothScroll() {
  if (reducedMotion()) return () => {}
  // Lower lerp = longer, softer glide. Touch keeps native scrolling, which feels best on phones.
  lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.9, touchMultiplier: 1 })
  lenis.on('scroll', ScrollTrigger.update)
  if (import.meta.env.DEV) window.__lenis = lenis // for checks in the browser only
  const raf = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(raf)
    lenis.destroy()
    lenis = null
  }
}

// Glide to a pixel position (used by the lineup's chapter buttons).
export function scrollToY(y) {
  if (lenis) lenis.scrollTo(y, { duration: 1.1 })
  else window.scrollTo({ top: y, behavior: reducedMotion() ? 'auto' : 'smooth' })
}

export function scrollToId(id) {
  const el = id === 'top' ? 0 : document.getElementById(id)
  if (el === null) return
  if (lenis) lenis.scrollTo(el, { offset: id === 'top' ? 0 : -64, duration: 1.4 })
  else if (el === 0) window.scrollTo({ top: 0, behavior: 'smooth' })
  else el.scrollIntoView({ behavior: 'smooth' })
}
