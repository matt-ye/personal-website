import * as T from 'three'
import { random } from './taipei.js'
import { line } from './festival30.js'

// Work in two-metre units, with the local X axis along the market frontage.
export function pier({ batch, beam, scene, mobile, refined }, g, lamps) {
  const b = batch(),
    rand = random(515)
  const light = 0xffd482,
    metal = 0x314251
  function slab(r, y, shade) {
    const pts = r.map(([x, z]) => new T.Vector2(x, z))
    for (const f of T.ShapeUtils.triangulateShape(pts, []))
      b.tri(...f.map((i) => [r[i][0], y, r[i][1]]), new T.Color(shade))
    r.forEach(([x, z], i) => {
      const [u, v] = r[(i + 1) % r.length]
      b.face([x, -0.08, z], [u, -0.08, v], [u, y, v], [x, y, z], 0x394353)
    })
  }
  // Quay wall, raised walkway and warm bollard lights.
  for (let i = -15; i < 15; i++) {
    const x = i * 2
    b.box(x, 1.11, 1.57, 1.97, 0.16, 1.03, 0x9b816a)
    b.box(x, 1.27, 2, 0.07, 0.56, 0.07, metal)
    beam(b, [x, 1.82, 2], [x + 2, 1.82, 2], 0.045, 0x8a9291)
    if (i % 3 === 0) {
      b.box(x, 1.83, 2, 0.16, 0.18, 0.16, light)
      lamps.add([x, 2.04, 2], 0xffbc7b)
    }
  }
  slab(g.market, 1.25, 0x796457)
  for (const r of g.docks) slab(r, 0.75, 0x796958)
  for (const {
    at: [x, , z],
  } of line) {
    b.box(x, -0.1, z, 5, 0.78, 2.7, 0x344257)
    b.box(x, 0.68, z, 4, 0.18, 1.95, 0x566170)
    for (const sign of [-1, 1]) b.box(x + sign * 2.3, 0.67, z, 0.15, 0.19, 0.2, 0xff6649)
  }
  // Ribbed container kitchens. The customer-facing hatch opens toward the river.
  const paints = [0xb94733, 0x247e87, 0xdd9236, 0x3d546c, 0x8a4039, 0x24726a]
  function shop(x, z, w, i) {
    const c = paints[i % 6]
    b.box(x, 1.25, z, w, 1.45, 1.46, c)
    for (let k = 0; k <= w * 3; k++) {
      const u = x - w / 2 + k / 3
      b.face(
        [u, 1.26, z + 0.74],
        [u + 0.04, 1.26, z + 0.74],
        [u + 0.04, 2.66, z + 0.74],
        [u, 2.66, z + 0.74],
        metal,
      )
    }
    b.box(x, 2.7, z, w + 0.15, 0.12, 1.58, 0x525767)
    b.box(x, 1.78, z + 0.76, w * 0.76, 0.62, 0.06, 0xffcb81)
    b.box(x, 1.73, z + 0.9, w * 0.84, 0.09, 0.43, 0x462e29)
    b.box(x, 2.45, z + 0.92, w * 0.86, 0.075, 0.48, 0xeddbbb)
    for (let k = -1; k <= 1; k++) b.box(x + k * w * 0.24, 1.8, z + 0.8, 0.045, 0.59, 0.035, metal)
    lamps.add([x, 2.2, z + 0.93], light)
    if (i % 2 === 0) {
      for (const s of [-1, 1]) {
        beam(b, [x - w / 2, 3.34, z + s * 0.73], [x + w / 2, 3.34, z + s * 0.73], 0.045, metal)
        for (const t of [-1, 0, 1])
          b.box(x + (t * w) / 2, 2.81, z + s * 0.73, 0.045, 0.54, 0.05, metal)
      }
    }
  }
  for (let i = 0; i < 6; i++) shop(-12.4 + i * 4.85, -8.2, 4.5, i)
  for (let i = 0; i < 4; i++) shop(-11 + i * 6.1, -2.6, 4.55, i + 3)
  for (let i = 0; i < 5; i++) {
    const x = -10 + i * 5.3,
      z = -5.05
    b.box(x, 1.25, z, 0.1, 1.32, 0.1, metal)
    b.box(x, 1.73, z, 0.89, 0.07, 0.72, 0xc99259)
    for (let j = 0; j < 8; j++) {
      const p = (a) => [x + Math.cos(a) * 1.07, 2.44, z + Math.sin(a) * 1.07]
      b.tri(
        p((j * Math.PI) / 4),
        p(((j + 1) * Math.PI) / 4),
        [x, 2.83, z],
        new T.Color(j % 2 ? 0xd37c4c : 0xe9d5ac),
      )
    }
  }
  for (const z of [-1, -6.65]) {
    for (let i = 0; i <= 5; i++) {
      const x = -14 + i * 6
      b.box(x, 1.25, z, 0.075, 2.75, 0.075, metal)
      if (i === 5) break
      const p = (k) => [x + k * 0.6, 4 - 0.51 * Math.sin((k * Math.PI) / 10), z]
      for (let k = 0; k < 10; k++) {
        const a = p(k),
          c = p(k + 1)
        b.face(a, c, [c[0], c[1] + 0.025, z], [a[0], a[1] + 0.025, z], metal)
        b.box(a[0], a[1] - 0.11, z, 0.092, 0.12, 0.095, light)
        if (k % 4 === 1) lamps.add(a, 0xffbb5a)
      }
    }
  }
  // PIER 5 lettering in simple neon strokes.
  const paths = [
    [
      [0, 6],
      [0, 0],
      [3, 0],
      [3, 3],
      [0, 3],
    ],
    [
      [0, 0],
      [3, 0],
      [1.5, 0],
      [1.5, 6],
      [0, 6],
      [3, 6],
    ],
    [
      [3, 0],
      [0, 0],
      [0, 3],
      [3, 3],
      [0, 3],
      [0, 6],
      [3, 6],
    ],
    [
      [0, 6],
      [0, 0],
      [3, 0],
      [3, 3],
      [0, 3],
      [3, 6],
    ],
    [
      [3, 0],
      [0, 0],
      [0, 3],
      [3, 3],
      [3, 6],
      [0, 6],
    ],
  ]
  b.box(0.9, 2.78, -2.05, 6.05, 2.04, 0.16, metal)
  paths.forEach((path, i) => {
    const p = ([x, y]) => [-1.7 + i * 1.09 + x * 0.265, 4.55 - y * 0.247, -1.94]
    for (let j = 1; j < path.length; j++)
      beam(b, p(path[j - 1]), p(path[j]), 0.082, i === 4 ? 0xff7453 : 0xffedbb)
  })
  if (!refined)
    for (let i = 0; i < (mobile ? 28 : 53); i++) {
      const x = rand() * 28 - 14,
        z = rand() < 0.5 ? 0.4 : -6.2
      b.box(x, 1.25, z, 0.23, 0.58, 0.21, [0x374663, 0xd28b56, 0x3a777b, 0x843847][i % 4])
      b.box(x, 1.83, z, 0.18, 0.2, 0.17, 0xe2b597)
    }
  for (let j = 0; j < 4; j++) {
    const x = -26 - j * 9
    b.box(x, -0.12, 31.1, 7, 0.66, 2.25, 0x8fa5ad)
    b.box(x, 0.36, 31.1, 7.07, 0.12, 2.31, 0x255477)
    b.box(x + 0.9, 1.6, 31, 1.8, 0.43, 1.41, 0x5e8091)
    b.box(x + 0.9, 2.03, 31, 2.02, 0.11, 1.7, 0xe6e2d8)
    b.box(x - 0.45, 1.58, 31, 0.066, 0.91, 0.08, 0xe1d6b8)
    b.box(x, 0.54, 31.1, 5.7, 0.9, 2, 0x244052)
    b.box(x, 1.44, 31.1, 6.2, 0.16, 2.25, j % 2 ? 0xe5ba68 : 0x64b0be)
    for (let k = -2; k <= 2; k++) b.box(x + k, 0.7, 32.12, 0.86, 0.49, 0.05, light)
  }
  if (refined) {
    const pools = batch()
    for (let j = 0; j < 10; j++) {
      const x = j < 6 ? -12.4 + j * 4.85 : -11 + (j - 6) * 6.1,
        z = j < 6 ? -6.7 : -1.02
      for (let k = 0; k < 12; k++) {
        const p = (i) => [
          x + 2.4 * Math.sin((i * Math.PI) / 6),
          1.277,
          z + 1.24 * Math.cos((i * Math.PI) / 6),
        ]
        pools.tri([x, 1.277, z], p(k), p(k + 1), new T.Color(0xff9e42))
      }
    }
    const glow = pools.mesh(),
      colors = glow.geometry.attributes.color
    for (let i = 0; i < colors.count; i++) if (i % 3) colors.setXYZ(i, 0, 0, 0)
    glow.material.transparent = true
    glow.material.opacity = 0.42
    glow.material.blending = T.AdditiveBlending
    glow.material.depthWrite = false
    scene.add(glow)
  }
  const m = b.mesh()
  m.userData.contact = 'bridge'
  scene.add(m)
}
