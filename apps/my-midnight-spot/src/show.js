import * as T from 'three'

export const duration = 20
const gold = 0xffb343,
  white = 0xfff2ce,
  blue = 0x58cfff,
  red = 0xff4359

// Each cue owns a seed. Lower particle counts preserve the first rays of every cue.
export function fireworks(scene, mobile) {
  const cues = []
  function cue(time, tint, count, life, trail, spread, sample) {
    let seed = 2311 + cues.length
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const rays = []
    for (let i = 0; i < Math.ceil(count * (mobile ? 0.48 : 1)); i++) {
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
        color: new T.Color(rand() < 0.15 ? white : tint),
      })
    }
    cues.push({ time, life: life + spread, trail, rays })
  }
  function jet(time, level, side, tint, willow = false) {
    const a = (side * Math.PI) / 2 + Math.PI / 4
    cue(
      time,
      tint,
      willow ? 22 : 14,
      willow ? 2.8 : 1.22,
      willow ? 0.83 : 0.31,
      willow ? 0.32 : 0.13,
      (r) => {
        const angle = a + (r() - 0.5) * 0.66
        const speed = (willow ? 10 : 18) + r() * 15
        return [
          9.2 * Math.cos(a),
          30.4 + level * 7.4,
          9.2 * Math.sin(a),
          Math.cos(angle) * speed,
          (willow ? 3 : 14) + r() * 13,
          Math.sin(angle) * speed,
        ]
      },
    )
  }
  function bloom(time, x, y, z, tint, ring = false) {
    cue(time, tint, ring ? 90 : 165, 2.14, 0.45, 0.055, (r) => {
      const a = r() * Math.PI * 2,
        b = ring ? 0 : r() * 2 - 1
      const speed = ring ? 24 + r() * 2 : 16 + r() * 17
      const radial = speed * Math.sqrt(1 - b * b)
      return [
        x,
        y,
        z,
        radial * Math.cos(a),
        ring ? 6 + 10 * Math.sin(a) : b * speed + 5,
        radial * Math.sin(a),
      ]
    })
  }
  for (let i = 0; i < 8; i++)
    for (let s = 0; s < 4; s++) {
      jet(i * 0.153, i, s, i % 2 ? gold : white)
      jet(6.2 + (7 - i) * 0.18, i, s, i % 2 ? red : gold)
      jet(9.45 + i * 0.14, i, s, gold, true)
      jet(15.4 + i * 0.12, i, s, i % 2 ? white : gold)
    }
  bloom(0.93, 0, 108, 0, gold)
  bloom(1.65, 12, 91, 14, blue, true)
  for (let i = 0; i < 32; i++) jet(2.7 + i * 0.092, Math.floor(i / 4), i % 4, i % 2 ? blue : white)
  bloom(5.65, 0, 104, 0, blue)
  bloom(8.15, 0, 96, 0, red, true)
  bloom(8.56, 0, 108, 0, gold, true)
  for (let s = 0; s < 4; s++) {
    const a = (s * Math.PI) / 2
    bloom(12.3 + s * 0.52, 18 * Math.cos(a), 86 + s * 5, 18 * Math.sin(a), s % 2 ? red : blue)
    for (let i = 0; i < 8; i += 2) jet(17.05, i, s, gold, true)
  }
  bloom(15.2, 0, 107, 0, white, true)
  bloom(16.5, 0, 103, 0, red)
  bloom(17.26, 0, 110, 0, gold)
  bloom(17.65, 0, 94, 0, white, true)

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
  return (time) => {
    let n = 0,
      m = 0,
      light = 0
    for (const cue of cues) {
      const dt = time - cue.time
      if (dt < 0 || dt > cue.life) continue
      light += Math.min(0.8, cue.rays.length / (mobile ? 98 : 200)) * Math.exp(-3.4 * dt)
      for (const ray of cue.rays) {
        const age = dt - ray.delay
        if (age < 0 || age >= ray.life) continue
        const power = (1 - age / ray.life) ** 1.3
        const { r, g, b } = ray.color
        for (let j = 0; j <= steps; j++) {
          const a = Math.max(0, age - (j * cue.trail) / steps)
          const travel = (1 - Math.exp(-1.25 * a)) * 0.8
          const x = ray.x + ray.vx * travel,
            y = ray.y + ray.vy * travel - 5.1 * a * a,
            z = ray.z + ray.vz * travel
          const f = power * (1 - j / steps) ** 2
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
    streak.finish(n)
    head.finish(m)
    return Math.min(1, light)
  }
}
