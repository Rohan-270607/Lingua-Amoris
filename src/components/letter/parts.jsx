/**
 * Paper for the letter: cream laid paper, the kind good writing paper is made of. Held to the
 * light it shows its making — fine laid lines across, fainter chain lines down, a cloudy
 * unevenness in the pulp, a few flecks — and its edges are deckled rather than cut.
 */
const svgUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

/** The fine tooth of the sheet. */
const GRAIN = svgUrl(
  "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.36 0 0 0 0 0.22 0.16 0 0 0 0'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>",
)

/** Cloudy unevenness where the pulp settled thicker or thinner. */
const MOTTLE = svgUrl(
  "<svg xmlns='http://www.w3.org/2000/svg' width='640' height='640'><filter id='m'><feTurbulence type='fractalNoise' baseFrequency='0.006' numOctaves='3' seed='11' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.52 0 0 0 0 0.39 0 0 0 0 0.2 0 0 0 0.3 -0.115'/></filter><rect width='100%' height='100%' filter='url(#m)'/></svg>",
)

/** Tiny flecks of fibre caught in the sheet. */
const FLECKS = svgUrl(
  "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='1' seed='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.32 0 0 0 0 0.24 0 0 0 0 0.13 12 0 0 0 -9.1'/></filter><rect width='100%' height='100%' filter='url(#f)'/></svg>",
)

/** Laid lines across, every few pixels, and chain lines down, about an inch apart. */
const LAID = 'repeating-linear-gradient(0deg, rgba(120, 92, 48, 0.045) 0 1px, transparent 1px 4px)'
const CHAIN = 'repeating-linear-gradient(90deg, transparent 0 96px, rgba(120, 92, 48, 0.028) 96px 98px, transparent 98px 104px)'

const TEXTURE = [FLECKS, GRAIN, MOTTLE, LAID, CHAIN].join(', ')

export const CREAM = '#f7f0dd'

/** The sheet, face up. Its shadow is cast by a wrapper, so the deckled edge keeps it. */
export const PAPER = { backgroundColor: CREAM, backgroundImage: TEXTURE }

/** The thin shadow a sheet casts lying on a table, following its edge. */
export const SHEET_SHADOW = 'drop-shadow(0 1px 1px rgba(70, 50, 20, 0.14)) drop-shadow(0 8px 10px rgba(70, 50, 20, 0.14))'

/** The outside of the folded letter: the same stock, a shade warmer. */
export const PAPER_BACK = {
  backgroundColor: '#f1e8d1',
  backgroundImage: TEXTURE,
  boxShadow: '0 1px 1px rgba(70, 50, 20, 0.1), 0 6px 14px -10px rgba(70, 50, 20, 0.3)',
}

/** The envelope's paper: cream again, slightly heavier. */
export const ENVELOPE = {
  front: { backgroundColor: '#f4ecd6', backgroundImage: [GRAIN, MOTTLE].join(', ') },
  inside: { backgroundColor: '#e9dec2', backgroundImage: GRAIN },
  flap: { backgroundColor: '#efe5cb', backgroundImage: [GRAIN, MOTTLE].join(', ') },
}

/** A small seeded random generator, so the edge is the same on every visit. */
function seeded(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * A deckled edge: the soft, uneven border of handmade paper, as a clip-path. The sides are
 * measured in percent so the same edge fits a sheet of any length.
 */
export function deckleEdge({ seed = 7, depth = 3.2, across = 48, down = 180 } = {}) {
  const random = seeded(seed)
  const wobble = (n) => {
    const raw = Array.from({ length: n + 1 }, random)
    return raw.map((v, i) => ((raw[i - 1] ?? v) + v * 3 + (raw[i + 1] ?? v)) / 5)
  }
  const px = (v) => (v * depth).toFixed(2) + 'px'
  const pct = (v) => v.toFixed(3) + '%'
  const points = [
    ...wobble(across).map((v, i) => `${pct((i / across) * 100)} ${px(v)}`),
    ...wobble(down).map((v, i) => `calc(100% - ${px(v)}) ${pct((i / down) * 100)}`),
    ...wobble(across).map((v, i) => `${pct(100 - (i / across) * 100)} calc(100% - ${px(v)})`),
    ...wobble(down).map((v, i) => `${px(v)} ${pct(100 - (i / down) * 100)}`),
  ]
  return `polygon(${points.join(', ')})`
}
