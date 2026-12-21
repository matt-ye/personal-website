import * as T from 'three'

// Local east/south in 5 m units. See tools/magong20.md for inferred features.
export function magong20(world, data, batch, mobile) {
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
  for (const [outer, ...holes] of data.banks) {
    const ring = vec(outer)
    fill(ground, ring, 0.64, 0x1d3037, holes.map(vec))
    for (const path of [ring, ...holes.map(vec)])
      segments(path, true, (l, p, r, u) => {
        ground.face(p(0, -0.45), p(l, -0.45), p(l, 0.64), p(0, 0.64), u > 0 ? 0x3b4858 : 0x2c3747)
        if (r > 310) return
        strip(ground, p, -0.04, l + 0.04, 0.65, 0.23, 0x586378)
        if (r > 100) return
        ground.face(
          p(0, 0.31, 0.015),
          p(l, 0.31, 0.015),
          p(l, 0.43, 0.015),
          p(0, 0.43, 0.015),
          0x66717b,
        )
        for (let i = 1; i < l; i += 3.6) {
          ground.box(...p(i, 0.65), 0.13, 0.18, 0.13, 0x677588)
          lamps.box(...p(i, 0.83), 0.14, 0.048, 0.14, 0xffdc98)
        }
      })
  }
  for (const park of data.parks) fill(ground, vec(park), 0.654, 0x164137)
  for (const pier of data.piers)
    segments(vec(pier), false, (l, p) => strip(ground, p, 0, l, 0.51, 0.6, 0x495463))
  const dots = [],
    colors = []
  function bulb(point, color) {
    dots.push(...point)
    colors.push(...new T.Color(color).toArray())
  }
  for (const [kind, path] of data.roads) {
    const w = [0.32, 0.66, 0.88, 1.12, 1.4][kind],
      y = 0.67 + 0.009 * kind
    segments(vec(path), false, (l, p, r) => {
      strip(ground, p, -0.065, l + 0.065, y, w, kind ? 0x424959 : 0x52606a)
      if (kind >= 2 && r < 220)
        for (let i = 0.2; i < l - 0.4; i += 1.45)
          strip(ground, p, i, i + 0.39, y + 0.008, 0.025, 0xb49874)
      if (!kind && r > 100) return
      for (let i = 1.5; i < l; i += kind ? 6.3 : 4.2) {
        const h = kind ? 1.28 : 0.78
        bulb(p(i, y + h, w), kind ? 0xffcc89 : 0xffedcc)
        if (r > 115) continue
        ground.box(...p(i, y, w), 0.048, h, 0.048, 0x687480)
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
    segments(ring, true, (l, p, r, u) => {
      town.face(
        p(0, 0.63),
        p(l, 0.63),
        p(l, roof),
        p(0, roof),
        tint.clone().multiplyScalar(0.49 + 0.23 * u),
      )
      const detailed = r < (mobile ? 126 : 206)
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
    leaves.box(x, 0.99, z, w, w * 0.68, w, rand() < 0.5 ? 0x206050 : 0x214c47, 0.53)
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
