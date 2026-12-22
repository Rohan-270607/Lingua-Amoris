/**
 * Lifts each engraved rose off its page (cut.worker.js). That takes a moment, so a finished cutting
 * is kept in the browser and only ever made once per device. Raise the number when the cutting changes.
 */
const SHELF = 'lingua-amoris-roses-v1'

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

const placeOf = (p) => '/cut-rose/' + encodeURIComponent(p.name)
async function fromShelf(p) {
  try {
    const kept = await (await caches.open(SHELF)).match(placeOf(p))
    return kept ? { blob: await kept.blob(), w: Number(kept.headers.get('x-w')), h: Number(kept.headers.get('x-h')) } : null
  } catch {
    return null
  }
}
async function toShelf(p, { blob, w, h }) {
  try {
    await (await caches.open(SHELF)).put(placeOf(p), new Response(blob, { headers: { 'content-type': blob.type, 'x-w': String(w), 'x-h': String(h) } }))
  } catch {
    /* storage is blocked or full: it is simply cut again next time */
  }
}

const waiting = new Map()
let crew
let next = 0
function byHand(p) {
  crew ??= [0, 1, 2].map(() => {
    const w = new Worker(new URL('./cut.worker.js', import.meta.url), { type: 'module' })
    w.onmessage = ({ data }) => {
      waiting.get(data.id)?.(data)
      waiting.delete(data.id)
    }
    return w
  })
  return new Promise((done) => {
    const id = ++next
    waiting.set(id, done)
    crew[id % 3].postMessage({ id, url: p.src, ...CARE[p.name] })
  })
}

const made = new Map()
/** The plant alone, with nothing behind it. If it can't be had, `whole` is set and the plate itself is used. */
export function cut(p) {
  if (!made.has(p.src)) {
    made.set(p.src, (async () => {
      let got = await fromShelf(p)
      if (!got) {
        got = await byHand(p)
        if (got.error) {
          made.delete(p.src) // a poor connection now shouldn't mean no rose later
          return { url: p.src, w: 3, h: 4, whole: true }
        }
        toShelf(p, got)
      }
      return { url: URL.createObjectURL(got.blob), w: got.w, h: got.h }
    })())
  }
  return made.get(p.src)
}
