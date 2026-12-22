import sizes from '../pictures/sizes.json'
import { ROSES } from './roses'

/**
 * The finished pictures: every rose already cut from its page, plain ("cut") or repainted for the
 * mural ("painted"), in two sizes. They are made once by tools/bake, never on the visitor's device.
 */
const FILES = import.meta.glob('../pictures/*.webp', { eager: true, query: '?url', import: 'default' })
const file = (name) => FILES[`../pictures/${name}.webp`]

/** The small ones are this tall. Past a little stretching, the large one is worth its weight. */
export const SMALL = 640
export const needsBig = (tall) => tall > SMALL * 1.3
export const roseUrl = (i, look, big = false) => file(`${look}-${i}-${big ? 'l' : 's'}`)
export const hibiscusUrl = (part) => file('hibiscus-' + part)
export const roseSize = (i) => sizes[i]
export const indexOf = (p) => ROSES.indexOf(p)

const loading = new Map()
/** A picture ready to be drawn. One that fails is asked for again next time. */
export function picture(url) {
  if (!loading.has(url)) {
    const job = (async () => {
      const img = new Image()
      img.src = url
      await img.decode()
      return img
    })()
    job.catch(() => loading.delete(url))
    loading.set(url, job)
  }
  return loading.get(url)
}

/** The sheet of glass, and the light on its dimpled face (stored as two greys, side by side). */
export async function pour() {
  const [sheet, greys] = await Promise.all([picture(file('glass-sheet')), picture(file('glass-face'))])
  const [W, H] = [sheet.naturalWidth, sheet.naturalHeight]
  const s = Object.assign(document.createElement('canvas'), { width: W * 2, height: H })
  const c = s.getContext('2d', { willReadFrequently: true })
  c.drawImage(greys, 0, 0)
  const from = c.getImageData(0, 0, W * 2, H).data
  const im = c.createImageData(W, H)
  const d = im.data
  for (let y = 0, k = 0; y < H; y++) {
    for (let x = 0, i = y * W * 8; x < W; x++, i += 4, k += 4) {
      const a = from[i]
      if (a < 3) continue // what packing leaves behind where the glass is clear
      const t = Math.min(1, from[i + W * 4] / a)
      d[k] = 30 + 225 * t
      d[k + 1] = 134 + 121 * t
      d[k + 2] = 118 + 130 * t
      d[k + 3] = a
    }
  }
  const face = Object.assign(document.createElement('canvas'), { width: W, height: H })
  face.getContext('2d').putImageData(im, 0, 0)
  return { sheet, face }
}
