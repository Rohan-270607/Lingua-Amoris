/*
 * Cuts one engraved plant out of its page. The paper is measured at the four corners, everything
 * reachable from the edges that is still paper-coloured is taken away, and then every mark that is
 * not part of the plant (the caption, foxing, the shadow of the page edge) goes too.
 */
self.onmessage = async ({ data: { id, url, trim = 0.022, reach = 20, flowers = [] } }) => {
  try {
    const res = await fetch(url, { referrerPolicy: 'no-referrer' })
    const bmp = await createImageBitmap(await res.blob())
    const W = bmp.width
    const H = bmp.height
    const cv = new OffscreenCanvas(W, H)
    const cx = cv.getContext('2d', { willReadFrequently: true })
    cx.drawImage(bmp, 0, 0)
    const im = cx.getImageData(0, 0, W, H)
    const d = im.data

    // Old paper is never one colour. Read its brightest tone in every small square, look past the
    // squares the plant covers, and blend between them.
    const GX = 18
    const GY = 24
    let grid = new Float32Array(GX * GY * 3)
    for (let gy = 0; gy < GY; gy++) {
      for (let gx = 0; gx < GX; gx++) {
        const px = []
        for (let y = Math.floor((gy * H) / GY); y < ((gy + 1) * H) / GY; y += 3) {
          for (let x = Math.floor((gx * W) / GX); x < ((gx + 1) * W) / GX; x += 3) {
            const i = (y * W + x) * 4
            px.push([d[i] + d[i + 1] + d[i + 2] * 1.4, i])
          }
        }
        px.sort((m, k) => m[0] - k[0])
        const i = px[Math.floor(px.length * 0.8)][1]
        for (let c = 0; c < 3; c++) grid[(gy * GX + gx) * 3 + c] = d[i + c]
      }
    }
    const pass = (r, pick) => {
      const next = new Float32Array(grid.length)
      for (let gy = 0; gy < GY; gy++) for (let gx = 0; gx < GX; gx++) {
        const near = []
        for (let y = Math.max(0, gy - r); y <= Math.min(GY - 1, gy + r); y++) for (let x = Math.max(0, gx - r); x <= Math.min(GX - 1, gx + r); x++) near.push((y * GX + x) * 3)
        pick(near, (gy * GX + gx) * 3, next)
      }
      grid = next
    }
    const sum = (k) => grid[k] + grid[k + 1] + grid[k + 2] * 1.4
    pass(2, (near, at, out) => {
      near.sort((m, k) => sum(m) - sum(k))
      const k = near[Math.floor(near.length * 0.72)]
      for (let c = 0; c < 3; c++) out[at + c] = grid[k + c]
    })
    pass(1, (near, at, out) => {
      for (let c = 0; c < 3; c++) out[at + c] = near.reduce((m, k) => m + grid[k + c], 0) / near.length
    })

    const N = W * H
    const dist = new Uint8Array(N)
    for (let y = 0, i = 0; y < H; y++) {
      const v = Math.max(0, Math.min(GY - 1.001, (y / H) * GY - 0.5))
      const gy = Math.floor(v)
      const fy = v - gy
      for (let x = 0; x < W; x++, i++) {
        const u = Math.max(0, Math.min(GX - 1.001, (x / W) * GX - 0.5))
        const gx = Math.floor(u)
        const fx = u - gx
        const k = (gy * GX + gx) * 3
        let low = 1
        for (let c = 0; c < 3; c++) {
          const p = (grid[k + c] * (1 - fx) + grid[k + 3 + c] * fx) * (1 - fy) + (grid[k + GX * 3 + c] * (1 - fx) + grid[k + GX * 3 + 3 + c] * fx) * fy
          const r = d[i * 4 + c] / p
          if (r < low) low = r
          d[i * 4 + c] = Math.min(255, r * 252)
        }
        dist[i] = Math.max(0, 1 - low) * 255
      }
    }

    // 1 = paper, 2 = a kept part of the plant, 3 = anything else that was printed
    const kind = new Uint8Array(N)
    const stack = new Int32Array(N)
    const T = 24
    let n = 0
    const mx = Math.round(W * trim)
    const my = Math.round(H * 0.015)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < mx || x >= W - mx || y < my || y >= H - my) { const i = y * W + x; kind[i] = 1; stack[n++] = i }
    while (n) {
      const i = stack[--n]
      const x = i % W
      if (x > 0 && !kind[i - 1] && dist[i - 1] < T) { kind[i - 1] = 1; stack[n++] = i - 1 }
      if (x < W - 1 && !kind[i + 1] && dist[i + 1] < T) { kind[i + 1] = 1; stack[n++] = i + 1 }
      if (i >= W && !kind[i - W] && dist[i - W] < T) { kind[i - W] = 1; stack[n++] = i - W }
      if (i < N - W && !kind[i + W] && dist[i + W] < T) { kind[i + W] = 1; stack[n++] = i + W }
    }

    const spread = (seed, to, ok) => {
      const from = []
      let m = 0
      stack[m++] = seed
      kind[seed] = to
      while (m) {
        const i = stack[--m]
        from.push(i)
        const x = i % W
        for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && ok(j)) { kind[j] = to; stack[m++] = j }
      }
      return from
    }
    const parts = []
    for (let i = 0; i < N; i++) if (!kind[i]) parts.push(spread(i, 3, (j) => !kind[j]))
    const largest = parts.reduce((m, p) => Math.max(m, p.length), 0)
    for (const p of parts) {
      if (p.length < largest * 0.012) continue
      let a = W, b = 0, t = H, u = 0
      for (const i of p) { const x = i % W; const y = (i / W) | 0; if (x < a) a = x; if (x > b) b = x; if (y < t) t = y; if (y > u) u = y }
      const edge = a <= mx + 2 || b >= W - mx - 3 || t <= my + 2 || u >= H - my - 3
      const pale = p.reduce((m, i) => m + dist[i], 0) / p.length < 60
      if (p.length < largest && (pale || edge || (u - t) / (b - a + 1) > 9 || t > H * 0.86)) continue
      for (const i of p) kind[i] = 2
    }

    let x0 = W, x1 = 0, y0 = H, y1 = 0
    for (let i = 0; i < N; i++) {
      if (kind[i] !== 2) continue
      const x = i % W
      const y = (i / W) | 0
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }

    // Paper shut in between stems and leaves was never reached from the edge. A pale petal is just
    // as white, so the flower heads are marked by hand and nothing inside them is ever cut.
    const petal = (i) => {
      const x = (i % W) - x0
      const y = ((i / W) | 0) - y0
      return flowers.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1)
    }
    for (let i = 0; i < N; i++) {
      if (kind[i] !== 2 || dist[i] > reach || petal(i)) continue
      const hole = spread(i, 4, (j) => kind[j] === 2 && dist[j] <= reach && !petal(j))
      const flat = hole.length > 45 && hole.reduce((m, j) => m + dist[j], 0) / hole.length < reach * 0.52
      for (const j of hole) kind[j] = flat ? 1 : 5
    }

    const on = (k) => k === 2 || k === 5
    // Grain that was left standing in the middle of a hole.
    for (let i = 0; i < N; i++) {
      if (!on(kind[i])) continue
      const crumb = spread(i, 6, (j) => on(kind[j]))
      const keep = crumb.length > 260
      for (const j of crumb) kind[j] = keep ? 7 : 1
    }
    // Edges: whatever is left of the paper's white is taken out of the last two pixels.
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x
        let a = 0
        if (kind[i] === 7) {
          const by = (n) => kind[i - n] === 1 || kind[i + n] === 1 || kind[i - n * W] === 1 || kind[i + n * W] === 1
          a = by(1) ? Math.min(255, dist[i] * 2.8) : by(2) ? Math.min(255, dist[i] * 4.6) : 255
        } else if (kind[i - 1] === 7 || kind[i + 1] === 7 || kind[i - W] === 7 || kind[i + W] === 7) a = Math.min(90, dist[i] * 3)
        if (a > 0 && a < 255) for (let c = 0; c < 3; c++) d[i * 4 + c] = Math.max(0, Math.min(255, (d[i * 4 + c] - 255 + a) / (a / 255)))
        d[i * 4 + 3] = a
      }
    }
    for (let y = 0; y < H; y++) for (const x of [0, 1, W - 2, W - 1]) d[(y * W + x) * 4 + 3] = 0
    for (let x = 0; x < W; x++) d[x * 4 + 3] = d[((H - 1) * W + x) * 4 + 3] = 0
    for (let y = 0; y < H; y++) d[y * W * 4 + 3] = d[(y * W + W - 1) * 4 + 3] = 0

    const w = x1 - x0 + 1
    const h = y1 - y0 + 1
    const out = new OffscreenCanvas(w, h)
    out.getContext('2d').putImageData(im, -x0, -y0)
    self.postMessage({ id, blob: await out.convertToBlob({ type: 'image/webp', quality: 0.92 }), w, h, x: x0, y: y0 })
  } catch (e) {
    self.postMessage({ id, error: String(e) })
  }
}
