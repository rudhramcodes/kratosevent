// The New Year show's sound, made in the browser (only the scratch is a recording), and the times the lights share with it.
export const BEAT = 60 / 128
export const LAMPS = [0.35, 0.85] // the left corner's spotlight strikes, then the right one's
export const DROP = 2 // the spots lock on the ticket, it opens, and the beat starts
export const CONFETTI = DROP + BEAT * 4
export const END = DROP + BEAT * 15 // the show starts to fade
export const FADE = 10 - END // gone at ten seconds

const LEVEL = 0.48
let ctx = null

export const audioReady = () => ctx?.state === 'running'

const SAFARI = 'ongesturestart' in window
// Android opens the sound only as a finger lifts, never while it scrolls or scratches, so there the ticket asks for a tap first.
export const tapOpensSound = () => 'AudioContext' in window && !SAFARI && matchMedia('(pointer: coarse)').matches

// Browsers only allow sound once the page is touched, so every touch asks until it plays, and again if a call stops it.
// Android opens it as the finger lifts from a tap or a scratch. iPhones refuse resume() for scrolling and scratching, but
// as the finger comes down they do let an <audio> play and a context be suspended, which frees it to resume (measured on
// one). The silent <audio> should also keep the sound on with the ringer switch off, so there it loops while the page is open.
// onOpen: called when the sound is on.
export function unlockOnTouch(onOpen) {
  const AC = window.AudioContext ?? window.webkitAudioContext
  if (!AC) return
  if (navigator.audioSession) navigator.audioSession.type = 'playback'
  if (!ctx) { ctx = new AC(); readyCoin() }
  const opened = () => { if (audioReady()) onOpen() }
  opened()
  ctx.addEventListener('statechange', opened)
  const silence = SAFARI ? Object.assign(new Audio('/audio/silence.mp3'), { loop: true }) : null
  const unlock = () => {
    if (!audioReady()) ctx.suspend().then(() => ctx.resume()).catch(() => {})
    if (silence?.paused) silence.play().catch(() => {})
  }
  const leave = () => { if (document.hidden) silence?.pause() }
  const types = ['touchstart', 'touchend', 'mousedown', 'click', 'keydown']
  types.forEach((t) => addEventListener(t, unlock, { capture: true, passive: true }))
  document.addEventListener('visibilitychange', leave)
  return () => {
    ctx.removeEventListener('statechange', opened)
    types.forEach((t) => removeEventListener(t, unlock, true))
    document.removeEventListener('visibilitychange', leave)
    silence?.pause()
  }
}

function noiseBuffer(ac, seconds, shape = () => 1) {
  const buf = ac.createBuffer(2, ac.sampleRate * seconds, ac.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length)
  }
  return buf
}

// The coin on the foil: a recording of real scratching with its own strokes evened out, so the only rhythm is the hand's.
// It loops all the time and is only let through while the hand moves.
// The file has a little of the loop's other end before and after it, so the padding mp3 adds is never heard.
const LOOP = { loop: true, loopStart: 0.1, loopEnd: 3.425 }
let coin = null
let tape = null
// Fetched with the page, so the first scratch is heard too.
async function readyCoin() {
  try {
    const file = await fetch('/audio/scratch.mp3', { priority: 'low' })
    const buffer = await ctx.decodeAudioData(await file.arrayBuffer())
    coin = new GainNode(ctx, { gain: 0 })
    tape = new AudioBufferSourceNode(ctx, { buffer, ...LOOP })
    tape.connect(coin).connect(ctx.destination)
    tape.start(0, LOOP.loopStart)
  } catch { /* no recording: scratching is silent, the show still plays */ }
}
// Call it on every move of the hand, with the speed in px per ms. Slow is low and quiet, quick is bright and loud, and a
// hand that stops or turns back is silent for that moment.
export function scratchSound(speed) {
  if (!coin || !audioReady()) return
  const t = ctx.currentTime
  const force = Math.min(speed / 2.5, 1) ** 0.6
  tape.playbackRate.setTargetAtTime(0.55 + force * 0.75, t, 0.02)
  coin.gain.cancelScheduledValues(t)
  coin.gain.setTargetAtTime(force * 1.1, t, 0.012)
  coin.gain.setTargetAtTime(0, t + 0.05, 0.025)
}

// Schedules the whole piece on `ac` into `out`, from time t0. Works on an offline context too.
export function score(ac, out, t0) {
  const at = (t) => t0 + t
  const noise = noiseBuffer(ac, 2)
  // The hall: everything sent to `wet` echoes like a big open ground.
  const hall = new ConvolverNode(ac, { buffer: noiseBuffer(ac, 2.4, (x) => (1 - x) ** 3) })
  const wet = new GainNode(ac, { gain: 0.35 })
  wet.connect(hall).connect(out)

  // One sound: source -> filter -> its own volume curve, given as [time, level] points.
  const play = (src, filter, points, send = false) => {
    const g = new GainNode(ac, { gain: 0 })
    points.forEach(([t, v], i) => (i ? g.gain.linearRampToValueAtTime(v, at(t)) : g.gain.setValueAtTime(v, at(t))))
    if (filter) src.connect(filter).connect(g)
    else src.connect(g)
    g.connect(out)
    if (send) g.connect(wet)
    src.start(at(points[0][0]))
    src.stop(at(points.at(-1)[0]) + 0.05)
  }
  const hiss = () => new AudioBufferSourceNode(ac, { buffer: noise, loop: true, playbackRate: 0.9 + Math.random() * 0.2 })
  const filter = (type, frequency, Q = 0.7) => new BiquadFilterNode(ac, { type, frequency, Q })
  const boom = (t, from, to, len, level) => {
    const o = new OscillatorNode(ac, { frequency: from })
    o.frequency.setValueAtTime(from, at(t))
    o.frequency.exponentialRampToValueAtTime(to, at(t + len * 0.5))
    play(o, null, [[t, 0], [t + 0.004, level], [t + len, 0]], len > 0.5)
  }

  // The crowd: a murmur in the dark, a roar on the drop, then cheering to the end.
  const roar = [[0, 0], [0.5, 0.05], [DROP - 0.4, 0.1], [DROP + 0.15, 0.34], [DROP + 1.4, 0.2], [CONFETTI + 0.2, 0.32], [CONFETTI + 2, 0.2], [END, 0.22], [END + 1.2, 0]]
  play(hiss(), filter('bandpass', 850, 0.8), roar, true)
  play(hiss(), filter('bandpass', 2100, 0.9), roar.map(([t, v]) => [t, v * 0.45]))
  // Single voices whooping over it.
  for (let i = 0; i < 26; i++) {
    const t = DROP - 0.15 + (i < 14 ? Math.random() * 0.7 : 1 + Math.random() * 5.4)
    const f = 280 + Math.random() * 380
    const o = new OscillatorNode(ac, { type: 'sawtooth', frequency: f })
    o.frequency.setValueAtTime(f, at(t))
    o.frequency.linearRampToValueAtTime(f * (1.35 + Math.random() * 0.4), at(t + 0.22))
    o.frequency.linearRampToValueAtTime(f * 1.05, at(t + 0.75))
    play(o, filter('bandpass', 900 + Math.random() * 700, 3), [[t, 0], [t + 0.12, 0.05], [t + 0.45, 0.035], [t + 0.8, 0]], true)
  }

  // Each lamp: a heavy switch and a hit.
  for (const t of LAMPS) {
    boom(t, 130, 42, 0.7, 0.8)
    play(hiss(), filter('highpass', 2500), [[t, 0.22], [t + 0.05, 0]], true)
  }
  // The fog machines on both sides.
  play(hiss(), filter('highpass', 3200), [[0.95, 0], [1.05, 0.13], [1.7, 0.08], [2.4, 0]])
  // The confetti cannons, twice.
  for (const t of [CONFETTI, CONFETTI + BEAT * 4]) {
    boom(t, 220, 50, 0.4, 0.7)
    play(hiss(), filter('bandpass', 1200, 0.5), [[t, 0.75], [t + 0.07, 0.25], [t + 0.5, 0]], true)
  }
  // The rise into the drop.
  const sweep = filter('bandpass', 300, 1.2)
  sweep.frequency.setValueAtTime(300, at(LAMPS[0]))
  sweep.frequency.exponentialRampToValueAtTime(7000, at(DROP))
  play(hiss(), sweep, [[LAMPS[0], 0], [DROP - 0.06, 0.34], [DROP, 0]], true)

  // The drop: a sub boom and a long crash.
  boom(DROP, 150, 32, 1.5, 1)
  play(hiss(), filter('highpass', 4500), [[DROP, 0.4], [DROP + 0.3, 0.15], [DROP + 2.2, 0]], true)

  // The band: kick on every beat, clap on two and four, hats between, and big chords (Am F C G) that duck under the kick.
  const CHORDS = [[57, 60, 64, 69], [53, 60, 65, 69], [55, 60, 64, 72], [55, 59, 62, 71]]
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)
  for (let b = 0; b < 16; b++) {
    const t = DROP + b * BEAT
    if (b) boom(t, 160, 45, 0.32, 0.85)
    if (b % 2) play(hiss(), filter('bandpass', 1700, 0.8), [[t, 0.5], [t + 0.03, 0.25], [t + 0.16, 0]], true)
    for (const h of [0.25, 0.5, 0.75]) play(hiss(), filter('highpass', 8000), [[t + h * BEAT, h === 0.5 ? 0.16 : 0.06], [t + h * BEAT + 0.05, 0]])
    const chord = CHORDS[(b >> 1) % 4]
    for (const n of chord) {
      for (const detune of [-9, 8]) {
        const o = new OscillatorNode(ac, { type: 'sawtooth', frequency: hz(n), detune })
        play(o, filter('lowpass', 1500 + b * 130), [[t, 0.004], [t + BEAT * 0.45, 0.05], [t + BEAT * 0.98, 0.03], [t + BEAT, 0]], true)
      }
    }
    for (const h of [0.5, 0.75]) {
      const o = new OscillatorNode(ac, { type: 'triangle', frequency: hz(chord[0] - 24) })
      play(o, null, [[t + h * BEAT, 0], [t + h * BEAT + 0.01, 0.42], [t + (h + 0.23) * BEAT, 0]])
    }
  }
}

// The way out of the piece: a limiter, so the stacked sounds never crackle.
export function output(ac) {
  const master = new GainNode(ac, { gain: LEVEL })
  master.connect(new DynamicsCompressorNode(ac, { threshold: -10, ratio: 12, attack: 0.003, release: 0.15 })).connect(ac.destination)
  return master
}

// Plays it now. If the browser has not allowed sound, the show simply runs silent.
export function playConcert() {
  if (!ctx) return { stop() {} }
  const ac = ctx
  const master = output(ac)
  score(ac, master, ac.currentTime + 0.02)
  return {
    stop: (fade = 0.9) => {
      master.gain.setTargetAtTime(0, ac.currentTime, fade / 4)
      setTimeout(() => master.disconnect(), fade * 1000 + 100)
    },
  }
}
