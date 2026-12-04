import { PROFILES } from './pencil.profiles.js'

// The pencil: turns a photograph's pixels into a graphite drawing. It runs in a worker so that
// drawing a picture never freezes the page. Pure arithmetic on arrays: no DOM in here.

function mulberry(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// A box blur, three times over, is close enough to a Gaussian for drawing.
function box1D(a, w, h, r) {
  const out = new Float32Array(a.length)
  const d = 2 * r + 1
  for (let y = 0; y < h; y += 1) {
    const row = y * w
    let s = 0
    for (let x = -r; x <= r; x += 1) s += a[row + Math.min(w - 1, Math.max(0, x))]
    for (let x = 0; x < w; x += 1) {
      out[row + x] = s / d
      s += a[row + Math.min(w - 1, x + r + 1)] - a[row + Math.max(0, x - r)]
    }
  }
  return out
}

function transpose(a, w, h) {
  const out = new Float32Array(a.length)
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) out[x * h + y] = a[y * w + x]
  return out
}

function blur(a, w, h, r) {
  let t = a
  for (let i = 0; i < 3; i += 1) {
    t = transpose(box1D(t, w, h, r), w, h)
    t = transpose(box1D(t, h, w, r), h, w)
  }
  return t
}


/** px: RGBA pixels of the photo at W x H. Returns RGBA graphite pixels (alpha carries the ink). */
export function pencil(px, W, H, p, seed, invert = false) {
  const n = W * H
  const g = new Float32Array(n)
  for (let i = 0; i < n; i += 1) g[i] = 0.299 * px[4 * i] + 0.587 * px[4 * i + 1] + 0.114 * px[4 * i + 2]

  // A pale subject on a dark ground (a moon, a flame, a dove against black) is drawn as its negative,
  // so the ground becomes bare paper and the subject is what the pencil describes.
  // 'flame' keeps the brightest pixels from going black: a lit wick is shaded, not inked solid.
  if (invert) {
    for (let i = 0; i < n; i += 1) {
      const was = g[i]
      g[i] = invert === 'flame' && was > 205 ? 150 : 255 - was
    }
  }

  // Stretch the tones so a flat, hazy photograph still draws with some weight.
  const hist = new Uint32Array(256)
  for (let i = 0; i < n; i += 1) hist[g[i] | 0] += 1
  let lo = 0
  let hi = 255
  let c = 0
  // A subject on a plain ground may fill only a sliver of the picture, so inverted pictures clip less.
  const clip = invert ? 0.003 : 0.02
  while (lo < 255 && (c += hist[lo]) < n * clip) lo += 1
  c = 0
  while (hi > 0 && (c += hist[hi]) < n * clip) hi -= 1
  const span = Math.max(40, hi - lo)
  for (let i = 0; i < n; i += 1) g[i] = Math.min(255, Math.max(0, ((g[i] - lo) * 255) / span))

  // Colour-dodge against a blurred negative leaves the edges as lines.
  const inv = new Float32Array(n)
  for (let i = 0; i < n; i += 1) inv[i] = 255 - g[i]
  const b = blur(inv, W, H, p.r)
  const rng = mulberry(seed || 7)

  const out = new Uint8ClampedArray(n * 4)
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const i = y * W + x
      const gi = g[i]
      let v = Math.min(255, (gi * 255) / (255 - b[i] + 1)) * (1 - p.tone) + gi * p.tone
      if (p.hatch) {
        const dk = 1 - gi / 255
        if (dk > 0.42 && (x + y) % 6 === 0) v -= 80 * (dk - 0.38) * p.hatch
        if (dk > 0.6 && (((x - y) % 6) + 6) % 6 === 1) v -= 80 * (dk - 0.55) * p.hatch
      }
      v += (rng() - 0.5) * 16
      v = 255 * Math.pow(Math.min(1, Math.max(0, v / 255)), p.gamma)
      // Anything fainter than the floor is left as bare paper, so skies and highlights stay clean.
      const dark = Math.max(0, Math.min(255, (255 - v - (p.floor || 0)) * p.gain))
      out[4 * i] = 34
      out[4 * i + 1] = 32
      out[4 * i + 2] = 29
      out[4 * i + 3] = dark * p.alpha
    }
  }
  return out
}

self.onmessage = (event) => {
  const { id, px, W, H, profile, seed, invert } = event.data
  const out = pencil(px, W, H, PROFILES[profile], seed, invert)
  self.postMessage({ id, out, W, H }, [out.buffer])
}
