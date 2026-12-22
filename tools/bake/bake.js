import { ROSES } from '../../src/lib/roses.js'
import { hibiscus } from './hibiscus.js'

/*
 * Makes every picture in src/pictures once, so no visitor's device has to: each rose lifted off its
 * page, the same rose repainted for the mural, and the sheet of glass. See README.md beside this file.
 */
/** Where the pale flower heads are on each plate: [centre x, centre y, radius x, radius y]. */
const CARE = {
  'Rosa centifolia foliacea': { flowers: [[553, 304, 188, 183], [360, 185, 88, 92]] },
  'Rosa bifera macrocarpa': { flowers: [[294, 190, 138, 92]] },
  'Rosa centifolia': { flowers: [[427, 270, 165, 135], [395, 400, 58, 46]] },
  'Rosa gallica regalis': { flowers: [[373, 312, 205, 190]] },
  'Rosa damascena celsiana': { flowers: [[488, 228, 165, 112], [160, 325, 160, 150], [259, 164, 85, 70], [396, 66, 130, 70]] },
  'Rosa indica fragrans': { flowers: [[434, 285, 190, 140], [545, 150, 48, 65]] },
  'Rosa indica cruenta': { reach: 26 },
  'Rosa gallica flore giganteo': { flowers: [[400, 340, 268, 212]], trim: 0.07, reach: 46 },
  'Rosa muscosa multiplex': { flowers: [[316, 180, 148, 108]] },
  'Rosa alba regalis': { flowers: [[374, 194, 172, 120]] },
}

const smooth = (t) => t * t * (3 - 2 * t)
/** Few tones, with soft steps between them, as mineral pigment settles. */
const settle = (v, n) => {
  const k = v * n
  const f = Math.floor(k)
  return (f + smooth(Math.min(1, Math.max(0, (k - f - 0.28) / 0.44)))) / n
}
const LEAF = [[14, 44, 38], [28, 82, 62], [62, 126, 88], [136, 172, 118]]
const along = (stops, t) => {
  const k = Math.min(0.9999, Math.max(0, t)) * (stops.length - 1)
  const i = Math.floor(k)
  return stops[i].map((c, j) => c + (stops[i + 1][j] - c) * (k - i))
}

function pigment(c, w, h) {
  const im = c.getImageData(0, 0, w, h)
  const d = im.data
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]]
    const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255
    const leaf = Math.min(1, Math.max(0, (g - r * 0.93 + 4) / 22)) * (r > 205 ? 0 : 1)
    const v = settle(Math.min(1, lum * 1.04), 7)
    const k = lum > 0.02 ? v / lum : 1
    const mid = v * 255
    const petal = [r, g, b].map((n) => Math.min(255, mid + (n * k - mid) * 1.24))
    const green = along(LEAF, (settle(Math.min(1, lum * 1.5), 6) - 0.08) * 1.12)
    d[i] = petal[0] + (green[0] - petal[0]) * leaf
    d[i + 1] = petal[1] + (green[1] - petal[1]) * leaf
    d[i + 2] = petal[2] + (green[2] - petal[2]) * leaf
  }
  c.putImageData(im, 0, 0)
}


const say = (text) => (document.body.append(text, document.createElement('br')))
const work = (url, message) => new Promise((done, fail) => {
  const w = new Worker(url, { type: 'module' })
  w.onmessage = ({ data }) => (w.terminate(), data.error ? fail(new Error(data.error)) : done(data))
  w.onerror = fail
  w.postMessage(message)
})
const canvas = (w, h) => {
  const s = new OffscreenCanvas(w, h)
  const c = s.getContext('2d', { willReadFrequently: true })
  c.imageSmoothingQuality = 'high'
  return [s, c]
}
const keep = async (name, body) => {
  // Plain bytes, because a typed picture would make the browser ask the saver's leave first.
  const res = await fetch('http://localhost:5199/' + name, { method: 'POST', body: await new Response(body).arrayBuffer() })
  if (!res.ok) throw new Error(name + ' was not saved')
}
async function sized(pic, tall, name) {
  const k = Math.min(1, tall / pic.height)
  const [s, c] = canvas(Math.round(pic.width * k), Math.round(pic.height * k))
  c.drawImage(pic, 0, 0, s.width, s.height)
  await keep(name, await s.convertToBlob({ type: 'image/webp', quality: 0.8 }))
}

async function rose(p, i) {
  const { blob, w, h } = await work(new URL('./cut.worker.js', import.meta.url), { id: i, url: p.src, ...CARE[p.name] })
  const plant = await createImageBitmap(blob)
  const [s, c] = canvas(w, h)
  c.drawImage(plant, 0, 0)
  pigment(c, w, h)
  for (const [look, pic] of [['cut', plant], ['painted', s]]) {
    await sized(pic, 640, `${look}-${i}-s.webp`)
    await sized(pic, 1000, `${look}-${i}-l.webp`)
  }
  say(p.name)
  return [w, h]
}

/** The face is see-through, which packs badly; its two parts are laid side by side as plain greys. */
async function glass() {
  const { sheet, face } = await work(new URL('./glass.worker.js', import.meta.url), 0)
  const [W, H] = [sheet.width, sheet.height]
  const [a, ac] = canvas(W, H)
  ac.drawImage(sheet, 0, 0)
  await keep('glass-sheet.webp', await a.convertToBlob({ type: 'image/webp', quality: 0.8 }))
  const [, fc] = canvas(W, H)
  fc.drawImage(face, 0, 0)
  const d = fc.getImageData(0, 0, W, H).data
  const [o, oc] = canvas(W * 2, H)
  const im = oc.createImageData(W * 2, H)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      const light = Math.max(0, ((d[i] - 30) / 225) * d[i + 3])
      const k = (y * W * 2 + x) * 4
      im.data.fill(d[i + 3], k, k + 3)
      im.data.fill(light, k + W * 4, k + W * 4 + 3)
      im.data[k + 3] = im.data[k + W * 4 + 3] = 255
    }
  }
  oc.putImageData(im, 0, 0)
  await keep('glass-face.webp', await o.convertToBlob({ type: 'image/webp', quality: 0.6 }))
  say('glass')
}

// ?only=hibiscus makes just that one again.
const only = new URLSearchParams(location.search).get('only')
try {
  if (!only || only === 'hibiscus') {
    await hibiscus({ work, canvas, keep })
    say('hibiscus')
  }
  if (!only) {
    const [sizes] = await Promise.all([Promise.all(ROSES.map(rose)), glass()])
    await keep('sizes.json', JSON.stringify(sizes) + '\n')
  }
  say('Done.')
} catch (e) {
  say('Stopped: ' + e.message)
}
