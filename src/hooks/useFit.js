import { useLayoutEffect, useRef } from 'react'
import { ScrollTrigger } from '../lib/scroll'

// Sizes a one-line word so it spans its parent's full width exactly (a poster headline).
// The element should be an inline-block with white-space: nowrap.
export function useFit() {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    // data-fit opts the word out of the reduced-motion rule's 1 ms transitions (index.css): with them the letters'
    // font size was still the old one when measured below, and the word blew up to thousands of pixels.
    el.dataset.fit = ''
    const fit = () => {
      const w = el.parentElement.clientWidth
      el.style.fontSize = '100px'
      let size = (100 * w) / el.getBoundingClientRect().width
      el.style.fontSize = `${size}px`
      // Second pass: faces with an optical-size axis change width with size.
      size *= w / el.getBoundingClientRect().width
      el.style.fontSize = `${size}px`
    }
    const refit = () => { fit(); ScrollTrigger.refresh() }
    fit()
    // fonts.ready can resolve before a lazily loaded face arrives, so refit on every font load too.
    document.fonts?.ready.then(refit)
    document.fonts?.addEventListener('loadingdone', refit)
    const ro = new ResizeObserver(fit)
    ro.observe(el.parentElement)
    return () => { ro.disconnect(); document.fonts?.removeEventListener('loadingdone', refit) }
  }, [])
  return ref
}
