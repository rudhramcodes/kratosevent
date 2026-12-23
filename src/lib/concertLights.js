import { BEAT, CONFETTI, DROP, LAMPS } from './concertSound'

// The New Year show's picture, drawn over the page as it stands: the page dims, spotlights in the two top corners swing
// onto the ticket, fog rolls in from the sides, and confetti follows. Everything moves by the same clock as the sound.
const f = (n) => n.toFixed(4)
const FRAG = `
precision highp float;
uniform vec2 R;
uniform float T;
uniform vec4 F; // the ticket's poster: its centre, and half its width and height
uniform vec4 G; // the whole ticket, the same way
const float DROP = ${f(DROP)};
const float BEAT = ${f(BEAT)};

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), u = fract(p); u = u * u * (3. - 2. * u);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= .5; }
  return v;
}
// A cone of light from s along dir: a clear edge like a follow spot, a soft halo round it, thinning as it travels.
float beam(vec2 p, vec2 s, vec2 dir, float spread) {
  vec2 d = p - s;
  float along = dot(d, dir), w = .012 + max(along, 0.) * spread, x = abs(dir.x * d.y - dir.y * d.x) / w;
  return smoothstep(0., .02, along) * (smoothstep(1.1, .5, x) * .75 + exp(-x * x) * .35) / (1. + along * 1.5);
}

void main() {
  vec2 p = (gl_FragCoord.xy - .5 * R) / R.y;
  float ax = .5 * R.x / R.y;
  float D = T - DROP, live = step(0., D);
  float hit = live * exp(-4.5 * fract(D / BEAT)); // the kick, 1 on each beat
  float lock = smoothstep(DROP - .9, DROP, T);    // the spots have found the ticket
  float room = mix(.6, 1., smoothstep(.2, .75, ax)); // on a phone the lamps stand closer and add up
  vec3 gold = vec3(1., .66, .2), red = vec3(1., .2, .16), blue = vec3(.25, .5, 1.), white = vec3(1., .91, .76);

  float drift = fbm(p * 2.2 + vec2(T * .15, -T * .08));
  float haze = .35 + 1.3 * drift * drift;
  vec3 light = vec3(0.);
  float pool = 0.;
  vec2 q = abs(p - F.xy) / F.zw;
  float card = smoothstep(1.06, .96, max(q.x, q.y));         // 1 on the poster: the coloured beams stay off the photo

  for (int i = 0; i < 2; i++) {
    float k = i == 0 ? -1. : 1., t0 = i == 0 ? ${f(LAMPS[0])} : ${f(LAMPS[1])};
    float on = step(t0, T) * (1. + 1.4 * exp(-6. * (T - t0)));
    vec2 s = vec2(k * (ax + .01), .515);

    // The follow spot: it searches, then locks on the poster and widens to cover it.
    vec2 aim = F.xy + vec2(sin(T * 2.6 + k * 1.4) * ax * .75, cos(T * 2.1 + k) * .22) * (1. - lock);
    vec2 r = mix(vec2(.13), F.zw * 1.22, lock);
    vec2 to = aim - s;
    light += white * on * room * beam(p, s, normalize(to), min(r.x, r.y) * .8 / length(to)) * haze * (.62 + .3 * hit);
    pool = max(pool, min(on, 1.) * smoothstep(1.2, .8, length((p - aim) / r)));

    // Two coloured beams on each side join on the drop and sweep the page.
    for (int j = 0; j < 2; j++) {
      float n = float(j), a = -1.5708 - k * (.35 + n * .42 + .32 * sin(D * (1.5 + n * .5) + n * 2.));
      float turn = mod(floor(max(D, 0.) / (BEAT * 4.)) + n + float(i), 3.);
      vec3 c = turn < .5 ? gold : turn < 1.5 ? red : blue;
      light += c * live * room * (1. - .85 * card) * beam(p, s, vec2(cos(a), sin(a)), .06) * haze * (.6 + .6 * hit);
    }
    float glow = length(p - s);
    light += white * on * .0022 / (glow * glow + .003);
  }

  // Fog from the left and the right: it pours in low, billows, and meets in the middle.
  float into = (ax - abs(p.x)) / ax;                        // 0 at the sides, 1 in the middle
  float reach = 1.6 * smoothstep(.7, 4.2, T);
  float roll = fbm(vec2(abs(p.x) * 2.6 + T * .5, p.y * 3.6 - T * .16) + drift * 2.2);
  float fog = smoothstep(.0, .55, reach - into + (roll - .5) * .7) * smoothstep(.36, .66, roll + .26 * smoothstep(.2, -.5, p.y) + .1 * (1. - into));
  fog *= smoothstep(.42, -.38, p.y + into * .22);
  vec2 g = abs(p - G.xy) - G.zw;
  float ticket = smoothstep(.05, -.04, max(g.x, g.y)) * lock;
  fog *= 1. - .72 * ticket;                                 // thinner over the ticket, and the light softer, so it reads
  light = mix(light, light / (1. + light * 2.2), ticket);
  fog = min(fog, .92);
  vec3 fogLit = vec3(.62, .58, .6) * (.55 + .75 * roll) + light * .7 + mix(red, gold, .5 + .5 * sin(p.x * 3. + T)) * live * (.1 + .14 * hit);

  float dim = (.7 - .22 * smoothstep(DROP + 1.5, DROP + 3.5, T)) * (1. - .55 * ticket) * smoothstep(0., .5, T) * (1. - .92 * pool);
  light += white * pool * lock * .1 * hit + white * live * exp(-5. * D) * .3;
  light += (hash(gl_FragCoord.xy + T) - .5) / 160.;         // a grain, so the soft edges do not band
  // Premultiplied: light is added to the page, while the dimming and the fog cover it.
  gl_FragColor = vec4(light * (1. - fog * .5) + fogLit * fog * .8, 1. - (1. - dim) * (1. - fog * .8));
}`

// Returns draw(time, poster, ticket), the last two being their places on the canvas; or null where WebGL is not available.
export function concertLights(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null }
    gl.attachShader(program, s)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(program, 'a')
  gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  const [R, T, F, G] = ['R', 'T', 'F', 'G'].map((n) => gl.getUniformLocation(program, n))

  // Light and fog are soft, so a fixed budget of pixels is enough. A device that still drops frames gets fewer.
  let budget = 600000
  let frames = 0
  let since = 0
  return (time, poster, ticket) => {
    if (++frames === 10) since = performance.now()
    if (frames === 40 && performance.now() - since > 30 * 28) budget /= 2.5
    const { clientWidth: cw, clientHeight: ch } = canvas
    const scale = Math.min(devicePixelRatio, Math.sqrt(budget / (cw * ch)))
    const w = Math.round(cw * scale)
    const h = Math.round(ch * scale)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h) }
    gl.uniform2f(R, w, h)
    gl.uniform1f(T, time)
    for (const [u, b] of [[F, poster], [G, ticket]]) gl.uniform4f(u, (b.left + b.width / 2 - cw / 2) / ch, (ch / 2 - b.top - b.height / 2) / ch, b.width / 2 / ch, b.height / 2 / ch)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

const PAPER = ['#eab550', '#fff8ec', '#e2452f', '#f3d38a']

// Paper shot up from both sides, twice, then fluttering down. Each piece's place is worked out from the time alone.
export function confetti(canvas) {
  const ctx = canvas.getContext('2d')
  const rnd = (a, b) => a + Math.random() * (b - a)
  const pieces = Array.from({ length: 260 }, (_, i) => ({
    side: i % 2, at: CONFETTI + (i % 4 > 1 ? BEAT * 4 : 0) + rnd(0, 0.12), vx: rnd(0.15, 2.1), vy: rnd(-3.4, -1.3), fall: rnd(0.13, 0.26),
    size: rnd(8, 18), long: rnd(0.45, 1), spin: rnd(-5, 5), flip: rnd(5, 11), sway: rnd(0, 7), color: PAPER[(i >> 2) % PAPER.length],
  }))
  return (time) => {
    const { clientWidth: w, clientHeight: h } = canvas
    const dpr = Math.min(devicePixelRatio, 2)
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr) }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    for (const c of pieces) {
      const t = time - c.at
      if (t < 0) continue
      const gone = (1 - Math.exp(-2.6 * t)) / 2.6 // the air slows the shot down
      const x = c.vx * Math.min(w, h * 1.2) * gone + Math.sin(t * 2 + c.sway) * 14 * Math.min(t, 1)
      const y = h * (0.88 + c.fall * t + (c.vy - c.fall) * gone)
      if (y > h + 20) continue
      ctx.save()
      ctx.translate(c.side ? w - x : x, y)
      ctx.rotate(c.sway + c.spin * t)
      const turn = Math.cos(c.flip * t + c.sway)
      ctx.scale(1, Math.max(Math.abs(turn), 0.08))
      ctx.globalAlpha = turn > 0 ? 1 : 0.72 // the paper's shaded back
      ctx.fillStyle = c.color
      ctx.fillRect(-c.size / 2, (-c.size * c.long) / 2, c.size, c.size * c.long)
      ctx.restore()
    }
  }
}
