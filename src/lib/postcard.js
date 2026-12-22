import { cut } from './cut'
import { isRTL } from './languages'
import { card, paintLeaf } from './mural'
import { ROSES } from './roses'

/**
 * A real postcard, drawn at print size (148 x 105 mm at 310 dpi). What is on screen is the same
 * drawing that gets saved, so nothing can look different once it is sent.
 */
export const W = 1800
export const H = 1270
const HAND = '"La Belle Aurore", cursive'

const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })
/** The same paper, inks and type as the journal. */
const INK = { paper: '#f7edd6', ink: '#1d1a22', soft: '#675a4d', red: '#a3203a', line: '#8fbfb5', pen: '#0f5a60', mark: '#33272c', table: '#0d3539', stamp: '#a9d8cc' }
const VERSE = (px) => `400 ${px}px "Shippori Mincho B1", "Tiro Devanagari Hindi", "Tiro Tamil", serif`
const BODY = (px) => `400 ${px}px "Zen Kaku Gothic New", sans-serif`

/* ------------------------------------------------------------------------------- the pictures */
const loaded = new Map()
function load(p) {
  if (!loaded.has(p.src)) {
    const job = (async () => {
      const plant = await cut(p)
      if (plant.whole) throw new Error('no rose')
      const res = await fetch(plant.url, { referrerPolicy: 'no-referrer' })
      if (!res.ok) throw new Error('picture ' + res.status)
      return createImageBitmap(await res.blob())
    })()
    job.catch(() => loaded.delete(p.src))
    loaded.set(p.src, job)
  }
  return loaded.get(p.src)
}

/* ---------------------------------------------------------------------------------- the paper */
let grain
function paper(c, w, h, tone, worn = true) {
  if (!grain) {
    grain = canvas(300, 300)
    const g = grain.getContext('2d')
    const im = g.createImageData(300, 300)
    for (let i = 0; i < im.data.length; i += 4) {
      const n = Math.random()
      im.data[i] = 108
      im.data[i + 1] = 74
      im.data[i + 2] = 38
      im.data[i + 3] = n > 0.992 ? 46 : n * 15
    }
    g.putImageData(im, 0, 0)
  }
  c.fillStyle = tone
  c.fillRect(0, 0, w, h)
  c.fillStyle = c.createPattern(grain, 'repeat')
  c.fillRect(0, 0, w, h)
  if (!worn) return
  // Card that has been handled goes brown from the edges in.
  const m = Math.min(w, h)
  const edge = c.createRadialGradient(w / 2, h / 2, m * 0.45, w / 2, h / 2, Math.hypot(w, h) / 2)
  edge.addColorStop(0, 'rgb(140 92 44 / 0)')
  edge.addColorStop(1, 'rgb(140 92 44 / .2)')
  c.fillStyle = edge
  c.fillRect(0, 0, w, h)
}

/* ----------------------------------------------------------------------------------- the type */
const pieces = (word) =>
  typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter().segment(word)].map((s) => s.segment) : [...word]

function wrap(c, text, max) {
  const lines = []
  text.split(/\n/).forEach((para) => {
    let line = ''
    // A comma written after a space stays with the word before it.
    para.replace(/\s+([,.;:!?…])/g, '\u00a0$1').split(/[ \t]+/).filter(Boolean).forEach((word) => {
      const tried = line ? line + ' ' + word : word
      if (c.measureText(tried).width <= max) {
        line = tried
        return
      }
      if (line) lines.push(line)
      line = word
      // Scripts written without spaces break between characters.
      while (c.measureText(line).width > max) {
        const all = pieces(line)
        let n = all.length
        while (n > 1 && c.measureText(all.slice(0, n).join('')).width > max) n--
        lines.push(all.slice(0, n).join(''))
        line = all.slice(n).join('')
        if (!line) break
      }
    })
    if (line) lines.push(line)
  })
  return lines
}

/** The largest size at which the words fit their space. */
function fit(c, text, face, w, h, from, to, lead) {
  for (let size = from; ; size -= 2) {
    c.font = face(size)
    // The verse keeps its own line breaks, unless they would leave half-lines behind.
    const own = wrap(c, text, w)
    const lines = own.length > text.trim().split(/\n+/).length ? wrap(c, text.replace(/\s+/g, ' '), w) : own
    if (size <= to || lines.length * size * lead <= h) return { size, lines, lead: size * lead }
  }
}

function arc(c, text, r, mid, under) {
  const wide = [...text].map((ch) => c.measureText(ch).width + 5)
  let a = mid - ((under ? -1 : 1) * wide.reduce((s, n) => s + n, 0)) / r / 2
  ;[...text].forEach((ch, i) => {
    const half = wide[i] / r / 2
    a += under ? -half : half
    c.save()
    c.rotate(a)
    c.translate(0, under ? r : -r)
    c.fillText(ch, 0, 0)
    c.restore()
    a += under ? -half : half
  })
}

/* ---------------------------------------------------------------------------------- the front */
export async function drawFront(at) {
  const rose = ROSES[at]
  await Promise.all([load(rose), document.fonts.load(BODY(40), rose.name)])
  const s = canvas(W, H)
  const c = s.getContext('2d')
  c.imageSmoothingQuality = 'high'
  paper(c, W, H, INK.paper)
  const m = 58
  const foot = 104
  const [w, h] = [W - m * 2, H - m - foot]
  const picture = canvas(w, h)
  await paintLeaf(picture.getContext('2d'), { at: 0, w, h, sprigs: card(at), seed: at })
  c.drawImage(picture, m, m)
  c.strokeStyle = 'rgb(60 34 16 / .35)'
  c.lineWidth = 2
  c.strokeRect(m, m, w, h)
  c.fillStyle = INK.soft
  c.textBaseline = 'middle'
  c.font = BODY(33)
  c.fillText(rose.name + ', ' + rose.by + (/^CC/.test(rose.lic) ? ' (' + rose.lic + ')' : ''), m + 2, H - foot / 2)
  return s
}

/* ----------------------------------------------------------------------------- stamp and mark */
function stamp(pic, label, year) {
  const [w, h] = [264, 334]
  const s = canvas(w, h)
  const c = s.getContext('2d')
  c.fillStyle = '#fbf5e4'
  c.fillRect(0, 0, w, h)
  const m = 24
  const [pw, ph] = [w - m * 2, h - m * 2 - 42]
  c.save()
  c.beginPath()
  c.rect(m, m, pw, ph)
  c.clip()
  c.fillStyle = INK.stamp
  c.fillRect(m, m, pw, ph)
  const k = (pw * 1.12) / pic.width
  c.drawImage(pic, m - pw * 0.06, m + 10, pic.width * k, pic.height * k)
  c.restore()
  c.fillStyle = INK.red
  c.textBaseline = 'middle'
  c.font = BODY(27)
  c.fillText(year, w - m - c.measureText(year).width, h - m - 13)
  const room = pw - c.measureText(year).width - 12
  let size = 27
  while (size > 15 && c.measureText(label).width > room) c.font = BODY(--size)
  c.fillText(label, m, h - m - 13)
  // Perforations: a row of bites out of every side.
  c.globalCompositeOperation = 'destination-out'
  const bite = (x, y) => {
    c.beginPath()
    c.arc(x, y, 6.6, 0, 7)
    c.fill()
  }
  const [nx, ny] = [14, 18]
  for (let i = 0; i <= nx; i++) [0, h].forEach((y) => bite((i * w) / nx, y))
  for (let i = 0; i <= ny; i++) [0, w].forEach((x) => bite(x, (i * h) / ny))
  return s
}

/** The postmark on its own transparent sheet, so it can be struck onto the card when it is sent. */
export function drawMark(quote, on = new Date()) {
  const s = canvas(W, H)
  const c = s.getContext('2d')
  c.strokeStyle = c.fillStyle = INK.mark
  c.globalAlpha = 0.84
  c.save()
  c.translate(1330, 262)
  c.rotate(-0.16)
  c.lineWidth = 6
  ;[128, 82].forEach((r) => {
    c.beginPath()
    c.arc(0, 0, r, 0, 7)
    c.stroke()
  })
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '600 28px "Ysabeau Office", sans-serif'
  arc(c, 'LINGUA AMORIS', 105, 0, false)
  arc(c, quote.language.toUpperCase().slice(0, 14), 105, 0, true)
  c.font = '600 42px "Ysabeau Office", sans-serif'
  c.fillText(on.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase(), 0, -18)
  c.fillText(String(on.getFullYear()), 0, 26)
  c.lineWidth = 6.5
  for (let i = 0; i < 5; i++) {
    c.beginPath()
    for (let x = 136; x <= 440; x += 6) c.lineTo(x, -72 + i * 36 + Math.sin(x / 23) * 9)
    c.stroke()
  }
  c.restore()
  // Worn rubber never prints solid.
  c.globalCompositeOperation = 'destination-out'
  c.globalAlpha = 0.75
  for (let i = 0; i < 1500; i++) {
    const r = Math.random() * 2.3
    c.fillRect(1180 + Math.random() * 610, 90 + Math.random() * 360, r, r)
  }
  return s
}

/* ----------------------------------------------------------------------------------- the back */
export async function drawBack({ quote, at, to, from, message }) {
  const author = quote.author || 'Anonymous'
  const [little] = await Promise.all([
    load(ROSES[at]).catch(() => null),
    document.fonts.load(VERSE(60), quote.text),
    document.fonts.load(BODY(40), author + quote.language),
    document.fonts.load('600 40px "Ysabeau Office"'),
    document.fonts.load('60px ' + HAND, to + from + message + 'a'),
  ])
  const s = canvas(W, H)
  const c = s.getContext('2d')
  c.imageSmoothingQuality = 'high'
  paper(c, W, H, INK.paper)

  c.strokeStyle = INK.line
  c.lineWidth = 3
  c.beginPath()
  c.moveTo(1010, 120)
  c.lineTo(1010, H - 120)
  c.stroke()

  // The verse, as large as its side of the card allows.
  const rtl = isRTL(quote.language)
  const [left, wide] = [116, 800]
  const say = message.trim()
  c.font = '62px ' + HAND
  const note = say ? wrap(c, say, wide).slice(0, 5) : []
  const noteTop = H - 116 - note.length * 68
  const room = (note.length ? noteTop - 70 : H - 130) - 120 - 100
  const verse = fit(c, quote.text, VERSE, wide, room, quote.text.length < 46 ? 128 : 92, 34, 1.27)
  c.fillStyle = INK.ink
  c.textBaseline = 'alphabetic'
  c.direction = rtl ? 'rtl' : 'ltr'
  c.textAlign = rtl ? 'right' : 'left'
  const x = rtl ? left + wide : left
  const tallText = verse.lines.length * verse.lead
  const top = note.length ? 120 : 120 + Math.max(0, (room - tallText) * 0.36)
  verse.lines.forEach((line, i) => c.fillText(line, x, top + verse.size * 0.9 + i * verse.lead))
  c.direction = 'ltr'
  c.font = BODY(42)
  c.fillStyle = INK.soft
  c.fillText(author, x, top + tallText + 62)
  c.textAlign = 'left'

  c.fillStyle = INK.pen
  c.font = '62px ' + HAND
  note.forEach((line, i) => c.fillText(line, left, noteTop + 50 + i * 68))

  // The address side.
  if (little) {
    const st = stamp(little, quote.language, String(new Date(quote.createdAt).getFullYear()))
    c.save()
    c.translate(1560, 250)
    c.rotate(0.024)
    c.shadowColor = 'rgb(60 30 10 / .38)'
    c.shadowBlur = 5
    c.shadowOffsetY = 2
    c.drawImage(st, -132, -167)
    c.restore()
  }
  ;[['To', to, 720], ['From', from, 880]].forEach(([label, value, y]) => {
    c.fillStyle = INK.soft
    c.font = BODY(40)
    if (value.trim()) c.fillText(label, 1086, y)
    c.strokeStyle = INK.line
    c.lineWidth = 2.5
    c.beginPath()
    c.moveTo(1086, y + 20)
    c.lineTo(1690, y + 20)
    c.stroke()
    c.fillStyle = INK.pen
    let size = 80
    do c.font = size-- + 'px ' + HAND
    while (size > 24 && c.measureText(value).width > 480)
    c.fillText(value, 1204, y + 4)
  })
  c.fillStyle = INK.soft
  c.font = BODY(34)
  c.textAlign = 'center'
  c.fillText('Lingua Amoris', 1388, H - 122)
  return s
}

/* --------------------------------------------------------------------------- the saved picture */
/** Both sides lying on one table, because a chat only shows people the first picture. */
export function together({ front, back, mark }) {
  const [w, h] = [2000, 2790]
  const s = canvas(w, h)
  const c = s.getContext('2d')
  c.imageSmoothingQuality = 'high'
  paper(c, w, h, INK.table, false)
  const lay = (pic, y, lean, over) => {
    c.save()
    c.translate(w / 2, y)
    c.rotate((lean * Math.PI) / 180)
    c.shadowColor = 'rgb(30 14 6 / .42)'
    c.shadowBlur = 16
    c.shadowOffsetY = 7
    c.drawImage(pic, -W / 2, -H / 2)
    c.shadowColor = 'transparent'
    if (over) c.drawImage(over, -W / 2, -H / 2)
    c.restore()
  }
  lay(front, 725, -1.5)
  lay(back, 2068, 1.2, mark)
  return new Promise((done, fail) => s.toBlob((b) => (b ? done(b) : fail(new Error('no picture'))), 'image/jpeg', 0.92))
}
