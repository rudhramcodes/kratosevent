import { useRef, useState } from 'react'
import { photoProps } from '../lib/photos'
import { EVENT, VENUE_PHOTOS } from '../data/content'

// Where the tiles sit, in VENUE_PHOTOS order, and how wide each shows (for the photo size).
// Phones (2 columns): the big photo full width, then the tall lounge beside the hall and the building, then the two pools beside the tall billiards room.
// lg (6 columns): the big photo and the tall lounge side by side over two rows, three in a row under them,
// then the tall billiards room and the big pool deck: the top rows mirrored.
const TILES = [
  ['col-span-2 row-span-2 lg:col-span-4', '(min-width: 1024px) 66vw, 100vw'],
  ['row-span-2 lg:col-span-2', '(min-width: 1024px) 33vw, 50vw'],
  ['lg:col-span-2', '(min-width: 1024px) 33vw, 50vw'],
  ['lg:col-span-2', '(min-width: 1024px) 33vw, 50vw'],
  ['lg:col-span-2', '(min-width: 1024px) 33vw, 50vw'],
  ['row-span-2 lg:col-span-2', '(min-width: 1024px) 33vw, 50vw'],
  ['lg:col-span-4 lg:row-span-2', '(min-width: 1024px) 66vw, 50vw'],
]

const N = VENUE_PHOTOS.length
const ICON = 'size-6 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]'
const ROUND = 'grid size-12 place-items-center rounded-full border border-snow/25 bg-midnight/60 text-snow transition-colors hover:bg-snow/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-snow'

// The venue: Kratos Club, shown in its own photographs. No captions: each photo's alt says what it shows.
// A tap opens the photo large in a native <dialog>: Esc closes it, focus stays inside and returns to the tile.
// Arrows (buttons, keys or a swipe) step through them all; a tap on the dark around the photo closes it.
export default function Club() {
  const [at, setAt] = useState(-1)
  const dlg = useRef(null)
  const touchX = useRef(0)
  const show = (i) => { setAt(i); dlg.current.showModal() }
  const step = (d) => setAt((i) => (i + d + N) % N)
  const close = () => dlg.current.close()
  const photo = VENUE_PHOTOS[at]

  // Midnight, a step darker than the lineup's night blue above: the night photos glow on it, and the edge between the two still shows.
  return (
    <section id="venue" className="on-dark bg-midnight py-[clamp(72px,10vw,140px)] text-snow">
      <div className="wrap">
        <p className="t-label text-pop">The venue</p>
        <h2 className="t-h2 mt-4 font-night text-[clamp(2.125rem,1rem+4.4vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">{EVENT.venue}. <span className="block text-pop">See you there.</span></h2>
        <p className="t-lead mt-5 text-snow/80">All three nights are at {EVENT.venue}, {EVENT.time}. Here is a look around before you come.</p>
        <div className="mt-10 grid auto-rows-[clamp(140px,40vw,230px)] grid-cols-2 gap-2 sm:gap-3 lg:mt-14 lg:auto-rows-[clamp(180px,16vw,250px)] lg:grid-cols-6 lg:gap-4">
          {VENUE_PHOTOS.map((p, i) => (
            <figure key={p.img} className={`group relative m-0 overflow-hidden rounded-[22px] bg-snow/[0.06] ${TILES[i][0]}`}>
              <button type="button" onClick={() => show(i)} aria-label={`View larger: ${p.alt}`} className="absolute inset-0 z-10 rounded-[22px] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-snow" />
              <img {...photoProps(p.img, TILES[i][1])} alt={p.alt} loading="lazy" decoding="async" style={p.pos ? { objectPosition: p.pos } : undefined}
                className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-[var(--ease-soft)] [@media(hover:hover)]:group-hover:scale-[1.03]" />
            </figure>
          ))}
        </div>
      </div>

      {/* data-lenis-prevent: wheel events over the preview are left alone, so the page behind does not scroll. */}
      <dialog ref={dlg} data-lenis-prevent aria-label="Venue photos" onClose={() => setAt(-1)}
        onClick={(e) => { if (!e.target.closest('img, button')) close() }}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1) }}
        className="lightbox m-0 size-full max-h-none max-w-none bg-transparent p-0 text-snow backdrop:bg-midnight/92 backdrop:backdrop-blur-sm">
        {photo && (
          <div className="grid size-full grid-rows-[auto_1fr] gap-3 p-[max(16px,env(safe-area-inset-top))_16px_max(16px,env(safe-area-inset-bottom))] sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-[0.9375rem] font-medium tabular-nums text-snow/80" aria-live="polite">{at + 1} / {N}</p>
              <button type="button" onClick={close} aria-label="Close" className={ROUND}>
                <svg viewBox="0 0 24 24" className={ICON} aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            {/* The arrows sit on the photo itself, halfway down its left and right edges. */}
            <div className="grid min-h-0 place-items-center">
              <div className="relative">
                <img key={photo.img} {...photoProps(photo.img, '100vw')} alt={photo.alt} decoding="async"
                  className="lightbox-img max-h-[calc(100dvh-7rem)] max-w-[calc(100vw-2rem)] rounded-[18px] object-contain sm:max-w-[calc(100vw-3rem)]" />
                <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={`${ROUND} absolute left-3 top-1/2 -translate-y-1/2`}>
                  <svg viewBox="0 0 24 24" className={ICON} aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next photo" className={`${ROUND} absolute right-3 top-1/2 -translate-y-1/2`}>
                  <svg viewBox="0 0 24 24" className={ICON} aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
