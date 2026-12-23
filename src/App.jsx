import { useEffect } from 'react'
import Nav from './components/Nav'
import Loader from './components/Loader'
import { loaded } from './lib/loaded'
import Hero from './sections/Hero'
import Nights from './sections/Nights'
import NewYear from './sections/NewYear'
import Club from './sections/Club'
import Activities from './sections/Activities'
import Invite from './sections/Invite'
import Faq from './sections/Faq'
import Footer from './sections/Footer'
import { ScrollTrigger, scrollToId, startSmoothScroll } from './lib/scroll'
import { startReveals } from './lib/reveals'

export default function App() {
  useEffect(() => {
    const stop = startSmoothScroll(loaded)
    const stopReveals = startReveals()

    // In-page links glide with Lenis instead of jumping.
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (!a || a.getAttribute('href').length < 2) return
      e.preventDefault()
      scrollToId(a.getAttribute('href').slice(1))
    }
    document.addEventListener('click', onClick)

    // Fonts and images change heights; re-measure once they are in.
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)

    // A shared link (/#venue) opens at its section. The browser looks for it before React has drawn it, so go there now, and again
    // each time the page's height settles (fonts, the pinned invite), until the reader scrolls. A reload or Back keeps their place.
    const target = performance.getEntriesByType('navigation')[0]?.type === 'navigate' && document.getElementById(location.hash.slice(1))
    let at = null
    const settle = new ResizeObserver(() => {
      if (at !== null && Math.abs(scrollY - at) > 2) return settle.disconnect()
      target.scrollIntoView()
      at = scrollY
    })
    if (target) settle.observe(document.body)

    return () => {
      settle.disconnect()
      stop()
      stopReveals()
      document.removeEventListener('click', onClick)
      window.removeEventListener('load', onLoad)
    }
  }, [])

  return (
    <>
      <a href="#invite" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-cream">Skip to the invite</a>
      <Loader />
      <Nav />
      <main className="bg-cream">
        <Hero />
        <Invite />
        <Nights />
        <NewYear />
        <Activities />
        <Club />
        <Faq />
      </main>
      <Footer />
    </>
  )
}
