import * as T from 'three'
import { patterns, travel, fall } from './patterns.js'
// Each cue owns a seed. Lower particle counts preserve the first rays of every cue.
export function fireworks(scene, mobile, score, floor = -Infinity) {
  const cues = []
  function cue(time, tint, count, life, trail, spread, sample, glitter = false, sound = 'shell') {
    let seed = 2311 + cues.length
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const rays = []
    for (let i = 0; i < Math.ceil(count * (mobile ? 0.35 : 1)); i++) {
      const [x, y, z, vx, vy, vz] = sample(rand)
      rays.push({
        x,
        y,
        z,
        vx,
        vy,
        vz,
        delay: rand() * spread,
        life: life * (0.72 + 0.28 * rand()),
        color: new T.Color(rand() < 0.15 ? 0xfff2db : tint),
      })
    }
    cues.push({
      sound,
      tint,
      glitter,
      time,
      original: time,
      count,
      life: life + spread,
      trail,
      rays,
    })
  }
  score(patterns(cue))
  const steps = mobile ? 3 : 5
  const cap = Math.max(
    ...cues.map(({ time }) =>
      cues.reduce((n, c) => n + (c.time <= time && c.time + c.life >= time ? c.rays.length : 0), 0),
    ),
  )
  function layer(head) {
    const g = new T.BufferGeometry()
    const size = cap * (head ? 1 : steps * 2) * 3
    const attr = () => new T.BufferAttribute(new Float32Array(size), 3).setUsage(T.DynamicDrawUsage)
    const pos = attr(),
      rgb = attr()
    g.setAttribute('position', pos)
    g.setAttribute('color', rgb)
    const opts = {
      vertexColors: true,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }
    const obj = head
      ? new T.Points(
          g,
          new T.PointsMaterial({
            ...opts,
            size: 2.65,
            onBeforeCompile(shader) {
              shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                '#include <color_fragment>\n diffuseColor.a *= exp(-19. * dot(gl_PointCoord-.5, gl_PointCoord-.5));',
              )
            },
          }),
        )
      : new T.LineSegments(g, new T.LineBasicMaterial(opts))
    obj.frustumCulled = false
    scene.add(obj)
    return {
      pos,
      rgb,
      finish(n) {
        g.setDrawRange(0, n)
        obj.visible = n > 0
        for (const a of [pos, rgb]) {
          a.clearUpdateRanges()
          if (n) a.addUpdateRange(0, n * 3)
          a.needsUpdate = true
        }
      },
    }
  }
  const streak = layer(false),
    head = layer(true)
  let fadeAt = Infinity
  let outgoing = [],
    ageOfCut = 0
  function render(time, seconds = 0) {
    ageOfCut += seconds
    if (ageOfCut >= 0.36) outgoing.length = 0
    const blend = outgoing.length ? ageOfCut / 0.36 : 1
    const gain = Math.max(0, Math.min(1, (fadeAt - time) / 0.42))
    // Split the existing particle budget across both sides of a dissolve.
    // Thin rays evenly, instead of dropping the end of the outgoing pattern.
    let candidates = 0
    if (outgoing.length) {
      for (const cue of cues)
        if (time >= cue.time && time <= cue.time + cue.life) candidates += cue.rays.length
      for (const cue of outgoing) candidates += cue.rays.length
    }
    const thinning = candidates > cap
    let carry = 0
    let n = 0,
      m = 0,
      light = 0
    for (let i = 0; i < cues.length + outgoing.length; i++) {
      const old = i >= cues.length
      if (i === cues.length) carry = 0
      const cue = old ? outgoing[i - cues.length] : cues[i]
      const dt = old ? cue.elapsed + ageOfCut : time - cue.time
      const intensity = old ? 1 - blend : gain * blend
      if (dt < 0 || dt > cue.life || !intensity) continue
      light +=
        intensity * Math.min(0.8, cue.count / 200) * Math.min(1, dt * 18) * Math.exp(-3.4 * dt)
      for (const ray of cue.rays) {
        const age = dt - ray.delay
        if (age < 0 || age >= ray.life || (old && ray.delay > cue.elapsed)) continue
        if (thinning) {
          carry += old ? 1 - blend : blend
          if (carry < 1) continue
          carry--
        }
        if (m >= cap) break
        const sparkle = cue.glitter
          ? 0.08 + 2.6 * (0.5 + 0.5 * Math.sin(age * (10 + ray.life * 2) + ray.vx * 29)) ** 4
          : 1
        const power =
          (thinning ? Math.sqrt(intensity) : intensity) *
          sparkle *
          (1 - age / ray.life) ** (cue.glitter ? 0.82 : 1.3)
        const { r, g, b } = ray.color
        for (let j = 0; j <= steps; j++) {
          const a = Math.max(0, age - (j * cue.trail) / steps)
          const distance = travel(a)
          const x = ray.x + ray.vx * distance,
            y = ray.y + ray.vy * distance - fall(a),
            z = ray.z + ray.vz * distance
          const f = y < floor ? 0 : power * (1 - j / steps) ** 2
          if (!j) {
            head.pos.setXYZ(m, x, y, z)
            head.rgb.setXYZ(m++, r * f, g * f, b * f)
          }
          for (let k = 0; k < (j && j < steps ? 2 : 1); k++) {
            streak.pos.setXYZ(n, x, y, z)
            streak.rgb.setXYZ(n++, r * f, g * f, b * f)
          }
        }
      }
    }
    render.trace.count = m
    render.trace.version++
    streak.finish(n)
    head.finish(m)
    return Math.min(1, light)
  }
  // Reuse existing rays and buffer space. During fast scrubs keep just one tail.
  render.clearBridge = () => {
    outgoing.length = 0
  }
  render.bridge = (time) => {
    if (outgoing.length && ageOfCut < 0.18) return
    outgoing.length = 0
    ageOfCut = 0
    for (const cue of cues) {
      const elapsed = time - cue.time
      if (elapsed >= 0 && elapsed < cue.life) outgoing.push({ ...cue, elapsed })
    }
  }
  // Shift launch times, not the simulation clock. Sparks keep falling across cuts.
  render.arrange = (chapters, offsets, end) => {
    fadeAt = end
    for (const cue of cues) {
      const id = chapters.findLastIndex(([start]) => start <= cue.original)
      cue.time = cue.original + (offsets[id] - chapters[id][0])
    }
  }
  render.trace = { version: 0, pos: streak.pos.array, rgb: streak.rgb.array, count: 0, steps }
  render.cues = cues
  return render
}
