import SIZES from '../data/decor-sizes.json'

// A cut-out decoration from public/decor/<name>.avif (WebP fallback), made by scripts/optimize-images.py.
// Width and height come from decor-sizes.json, so the page doesn't jump while it loads.
export default function Decor({ name, className = '', eager = false, imgClassName = 'w-full h-auto', ...rest }) {
  const [width, height] = SIZES[name]
  return (
    <div className={`pointer-events-none select-none ${className}`} {...rest}>
      <picture>
        <source srcSet={`/decor/${name}.avif`} type="image/avif" />
        <img
          src={`/decor/${name}.webp`}
          width={width}
          height={height}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable="false"
          className={imgClassName}
        />
      </picture>
    </div>
  )
}
