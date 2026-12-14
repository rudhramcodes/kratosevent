import { useEffect, useState } from 'react'
import { xmasFontReady } from '../lib/loaded'

// The hero's "Christmas": green Bagel Fat One letters wrapped in fairy lights, a Santa hat on the C, a beard on the a,
// the project's jingle bells as the dot of the i. Drawn in units of 1/100 em on the
// baseline (up is negative). Each letter is a group holding its own lights and hat, so the hero's
// scroll drift carries them with it.
// shortcut: positions were measured from Bagel Fat One on this word; re-measure the glyphs on a canvas if either changes.
const FONT = 'Bagel Fat One'
const WORD = 'Christmas'
const CAP = 73.4
const X = [0, 66.2, 120.9, 169.1, 193.6, 247.6, 296.5, 376.9, 432]
// The C wears the hat pulled down over its top, mirrored so the bobble hangs off the word's left edge.
// letter: [x, y, tilt] of the middle of the fur band's bottom edge (0.42 across, 0.75 down the 320 x 257 picture).
const HAT = { w: 84, h: 67.46, ax: 0.42, ay: 0.75 }
const HATS = { 0: [30, -56, 14] }
const HX = -HAT.w * HAT.ax, HY = -HAT.h * HAT.ay
// The fur's own lower edge, in picture pixels, traced from hat.webp. Everything under it (the hat's dark
// opening) is cut away so the letter carries on below the fur; right of the last point the bobble's tail hangs.
const FUR_EDGE = [[228, 262], [222, 238], [210, 226], [190, 214], [170, 209], [150, 198], [120, 192], [90, 184], [60, 179], [30, 178], [-5, 178]]
const pic = ([u, v]) => `${(HX + (u * HAT.w) / 320).toFixed(2)},${(HY + (v * HAT.h) / 257).toFixed(2)}`
const HAT_CUT = `M${pic([-5, -5])}L${pic([325, -5])}L${pic([325, 262])}${FUR_EDGE.map((p) => 'L' + pic(p)).join('')}Z`
// The a wears Santa's beard (moustache cut off) in front, over its lower half, so the a's counter peeks out like a mouth.
// x is the a's ink centre (378.8 to 429.3), y the beard's top; the a's lights would sit under it, so that letter has none.
// It is drawn slimmer than the picture (46 x 49, not 46 x 31) so it stays clear of the m and the s; the moustache
// (its own cut of the same picture) sits over the beard's top, so the two read as one and the a's counter is the nose.
const BEARD = { letter: 7, x: 404, y: -12, w: 46, h: 49 }
const MOUSTACHE = { y: -20, w: 58, h: 23.44 }
const BELLS = { x: 181.3, y: -64.3, w: 50, h: 45.7 } // centred on the i's dot, which is clipped away below
const I_DOT_BOTTOM = -53.8
// Two strands of lights; each letter shows the stretch that crosses it.
const WIRES = [(u) => -52.7 * (0.3 + 0.14 * Math.sin(u / 26)) - u * 0.02, (u) => -52.7 * (0.8 - 0.14 * Math.sin(u / 33 + 2)) + u * 0.025]
const STRANDS = WIRES.map((f) => Array.from({ length: 128 }, (_, k) => `${k ? 'L' : 'M'}${k * 4 - 10},${f(k * 4 - 10).toFixed(1)}`).join(''))
// [letter, x, y, tilt]
const BULBS = [[0,16.5,-20.5,-14],[0,28.9,-23,-8.3],[0,53.8,-23.4,6.6],[1,78.7,-18.2,14.7],[1,103.7,-12.4,9.6],[2,128.6,-11.2,-4.9],[3,178.4,-23.4,-14.4],[4,228.2,-24.8,11.7],[4,240.7,-21.9,14.6],[5,265.6,-15.9,10.2],[5,278,-14.3,3.7],[5,290.5,-14.4,-4],[6,303,-16,-10.9],[6,340.3,-26.3,-14.9],[6,365.2,-30.5,-2.6],[8,440,-17.7,4.5],[8,452.4,-17.5,-3.1],[8,477.3,-21.9,-15.1],[0,10,-36.4,-7.1],[1,72.3,-46.7,-4.9],[1,84.7,-47.3,-0.4],[1,97.2,-46.9,4.4],[1,109.7,-45.5,8.7],[2,134.6,-40.3,13.7],[3,184.4,-30.4,4.8],[4,234.2,-33.9,-10.6],[5,259.1,-38.7,-10.1],[5,271.6,-40.7,-7.4],[6,309,-41.3,6],[6,333.9,-37,12.8],[6,358.8,-31,13.4],[8,470.9,-34.3,-9.3]]
const DOTS = [[0,4.2,-36.4],[0,21.2,-67.4],[0,21.2,-52.4],[0,21.2,-22.4],[0,21.2,-7.4],[0,38.2,-68.4],[0,38.2,-23.4],[0,38.2,-8.4],[0,55.2,-54.4],[0,55.2,-24.4],[0,55.2,-9.4],[1,72.2,-66.4],[1,72.2,-51.4],[1,72.2,-36.4],[1,72.2,-21.4],[1,72.2,-6.4],[1,106.2,-38.4],[1,106.2,-23.4],[1,106.2,-8.4],[2,140.2,-36.4],[2,157.2,-37.4],[3,174.2,-38.4],[3,174.2,-23.4],[3,174.2,-8.4],[4,208.2,-51.4],[4,208.2,-36.4],[4,208.2,-6.4],[4,225.2,-52.4],[4,225.2,-7.4],[5,259.2,-39.4],[5,276.2,-51.4],[5,276.2,-6.4],[6,310.2,-38.4],[6,310.2,-23.4],[6,310.2,-8.4],[6,327.2,-39.4],[6,327.2,-24.4],[6,327.2,-9.4],[6,344.2,-36.4],[6,361.2,-37.4],[6,361.2,-22.4],[6,361.2,-7.4],[7,395.2,-39.4],[7,395.2,-9.4],[7,412.2,-36.4],[7,412.2,-21.4],[8,446.2,-38.4],[8,446.2,-8.4],[8,463.2,-39.4],[8,463.2,-9.4]]
const GLASS = ['var(--color-bulb-red)', 'var(--color-gold)', 'var(--color-bulb-blue)', 'var(--color-bulb-pink)', 'var(--color-bulb-warm)']

const glyph = (i) => <text x={X[i]} y="0" fontFamily={FONT} fontSize="100">{WORD[i]}</text>

export default function XmasWord({ className = '' }) {
  const [ready, setReady] = useState(false)
  useEffect(() => { xmasFontReady.then(() => setReady(true)) }, [])

  return (
    <svg viewBox="-5 -124 513 136" aria-hidden="true" className={`overflow-visible ${ready ? '' : 'invisible'} ${className}`}>
      <defs>
        <linearGradient id="xw-green" x1="0" y1={-CAP} x2="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--color-leaf-light)" /><stop offset=".5" stopColor="var(--color-leaf)" /><stop offset="1" stopColor="var(--color-leaf-dark)" />
        </linearGradient>
        <linearGradient id="xw-shine" x1="0" y1={-CAP} x2="0" y2={-CAP * 0.45} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--color-white)" stopOpacity=".45" /><stop offset="1" stopColor="var(--color-white)" stopOpacity="0" />
        </linearGradient>
        <clipPath id="xw-hat"><path d={HAT_CUT} /></clipPath>
        {/* The brim's soft shadow as a gradient, not a blur filter: the word repaints on every scroll frame while it drifts. */}
        <radialGradient id="xw-soft">
          <stop offset=".55" stopColor="var(--color-leaf-shadow)" /><stop offset="1" stopColor="var(--color-leaf-shadow)" stopOpacity="0" />
        </radialGradient>
        <filter id="xw-lift"><feDropShadow dx=".8" dy="1.6" stdDeviation="1.2" floodOpacity=".55" style={{ floodColor: 'var(--color-leaf-shadow)' }} /></filter>
        <clipPath id="xw-i"><rect x="160" y={I_DOT_BOTTOM} width="40" height="80" /></clipPath>
        {X.map((_, i) => <clipPath key={i} id={`xw-ink-${i}`}>{glyph(i)}</clipPath>)}
      </defs>

      {X.map((_, i) => (
        <g key={i} data-drift>
          <g data-char clipPath={i === 3 ? 'url(#xw-i)' : undefined}>
            <g transform="translate(2.5 4)" className="fill-leaf-shadow stroke-leaf-shadow" strokeWidth="10" strokeLinejoin="round" opacity=".55">{glyph(i)}</g>
            <g fill="url(#xw-green)" className="stroke-leaf-outline" strokeWidth="7" strokeLinejoin="round" paintOrder="stroke">{glyph(i)}</g>
            <g clipPath={`url(#xw-ink-${i})`}>
              <rect x={X[i] - 5} y={-CAP - 5} width="80" height={CAP * 0.6} fill="url(#xw-shine)" />
              {DOTS.filter((d) => d[0] === i).map(([, u, v], k) => <circle key={k} cx={u} cy={v} r={k % 3 ? 1.2 : 1.8} className="fill-snow" opacity=".7" />)}
              {STRANDS.map((d, k) => <path key={k} d={d} fill="none" className="stroke-leaf-outline" strokeWidth="1.8" />)}
            </g>
          </g>
          {BULBS.filter((b) => b[0] === i).map(([, u, v, r], k) => (
            <g key={k} transform={`translate(${u} ${v}) rotate(${r}) scale(.96)`}>
              <rect x="-1.7" y="-1.6" width="3.4" height="2.8" rx=".7" className="fill-ink" />
              <g data-bulb>
                <circle cy="3.5" r="7" fill={GLASS[(u * 7) % 5 | 0]} opacity=".3" />
                <ellipse cy="3.8" rx="2.7" ry="3.7" fill={GLASS[(u * 7) % 5 | 0]} />
                <ellipse cx="-.9" cy="2.6" rx=".8" ry="1.3" className="fill-white" opacity=".75" />
              </g>
            </g>
          ))}
          {i === BEARD.letter && (
            <g data-beard filter="url(#xw-lift)">
              <image href="/decor/beard.webp" x={BEARD.x - BEARD.w / 2} y={BEARD.y} width={BEARD.w} height={BEARD.h} preserveAspectRatio="none" />
              <image href="/decor/moustache.webp" x={BEARD.x - MOUSTACHE.w / 2} y={MOUSTACHE.y} width={MOUSTACHE.w} height={MOUSTACHE.h} />
            </g>
          )}
          {i === 3 && <image data-bells href="/decor/bells.webp" x={BELLS.x - BELLS.w / 2} y={BELLS.y - BELLS.h * 0.62} width={BELLS.w} height={BELLS.h} />}
          {HATS[i] && (
            <>
              {/* The brim's shadow on the letter. */}
              <g data-hat-shade clipPath={`url(#xw-ink-${i})`}>
                <ellipse transform={`translate(${HATS[i][0]} ${HATS[i][1] + 3})`} rx="41" ry="8.5" fill="url(#xw-soft)" opacity=".45" />
              </g>
              <g transform={`translate(${HATS[i][0]} ${HATS[i][1]}) rotate(${HATS[i][2]}) scale(-1 1)`}>
                <image data-hat href="/decor/hat.webp" x={HX} y={HY} width={HAT.w} height={HAT.h} clipPath="url(#xw-hat)" />
              </g>
            </>
          )}
        </g>
      ))}
    </svg>
  )
}
