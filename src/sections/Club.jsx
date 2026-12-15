import { photoProps } from '../lib/photos'
import { EVENT, VENUE_PHOTOS } from '../data/content'

// Where the tiles sit, in VENUE_PHOTOS order, and how wide each shows (for the photo size).
// Phones (2 columns): the big photo full width, then the tall lounge beside the hall and the building, then the day pool.
// lg (6 columns): the big photo and the tall lounge side by side over two rows, the other three in a row under them.
const TILES = [
  ['col-span-2 row-span-2 lg:col-span-4', '(min-width: 1024px) 66vw, 100vw'],
  ['row-span-2 lg:col-span-2', '(min-width: 1024px) 33vw, 50vw'],
  ['lg:col-span-2', '(min-width: 1024px) 33vw, 50vw'],
  ['lg:col-span-2', '(min-width: 1024px) 33vw, 50vw'],
  ['col-span-2 lg:col-span-2', '(min-width: 1024px) 33vw, 100vw'],
]

// The venue: Kratos Club, shown in its own photographs. No captions: each photo's alt says what it shows.
export default function Club() {
  return (
    <section id="club" className="bg-cream-2 py-[clamp(72px,10vw,140px)]">
      <div className="wrap">
        <p className="t-label text-red">The venue</p>
        <h2 className="t-h2 mt-4 font-night text-[clamp(2.125rem,1rem+4.4vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">{EVENT.venue}. <span className="block text-red">See you there.</span></h2>
        <p className="t-lead mt-5">All three nights are at {EVENT.venue}, {EVENT.time}. Here is a look around before you come.</p>
        <div className="mt-10 grid auto-rows-[clamp(140px,40vw,230px)] grid-cols-2 gap-2 sm:gap-3 lg:mt-14 lg:auto-rows-[clamp(180px,16vw,250px)] lg:grid-cols-6 lg:gap-4">
          {VENUE_PHOTOS.map((p, i) => (
            <figure key={p.img} className={`group relative m-0 overflow-hidden rounded-[22px] bg-ink/10 ${TILES[i][0]}`}>
              <img {...photoProps(p.img, TILES[i][1])} alt={p.alt} loading="lazy" decoding="async" style={p.pos ? { objectPosition: p.pos } : undefined}
                className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-[var(--ease-soft)] [@media(hover:hover)]:group-hover:scale-[1.03]" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
