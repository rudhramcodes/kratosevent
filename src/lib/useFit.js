import { useLayoutEffect, useRef } from 'react'
import { ScrollTrigger } from './scroll'

// Sizes a one-line word so it spans its parent's full width exactly (a poster headline).
// The element should be an inline-block with white-space: nowrap.
export function useFit() {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    const fit = () => {
      el.style.fontSize = '100px'
      const size = (100 * el.parentElement.clientWidth) / el.getBoundingClientRect().width
      el.style.fontSize = `${size}px`
    }
    fit()
    document.fonts?.ready.then(() => { fit(); ScrollTrigger.refresh() })
    const ro = new ResizeObserver(fit)
    ro.observe(el.parentElement)
    return () => ro.disconnect()
  }, [])
  return ref
}
