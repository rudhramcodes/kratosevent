import { useEffect, useRef } from 'react'
import { ScrollTrigger } from '../lib/scroll'

// No menu: the invite reads top to bottom. A thin gold line along the top fills as you scroll.
// Desktop only: Safari on iPhone (iOS 26+) paints any full-width fixed bar at the top edge as a solid strip behind the
// status bar (even at scaleX 0), which stopped the hero picture reaching the top of the screen.
export default function Nav() {
  const line = useRef(null)
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (self) => { line.current.style.transform = `scaleX(${self.progress})` },
    })
    return () => st.kill()
  }, [])
  return <div ref={line} aria-hidden="true" className="fixed inset-x-0 top-0 z-50 hidden h-1 origin-left scale-x-0 bg-gold lg:block" />
}
