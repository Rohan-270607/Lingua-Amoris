/*
 * Pours one sheet of hand-rolled glass: ivory stirred into green turquoise, dimpled on its face.
 * Returns the colour as seen through the dimples, and the light on the face itself.
 */
const smooth = (t) => t * t * (3 - 2 * t)
const along = (stops, t) => {
  const k = Math.min(0.9999, Math.max(0, t)) * (stops.length - 1)
  const i = Math.floor(k)
  return stops[i].map((c, j) => c + (stops[i + 1][j] - c) * (k - i))
}
const chance = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/** Smooth noise that repeats, read from a small table so a whole sheet takes a moment and no more. */
function noise(seed) {
  const any = chance(seed)
  const t = Float32Array.from({ length: 65536 }, any)
  return (x, y) => {
    const [xi, yi] = [Math.floor(x), Math.floor(y)]
    const [u, v] = [smooth(x - xi), smooth(y - yi)]
    const [a, b, r, s] = [xi & 255, (xi + 1) & 255, (yi & 255) << 8, ((yi + 1) & 255) << 8]
    const top = t[r + a] + (t[r + b] - t[r + a]) * u
    return top + (t[s + a] + (t[s + b] - t[s + a]) * u - top) * v
  }
}
const PANE = [1120, 1400]
/** Thin glass is a green turquoise; where ivory was folded in while it was hot, it turns milky. */
const MELT = [[92, 172, 154], [128, 197, 178], [166, 217, 199], [200, 231, 213], [228, 239, 221], [245, 241, 224], [250, 246, 232]]

/** One rolled sheet: the colour, bent by its own dimples, and the dimpled face that catches the light. */
self.onmessage = () => {
  const [W, H] = PANE
  const n = noise(41)
  const fbm = (x, y, o) => {
    let [v, a, f] = [0, 0.5, 1]
    for (let i = 0; i < o; i++, a *= 0.5, f *= 2.03) v += a * n(x * f + i * 17, y * f + i * 31)
    return v / (1 - 0.5 ** o)
  }
  const [w, h] = [W / 2 + 40, H / 2 + 40]
  const melt = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Stirred twice, and pulled lengthwise, the way the colours run when a sheet is rolled.
      const [px, py] = [x / 130, y / 400]
      const ax = fbm(px, py, 3) - 0.5
      const ay = fbm(px + 9, py + 4, 3) - 0.5
      const bx = fbm(px + ax * 2.6, py + ay * 2.6 + 20, 3) - 0.5
      const milk = fbm(px * 1.1 + bx * 3.6, py + ay * 1.8 + 40, 4)
      const wisp = Math.max(0, 1 - Math.abs(fbm(px * 2 + bx * 5, py * 0.8 + ax * 2 + 70, 3) - 0.5) * 11)
      melt[y * w + x] = (milk - 0.2) * 1.62 + wisp * 0.16
    }
  }
  const sheet = new OffscreenCanvas(W, H)
  const face = new OffscreenCanvas(W, H)
  const f = face.getContext('2d')
  const [im, fm] = [new ImageData(W, H), new ImageData(W, H)]
  const CELL = 21
  const any = chance(5)
  const across = Math.ceil(W / CELL) + 3
  const dents = Float32Array.from({ length: across * (Math.ceil(H / CELL) + 3) * 2 }, any)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      // How the face leans here: the pull of every dimple close by.
      const [u, v] = [x / CELL + 1, y / CELL + 1]
      const [cu, cv] = [Math.floor(u), Math.floor(v)]
      let [gx, gy, sum] = [0, 0, 1e-6]
      for (let j = cv - 1; j <= cv + 1; j++) {
        for (let i = cu - 1; i <= cu + 1; i++) {
          const k = (j * across + i) * 2
          const dx = u - i - dents[k]
          const dy = v - j - dents[k + 1]
          const pull = Math.exp(-7 * (dx * dx + dy * dy))
          gx += dx * pull
          gy += dy * pull
          sum += pull
        }
      }
      gx /= sum
      gy /= sum
      const i = (y * W + x) * 4
      const mx = Math.max(0, Math.min(w - 2, x / 2 + 20 + gx * 21))
      const my = Math.max(0, Math.min(h - 2, y / 2 + 20 + gy * 21))
      const [ix, iy] = [Math.floor(mx), Math.floor(my)]
      const q = iy * w + ix
      const top = melt[q] + (melt[q + 1] - melt[q]) * (mx - ix)
      const low = melt[q + w] + (melt[q + w + 1] - melt[q + w]) * (mx - ix)
      const c = along(MELT, top + (low - top) * (my - iy))
      im.data[i] = c[0]
      im.data[i + 1] = c[1]
      im.data[i + 2] = c[2]
      im.data[i + 3] = 255
      // Light comes through, not across: clear in the middle of a dimple, green where its side is
      // steep, and one small point of light where the face looks back at the window.
      const steep = Math.min(1, Math.hypot(gx, gy) / 0.46)
      const point = Math.max(0, 1 - Math.hypot(gx + 0.15, gy + 0.2) / 0.085)
      const spark = point * point * (3 - 2 * point) * (0.35 + 0.65 * n(x / 60 + 90, y / 60))
      const green = steep * steep * steep * 0.17
      const a = spark + green * (1 - spark)
      const t = a ? spark / a : 0
      fm.data[i] = 30 + 225 * t
      fm.data[i + 1] = 134 + 121 * t
      fm.data[i + 2] = 118 + 130 * t
      fm.data[i + 3] = a * 235
    }
  }
  sheet.getContext('2d').putImageData(im, 0, 0)
  f.putImageData(fm, 0, 0)
  // Seeds: the little bubbles that stay in glass made by hand.
  for (let i = 0; i < 46; i++) {
    const [x, y, r] = [any() * W, any() * H, 1.2 + any() * any() * 3.4]
    f.lineWidth = 1
    f.strokeStyle = 'rgb(24 104 108 / .5)'
    f.beginPath()
    f.ellipse(x, y, r, r * (1.3 + any() * 1.6), 0, 0, 7)
    f.stroke()
    f.fillStyle = 'rgb(255 255 246 / .7)'
    f.fillRect(x - r * 0.4, y - r * 0.6, Math.max(1, r * 0.4), Math.max(1, r * 0.5))
  }
  const made = { sheet: sheet.transferToImageBitmap(), face: face.transferToImageBitmap() }
  self.postMessage(made, [made.sheet, made.face])
}
