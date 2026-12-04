import { useId } from 'react'

/**
 * Small pencil-and-ink drawings of things lovers keep: a flower pressed in a book, a candle, a dove,
 * the moon and a pair of rings. They share one hand: graphite line, a wash of colour in a deep ink,
 * round ends. Each fills whatever box it is given.
 */

const INK = '#2d2a24'
const PAPER = '#f6edd2'
const line = { fill: 'none', stroke: INK, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }

function Frame({ viewBox, title, className, children }) {
  return (
    <svg viewBox={viewBox} role="img" aria-label={title} className={className} style={{ overflow: 'visible' }}>
      {children}
    </svg>
  )
}

/** An open book with a sprig pressed between the pages, and a ribbon marking the place. */
export function PressedFlower({ className }) {
  const petals = [0, 72, 144, 216, 288]
  return (
    <Frame viewBox="0 0 130 100" title="A flower pressed in a book" className={className}>
      <path d="M8 82 Q36 72 65 85 Q94 72 122 82" {...line} />
      <path d="M10 26 Q38 16 65 28 L65 82 Q38 70 10 80 Z" fill={PAPER} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M120 26 Q92 16 65 28 L65 82 Q92 70 120 80 Z" fill={PAPER} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M10 80 L12 86 Q38 76 65 89 Q92 76 118 86 L120 80" {...line} strokeWidth="1.2" />
      <g stroke={INK} strokeWidth="0.8" opacity="0.4" strokeLinecap="round">
        <path d="M18 36 Q32 31 56 38" fill="none" />
        <path d="M18 44 Q32 39 56 46" fill="none" />
        <path d="M18 52 Q32 47 56 54" fill="none" />
        <path d="M18 60 Q30 56 42 60" fill="none" />
      </g>
      {/* the sprig */}
      <path d="M82 76 Q84 60 90 42" {...line} strokeWidth="1.2" stroke="#2f4d43" />
      <path d="M84 66 Q74 62 72 54 Q82 56 84 66Z" fill="#2f4d43" fillOpacity="0.45" stroke="#2f4d43" strokeWidth="1" strokeLinejoin="round" />
      <path d="M86 58 Q98 56 102 48 Q92 46 86 58Z" fill="#2f4d43" fillOpacity="0.45" stroke="#2f4d43" strokeWidth="1" strokeLinejoin="round" />
      <g transform="translate(91 38)">
        {petals.map((r) => (
          <ellipse key={r} cx="0" cy="-7" rx="4.2" ry="7" transform={`rotate(${r})`} fill="#7d4048" fillOpacity="0.5" stroke="#5e1a28" strokeWidth="0.9" />
        ))}
        <circle r="3" fill="#7a5818" stroke={INK} strokeWidth="0.8" />
      </g>
      {/* ribbon */}
      <path d="M65 84 L62 98 L66 94 L70 98 L68 84" fill="#5e1a28" fillOpacity="0.8" stroke="#451220" strokeWidth="0.9" strokeLinejoin="round" />
    </Frame>
  )
}

/** A taper in a dish with a finger ring, the flame flickering. */
export function Candle({ className }) {
  return (
    <Frame viewBox="0 0 70 120" title="A lit candle" className={className}>
      <circle cx="33" cy="22" r="22" fill="#7a5818" opacity="0.13" />
      <ellipse cx="33" cy="106" rx="24" ry="6.5" fill={PAPER} stroke={INK} strokeWidth="1.6" />
      <path d="M57 104 Q68 102 66 92 Q64 86 56 90" {...line} />
      <path d="M24 102 L24 50 Q24 45 33 45 Q42 45 42 50 L42 102" fill={PAPER} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M24 58 Q28 66 28 72 M42 56 Q38 64 38 74" {...line} strokeWidth="1.1" />
      <path d="M33 45 L33 36" {...line} />
      <g className="flicker" style={{ transformOrigin: '33px 36px' }}>
        <path d="M33 10 Q43 24 33 36 Q23 24 33 10Z" fill="#c8963a" fillOpacity="0.85" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M33 22 Q37 28 33 34 Q29 28 33 22Z" fill={PAPER} fillOpacity="0.9" />
      </g>
    </Frame>
  )
}

/** A dove in flight with a sprig of olive. */
export function Dove({ className }) {
  return (
    <Frame viewBox="0 0 130 90" title="A dove carrying olive" className={className}>
      {/* the far wing, behind the body */}
      <path d="M62 50 C56 30 40 16 18 16 C32 24 42 36 48 54Z" fill={PAPER} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" opacity="0.85" />
      <path d="M52 46 Q40 30 26 22 M56 50 Q46 34 34 24" {...line} strokeWidth="0.9" opacity="0.5" />
      {/* tail */}
      <path d="M36 62 L8 76 L14 66 L4 62 L32 56 Z" fill={PAPER} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M32 62 L14 72 M34 59 L12 63" {...line} strokeWidth="0.9" opacity="0.6" />
      {/* body and head */}
      <path d="M30 60 C40 46 68 42 86 52 C90 44 98 42 104 46 C108 50 106 56 98 58 C88 66 56 72 30 60Z" fill={PAPER} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M60 62 C72 68 86 66 94 60" {...line} strokeWidth="1" opacity="0.55" />
      {/* the near wing, thrown up */}
      <path d="M56 52 C46 30 62 8 96 4 C84 16 80 36 78 56Z" fill={PAPER} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M62 48 Q62 28 82 10 M68 52 Q70 32 90 8 M74 54 Q78 34 94 6" {...line} strokeWidth="1" opacity="0.65" />
      <circle cx="98" cy="49" r="1.4" fill={INK} />
      <path d="M104 49 L113 52 L104 55Z" fill="#7a5818" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      <path d="M112 53 Q120 50 126 56" {...line} strokeWidth="1.2" stroke="#2f4d43" />
      <path d="M116 52 Q116 45 122 44 Q122 50 116 52Z M120 55 Q124 61 130 58 Q126 52 120 55Z" fill="#2f4d43" fillOpacity="0.55" stroke="#2f4d43" strokeWidth="0.9" strokeLinejoin="round" />
    </Frame>
  )
}

/** A waning moon with a few stars. */
export function Moon({ className }) {
  const star = (x, y, s) => (
    <path
      d={`M${x} ${y - 4 * s} L${x + 1.2 * s} ${y - 1.2 * s} L${x + 4 * s} ${y} L${x + 1.2 * s} ${y + 1.2 * s} L${x} ${y + 4 * s} L${x - 1.2 * s} ${y + 1.2 * s} L${x - 4 * s} ${y} L${x - 1.2 * s} ${y - 1.2 * s}Z`}
      fill="#7a5818"
      fillOpacity="0.8"
      stroke={INK}
      strokeWidth="0.8"
      strokeLinejoin="round"
    />
  )
  return (
    <Frame viewBox="0 0 100 100" title="The moon and stars" className={className}>
      <path d="M62 8 A42 42 0 1 0 90 66 A34 34 0 1 1 62 8Z" fill="#c8a85a" fillOpacity="0.35" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <g stroke={INK} strokeWidth="0.8" opacity="0.35" strokeLinecap="round" fill="none">
        <path d="M24 40 Q28 30 36 24" />
        <path d="M20 52 Q24 40 34 32" />
        <path d="M20 64 Q24 52 36 42" />
      </g>
      {star(80, 26, 1.5)}
      {star(90, 46, 1)}
      {star(66, 40, 0.9)}
    </Frame>
  )
}

/** Two rings, linked, one set with a stone. */
export function Rings({ className }) {
  const id = useId().replace(/:/g, '')
  const a = { cx: 38, cy: 50, r: 22 }
  const b = { cx: 64, cy: 50, r: 22 }
  const gold = { fill: 'none', stroke: '#7a5818', strokeWidth: 5 }
  const edge = { fill: 'none', stroke: INK, strokeWidth: 1.1 }
  return (
    <Frame viewBox="0 0 110 90" title="Two linked rings" className={className}>
      <defs>
        <clipPath id={'top-' + id}>
          <rect x="46" y="20" width="14" height="22" />
        </clipPath>
      </defs>
      <circle {...a} {...gold} />
      <circle {...b} {...gold} />
      <circle {...a} {...edge} r={a.r + 2.5} />
      <circle {...a} {...edge} r={a.r - 2.5} />
      <circle {...b} {...edge} r={b.r + 2.5} />
      <circle {...b} {...edge} r={b.r - 2.5} />
      {/* the left ring passes over the right at the top, under it at the bottom */}
      <g clipPath={`url(#top-${id})`}>
        <circle {...a} {...gold} />
        <circle {...a} {...edge} r={a.r + 2.5} />
        <circle {...a} {...edge} r={a.r - 2.5} />
      </g>
      <path d="M38 22 L45 14 L38 6 L31 14Z" fill="#7d4048" fillOpacity="0.7" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M31 14 L45 14 M38 6 L38 22" {...line} strokeWidth="0.7" opacity="0.6" />
    </Frame>
  )
}

/** Natural size of each drawing, in px, before the cover scales it. */
export const OBJECTS = [
  { key: 'book', Component: PressedFlower, w: 130, h: 100 },
  { key: 'candle', Component: Candle, w: 62, h: 106 },
  { key: 'dove', Component: Dove, w: 150, h: 104 },
  { key: 'moon', Component: Moon, w: 90, h: 90 },
  { key: 'rings', Component: Rings, w: 110, h: 90 },
]
