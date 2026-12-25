import * as T from 'three'

// Local coordinates along OSM way 1274537831. Keep the mapped footprint
// behind each shop and dress only the edge that looks onto the street.
const along = (x, z) => -0.864 * x + 0.503 * z - 31
const across = (x, z) => 0.503 * x + 0.864 * z + 128.1
export function streetPoint(s, y, d = 0) {
  return [-91.3 - 0.864 * s + 0.503 * d, y, -95.1 + 0.503 * s + 0.864 * d]
}
export function front(r) {
  const walls = []
  r.forEach(([x, z], j) => {
    const [u, v] = r[(j + 1) % r.length],
      s = along((x + u) / 2, (z + v) / 2),
      d = across((x + u) / 2, (z + v) / 2)
    if (
      s > 0 &&
      s < 56 &&
      Math.abs(d) < 4.1 &&
      Math.abs(across(x, z) - across(u, v)) < 0.75 &&
      Math.hypot(u - x, v - z) > 1.74
    )
      walls.push([j, d])
  })
  return walls.sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]))[0]
}
export function heritage({ scene, batch, mobile }) {
  const b = batch()
  function facade(r, [j, d], roof, i) {
    const [x, z] = r[j],
      [u, v] = r[(j + 1) % r.length]
    const side = d > 0 ? -1 : 1
    const p = (f, y, out = 0.06) => [
      x + (u - x) * f + side * 0.503 * out,
      y,
      z + (v - z) * f + side * 0.864 * out,
    ]
    const panel = (a, c, y, h, o, color) =>
      b.face(p(a, y, o), p(c, y, o), p(c, y + h, o), p(a, y + h, o), color)
    const trim = i % 2 ? 0xd3af83 : 0xb7b2a4
    const brick = [0x80372b, 0xad6945, 0x826252, 0x916954][i % 4]
    panel(0, 1, 1.1, roof - 1.1, 0.07, brick)
    panel(0.07, 0.93, 1.12, 1.36, 0.1, 0x342425)
    for (let k = 0; k < 5; k++)
      panel(0.1 + k * 0.163, 0.236 + k * 0.163, 1.24, 1.13, 0.12, k % 2 ? 0xffd295 : 0xd88643)
    for (const a of [0, 0.92]) panel(a, a + 0.08, 1.1, roof - 1.1, 0.23, trim)
    panel(0.07, 0.93, 2.39, 0.36, 0.2, i % 2 ? 0x8c2421 : 0x1c5051)
    for (let k = 0; k < 4; k++) panel(0.24 + k * 0.15, 0.32 + k * 0.15, 2.46, 0.21, 0.22, 0xffc579)
    b.face(p(0, 2.8), p(1, 2.8), p(1, 2.61, 0.54), p(0, 2.61, 0.54), 0x374d46)
    panel(0, 1, 2.59, 0.065, 0.55, 0xffce73)
    const floors = roof > 6 ? 2 : 1
    for (let f = 0; f < floors; f++) {
      const base = 2.91 + (f * (roof - 3)) / floors,
        h = (roof - 3) / floors
      panel(0, 1, base, 0.11, 0.22, trim)
      for (const a of [0.227, 0.5, 0.773]) {
        panel(a - 0.113, a + 0.113, base + 0.24, h * 0.52, 0.13, trim)
        panel(
          a - 0.085,
          a + 0.085,
          base + 0.31,
          h * 0.47,
          0.15,
          (i + f) % 3 === 0 ? 0x1f3343 : 0xde9a5d,
        )
        panel(a - 0.01, a + 0.01, base + 0.28, h * 0.49, 0.16, 0x473325)
        const arc = (k, t) =>
          p(
            a + Math.cos((k * Math.PI) / 6) * 0.114 * t,
            base + 0.24 + h * (0.52 + 0.21 * t * Math.sin((k * Math.PI) / 6)),
            0.14,
          )
        for (let k = 0; k < 6; k++) {
          b.face(arc(k, 1), arc(k + 1, 1), arc(k + 1, 0.74), arc(k, 0.74), trim)
          b.tri(arc(k, 0.74), arc(k + 1, 0.74), arc(0, 0), new T.Color(0x312829))
        }
      }
    }
    panel(-0.02, 1.02, roof - 0.13, 0.23, 0.26, trim)
    for (let k = 0; k < 9; k++) {
      const a = k / 9,
        c = (k + 1) / 9,
        h = 0.16 + (i % 3 === 0 ? 0.67 * Math.sin((k * Math.PI) / 8) : 0.16 * (4 - Math.abs(k - 4)))
      panel(a, c, roof, h, 0.13, brick)
      panel(a, c, roof + h, 0.085, 0.17, trim)
    }
    panel(0.38, 0.62, roof + 0.14, 0.34, 0.2, trim)
    if (!mobile || i % 2)
      for (const a of [0.09, 0.91]) {
        const [cx, , cz] = p(a, 2.24, 0.42)
        b.box(cx, 2.08, cz, 0.22, 0.34, 0.22, 0xf03f1f)
        b.box(cx, 2.42, cz, 0.15, 0.055, 0.15, 0xffc450)
      }
  }
  function finish() {
    for (let i = 0; i < 56; i++) {
      for (const [a, c, color] of [
        [-2.75, -2.17, 0x847568],
        [-2.17, 0.38, 0x424653],
        [0.38, 0.99, 0x847568],
      ]) {
        b.face(
          streetPoint(i, 1.22, a),
          streetPoint(i + 0.987, 1.22, a),
          streetPoint(i + 0.987, 1.22, c),
          streetPoint(i, 1.22, c),
          color,
        )
      }
      if (i % 6 === 2)
        for (const side of [-1, 1]) {
          const [x, , z] = streetPoint(i, 0, -0.9 + side * 1.55)
          b.box(x, 1.22, z, 0.062, 1.84, 0.062, 0x282329)
          b.box(x, 3.06, z, 0.21, 0.34, 0.21, 0xffb856)
          b.box(x, 3.4, z, 0.3, 0.07, 0.3, 0x392424)
        }
    }
    const m = b.mesh()
    m.name = 'Dihua facades'
    m.userData.contact = 'building'
    scene.add(m)
    return m
  }
  return { facade, finish }
}
