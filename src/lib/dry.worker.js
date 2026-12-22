/**
 * Dries a rose. The petals lose their red to brown and mauve and crinkle like paper, the leaves go
 * olive and then straw, thin edges scorch first, and old flowers come out in spots. `age` runs from
 * 0, the day it was pressed, to 1.
 */

/** Dark, middle and light of what each part turns into. */
const PETAL = [[58, 24, 26], [142, 82, 74], [226, 198, 160]]
const LEAF = [[50, 42, 24], [124, 108, 66], [196, 178, 128]]
const EDGE = [104, 66, 38]

const hash = (x, y, s) => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2147483647 / 7)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
/** Smooth noise over the whole picture, `size` pixels to a bump. */
function cloud(w, h, size, seed) {
  const out = new Float32Array(w * h)
  const [gw, gh] = [Math.ceil(w / size) + 2, Math.ceil(h / size) + 2]
  const grid = Float32Array.from({ length: gw * gh }, (_, i) => hash(i % gw, (i / gw) | 0, seed))
  for (let y = 0; y < h; y++) {
    const gy = y / size
    const y0 = gy | 0
    let fy = gy - y0
    fy = fy * fy * (3 - 2 * fy)
    for (let x = 0; x < w; x++) {
      const gx = x / size
      const x0 = gx | 0
      let fx = gx - x0
      fx = fx * fx * (3 - 2 * fx)
      const i = y0 * gw + x0
      out[y * w + x] = (grid[i] * (1 - fx) + grid[i + 1] * fx) * (1 - fy) + (grid[i + gw] * (1 - fx) + grid[i + gw + 1] * fx) * fy
    }
  }
  return out
}

function dry(a, w, h, age, seed) {
  const o = new Uint8ClampedArray(a.length)
  const unit = Math.max(w, h) / 600
  const [big, mid, fine] = [cloud(w, h, 46 * unit, seed), cloud(w, h, 13 * unit, seed + 1), cloud(w, h, 4.2 * unit, seed + 2)]
  const bend = 15 * unit * age
  const thin = Math.max(2, Math.round(4 * unit))
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      // Drying pulls every part a little out of shape.
      const sx = Math.min(w - 1, Math.max(0, Math.round(x + (big[i] - 0.5) * bend + (mid[i] - 0.5) * bend * 0.5)))
      const sy = Math.min(h - 1, Math.max(0, Math.round(y + (big[w * h - 1 - i] - 0.5) * bend + (mid[w * h - 1 - i] - 0.5) * bend * 0.5)))
      const j = (sy * w + sx) * 4
      const alpha = a[j + 3]
      if (!alpha) continue
      const [r, g, b] = [a[j], a[j + 1], a[j + 2]]
      const y0 = (r * 0.36 + g * 0.5 + b * 0.14) / 255
      // Creases: the slope of the noise, lit from one side.
      const right = i + 1 < w * h ? i + 1 : i
      const below = i + w < w * h ? i + w : i
      const crease = ((mid[i] - mid[right]) + (mid[i] - mid[below])) * 2.4 * unit + ((fine[i] - fine[right]) + (fine[i] - fine[below])) * 0.45 * unit
      const leaf = Math.min(1, Math.max(0, (g - r * 0.96) / 26 + 0.35)) * (g > b ? 1 : 0)
      const light = Math.min(1, Math.max(0, y0 * (1 - 0.1 * age) + 0.05 * age + crease * age * 0.9))
      const [k, lo] = light < 0.45 ? [light / 0.45, 0] : [(light - 0.45) / 0.55, 1]
      // Leaves turn before petals do, and no flower dries evenly.
      const uneven = (big[i] - 0.5) * 0.5 * (1 - age)
      const t = Math.min(1, Math.max(0, (leaf > 0.5 ? age * 1.25 : age) + uneven * Math.min(1, age * 4)))
      let edge = 0
      if (x < thin || y < thin || x >= w - thin || y >= h - thin) edge = 0
      else if (a[j + 3 - Math.min(sx, thin) * 4] < 90 || a[j + 3 + Math.min(w - 1 - sx, thin) * 4] < 90 || (sy >= thin && a[j + 3 - thin * w * 4] < 90) || (sy + thin < h && a[j + 3 + thin * w * 4] < 90)) edge = 1
      const scorch = Math.min(1, edge * age * (0.35 + 0.6 * mid[i]) + (fine[i] > 0.8 && mid[i] > 0.55 ? 0.5 * Math.max(0, age - 0.35) : 0))
      const own = [r, g, b]
      const n = i * 4
      for (let q = 0; q < 3; q++) {
        const petal = PETAL[lo][q] + (PETAL[lo + 1][q] - PETAL[lo][q]) * k
        const green = LEAF[lo][q] + (LEAF[lo + 1][q] - LEAF[lo][q]) * k
        // A dark red rose dries darker than a white one: a trace of its own colour stays.
        const dried = (petal + (green - petal) * leaf) * 0.8 + own[q] * 0.2
        const now = own[q] * (1 + crease * age) * (1 - t) + dried * t
        o[n + q] = now + (EDGE[q] * (0.5 + light * 0.7) - now) * scorch
      }
      o[n + 3] = alpha
    }
  }
  return o
}

// Runs apart from the page, so that a leaf being turned never waits for a rose.
self.onmessage = ({ data: { id, pixels, w, h, age, seed } }) => {
  const made = dry(pixels, w, h, age, seed)
  self.postMessage({ id, made }, [made.buffer])
}
