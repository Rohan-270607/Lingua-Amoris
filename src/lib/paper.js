/**
 * Paper for the letter: cream laid paper, the kind good writing paper is made of. Held to the
 * light it shows its making — fine laid lines across, fainter chain lines down, a cloudy
 * unevenness in the pulp, a few flecks.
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

/** The sheet, face up. */
export const PAPER = { backgroundColor: '#f7f0dd', backgroundImage: TEXTURE }
