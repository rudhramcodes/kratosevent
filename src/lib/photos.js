// <img> props (src, srcSet, sizes) for a photo, so each place loads only as many pixels as it shows.
// A local photo ('/images/x.avif') loads one of its sized copies in public/images/sized/ (made by
// scripts/size-photos.py): the originals are up to 45 megapixels, far more than any tile shows, and slow to decode on phones.
// An Unsplash photo is cropped and sized by its own server; `ratio` (height / width) is the shape it is cropped to.
export const WIDTHS = [640, 1200, 1800] // must match WIDTHS in scripts/size-photos.py

const unsplash = (src, w, h) => `${src}?w=${w}&h=${h}&fit=crop&crop=entropy&auto=format&q=70`

export function photoProps(src, sizes, ratio = 2 / 3) {
  if (src.startsWith('https://images.unsplash.com/')) {
    return { src: unsplash(src, 700, Math.round(700 * ratio)), srcSet: [400, 700, 1100].map((w) => `${unsplash(src, w, Math.round(w * ratio))} ${w}w`).join(', '), sizes }
  }
  const name = src.match(/^\/images\/([^/]+)\.\w+$/)?.[1]
  if (!name) return { src }
  const at = (w) => `/images/sized/${name}-${w}.avif`
  return { src: at(WIDTHS[0]), srcSet: WIDTHS.map((w) => `${at(w)} ${w}w`).join(', '), sizes }
}
