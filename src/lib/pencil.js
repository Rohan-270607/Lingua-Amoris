import { PROFILES } from './pencil.profiles.js'

// Each drawing is made once per device and kept. The first visit sketches (a few seconds, off the
// main thread); every later visit reads the finished drawing back out of IndexedDB.
const VERSION = 'v7'
const DB_NAME = 'lingua-amoris-sketches'

let worker = null
let nextId = 1
const waiting = new Map()
const made = new Map()

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('./pencil.worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => {
      const done = waiting.get(data.id)
      if (!done) return
      waiting.delete(data.id)
      done(data)
    }
  }
  return worker
}

// --- a very small IndexedDB wrapper; if storage is blocked the app simply redraws each visit ---
function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('no indexedDB'))
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore('sk')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function readBlob(key) {
  try {
    const db = await openDb()
    return await new Promise((resolve) => {
      const req = db.transaction('sk').objectStore('sk').get(key)
      req.onsuccess = () => resolve(req.result ?? null)
      req.onerror = () => resolve(null)
    })
  } catch {
    return null
  }
}

async function writeBlob(key, blob) {
  try {
    const db = await openDb()
    db.transaction('sk', 'readwrite').objectStore('sk').put(blob, key)
  } catch {
    /* storage blocked or full: the drawing just won't be kept */
  }
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('could not load ' + url))
    img.src = url
  })
}

function seedFor(key, profile) {
  return key.length * 13 + profile.length
}

/**
 * The finished drawing of a place, as a canvas of graphite on transparent. `profile` is 'dark'
 * for the main drawing or 'ghost' for the faint one beneath it.
 */
export function sketchOf(place, profile) {
  const id = `${place.key}|${profile}|${VERSION}`
  if (made.has(id)) return made.get(id)

  const job = (async () => {
    const stored = await readBlob(id)
    if (stored) {
      const bmp = await createImageBitmap(stored)
      const canvas = document.createElement('canvas')
      canvas.width = bmp.width
      canvas.height = bmp.height
      canvas.getContext('2d').drawImage(bmp, 0, 0)
      return canvas
    }

    const img = await loadImage(place.photo.url)
    const p = PROFILES[profile]
    const W = p.W
    const H = Math.round((img.naturalHeight * W) / img.naturalWidth)
    const scratch = document.createElement('canvas')
    scratch.width = W
    scratch.height = H
    const sctx = scratch.getContext('2d', { willReadFrequently: true })
    sctx.drawImage(img, 0, 0, W, H)
    const px = sctx.getImageData(0, 0, W, H).data

    const result = await new Promise((resolve) => {
      const jobId = nextId
      nextId += 1
      waiting.set(jobId, resolve)
      getWorker().postMessage({ id: jobId, px, W, H, profile, seed: seedFor(place.key, profile), invert: place.invert ?? false }, [px.buffer])
    })

    const canvas = document.createElement('canvas')
    canvas.width = result.W
    canvas.height = result.H
    canvas.getContext('2d').putImageData(new ImageData(result.out, result.W, result.H), 0, 0)
    canvas.toBlob((blob) => blob && writeBlob(id, blob), 'image/png')
    return canvas
  })()

  // A failed drawing is forgotten, so a later visit can try again.
  job.catch(() => made.delete(id))
  made.set(id, job)
  return job
}

/** The part of a drawing that fills a box of this aspect ratio, around a focus point, at a zoom. */
export function coverRect(base, aspect, fx = 0.5, fy = 0.5, zoom = 1) {
  let sw = base.width
  let sh = sw / aspect
  if (sh > base.height) {
    sh = base.height
    sw = sh * aspect
  }
  sw /= zoom
  sh /= zoom
  return {
    sx: Math.min(base.width - sw, Math.max(0, fx * base.width - sw / 2)),
    sy: Math.min(base.height - sh, Math.max(0, fy * base.height - sh / 2)),
    sw,
    sh,
  }
}
