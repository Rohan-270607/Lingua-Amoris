import { HIBISCUS } from '../../src/lib/roses.js'

/*
 * Takes the painted hibiscus apart so that it can open: the plant without its flower, the leaf the
 * flower hides, a closed bud (the painter's own, from the same stem) and the four petals. Every
 * layer is the same size, so stacked together they are the painting again. All the outlines below
 * are traced on the plate at 1920 pixels wide.
 */
const FRAME = [0, 250, 1770, 2180]
const SCALE = 0.52
/** Where one petal ends and the next begins; neighbours overlap a little so that no seam shows. */
const PETALS = [
  // left, with the long column that lies across it
  [[-10, 600], [90, 600], [250, 700], [478, 780], [474, 850], [500, 900], [560, 965], [625, 1010], [670, 1130], [560, 1160], [455, 1212], [352, 1262], [200, 1262], [60, 1160], [60, 830], [-10, 830]],
  // top
  [[462, 800], [440, 720], [540, 560], [720, 535], [930, 600], [1030, 800], [1012, 896], [930, 905], [800, 960], [745, 1010], [700, 1130], [620, 1130], [600, 985], [530, 940], [484, 870]],
  // bottom
  [[345, 1235], [450, 1190], [560, 1130], [660, 1120], [680, 1240], [800, 1320], [895, 1300], [900, 1440], [800, 1545], [640, 1570], [440, 1510], [290, 1360]],
  // right
  [[588, 1150], [640, 1120], [700, 1080], [728, 1000], [800, 945], [925, 888], [1010, 874], [1130, 960], [1120, 1100], [1060, 1240], [985, 1320], [880, 1350], [790, 1345], [640, 1285], [598, 1210]],
]
const BUD = [
  [1372, 541], [1395, 570], [1413, 634], [1413, 680], [1407, 750], [1395, 822], [1388, 871], [1370, 937], [1346, 1015], [1316, 1076], [1292, 1105],
  [1336, 1115], [1394, 1101], [1396, 1108], [1364, 1126], [1322, 1132], [1286, 1124], [1311, 1167], [1345, 1222], [1322, 1217], [1286, 1183], [1264, 1150], [1258, 1168],
  [1240, 1168], [1236, 1128], [1188, 1158], [1138, 1199], [1174, 1143], [1216, 1112], [1172, 1097], [1110, 1083], [1130, 1079], [1196, 1086], [1236, 1098],
  [1226, 1068], [1226, 1019], [1240, 937], [1258, 847], [1261, 781], [1276, 707], [1299, 654], [1337, 601], [1358, 560],
]

/** The long column lies across the left petal: its line, its tuft of stamens, and the edge of the petal under them. */
const COLUMN = [[652, 1130], [575, 1023], [505, 947], [399, 859], [294, 799], [250, 778]]
const TUFT = [[-10, 630], [60, 630], [112, 690], [200, 703], [262, 748], [292, 786], [276, 812], [200, 808], [110, 792], [-10, 770]]
const EDGE = [[60, 930], [85, 880], [120, 836], [165, 802], [215, 770], [262, 744], [310, 732]]

/** The plate's orange is brought round to the crimson the roses are painted in; leaves keep theirs. */
function crimson(d) {
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]]
    const on = Math.min(1, Math.max(0, (r - g * 1.18 - 12) / 50))
    if (!d[i + 3] || !on) continue
    const light = Math.max(0, g - 40)
    d[i] = r + (r * 0.84 + 4 - r) * on
    d[i + 1] = g + (g * 0.42 + light * 0.3 - g) * on
    d[i + 2] = b + (r * 0.17 + light * 0.75 + 10 - b) * on
  }
}

export async function hibiscus({ work, canvas, keep }) {
  const [W, H] = [1920, 2823]
  const { blob, x, y } = await work(new URL('./cut.worker.js', import.meta.url), { id: 0, url: HIBISCUS.src, reach: 12, flowers: [] })
  const [full, c] = canvas(W, H)
  c.drawImage(await createImageBitmap(blob), x, y)
  const im = c.getImageData(0, 0, W, H)
  crimson(im.data)
  c.putImageData(im, 0, 0)

  const trace = (g, points, grow = 0) => {
    g.beginPath()
    points.forEach(([px, py]) => g.lineTo(px, py))
    g.closePath()
    g.fill()
    if (grow) {
      g.lineWidth = grow
      g.lineJoin = 'round'
      g.stroke()
    }
  }
  const part = (points) => {
    const [s, g] = canvas(W, H)
    trace(g, points)
    g.globalCompositeOperation = 'source-in'
    g.drawImage(full, 0, 0)
    return s
  }
  // Petals touch leaves and stems in places. Only what is red, or lies deep inside, is petal.
  const isPetal = (d, i) => d[i] > d[i + 1] * 1.5 + 12
  const petals = PETALS.map((points, n) => {
    const s = part(points)
    const g = s.getContext('2d')
    const m = g.getImageData(0, 0, W, H)
    const d = m.data
    for (let py = 500; py < 1600; py++) {
      for (let px = 0; px < 1140; px++) {
        const i = (py * W + px) * 4
        if (!d[i + 3] || isPetal(d, i)) continue
        const deep = ((px - 590) / 330) ** 2 + ((py - 1080) / 260) ** 2 < 1
        const column = n === 0 && px < 330 && py < 840
        // The thin dark outline belongs to the petal when there is petal right beside it.
        const beside = [4, -4, W * 4, -W * 4, 12, -12, W * 12, -W * 12].some((k) => isPetal(d, i + k) && d[i + k + 3] > 120)
        if (!deep && !column && !beside) d[i + 3] = 0
      }
    }
    g.putImageData(m, 0, 0)
    return s
  })

  // Lift the column off the left petal, and close the petal's colour over where it was.
  const [mask, mc] = canvas(W, H)
  mc.lineWidth = 15
  mc.lineCap = 'round'
  mc.beginPath()
  COLUMN.forEach(([px, py]) => mc.lineTo(px, py))
  mc.stroke()
  trace(mc, TUFT)
  const [column, cc] = canvas(W, H)
  cc.drawImage(mask, 0, 0)
  cc.globalCompositeOperation = 'source-in'
  cc.drawImage(full, 0, 0)
  const clean = canvas(W, H)
  clean[1].drawImage(petals[0], 0, 0)
  const on = mc.getImageData(0, 0, W, H).data
  const cm = clean[1].getImageData(0, 0, W, H)
  const from = petals[0].getContext('2d').getImageData(0, 0, W, H).data
  const edgeAt = (px) => {
    const k = EDGE.findIndex(([ex]) => ex > px)
    if (k < 1) return k === 0 ? Infinity : 0
    const [[ax, ay], [bx, by]] = [EDGE[k - 1], EDGE[k]]
    return ay + ((by - ay) * (px - ax)) / (bx - ax)
  }
  // Nothing of the petal lies outside its edge here, only the last faint rim of the stamens.
  for (let py = 600; py < 930; py++) {
    for (let px = 0; px < 305; px++) if (py < edgeAt(px)) cm.data[(py * W + px) * 4 + 3] = 0
  }
  const ways = Array.from({ length: 16 }, (_, k) => [Math.cos((k * Math.PI) / 8), Math.sin((k * Math.PI) / 8)])
  for (let py = 600; py < 1160; py++) {
    for (let px = 0; px < 680; px++) {
      const i = (py * W + px) * 4
      if (on[i + 3] < 8) continue
      if (py < edgeAt(px)) {
        cm.data[i + 3] = 0
        continue
      }
      let [r, g, b, sum] = [0, 0, 0, 0]
      for (const [ux, uy] of ways) {
        for (let far = 2; far < 90; far += 2) {
          const j = (Math.round(py + uy * far) * W + Math.round(px + ux * far)) * 4
          if (on[j + 3] || from[j + 3] < 250) continue
          const much = 1 / (far * far)
          r += from[j] * much
          g += from[j + 1] * much
          b += from[j + 2] * much
          sum += much
          break
        }
      }
      if (!sum) continue
      cm.data[i] = r / sum
      cm.data[i + 1] = g / sum
      cm.data[i + 2] = b / sum
      cm.data[i + 3] = 255
    }
  }
  clean[1].putImageData(cm, 0, 0)

  // The plant: everything else. What the flower hid of the main stem is drawn in again.
  const [plant, p] = canvas(W, H)
  p.drawImage(full, 0, 0)
  p.globalCompositeOperation = 'destination-out'
  for (const s of petals) for (const [dx, dy] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3]]) p.drawImage(s, dx, dy)
  p.globalCompositeOperation = 'source-over'
  const behind = [[0, 250], [735, 250], [735, 640], [560, 760], [330, 760], [0, 560]]
  const [leaf, l] = canvas(W, H)
  trace(l, behind)
  l.globalCompositeOperation = 'source-in'
  l.drawImage(plant, 0, 0)
  p.globalCompositeOperation = 'destination-out'
  trace(p, behind)
  trace(p, [[0, 760], [780, 760], [780, 1440], [700, 1600], [0, 1600]]) // crumbs of the flower's outline
  p.globalCompositeOperation = 'destination-over'
  const stem = p.createLinearGradient(920, 0, 954, 0)
  for (const [at, tone] of [[0, '#4a2f1a'], [0.22, '#4f6424'], [0.5, '#74903a'], [0.8, '#4f6424'], [1, '#33391a']]) stem.addColorStop(at, tone)
  p.fillStyle = stem
  trace(p, [[921, 1345], [937, 625], [950, 625], [951, 1345]])
  p.strokeStyle = '#47551f'
  p.lineWidth = 9
  p.beginPath()
  p.moveTo(944, 890)
  p.quadraticCurveTo(970, 872, 1040, 866)
  p.stroke()

  // The bud, mirrored and set on the stalk that the flower leaves bare.
  const [bud, b] = canvas(W, H)
  b.translate(812, 1492)
  b.rotate((-6 * Math.PI) / 180)
  b.scale(-1.2, 1.2)
  b.translate(-1250, -1150)
  b.drawImage(part(BUD), 0, 0)

  // The green cup alone, for when the red inside it starts to move.
  const [cup, u] = canvas(W, H)
  u.drawImage(bud, 0, 0)
  const um = u.getImageData(0, 0, W, H)
  for (let i = 0; i < um.data.length; i += 4) {
    const [r, g, b] = [um.data[i], um.data[i + 1], um.data[i + 2]]
    if (r > g * 1.7 && b > g * 0.8) um.data[i + 3] = 0
  }
  u.putImageData(um, 0, 0)

  const [fx, fy, fw, fh] = FRAME
  const layers = { plant, leaf, bud, cup, column, 'petal-0': clean[0], 'petal-1': petals[1], 'petal-2': petals[2], 'petal-3': petals[3] }
  for (const [name, s] of Object.entries(layers)) {
    const [o, g] = canvas(Math.round(fw * SCALE), Math.round(fh * SCALE))
    g.drawImage(s, fx, fy, fw, fh, 0, 0, o.width, o.height)
    await keep(`hibiscus-${name}.webp`, await o.convertToBlob({ type: 'image/webp', quality: 0.84 }))
  }

  // The open flower alone, trimmed close: the small picture that stands for the letter.
  const [whole, wc] = canvas(W, H)
  for (const s of [clean[0], petals[1], petals[2], petals[3], column]) wc.drawImage(s, 0, 0)
  const seen = wc.getImageData(0, 0, W, H).data
  let [left, top, right, bottom] = [W, H, 0, 0]
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      if (seen[(py * W + px) * 4 + 3] < 128) continue
      left = Math.min(left, px)
      right = Math.max(right, px)
      top = Math.min(top, py)
      bottom = Math.max(bottom, py)
    }
  }
  const [bw, bh] = [right - left + 1, bottom - top + 1]
  // Halved step by step, which keeps so small a picture crisp.
  let [step, sw, sh, sx, sy] = [whole, bw, bh, left, top]
  while (sw > 320) {
    const [half, hc] = canvas(Math.round(sw / 2), Math.round(sh / 2))
    hc.drawImage(step, sx, sy, sw, sh, 0, 0, half.width, half.height)
    ;[step, sw, sh, sx, sy] = [half, half.width, half.height, 0, 0]
  }
  const [small, mc2] = canvas(176, Math.round((176 * bh) / bw))
  mc2.drawImage(step, sx, sy, sw, sh, 0, 0, small.width, small.height)
  await keep('hibiscus-flower.webp', await small.convertToBlob({ type: 'image/webp', quality: 0.9 }))
}
