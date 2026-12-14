import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'

export const MOTION_OK = '(prefers-reduced-motion: no-preference)'

// Runs `setup(mm, el)` scoped to the returned ref; everything is reverted on unmount.
export function useGsap(setup) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => setup(gsap.matchMedia(), ref.current), ref)
    return () => ctx.revert()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return ref
}
