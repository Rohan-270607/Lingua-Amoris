/**
 * The ribbon round the journal: strips of hand-dyed, loosely woven cloth, tied in a bow. Nothing in
 * it is a picture. Each strip runs along a path, and untying it draws the cloth along that path: the
 * loops slip through the knot, the knot gives, and the four ends are pulled away round the book.
 * `draw(p)` shows any moment of that, from 0 (tied) to 1 (gone).
 *
 * The cover is 100 wide and as tall as it needs to be; y goes down and z comes towards you.
 */

/** How long it takes to come undone, in milliseconds. */
export const UNTIES = 2200
/** How far the canvas reaches past the cover on each side, as a part of the cover's width. */
export const RIBBON_MARGIN = 0.06
const HALF = 3.9
const KNOT = [63, 0.6]

const VERT = `#version 300 es
precision highp float;
in vec3 pos;
in vec3 normal;
in vec4 cloth; // along, across (-1 to 1), how far to the ragged end, which strip
uniform vec4 view;
out vec3 n;
out vec4 at;
out vec2 place;
void main() {
  n = normal;
  at = cloth;
  place = pos.xy;
  vec2 clip = (pos.xy - view.xy) / view.zw * 2. - 1.;
  gl_Position = vec4(clip.x, -clip.y, -pos.z / 60., 1.);
}`
const FRAG = `#version 300 es
precision highp float;
in vec3 n;
in vec4 at;
in vec2 place;
uniform float tall;
out vec4 color;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * .55 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 19.) * .15; }
void main() {
  // The rest of it has gone round the edge of the book.
  if (place.x < -.7 || place.x > 100.7 || place.y < -.7 || place.y > tall + .7) discard;
  float u = at.x + at.w * 37., v = at.y * ${HALF.toFixed(1)};
  // Threads: they wander a little, and no two are the same thickness or took the dye the same way.
  vec2 t = vec2(u + .10 * (noise(vec2(u * .5, v * 1.4)) - .5), v + .16 * (noise(vec2(u * .6, v * .8) + 40.) - .5)) * vec2(3.1, 3.7);
  vec2 id = floor(t), f = fract(t) - .5;
  float over = mod(id.x + id.y, 2.);
  float weft = hash(vec2(id.x, 3. + at.w)), warp = hash(vec2(id.y, 91. + at.w));
  float cord = over > .5 ? 1. - 2.1 * f.x * f.x : 1. - 2.1 * f.y * f.y;
  float slub = smoothstep(.9, 1., weft) * smoothstep(.35, .7, noise(vec2(id.x * 3.7, v * .7))) + .7 * smoothstep(.92, 1., warp) * smoothstep(.4, .7, noise(vec2(u * .16, id.y * 5.1)));
  float gap = smoothstep(.34, .5, abs(f.x)) * smoothstep(.34, .5, abs(f.y));

  // Edges worn to a fringe of loose threads.
  float side = abs(at.y), pixel = fwidth(at.y) + .002;
  float worn = .89 + .05 * noise(vec2(u * .55, at.y * 2. + 5.)) + .02 * noise(vec2(u * 2.6, at.y + 3.)) + .11 * pow(hash(vec2(floor(u * 7.), sign(at.y) + 9.)), 7.);
  float keep = clamp((worn - side) / pixel + .5, 0., 1.);
  float strand = hash(vec2(floor((at.y + .03 * sin(u * 2.)) * 17.), 5. + at.w));
  keep *= smoothstep(-.05, .12, at.z - 2.1 * strand * strand);
  if (keep < .05) discard;

  float dye = fbm(vec2(u * .09, v * .22 + at.w * 3.));
  vec3 tone = mix(vec3(.37, .095, .12), vec3(.60, .235, .225), smoothstep(.22, .78, dye));
  tone *= .86 + .28 * (over > .5 ? weft : warp);
  tone = mix(tone, vec3(.75, .45, .38), .3 * slub);
  float bare = smoothstep(.62, .95, side + .22 * (fbm(vec2(u * .4, v)) - .5)) + smoothstep(1.8, 0., at.z) * .8;
  tone = mix(tone, vec3(.70, .42, .35), .34 * clamp(bare, 0., 1.));

  // Soft creases where it has been tied before.
  vec2 e = vec2(.35, 0.), q = vec2(u * .30, v * .16 + at.w);
  float dx = fbm(q + e.xy) - fbm(q - e.xy), dy = fbm(q + e.yx) - fbm(q - e.yx);
  vec3 m = normalize(gl_FrontFacing ? n : -n);
  if (m.z < 0.) m = -m;
  m = normalize(m + vec3(dx * .55, dy * .7, 0.));
  float light = .36 + .86 * max(0., dot(m, normalize(vec3(-.42, -.58, .72))));
  light *= mix(1., .72 + .36 * cord - .38 * gap, .85);
  light += .07 * pow(max(0., 1. - abs(m.y + .25)), 6.);
  // It turns away from the light as it bends round the boards.
  float rim = min(min(place.x, 100. - place.x), min(place.y, tall - place.y));
  light *= mix(.45, 1., smoothstep(-.8, 1.5, rim));
  color = vec4(tone * light * keep, keep);
}`

const clamp = (x) => Math.min(1, Math.max(0, x))
const ease = (x) => {
  const t = clamp(x)
  return t * t * t * (t * (t * 6 - 15) + 10)
}
const soft = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** A smooth path through some points, walked at an even pace: `at(d)` is [x, y, dx, dy]. */
function path(points) {
  const spots = []
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]]
    for (let k = 0; k < 24; k++) {
      const t = k / 24
      spots.push([0, 1].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t)))
    }
  }
  spots.push(points.at(-1))
  const far = [0]
  for (let i = 1; i < spots.length; i++) far.push(far[i - 1] + Math.hypot(spots[i][0] - spots[i - 1][0], spots[i][1] - spots[i - 1][1]))
  const at = (d) => {
    let i = 1
    while (i < far.length - 1 && far[i] < d) i++
    const long = far[i] - far[i - 1] || 1
    const [dx, dy] = [(spots[i][0] - spots[i - 1][0]) / long, (spots[i][1] - spots[i - 1][1]) / long]
    const on = d - far[i - 1]
    return [spots[i - 1][0] + dx * on, spots[i - 1][1] + dy * on, dx, dy]
  }
  return { at, long: far.at(-1) }
}

/** The four strands leading in to the knot from each side; two of them go on to become the tails. */
function strands(tall) {
  const [kx, ky] = [KNOT[0], KNOT[1] * tall]
  const from = (...steps) => steps.map(([x, y]) => [kx + x, ky + y])
  const make = (edge, tail) => {
    const into = path([edge, [(edge[0] + kx) / 2, (edge[1] + ky) / 2], [kx, ky]])
    return { into, on: tail && path([[kx, ky], ...from(...tail)]) }
  }
  return [
    { ...make([-1, ky + 1.6], [[-4.5, 6], [-10, 15], [-10.5, 25], [-16, 35], [-17, 49]]), z: 1, wait: 0.05, twist: 1.3 },
    { ...make([101, ky - 1.3], [[4, 6.5], [10.5, 14], [12, 25], [18.5, 34], [19, 48]]), z: 1, wait: 0, twist: 4.1 },
    { ...make([kx - 1.2, -1]), z: 2.2, wait: 0.09 },
    { ...make([kx + 1, tall + 1]), z: 2.2, wait: 0.07 },
  ]
}

/** Null if it can't be drawn here. */
export function createRibbon(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true })
  if (!gl) return null
  const made = gl.createProgram()
  for (const [kind, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(kind)
    gl.shaderSource(s, text)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      if (!gl.isContextLost()) console.warn('The ribbon is drawn plainly:', gl.getShaderInfoLog(s))
      return null
    }
    gl.attachShader(made, s)
  }
  ;['pos', 'normal', 'cloth'].forEach((name, i) => gl.bindAttribLocation(made, i, name))
  gl.linkProgram(made)
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) return null
  gl.useProgram(made)
  const [view, tallAt] = [gl.getUniformLocation(made, 'view'), gl.getUniformLocation(made, 'tall')]
  gl.bindVertexArray(gl.createVertexArray())
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  ;[[3, 0], [3, 12], [4, 24]].forEach(([n, from], i) => {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, from)
  })
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  let data
  let order
  /** One strip of cloth: `where(i, v)` gives [x, y, z, along, toEnd] for step i and v from -1 to 1. */
  const strip = (id, steps, across, where) => {
    const first = data.length / 10
    const grid = []
    for (let i = 0; i <= steps; i++) for (let j = 0; j <= across; j++) grid.push(where(i / steps, (2 * j) / across - 1))
    const spot = (i, j) => grid[Math.min(steps, Math.max(0, i)) * (across + 1) + Math.min(across, Math.max(0, j))]
    for (let i = 0; i <= steps; i++) {
      for (let j = 0; j <= across; j++) {
        const [a, b, c, d] = [spot(i + 1, j), spot(i - 1, j), spot(i, j + 1), spot(i, j - 1)]
        const [ux, uy, uz, vx, vy, vz] = [a[0] - b[0], a[1] - b[1], a[2] - b[2], c[0] - d[0], c[1] - d[1], c[2] - d[2]]
        const [nx, ny, nz] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]
        const long = Math.hypot(nx, ny, nz) || 1
        const s = spot(i, j)
        data.push(s[0], s[1], s[2], nx / long, ny / long, nz / long, s[3], (2 * j) / across - 1, s[4], id)
        if (i < steps && j < across) {
          const k = first + i * (across + 1) + j
          order.push(k, k + 1, k + across + 1, k + 1, k + across + 2, k + across + 1)
        }
      }
    }
  }

  let shape = { tall: 0, list: [] }
  const draw = (p) => {
    const k = Math.min(2, window.devicePixelRatio || 1)
    const [w, h] = [Math.round(canvas.clientWidth * k), Math.round(canvas.clientHeight * k)]
    if (!w || !h) return
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h })
    const edge = RIBBON_MARGIN * 100
    const wide = 100 + 2 * edge
    const tall = (wide * h) / w - 2 * edge
    if (Math.abs(shape.tall - tall) > 0.01) shape = { tall, list: strands(tall) }
    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    if (p >= 1) return
    data = []
    order = []
    const [kx, ky] = [KNOT[0], KNOT[1] * tall]
    const slip = [ease((p - 0.07) / 0.4), ease(p / 0.4)] // the left loop, then the right
    const loosen = ease((p - 0.28) / 0.2)
    const gone = ease((p - 0.4) / 0.16)

    shape.list.forEach(({ into, on, z, wait, twist = 0 }, n) => {
      const reach = into.long + (on ? 25 + 15 * slip[n] : 0.5)
      const c = clamp((p - 0.42 - wait) / 0.49)
      const pull = ease(c) * (reach + 3)
      const slack = Math.sin(Math.PI * c) ** 2
      strip(n, on ? 150 : 90, 8, (t, v) => {
        const along = t * reach
        const d = along - pull
        const tail = soft(into.long - 1, into.long + 7, d)
        const [x, y, dx, dy] = d > into.long && on ? on.at(d - into.long) : into.at(Math.max(-1, d))
        // Gathered where the knot holds it, flat everywhere else.
        const held = (1 - soft(0, 10, Math.abs(d - into.long))) * (1 - gone)
        const half = HALF * (1 - 0.5 * held) * (1 + 0.035 * Math.sin(along * 0.31 + n * 2))
        const turn = on ? tail * (0.75 * Math.sin(d * 0.21 + twist) + 0.35 * Math.sin(p * 9 + d * 0.12) * slip[n]) : 0
        const roll = turn + 0.07 * Math.sin(along * 0.17 + n) + slack * 0.7 * Math.sin(d * 0.16 - c * 7 + n)
        const sway = slack * 2.6 * Math.sin(d * 0.12 - c * 6 + n) * soft(0, 14, d)
        const [cr, sr] = [Math.cos(roll) * half * v + sway, Math.sin(roll) * half * v]
        const pleat = held * 0.75 * Math.sin(v * 8 + n)
        const lift = z + tail * (1.6 + 1.1 * Math.sin(d * 0.24 + twist)) + slack * 2 * (1 + Math.sin(d * 0.14 - c * 5)) + 0.22 * Math.sin(v * 2.2 + along * 0.13)
        return [x - dy * cr, y + dx * cr, lift + sr + pleat, along, reach - along]
      })
    })

    ;[[-1, 0.44, slip[0]], [1, 0.3, slip[1]]].forEach(([way, tip, done], n) => {
      const long = 27 * (1 - done)
      if (long < 0.4) return
      const [cx, sx] = [Math.cos(tip) * way, -Math.abs(Math.sin(tip))]
      const [px, py] = [-sx * way, cx * way] // across the loop, downwards
      const deep = 8.4 * (0.35 + 0.65 * (1 - done))
      strip(4 + n, 72, 14, (t, v) => {
        const round = 2 * Math.PI * t
        const out = Math.sin(Math.PI * t)
        const full = soft(0.05, 0.8, out)
        const far = (long * (1 - Math.cos(round))) / 2
        const near = deep * Math.sin(round) * (0.45 + 0.55 * full)
        const half = HALF * (0.42 + 0.66 * full) * (0.4 + 0.6 * soft(0, 9, long))
        const pleat = (1 - full) * 0.9 * Math.sin(v * 7.5 + n * 2) + 0.4 * full * Math.sin(v * 2.4 + t * 9 + n)
        // The loop is seen from a little above, so its lining shows behind the front.
        const down = v * half * 0.93 + near * 0.6 + 0.0125 * far * far + pleat * 0.2
        return [kx + cx * far + px * down, ky + sx * far + py * down, 7 + near * 0.8 - v * half * 0.36 + pleat, 60 * t * 0.9 + 30 * done * (t < 0.5 ? 1 : -1), 9]
      })
    })

    if (gone < 1) {
      const size = (1 - gone) * (1 + 0.35 * loosen)
      strip(6, 26, 12, (t, v) => {
        const round = (t - 0.5) * 3.0
        const half = (2.75 + 0.5 * Math.abs(Math.sin(round))) * size
        const [x, y] = [v * half, 4.1 * Math.sin(round) * size]
        const pleat = 0.42 * Math.sin(v * 6.5 + round * 0.7) * Math.cos(round * 0.8)
        const [c, s] = [Math.cos(0.13 + 0.5 * loosen), Math.sin(0.13 + 0.5 * loosen)]
        return [kx + x * c - y * s, ky + x * s + y * c, 13 + 3.4 * Math.cos(round) - 1.1 * v * v + pleat, t * 13, 9]
      })
    }

    gl.uniform4f(view, -edge, -edge, wide, tall + 2 * edge)
    gl.uniform1f(tallAt, tall)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.DYNAMIC_DRAW)
    gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0)
  }
  return { draw, lost: () => gl.isContextLost() }
}
