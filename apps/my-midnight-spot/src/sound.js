// Mono grains are baked once on opt-in. No network, worklets or per-spark audio nodes.
const rate = 24000
const lengths = {
  jet: 0.53,
  fan: 0.39,
  rise: 0.85,
  shell: 2.35,
  ring: 1.55,
  crackle: 1.35,
  willow: 1.75,
}
export function sample(kind) {
  const out = new Float32Array(Math.ceil(rate * lengths[kind]))
  let seed = 32489
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const boom = kind === 'shell' || kind === 'ring' || kind === 'crackle'
  const fizz = kind === 'willow' || kind === 'crackle'
  const whistle = kind === 'rise' || kind === 'jet'
  let low = 0,
    mid = 0,
    phase = 0,
    pop = 0
  for (let i = 0; i < out.length; i++) {
    const t = i / rate,
      u = i / out.length
    const noise = rand() * 2 - 1
    low += 0.038 * (noise - low)
    mid += 0.33 * (noise - mid)
    const hiss = noise - mid
    const attack = Math.min(1, t * 1300)
    const snap = noise * Math.exp(-95 * t)
    let value
    if (boom) {
      const drop = kind === 'shell' ? 53 : kind === 'ring' ? 87 : 123
      phase += ((drop + 104 * Math.exp(-32 * t)) * 2 * Math.PI) / rate
      value =
        0.84 * snap +
        (0.46 * Math.sin(phase) + 2.5 * low) * Math.exp(-8 * t) +
        (0.41 * mid + 1.18 * low) * Math.exp(-2.25 * t)
      if (kind === 'ring') value += 0.24 * hiss * Math.exp(-10 * t)
    } else {
      phase += (2 * Math.PI * (kind === 'rise' ? 740 + 710 * u : 1270 - 520 * u)) / rate
      value = 0.44 * snap + (0.72 * mid + 0.32 * hiss) * Math.exp(-3 * u)
      if (whistle) value += 0.092 * Math.sin(phase) * Math.sin(Math.PI * u)
    }
    if (fizz) {
      if (rand() < 0.0035) pop = rand() ** 2
      value += pop * hiss * Math.sin(Math.PI * u) * 0.91
      pop *= 0.986
    }
    out[i] = value * attack * Math.min(1, 30 * (1 - u))
  }
  // Two diffuse returns from the surrounding blocks.
  for (let i = out.length - 1; i >= 0; i--) {
    out[i] += 0.25 * (out[i - 3331] || 0) + 0.13 * (out[i - 6307] || 0)
  }
  return out
}

// Merge synchronised mounts into one acoustic centre. Keep the actual cue
// reference so arranging a new playlist also retimes the sound.
export function voices(cues) {
  const groups = new Map()
  for (const cue of cues) {
    const key = cue.original.toFixed(3) + cue.sound
    if (!groups.has(key)) groups.set(key, { cue, x: 0, y: 0, z: 0, n: 0 })
    const g = groups.get(key),
      r = cue.rays[0]
    g.x += r.x
    g.y += r.y
    g.z += r.z
    g.n++
  }
  return [...groups.values()].map(({ cue, x, y, z, n }, i) => ({
    cue,
    x: x / n,
    y: y / n,
    z: z / n,
    pitch: 0.89 + 0.22 * ((i * 0.618) % 1),
    power: { jet: 0.51, fan: 0.37, willow: 0.54, rise: 0.88, ring: 0.84, crackle: 0.64, shell: 1 }[
      cue.sound
    ],
  }))
}
export function acoustics(event, position) {
  const metres = 5 * Math.hypot(event.x - position.x, event.y - position.y, event.z - position.z)
  return {
    delay: metres / 343,
    gain: 1 / Math.sqrt(1 + (metres / 390) ** 2),
    frequency: 11000 / (1 + metres / 570),
  }
}

export function mixer(ctx, mobile, destination = ctx.destination) {
  const bank = {}
  for (const kind in lengths) {
    const pcm = sample(kind)
    const buffer = ctx.createBuffer(1, pcm.length, rate)
    buffer.copyToChannel(pcm, 0)
    bank[kind] = buffer
  }
  const volume = ctx.createGain(),
    limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -13
  limiter.ratio.value = 8
  limiter.knee.value = 8
  limiter.attack.value = 0.002
  limiter.release.value = 0.18
  volume.connect(limiter).connect(destination)
  const playing = new Set()
  function stop(now = ctx.currentTime) {
    for (const v of playing) {
      v.gain.gain.setTargetAtTime(0, now, 0.006)
      v.source.stop(now + 0.03)
    }
    playing.clear()
  }
  function play(event, space, now = ctx.currentTime) {
    for (const v of playing) if (v.end <= now) playing.delete(v)
    // Leave room for a shell to break above a dense fan.
    const reserved = event.cue.sound === 'fan' ? 2 : 0
    if (playing.size >= (mobile ? 10 : 18) - reserved) return
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      filter = ctx.createBiquadFilter()
    source.buffer = bank[event.cue.sound]
    source.playbackRate.value = event.pitch
    gain.gain.value = space.gain * event.power
    filter.frequency.value = space.frequency
    source.connect(filter).connect(gain).connect(volume)
    source.start(now)
    const v = { source, gain, end: now + source.buffer.duration / event.pitch }
    playing.add(v)
    source.onended = () => playing.delete(v)
  }
  return { play, stop, volume: volume.gain }
}

// A wave stays in flight across loop boundaries. Test against the current
// camera on each frame so a moving listener can intercept it sooner or later.
export function waves(cues) {
  const events = voices(cues),
    pending = []
  function advance(from, to, dt, position, hear) {
    for (const wave of pending) wave.age += dt
    for (const event of events) {
      const t = event.cue.time
      if (t >= from && t < to) pending.push({ event, age: to - t })
    }
    for (let i = pending.length - 1; i >= 0; i--) {
      const wave = pending[i],
        space = acoustics(wave.event, position)
      if (wave.age >= space.delay) {
        hear(wave.event, space)
        pending.splice(i, 1)
      }
    }
  }
  return {
    advance,
    clear: () => (pending.length = 0),
    get pending() {
      return pending.length
    },
  }
}
