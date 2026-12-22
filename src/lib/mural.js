import { needsBig, picture, pour, roseUrl } from './pictures'

/**
 * A rose mural on turquoise glass. The roses are Redouté's, repainted the way a screen painter would
 * lay them: a few flat tones each, malachite for the leaves. The painting is one continuous thing;
 * every leaf of the screen shows its own stretch of it.
 */
/** One repainted rose. Resolves to null if it can't be had. */
const paint = (i, big) => picture(roseUrl(i, 'painted', big)).catch(() => null)

const chance = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/* --------------------------------------------------------------------------------- the glass */
/** One rolled sheet, shared by every leaf. */
let pane
const poured = () => (pane ??= pour().catch(() => {
  pane = null
  return null
}))

/** Cut this leaf's piece out of the sheet; returns a way to lay the ripples over what is painted on it. */
async function glaze(c, w, h, seed, behind) {
  const made = await poured()
  c.fillStyle = '#cfe7d9'
  c.fillRect(0, 0, w, h)
  if (!made) return undefined
  const { sheet, face } = made
  const any = chance(seed * 733 + 29)
  const [W, H] = [face.width, face.height]
  // A wide wall is several pieces melted together at their edges, so the dimples stay their size.
  const many = w / h > 1.2
  const k = many ? (h / H) * 1.3 : Math.max(h / H, w / W)
  const lap = many ? W * k * 0.2 : 0
  const pieces = []
  for (let x = many ? -any() * W * k * 0.5 : 0; x < w; x += W * k - lap) {
    pieces.push([x, many ? -any() * (H * k - h) : 0, any(), any()])
    if (!many) break
  }
  const lay = (pic) => pieces.forEach(([x, y, u, v], n) => {
    if (!many) {
      c.drawImage(pic, u * (W - w / k), v * (H - h / k), w / k, h / k, 0, 0, w, h)
      return
    }
    const s = Object.assign(document.createElement('canvas'), { width: Math.ceil(W * k), height: Math.ceil(H * k) })
    const g = s.getContext('2d')
    g.imageSmoothingQuality = 'high'
    g.drawImage(pic, 0, 0, s.width, s.height)
    g.globalCompositeOperation = 'destination-out'
    // The face is see-through, so it has to fade out on both sides; the colour only on one.
    for (const [on, from, to] of [[n > 0, lap, 0], [pic === face, s.width - lap, s.width]]) {
      if (!on) continue
      const fade = g.createLinearGradient(from, 0, to, 0)
      fade.addColorStop(0, 'rgb(0 0 0 / 0)')
      fade.addColorStop(1, 'rgb(0 0 0 / 1)')
      g.fillStyle = fade
      g.fillRect(Math.min(from, to), 0, lap, s.height)
    }
    c.drawImage(s, x, y)
  })
  c.imageSmoothingQuality = 'high'
  lay(sheet)
  const ripple = (alpha) => {
    c.globalAlpha = alpha
    lay(face)
    c.globalAlpha = 1
  }
  if (!behind) ripple(0.9)
  // Light behind the pane: strongest in the middle, greener where the glass thickens at its edges.
  const glow = c.createRadialGradient(w / 2, h * 0.46, 0, w / 2, h * 0.46, Math.hypot(w, h) * 0.56)
  glow.addColorStop(0, 'rgb(255 252 236 / .3)')
  glow.addColorStop(0.55, 'rgb(255 252 236 / 0)')
  glow.addColorStop(1, 'rgb(28 122 108 / .34)')
  c.fillStyle = glow
  c.fillRect(0, 0, w, h)
  return () => ripple(behind ? 1 : 0.26)
}

/** Safari can't blur what a canvas draws, so there the rose is drawn very small and stretched back. */
const CAN_BLUR = 'filter' in CanvasRenderingContext2D.prototype
function soften(pic, wide, tall, by) {
  const k = Math.min(1, 1 / by)
  const s = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(wide * k)), height: Math.max(1, Math.round(tall * k)) })
  const c = s.getContext('2d')
  c.imageSmoothingQuality = 'high'
  c.drawImage(pic, 0, 0, s.width, s.height)
  return s
}

/* ------------------------------------------------------------------------------ the painting */
/**
 * A sprig is [rose, x, y, tall, lean, flip]. x counts leaves of the screen, y and tall are parts of
 * its height; x and y are where the stem begins, and the sprig grows from there.
 */
export const sprig = (rose, x, y, tall, lean, flip = 0) => ({ rose, x, y, tall, lean, flip })

export async function paintLeaf(c, { at, w, h, sprigs, seed = at, behind = false }) {
  const near = sprigs.filter((s) => Math.abs(s.x - at - 0.5) * w < w / 2 + s.tall * h * 1.05)
  const roses = await Promise.all(near.map((s) => paint(s.rose, !behind && needsBig(s.tall * h))))
  const finish = await glaze(c, w, h, seed + 1, behind)
  c.imageSmoothingQuality = 'high'
  near.forEach((s, i) => {
    const pic = roses[i]
    if (!pic) return
    const tall = s.tall * h
    const wide = (tall * pic.width) / pic.height
    c.save()
    c.translate((s.x - at) * w, s.y * h)
    c.rotate((s.lean * Math.PI) / 180)
    if (s.flip) c.scale(-1, 1)
    if (behind) {
      // Seen through the pane: soft, and drained towards its colour.
      c.globalAlpha = 0.42
      if (CAN_BLUR) c.filter = `blur(${h * 0.0045}px) saturate(.8)`
    }
    c.drawImage(behind && !CAN_BLUR ? soften(pic, wide, tall, h * 0.0075) : pic, -wide / 2, -tall, wide, tall)
    c.restore()
  })
  finish?.()
}

/* ------------------------------------------------------------------------------ compositions */
/** A bough: sprigs laid along a curve, each hiding the cut stem of the one after it. */
function bough(points, roses, tall) {
  const out = []
  for (let i = 0; i < points.length - 1; i++) {
    const [x, y, k = 1] = points[i]
    const [nx, ny] = points[i + 1]
    const lean = (Math.atan2((nx - x) * 0.4, y - ny) * 180) / Math.PI
    const down = nx > x ? 1 : -1
    // A second, smaller sprig droops from the same place, so the bough has some weight to it.
    out.push(sprig(roses[(i * 3 + 4) % roses.length], x + (nx - x) * 0.18, y + 0.01, tall * k * 0.74, lean + down * (34 + (i % 3) * 9), (i + 1) % 2))
    out.push(sprig(roses[i % roses.length], x, y, tall * k, lean + (i % 2 ? 7 : -12), i % 2))
  }
  return out.reverse()
}

/** An opened verse: its own rose fills the second leaf, and a little of the hedge leans in behind it. */
export const spread = (n, k = 1) => [
  sprig((n + 3) % 16, 1.97, 1.02, 0.62 * k, 14, 1),
  sprig((n + 7) % 16, 1.1, 1.1, 0.5 * k, -9),
  sprig((n + 10) % 16, 2.02, 0.36, 0.42 * k, -62),
  sprig(n, 1.52, 1.08, 1.04 * k, n % 2 ? 4 : -4),
]

/** The long screen: a bough that wanders along the top for the poem slips, and bushes below it. */
export function wander(leaves) {
  const high = [5, 0, 7, 6, 12, 4, 10, 1, 15, 13]
  const low = [[4, 12], [1, 7], [9, 14], [3, 8], [6, 5], [13, 10], [15, 11], [0, 2]]
  const points = []
  for (let x = -0.7; x < leaves + 1.4; x += 0.62) points.push([x, 0.15 + 0.07 * Math.sin(x * 1.35) + 0.03 * Math.sin(x * 3.1), 0.9 + 0.16 * Math.sin(x * 2.2)])
  const out = bough(points, high, 0.37)
  for (let i = 0; i < leaves + 1; i++) {
    const [a, b] = low[i % low.length]
    const rise = 0.5 + 0.5 * Math.sin(i * 1.25 + 0.6)
    out.push(sprig(b, i + 0.78, 1.1, 0.28 + 0.16 * rise, 9 - (i % 3) * 8, i % 2))
    out.push(sprig(a, i + 0.28, 1.09, 0.36 + 0.2 * rise, -7 + (i % 4) * 5, (i >> 1) % 2))
  }
  return out
}

/* Smaller pieces of it, for the pages that show only one: beside the form, over the letter, on a postcard. */
export const PORTRAIT = [sprig(6, 0.95, 0.5, 0.5, -48), sprig(8, 0.9, 1.06, 0.5, 12), sprig(3, 0.12, 1.06, 0.5, -9), sprig(5, 0.5, 1.07, 0.86, 3)]
export const STRIP = [
  sprig(7, 0.06, 1.12, 0.92, -8), sprig(0, 0.24, 1.14, 1.06, 6), sprig(3, 0.4, 1.16, 0.74, -6),
  sprig(6, 0.93, 1.12, 1, 7), sprig(12, 0.78, 1.16, 1.02, -6), sprig(1, 0.62, 1.16, 0.8, 5),
]
export const card = (n) => [
  sprig((n + 3) % 16, 0.08, 1.08, 0.98, -9), sprig((n + 7) % 16, 0.93, 1.08, 1, 8), sprig((n + 10) % 16, 0.27, 1.12, 0.82, -3, 1),
  sprig((n + 5) % 16, 0.75, 1.12, 0.84, 5), sprig((n + 1) % 16, 0.98, 0.34, 0.5, -70), sprig(n, 0.5, 1.2, 1.18, 2),
]

/* ------------------------------------------------------------------------------ after dark */
/** The same roses by night: all their colour gone to one deep teal, only the light on them left. */
export async function paintNight(c, { w, h, sprigs, strength = 0.5 }) {
  const roses = await Promise.all(sprigs.map((s) => paint(s.rose)))
  sprigs.forEach((s, i) => {
    const pic = roses[i]
    if (!pic) return
    const [tall, wide] = [s.tall * h, (s.tall * h * pic.naturalWidth) / pic.naturalHeight]
    const dark = Object.assign(document.createElement('canvas'), { width: Math.ceil(wide), height: Math.ceil(tall) })
    const g = dark.getContext('2d')
    g.imageSmoothingQuality = 'high'
    const lay = () => g.drawImage(pic, 0, 0, dark.width, dark.height)
    lay()
    g.globalCompositeOperation = 'color'
    g.fillStyle = '#2a8a86'
    g.fillRect(0, 0, dark.width, dark.height)
    // Nothing shines out of the ground: the stems sink into the dark.
    g.globalCompositeOperation = 'multiply'
    const dusk = g.createLinearGradient(0, 0, 0, dark.height)
    dusk.addColorStop(0, '#d5efe6')
    dusk.addColorStop(0.55, '#7fb5ae')
    dusk.addColorStop(1, '#1b4a4d')
    g.fillStyle = dusk
    g.fillRect(0, 0, dark.width, dark.height)
    g.globalCompositeOperation = 'destination-in'
    lay()
    c.save()
    c.translate(s.x * w, s.y * h)
    c.rotate((s.lean * Math.PI) / 180)
    if (s.flip) c.scale(-1, 1)
    c.globalAlpha = strength
    c.drawImage(dark, -wide / 2, -tall, wide, tall)
    c.restore()
  })
}
/** In from both lower corners of a page. */
export const NIGHT = [
  sprig(5, 0.015, 1.06, 0.84, 9), sprig(0, 0.115, 1.1, 0.6, -5), sprig(12, 0.21, 1.12, 0.4, 8),
  sprig(7, 0.985, 1.06, 0.86, -9), sprig(15, 0.885, 1.1, 0.6, 5), sprig(6, 0.79, 1.12, 0.4, -8),
]
export const NIGHT_SMALL = [sprig(5, 0.02, 1.02, 0.44, 8), sprig(12, 0.34, 1.05, 0.27, 6), sprig(7, 0.98, 1.02, 0.46, -8), sprig(6, 0.68, 1.05, 0.28, -6)]
/** One tall climber for the panel beside the screen. */
export const NIGHT_CLIMB = [sprig(9, 1.02, 0.7, 0.34, -30), sprig(12, 0.02, 0.84, 0.4, 14), sprig(5, 0.66, 1.03, 0.56, -7), sprig(0, 0.1, 1.08, 0.36, 8)]
