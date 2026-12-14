import { gsap } from './scroll'
import { MOTION_OK } from '../hooks/useGsap'

// Wraps each word of `el` in a mask so it can rise into view. Nested spans (the serif half) keep their place.
function splitWords(el) {
  if ('split' in el.dataset) return
  el.dataset.split = ''
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const nodes = []
  while (walk.nextNode()) nodes.push(walk.currentNode)
  for (const node of nodes) {
    const frag = document.createDocumentFragment()
    for (const part of node.nodeValue.split(/(\s+)/)) {
      if (!part) continue
      if (/^\s+$/.test(part)) { frag.append(part); continue }
      const mask = document.createElement('span')
      mask.className = 'rw'
      const inner = document.createElement('span')
      inner.className = 'rw-i'
      inner.textContent = part
      mask.append(inner)
      frag.append(mask)
    }
    node.replaceWith(frag)
  }
}

// Site-wide scroll reveals for everything below the hero: headings rise word by word from a mask,
// labels wipe in, lead text lifts, and coloured sections open from a rounded inset as they arrive
// (played once, not scrubbed: a clip-path repaints the whole section on every frame).
export function startReveals() {
  const mm = gsap.matchMedia()
  mm.add(MOTION_OK, () => {
    const below = (sel) => gsap.utils.toArray(sel).filter((el) => !el.closest('#top, [data-night]'))

    for (const h of below('.t-h2')) {
      splitWords(h)
      gsap.from(h.querySelectorAll('.rw-i'), {
        yPercent: 115, rotate: 5, duration: 1.3, stagger: 0.07, ease: 'expo.out',
        scrollTrigger: { trigger: h, start: 'top 88%', once: true },
      })
    }
    for (const el of below('.t-label')) {
      gsap.from(el, { clipPath: 'inset(0 100% 0 0)', x: -12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } })
    }
    for (const el of below('.t-lead')) {
      gsap.from(el, { y: 40, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } })
    }
    for (const el of gsap.utils.toArray('[data-open]')) {
      gsap.fromTo(el,
        { clipPath: 'inset(7% 4% 0% 4% round 56px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.4, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
    }
  })

  // Snow layers are big GPU textures that animate forever: drop them while their panel is off screen.
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute('data-off', !e.isIntersecting)))
  document.querySelectorAll('.snow').forEach((s) => io.observe(s))

  return () => { mm.revert(); io.disconnect() }
}
