import { useState } from 'react'
import SIZES from '../decor-sizes.json'

// A cut-out decoration from public/decor/<name>.avif (WebP fallback), made by scripts/optimize-images.py.
// Until the file exists: a labelled slot while developing, nothing on the live site.
export default function Decor({ name, className = '', ratio = '1 / 1', eager = false, alt = '', imgClassName = 'w-full h-auto', ...rest }) {
  const [missing, setMissing] = useState(!SIZES[name])
  if (missing && !import.meta.env.DEV) return null
  const [w, h] = SIZES[name] ?? []
  return (
    <div className={`pointer-events-none select-none ${className}`} {...rest}>
      {missing ? (
        <div className="decor-slot" style={{ aspectRatio: ratio }}>{name}</div>
      ) : (
        <picture>
          <source srcSet={`/decor/${name}.avif`} type="image/avif" />
          <img
            src={`/decor/${name}.webp`}
            width={w}
            height={h}
            alt={alt}
            aria-hidden={alt ? undefined : true}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            draggable="false"
            className={imgClassName}
            onError={() => setMissing(true)}
          />
        </picture>
      )}
    </div>
  )
}
