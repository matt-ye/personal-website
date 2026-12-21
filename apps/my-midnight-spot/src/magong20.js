import * as T from 'three'

// Local east/south in 5 m units. See tools/magong20.md for inferred features.
export function magong20(world, data, batch, mobile, legacy = false) {
  const ground = batch(),
    town = batch(),
    lamps = batch(),
    leaves = batch()
  let seed = 20
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const vec = (path) => path.map(([x, z]) => new T.Vector2(x / 5, z / 5))
  function fill(target, ring, y, color, holes = []) {
    const faces = T.ShapeUtils.triangulateShape(ring, holes)
    const vertices = ring.concat(...holes).map((v) => [v.x, y, v.y])
    const tint = new T.Color(color)
    for (const [a, b, c] of faces) target.tri(vertices[a], vertices[b], vertices[c], tint)
  }
  function segments(path, closed, draw) {
    for (let i = closed ? 0 : 1; i < path.length; i++) {
      const a = path[(i + path.length - 1) % path.length],
        b = path[i],
        length = a.distanceTo(b)
      if (length < 0.01) continue
      const u = (b.x - a.x) / length,
        v = (b.y - a.y) / length
      draw(
        length,
        (s, y, d = 0) => [a.x + s * u - d * v, y, a.y + s * v + d * u],
        Math.hypot(a.x, a.y + 28),
        u,
      )
    }
  }
  const strip = (target, p, a, b, y, w, color) =>
    target.face(p(a, y, -w), p(b, y, -w), p(b, y, w), p(a, y, w), color)
  // Surface work shares the foliage batch so the drone still contacts the
  // original roof planes. Keep the V20 random stream for exact comparisons.
  const marks = leaves
  function tile(p, a, b, y, left, right, color) {
    marks.face(p(a, y, left), p(b, y, left), p(b, y, right), p(a, y, right), color)
  }
  function glow(p, s, d, y, size) {
    for (const [f, paint] of [
      [1, 0x756158],
      [0.63, 0xab8054],
      [0.31, 0xe6af68],
    ]) {
      const w = size * f
      marks.face(
        p(s - w, y, d),
        p(s, y, d - w * 0.63),
        p(s + w, y, d),
        p(s, y, d + w * 0.63),
        paint,
      )
      y += 0.004
    }
  }
  const dots = [],
    colors = []
  for (const [outer, ...holes] of data.banks) {
    const ring = vec(outer)
    fill(ground, ring, 0.64, 0x1d3037, holes.map(vec))
    for (const path of [ring, ...holes.map(vec)])
      segments(path, true, (l, p, r, u) => {
        ground.face(p(0, -0.45), p(l, -0.45), p(l, 0.64), p(0, 0.64), u > 0 ? 0x3b4858 : 0x2c3747)
        if (r > 310) return
        strip(ground, p, -0.04, l + 0.04, 0.65, 0.23, 0x586378)
        if (r > 100) return
        if (!legacy) {
          const blocks = Math.ceil(l / (mobile ? 1.6 : 0.87))
          for (let i = 0; i < blocks; i++) {
            const a = (i * l) / blocks,
              b = ((i + 1) * l) / blocks
            if (b - a < 0.06) continue
            const stone = [0x606978, 0x555f6d, 0x6b7079, 0x485667][i % 4]
            tile(p, a + 0.012, b - 0.012, 0.662, -0.24, 0.23, stone)
            marks.face(
              p(a, 0.03, 0.012),
              p(b - 0.018, 0.03, 0.012),
              p(b - 0.018, 0.59, 0.012),
              p(a, 0.59, 0.012),
              stone,
            )
          }
          tile(p, 0, l, 0.669, 0.13, 0.22, 0xc5b694)
          if (l > 1) {
            marks.face(
              p(0, 0.84, 0.1),
              p(l, 0.84, 0.1),
              p(l, 0.876, 0.1),
              p(0, 0.876, 0.1),
              0xd49b61,
            )
            tile(p, 0, l, 0.883, 0.06, 0.14, 0xffd182)
          }
        }
        ground.face(
          p(0, 0.31, 0.015),
          p(l, 0.31, 0.015),
          p(l, 0.43, 0.015),
          p(0, 0.43, 0.015),
          0x66717b,
        )
        for (let i = 1; i < l; i += 3.6) {
          if (!legacy) {
            glow(p, i, -0.07, 0.672, Math.min(0.64, i, l - i))
            bulb(p(i, 0.9), 0xffb44e)
          }
          ground.box(...p(i, 0.65), 0.13, 0.18, 0.13, 0x677588)
          ;(legacy ? lamps : marks).box(...p(i, 0.83), 0.14, 0.048, 0.14, 0xffdc98)
        }
      })
  }
  for (const park of data.parks) fill(ground, vec(park), 0.654, 0x164137)
  for (const pier of data.piers)
    segments(vec(pier), false, (l, p) => strip(ground, p, 0, l, 0.51, 0.6, 0x495463))
  if (!legacy) {
    // Temple forecourt paving follows the axis of the five bays.
    const court = (s, y, d) => [40.265 + 0.29 * s + 0.957 * d, y, 8.54 + 0.957 * s - 0.29 * d]
    tile(court, -3.8, 3.8, 0.659, -4.35, 3.96, 0x584d50)
    for (let i = -5; i < 5; i++)
      for (let j = -6; j < 5; j++)
        if (i < -3 || i >= 3 || j < -4 || j >= 4)
          tile(
            court,
            i * 0.75,
            (i + 1) * 0.75 - 0.025,
            0.663,
            j * 0.72,
            (j + 1) * 0.72 - 0.025,
            (i + j) % 2 ? 0x948071 : 0x806f67,
          )
    for (const side of [-1, 1])
      for (const d of [-3.6, -1.1, 1.4, 3.5]) {
        const s = side * 3.37
        glow(court, s, d, 0.678, 0.75)
        marks.box(...court(s, 0.66, d), 0.19, 0.45, 0.19, 0x605154, 0.7)
        marks.box(...court(s, 1.11, d), 0.24, 0.22, 0.24, 0xffbf64)
        marks.box(...court(s, 1.33, d), 0.34, 0.115, 0.34, 0x514957, 0.45)
        bulb(court(s, 1.23, d), 0xffcf85)
      }
  }
  function bulb(point, color) {
    dots.push(...point)
    colors.push(...new T.Color(color).toArray())
  }
  for (const [kind, path] of data.roads) {
    const w = [0.32, 0.66, 0.88, 1.12, 1.4][kind],
      y = 0.67 + 0.009 * kind
    segments(vec(path), false, (l, p, r) => {
      strip(ground, p, -0.065, l + 0.065, y, w, kind ? 0x424959 : 0x52606a)
      if (!legacy && r < (mobile ? 95 : 150)) {
        for (const sign of [-1, 1])
          tile(p, 0, l, y + 0.003, sign * w, sign * (w - 0.064), kind ? 0xa5a5a1 : 0xc6ab86)
        if (!kind) {
          for (let a = 0; a < l - 0.06; a += 0.64)
            tile(p, a, Math.min(l, a + 0.61), y + 0.004, -w + 0.07, w - 0.07, 0x897b71)
        }
      }
      if (kind >= 2 && r < 220)
        for (let i = 0.2; i < l - 0.4; i += 1.45)
          strip(ground, p, i, i + 0.39, y + 0.008, 0.025, 0xb49874)
      if (!kind && r > 100) return
      for (let i = 1.5; i < l; i += kind ? 6.3 : 4.2) {
        const h = kind ? 1.28 : 0.78
        bulb(p(i, y + h, w), kind ? 0xffcc89 : 0xffedcc)
        if (r > 115) continue
        ground.box(...p(i, y, w), 0.048, h, 0.048, 0x687480)
        if (!legacy) {
          glow(p, i, w * 0.68, y + 0.013, kind ? 1.05 : 0.8)
          if (!mobile) marks.box(...p(i, y, w), 0.115, 0.22, 0.115, 0x50596b, 0.64)
          marks.box(...p(i, y + h, w), 0.21, 0.1, 0.21, 0xffbc61)
          if (!mobile) marks.box(...p(i, y + h + 0.1, w), 0.24, 0.09, 0.24, 0x463d41, 0.43)
          continue
        }
        lamps.box(...p(i, y + h, w), 0.17, 0.085, 0.17, 0xffdc9c)
        for (const [size, color] of [
          [0.62, 0x615550],
          [0.34, 0x786451],
        ]) {
          const d = Math.min(w, size)
          ground.face(
            p(i - size, y + 0.01, w),
            p(i, y + 0.01, w - d),
            p(i + size, y + 0.01, w),
            p(i, y + 0.01, w + d),
            color,
          )
        }
      }
    })
  }
  const streetCount = dots.length / 3
  for (const [height, , path] of [...data.buildings, ...data.infill]) {
    const ring = vec(path),
      roof = 0.64 + height / 5
    const tint = new T.Color([0x49556c, 0x695d61, 0x4f6172, 0x625d6b][Math.floor(rand() * 4)])
    fill(town, ring, roof, tint)
    const outward = T.ShapeUtils.isClockWise(ring) ? 1 : -1
    segments(ring, true, (l, p, r, u) => {
      town.face(
        p(0, 0.63),
        p(l, 0.63),
        p(l, roof),
        p(0, roof),
        tint.clone().multiplyScalar(0.49 + 0.23 * u),
      )
      const detailed = r < (mobile ? 126 : 206)
      if (!legacy && r < (mobile ? 122 : 181) && l > 0.55) {
        const d = outward * 0.023
        const band = (bottom, top, color) => {
          marks.face(p(0, bottom, d), p(l, bottom, d), p(l, top, d), p(0, top, d), color)
        }
        tile(p, 0, l, roof + 0.012, 0, -outward * 0.087, 0xa1a4a9)
        if (!mobile) band(roof - 0.116, roof, 0x89919c)
        if (u > -0.1 && l > 1.6) {
          const awning = [0x91614c, 0x416e77, 0xa38361, 0x576c88][Math.floor(l * 9) % 4]
          tile(p, 0.08, l - 0.08, 1.29, 0, outward * 0.22, awning)
          marks.face(
            p(0.08, 1.21, outward * 0.22),
            p(l - 0.08, 1.21, outward * 0.22),
            p(l - 0.08, 1.29, outward * 0.22),
            p(0.08, 1.29, outward * 0.22),
            awning,
          )
          if (!mobile) band(1.34, 1.38, 0x7b848f)
        }
      }
      const step = detailed ? 0.79 : 2.4
      for (let y = 0.96; y < roof - 0.14; y += detailed ? 0.65 : 1.3) {
        for (let i = 0.39; i < l - 0.27; i += step) {
          if (rand() > 0.47) continue
          const color = rand() < 0.28 ? 0xa6d8ff : rand() < 0.5 ? 0xffda96 : 0xecaa71
          if (!detailed) bulb(p(i, y, 0.035), color)
          else
            for (const d of [-0.014, 0.014])
              lamps.face(
                p(i - 0.18, y - 0.11, d),
                p(i + 0.18, y - 0.11, d),
                p(i + 0.18, y + 0.11, d),
                p(i - 0.18, y + 0.11, d),
                color,
              )
        }
      }
    })
  }
  for (const [a, b] of data.trees) {
    const x = a / 5,
      z = b / 5,
      r = Math.hypot(x, z + 28)
    if (r > (mobile ? 110 : 230) || rand() < (mobile ? 0.42 : 0.13)) continue
    const w = 0.61 + rand() * 0.73
    leaves.box(x, 0.65, z, 0.09, 0.47, 0.09, 0x59484a)
    const green = rand() < 0.5
    if (legacy || r > (mobile ? 75 : 121)) {
      leaves.box(x, 0.99, z, w, w * 0.68, w, green ? 0x206050 : 0x214c47, 0.53)
      continue
    }
    const shade = new T.Color(green ? 0x467655 : 0x286058)
    const n = mobile ? 5 : 7
    const rim = Array.from({ length: n }, (_, i) => {
      const angle = x + (2 * Math.PI * i) / n
      return [
        x + Math.cos(angle) * w * 0.64,
        1.01 + w * (i % 2 ? 0.24 : 0.34),
        z + Math.sin(angle) * w * 0.54,
      ]
    })
    for (let i = 0; i < n; i++) {
      const a = rim[i],
        b = rim[(i + 1) % n]
      leaves.tri(
        a,
        b,
        [x + 0.13, 1.01 + w * 0.88, z - 0.07],
        shade.clone().multiplyScalar(0.8 + 0.32 * (i % 3)),
      )
      leaves.tri(a, b, [x, 0.94, z], shade.clone().multiplyScalar(0.36 + 0.14 * (i % 2)))
    }
  }
  const terrain = ground.mesh(),
    blocks = town.mesh(),
    windows = lamps.mesh()
  terrain.userData.contact = 'terrain'
  blocks.userData.contact = 'building'
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(dots, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const points = new T.Points(
    geo,
    new T.PointsMaterial({
      size: 1.85,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  world.add(terrain, blocks, leaves.mesh(), windows, points)
  return (time, light, lit) => {
    const flash = Number.isFinite(light) ? Math.min(1, Math.max(0, light)) : 0
    terrain.material.color.setScalar(1 + flash * 0.75)
    blocks.material.color.setScalar(1 + flash)
    windows.visible = lit !== false
    geo.setDrawRange(0, lit === false ? streetCount : dots.length / 3)
  }
}
