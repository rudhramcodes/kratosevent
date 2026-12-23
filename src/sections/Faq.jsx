import { useState } from 'react'
import { ScrollTrigger } from '../lib/scroll'
import { FAQ } from '../data/content'
import Contacts from '../components/Contacts'

// One answer open at a time; the height eases open (grid rows 0fr → 1fr, see .acc-body).
// The plus turns into a cross and its disc fills red.
export default function Faq() {
  const [open, setOpen] = useState(-1) // -1: all closed
  return (
    <section id="faq" className="on-dark bg-night py-[clamp(88px,12vw,160px)] text-snow">
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-4">
          <p className="t-label text-pop">Good to know</p>
          <h2 className="t-h2 mt-4 font-night text-[clamp(2.125rem,1rem+4.4vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">Ask <span className="block text-pop">away.</span></h2>
          <p className="mt-4 text-snow/70">Anything else? Call or WhatsApp the Kratos Management Team.</p>
          <p className="mt-1 flex flex-wrap gap-x-6"><Contacts className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" /></p>
        </div>
        <div className="border-b border-snow/15 lg:col-span-8">
          {FAQ.map((f, i) => (
            <div key={f.q} className="border-t border-snow/15">
              <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}
                className="group flex min-h-20 w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-[clamp(1.25rem,1rem+1vw,1.75rem)] font-bold leading-tight transition-colors hover:text-pop">
                {f.q}
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-current text-2xl leading-none transition-[transform,background-color,color] duration-500 ease-[var(--ease-spring)] group-aria-expanded:rotate-45 group-aria-expanded:border-red group-aria-expanded:bg-red group-aria-expanded:text-snow">+</span>
              </button>
              <div id={`faq-${i}`} className="acc-body" role="region" inert={open !== i} onTransitionEnd={(e) => e.target === e.currentTarget && ScrollTrigger.refresh()}>
                <div><p className="max-w-[60ch] pb-7 pr-14 text-[1.0625rem] text-snow/75">{f.a}{f.contacts && <span className="mt-2 flex flex-wrap gap-x-6"><Contacts className="inline-flex min-h-11 items-center font-semibold text-snow underline underline-offset-4" /></span>}</p></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
