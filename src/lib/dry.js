import { picture, roseUrl } from './pictures'

let worker
let count = 0
const waiting = new Map()
/** Sends a rose's pixels to be dried (dry.worker.js), and gives back the result. */
function send(pixels, w, h, age, seed) {
  if (!worker) {
    worker = new Worker(new URL('./dry.worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => {
      waiting.get(data.id)?.ok(data.made)
      waiting.delete(data.id)
    }
    worker.onerror = () => {
      waiting.forEach(({ no }) => no(new Error('The roses could not be dried')))
      waiting.clear()
      worker = null
    }
  }
  return new Promise((ok, no) => {
    const id = ++count
    waiting.set(id, { ok, no })
    worker.postMessage({ id, pixels, w, h, age, seed }, [pixels.buffer])
  })
}

// One at a time, a frame or two apart: a page of sixteen roses would otherwise ask for them all at once.
let line = Promise.resolve()
const turn = () => (line = line.then(() => new Promise((ok) => setTimeout(ok, 30))))

async function make(i, age, tall) {
  const img = await picture(roseUrl(i, 'cut'))
  await turn()
  const h = Math.min(tall, img.naturalHeight)
  const w = Math.round((h * img.naturalWidth) / img.naturalHeight)
  const out = Object.assign(document.createElement('canvas'), { width: w, height: h })
  const c = out.getContext('2d', { willReadFrequently: true })
  c.drawImage(img, 0, 0, w, h)
  try {
    const made = await send(c.getImageData(0, 0, w, h).data, w, h, age, i * 7 + 3)
    c.putImageData(new ImageData(made, w, h), 0, 0)
  } catch {
    /* it stays as fresh as the day it was pressed */
  }
  return out
}

const done = new Map()
/** The rose at `i` as it looks at that age, from 0 (fresh) to 1 (old), at most `tall` pixels high. */
export function dried(i, age, tall) {
  const key = [i, age.toFixed(2), tall].join()
  if (!done.has(key)) {
    const job = make(i, age, tall)
    job.catch(() => done.delete(key))
    done.set(key, job)
    if (done.size > 90) done.delete(done.keys().next().value)
  }
  return done.get(key)
}
