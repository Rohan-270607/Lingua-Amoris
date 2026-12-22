/**
 * Opens the painted hibiscus. Each petal is a sheet with the painting on it. Closed, the four are
 * wrapped round one another inside the bud; opening, they loosen, flare into a trumpet and turn to
 * face you, until every point lies exactly where the painter put it. `draw(p)` shows any moment of
 * that, from 0 (bud) to 1 (the painting).
 */

/** Everything is measured on the plate the pictures were baked from (tools/bake/hibiscus.js). */
const FRAME = [0, 250, 1770, 2180]
/** How much further than the frame the canvas reaches on each side, for petals in mid-swing. */
export const MARGIN = 0.08
/** How long the bud takes to flower, in milliseconds. */
export const HIB_OPENS = 3400
const DEG = Math.PI / 180
/** Middle and half-width of the wedge each petal fills, how long it is, when it starts, and what lies on top. */
const PETALS = [
  { turn: -172, half: 72, long: 590, wait: 0.05, over: 1 },
  { turn: -68, half: 84, long: 620, wait: 0, over: 2 },
  { turn: 92, half: 92, long: 560, wait: 0.12, over: 3 },
  { turn: 14, half: 112, long: 560, wait: 0.08, over: 4 },
]

const VERT = `#version 300 es
precision highp float;
in vec2 at;
uniform float p, middle, half_, long_, wait, over;
uniform vec4 view;
out vec2 uv;
out vec3 where;
out float open;
const vec2 MOUTH = vec2(612., 1110.), CUP = vec2(739., 1257.);
const vec4 FRAME = vec4(${FRAME.map((n) => n.toFixed(1)).join(', ')});
float ease(float x) { x = clamp(x, 0., 1.); return x * x * x * (x * (x * 6. - 15.) + 10.); }
float along; // this petal's own progress
// The rim lets go first and the throat last, which is what makes the trumpet.
float loose(float q) { return ease(along * 1.85 - .85 * (1. - q)); }
void main() {
  float r = at.x * long_;
  // At the throat every petal reaches all the way round, so no gap shows between them.
  float wide = mix(3.1, half_, smoothstep(.06, .36, at.x));
  float turn = middle + at.y * wide;
  vec2 rest = r * vec2(cos(turn), sin(turn));
  uv = (MOUTH + rest - FRAME.xy) / FRAME.zw;
  along = clamp((p - wait) / .88, 0., 1.);
  float q = at.x, w = loose(q);
  // Walk out along the petal, adding up which way it leans at every step.
  float up = 0., out_ = 0.;
  for (int i = 0; i < 20; i++) {
    float k = q * (float(i) + .5) / 20., l = loose(k);
    float lean = mix(.72 * (1. - 1.93 * k), 1.570796, l) + .55 * sin(3.14159 * l) * k * k;
    up += cos(lean);
    out_ += sin(lean);
  }
  float size = mix(500., long_, ease(along)) * q / 20.;
  up *= size;
  out_ *= size;
  float shut = 1. - w, mid = 4. * p * (1. - p);
  out_ += shut * q * at.y * 11.;
  up += mid * q * q * 15. * sin(turn * 5. + q * 4.);
  // Closed, each petal is wrapped wider than its place, and the whole bud has a twist to it.
  float round_ = middle + at.y * wide * (1. + .8 * shut) + 1.5 * q * (1. - ease(along));
  vec3 v = vec3(out_ * cos(round_), out_ * sin(round_), up);
  // Turn the flower from pointing up the bud to facing the reader.
  float face = ease((p - .06) / .94);
  float tip = radians(mix(-107.2, -128., face)), by = (1. - face) * 1.570796;
  vec3 axle = vec3(-sin(tip), cos(tip), 0.);
  v = v * cos(by) + cross(axle, v) * sin(by) + axle * dot(axle, v) * (1. - cos(by));
  where = v;
  open = w;
  vec2 place = mix(CUP, MOUTH, ease((p - .3) / .62)) + v.xy;
  vec2 clip = (place - view.xy) / view.zw * 2. - 1.;
  gl_Position = vec4(clip.x, -clip.y, -(v.z + over * 2.5) / 1200., 1.);
}`
const FRAG = `#version 300 es
precision highp float;
in vec2 uv;
in vec3 where;
in float open;
uniform sampler2D paint;
uniform float p;
out vec4 color;
void main() {
  vec4 c = texture(paint, uv);
  if (c.a < .35) discard;
  vec3 tone = c.rgb / c.a;
  vec3 n = normalize(cross(dFdx(where), dFdy(where)));
  bool inside = gl_FrontFacing;
  float still = smoothstep(.72, 1., p);
  // The backs are plainer: the gold and the dark eye are only painted on the face.
  if (!inside) tone = mix(tone, vec3(.76, .10, .21) * (.55 + .8 * dot(tone, vec3(.4))), .62);
  float light = .66 + .46 * abs(dot(n, normalize(vec3(-.45, -.55, .7))));
  if (inside) light *= mix(.6, 1., open);
  tone *= mix(light, 1., still);
  float edge = clamp((c.a - .5) / max(fwidth(c.a), .001) + .5, 0., 1.);
  color = vec4(tone * edge, edge);
}`
/** The cup and the column are flat pieces that lean, lengthen and shorten with the flower. */
const FLAT_VERT = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 view;
uniform vec2 root, to, side, place;
uniform float depth, rise;
out vec2 uv;
const vec4 FRAME = vec4(${FRAME.map((n) => n.toFixed(1)).join(', ')});
void main() {
  uv = at;
  vec2 d = FRAME.xy + at * FRAME.zw - root;
  vec2 here = place + d.x * to + d.y * side;
  vec2 clip = (here - view.xy) / view.zw * 2. - 1.;
  gl_Position = vec4(clip.x, -clip.y, -(depth + rise * length(d)) / 1200., 1.);
}`
const FLAT_FRAG = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D paint;
uniform float strength;
out vec4 color;
void main() {
  vec4 c = texture(paint, uv);
  if (c.a * strength < .3) discard;
  float edge = clamp((c.a - .5) / max(fwidth(c.a), .001) + .5, 0., 1.) * strength;
  color = vec4(c.rgb / c.a * edge, edge);
}`

const ease = (x) => {
  const t = Math.min(1, Math.max(0, x))
  return t * t * t * (t * (t * 6 - 15) + 10)
}

/** `pictures` are the loaded images: four petals, then the cup, then the column. Null if it can't be drawn here. */
export function createBloom(canvas, pictures) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true })
  if (!gl) return null
  const program = (vert, frag) => {
    const made = gl.createProgram()
    for (const [kind, text] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(kind)
      gl.shaderSource(s, text)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
      gl.attachShader(made, s)
    }
    gl.bindAttribLocation(made, 0, 'at')
    gl.linkProgram(made)
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(made))
    const seen = {}
    return { made, u: (name) => (seen[name] ??= gl.getUniformLocation(made, name)) }
  }
  let petal
  let flat
  try {
    petal = program(VERT, FRAG)
    flat = program(FLAT_VERT, FLAT_FRAG)
  } catch (e) {
    if (!gl.isContextLost()) console.warn('The hibiscus opens without its animation:', e.message)
    return null
  }

  /** A sheet of small triangles; `x` and `y` give the range it runs over. */
  const sheet = (nx, ny, y0) => {
    const points = []
    const order = []
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) points.push(i / nx, y0 + ((1 - y0) * j) / ny)
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < ny; j++) {
        const a = i * (ny + 1) + j
        order.push(a, a + 1, a + ny + 1, a + 1, a + ny + 2, a + ny + 1)
      }
    }
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW)
    return { vao, count: order.length }
  }
  const curved = sheet(56, 44, -1)
  const plain = sheet(1, 1, 0)

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  const skins = pictures.map((pic) => {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return t
  })
  const [fx, fy, fw, fh] = FRAME
  const view = [fx - fw * MARGIN, fy - fh * MARGIN, fw * (1 + 2 * MARGIN), fh * (1 + 2 * MARGIN)]
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  /** Lean a flat piece: `root` stays with `place`, its own direction `was` turns to `now`, stretched by `long`. */
  const lean = (skin, { root, place, was, now, long, depth, rise = 0, strength = 1 }) => {
    const [cw, sw, cn, sn] = [Math.cos(was), Math.sin(was), Math.cos(now), Math.sin(now)]
    // Split along and across the piece, stretch the first, and put both back together turned.
    gl.uniform2f(flat.u('to'), cw * long * cn + sw * sn, cw * long * sn - sw * cn)
    gl.uniform2f(flat.u('side'), sw * long * cn - cw * sn, sw * long * sn + cw * cn)
    gl.uniform2f(flat.u('root'), ...root)
    gl.uniform2f(flat.u('place'), ...place)
    gl.uniform1f(flat.u('depth'), depth)
    gl.uniform1f(flat.u('rise'), rise)
    gl.uniform1f(flat.u('strength'), strength)
    gl.bindTexture(gl.TEXTURE_2D, skin)
    gl.drawElements(gl.TRIANGLES, plain.count, gl.UNSIGNED_SHORT, 0)
  }

  const draw = (p) => {
    const k = Math.min(2, window.devicePixelRatio || 1)
    const [w, h] = [Math.round(canvas.clientWidth * k), Math.round(canvas.clientHeight * k)]
    if (w && h && (canvas.width !== w || canvas.height !== h)) Object.assign(canvas, { width: w, height: h })
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    gl.useProgram(petal.made)
    gl.bindVertexArray(curved.vao)
    gl.uniform4f(petal.u('view'), ...view)
    gl.uniform1f(petal.u('p'), p)
    PETALS.forEach((s, i) => {
      gl.uniform1f(petal.u('middle'), s.turn * DEG)
      gl.uniform1f(petal.u('half_'), s.half * DEG)
      gl.uniform1f(petal.u('long_'), s.long)
      gl.uniform1f(petal.u('wait'), s.wait)
      gl.uniform1f(petal.u('over'), s.over)
      gl.bindTexture(gl.TEXTURE_2D, skins[i])
      gl.drawElements(gl.TRIANGLES, curved.count, gl.UNSIGNED_SHORT, 0)
    })

    gl.useProgram(flat.made)
    gl.bindVertexArray(plain.vao)
    gl.uniform4f(flat.u('view'), ...view)
    const face = ease((p - 0.06) / 0.94)
    if (p < 0.9) {
      const up = -107.2 * DEG
      lean(skins[4], { root: [812, 1492], place: [812, 1492], was: up, now: up, long: 1 - 0.55 * face, depth: 74 - 120 * face, strength: 1 - ease((p - 0.66) / 0.22) })
    }
    if (p > 0.2) {
      // While the flower is still a trumpet the foot of the column stays down inside it, out of sight.
      const go = ease((p - 0.3) / 0.62)
      const rest = Math.atan2(-410, -612)
      lean(skins[5], {
        root: [645, 1123], was: rest, now: -107.2 * DEG + (rest + 107.2 * DEG) * face, long: 0.62 + 0.38 * face,
        place: [739 + (645 - 739) * go - 45 * (1 - face), 1257 + (1123 - 1257) * go - 145 * (1 - face)], depth: 12 * face - 120 * (1 - face), rise: 0.55 * Math.max(0, Math.sin(Math.PI * face)) ** 0.8 * face,
        strength: ease((p - 0.2) / 0.1),
      })
    }
  }
  return { draw, lost: () => gl.isContextLost() }
}
