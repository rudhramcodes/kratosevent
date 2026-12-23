import { gsap, ScrollTrigger } from './scroll'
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

// Groups a split heading's word masks by the line they sit on, so a line rises as one.
function lines(h) {
  const rows = []
  for (const w of h.querySelectorAll('.rw')) {
    const r = w.getBoundingClientRect()
    const row = rows.at(-1)
    // A word in a different face (the serif half) sits a few pixels off its line: within half a line counts as the same line.
    if (row && Math.abs(r.top - row.top) < r.height / 2) row.words.push(w.firstChild)
    else rows.push({ top: r.top, words: [w.firstChild] })
  }
  return rows.map((r) => r.words)
}

// Text reveals below the hero, once each as it arrives: a heading rises line by line out of word masks (700ms a line,
// 80ms apart, never more than 240ms from first to last), its label comes with the first line, and the lead fades up
// 12px once the heading is half way. Only words move: sections, cards and photos stand still.
export function startReveals() {
  const mm = gsap.matchMedia()
  mm.add(MOTION_OK, () => {
    // [data-hint]: the envelope's own timeline shows and hides it (Invite.jsx).
    const below = (sel, root = document) => gsap.utils.toArray(sel, root).filter((el) => !el.closest('#home, [data-night], [data-hint]'))
    const done = new Set()
    const ease = 'power4.out'

    for (const h of below('.t-h2')) {
      splitWords(h)
      const box = h.parentElement
      const label = box.querySelector(':scope > .t-label')
      const lead = box.querySelector(':scope > .t-lead')
      gsap.set(h.querySelectorAll('.rw-i'), { yPercent: 110 })
      gsap.set([label, lead].filter(Boolean), { y: 12, autoAlpha: 0 })
      done.add(label).add(lead)
      // Lines are measured on arrival, once the web fonts have set where each line breaks.
      ScrollTrigger.create({
        trigger: h, start: 'top 88%', once: true,
        onEnter: () => {
          const rows = lines(h)
          const gap = rows.length > 1 ? Math.min(0.08, 0.24 / (rows.length - 1)) : 0
          rows.forEach((row, i) => gsap.to(row, { yPercent: 0, duration: 0.7, ease, delay: i * gap }))
          if (label) gsap.to(label, { y: 0, autoAlpha: 1, duration: 0.52, ease })
          if (lead) gsap.to(lead, { y: 0, autoAlpha: 1, duration: 0.52, ease, delay: 0.35 + rows.length * gap })
        },
      })
    }
    // Labels and leads that stand without a heading of their own.
    for (const el of below('.t-label, .t-lead').filter((el) => !done.has(el))) {
      gsap.from(el, { y: 12, autoAlpha: 0, duration: 0.52, ease, scrollTrigger: { trigger: el, start: 'top 92%', once: true } })
    }
  })

  // Snow layers are big GPU textures that animate forever: drop them while their panel is off screen.
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute('data-off', !e.isIntersecting)))
  document.querySelectorAll('.snow').forEach((s) => io.observe(s))

  return () => { mm.revert(); io.disconnect() }
}
