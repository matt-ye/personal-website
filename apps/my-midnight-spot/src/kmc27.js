import * as T from 'three'

// Sea Wind Plaza on the left, the concert hall on the right. In this local
// frame the C11 station is behind the hall and the water is towards +Z.
// The stepped silhouettes and cell layout are interpretations of aerial photos.
const { sin, cos, PI } = Math
const porcelain = 0xc5daef,
  white = 0xe1faff,
  warm = 0xffd59e
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f)
function ring(b, outer, inner, color) {
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6
    b.face(outer[i], outer[j], inner[j], inner[i], color)
  }
}
function hex(point) {
  return Array.from({ length: 6 }, (_, i) => point(cos((i * PI) / 3), sin((i * PI) / 3)))
}

function waveTower(b, led, high, mobile) {
  // A receding stack of folded trusses. The front and rear read as slats,
  // while each broad side has inset triangular glazing inside hexagonal ribs.
  const floors = high ? 7 : 5
  const left = high ? [-18, -19, -20, -21, -21, -20, -19, -18] : [-40, -39, -37, -36, -36, -35]
  const right = high ? [2, -2, -7, -10, -11, -10, -9, -9] : [-27, -27, -27, -28, -28, -28]
  const depth = high ? [13, 12, 11, 10, 10, 9, 7, 5] : [13, 12, 11, 10, 9, 7]
  const step = high ? 5.2 : 5
  function at(i, u, v) {
    const k = Math.min(Math.floor(i), floors - 1)
    const lerp = (a) => a[k] + (i - k) * (a[k + 1] - a[k])
    return [lerp(left) * (1 - u) + lerp(right) * u, 1 + i * step, -1 + lerp(depth) * v]
  }
  for (let i = 0; i < floors; i++) {
    for (const side of [-1, 1]) {
      const panel = (u, v, d = 0) => {
        const p = at(i + v, u, side)
        p[2] += side * d
        return p
      }
      b.face(panel(0, 0), panel(1, 0), panel(1, 1), panel(0, 1), i % 2 ? 0x29335c : 0x29234f)
      // A second skin of progressively smaller triangular frames.
      const n = high ? 6 : 4
      const lines = mobile ? 6 : 11
      for (let k = 0; k <= lines; k++) {
        const v = k / (lines + 1)
        b.face(
          panel(0, v, 0.05),
          panel(1, v, 0.05),
          panel(1, v + 0.021, 0.05),
          panel(0, v + 0.021, 0.05),
          k === 0 ? white : k % 4 === 2 ? 0xffb692 : 0x9a9fc8,
        )
      }
      for (let k = 0; k < n; k++) {
        const v = k % 2
        const a = k / n,
          c = (k + 1) / n
        b.face(
          panel(a, v, 0.09),
          panel(c, 1 - v, 0.09),
          panel(c + 0.021, 1 - v, 0.09),
          panel(a + 0.021, v, 0.09),
          porcelain,
        )
        if ((k + i) % 3 === 1)
          led.face(
            panel(a, v, 0.11),
            panel(c, 1 - v, 0.11),
            panel(c + 0.016, 1 - v, 0.11),
            panel(a + 0.016, v, 0.11),
            white,
          )
      }
      led.face(
        panel(0, 0, 0.14),
        panel(1, 0, 0.14),
        panel(1, 0.034, 0.14),
        panel(0, 0.034, 0.14),
        white,
      )
      for (const f of [0, 1]) {
        led.face(
          panel(f, 0, 0.12),
          panel(f, 1, 0.12),
          panel(f + 0.025, 1, 0.12),
          panel(f + 0.025, 0, 0.12),
          white,
        )
      }
    }
    for (const side of [0, 1]) {
      const p = (u, v, d = 0) => {
        const q = at(i + v, side, u)
        q[0] += side ? d : -d
        return q
      }
      b.face(p(-1, 0), p(1, 0), p(1, 1), p(-1, 1), 0x243251)
      const count = Math.max(2, Math.round(depth[i] / 2.85))
      for (let k = 0; k < count; k++) {
        const x = -1 + ((k + 0.5) * 2) / count
        const cell = (r, d) => hex((u, v) => p(x + (u * r) / count, 0.5 + 0.555 * v * r, d))
        const outer = cell(1, 0.63),
          inner = cell(0.89, 0.65),
          floor = cell(0.79, 0.09)
        ring(b, outer, inner, porcelain)
        ring(b, inner, floor, 0x566687)
        ring(led, cell(0.89, 0.67), cell(0.82, 0.67), (k + 2 * i) % 3 === 0 ? 0xffac62 : 0xa2efff)
        const center = p(x, 0.5, 0.14)
        for (let j = 0; j < 6; j++) {
          const a = floor[j],
            c = floor[(j + 1) % 6]
          b.tri(a, c, center, new T.Color([0x495b84, 0x27345d, 0x2c4273][(i + j + k) % 3]))
          if (j % 2 === 1) b.face(a, mix(a, c, 0.09), mix(center, c, 0.055), center, porcelain)
        }
      }
    }
  }
  const q = (u, v) => at(floors, u, v)
  b.face(q(0, -1), q(1, -1), q(1, 1), q(0, 1), 0x778cad)
  for (let j = 0; j < 6; j++) {
    const v = j / 3 - 1
    b.face(q(0, v), q(1, v + 1 / 3), q(1, v + 0.36), q(0, v + 0.027), white)
  }
}

function auditorium(b, led, mobile) {
  // A honeycomb of tiles forms the shallow dome. Exposed edges are also
  // the top of the folded curtain wall, keeping every roof joint aligned.
  const cells = new Map()
  const center = (a, c) => [a * 4.65, (c + a * 0.5) * 5.45]
  const inside = (x, z) => (x / 19.4) ** 2 + (z / 16.6) ** 2 < 1
  for (let a = -4; a <= 4; a++)
    for (let c = -6; c <= 6; c++) {
      const [x, z] = center(a, c)
      if (inside(x, z)) cells.set(a + ',' + c, [a, c, x, z])
    }
  const roof = (x, z, d = 0) => [19 + x, 17.2 - 0.009 * x * x - 0.012 * z * z + d, z]
  const directions = [
    [1, 0],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [0, -1],
    [1, -1],
  ]
  for (const [a, c, x, z] of cells.values()) {
    const rim = (r, d) => hex((u, v) => roof(x + u * 3.1 * r, z + v * (5.45 / Math.sqrt(3)) * r, d))
    const top = rim(1, 0)
    const lit = (7 * a + 3 * c + 45) % 5 < 2
    const color = new T.Color(lit ? 0x7385ae : 0x63739c)
    for (let j = 0; j < 6; j++) {
      const l = top[j],
        r = top[(j + 1) % 6]
      b.tri(l, r, roof(x, z), color)
      const [da, dc] = directions[j]
      if (cells.has(a + da + ',' + (c + dc))) continue
      const foot = (p) => [19 + (p[0] - 19) * 0.89, 1, p[2] * 0.89]
      const ll = foot(l),
        rr = foot(r)
      const point = (u, v) => {
        const p = mix(mix(ll, rr, u), mix(l, r, u), v)
        p[0] += (p[0] - 19) * 0.007
        p[2] *= 1.007
        return p
      }
      const tint = new T.Color(j % 2 ? 0x8f98b6 : 0x617995)
      b.tri(ll, rr, l, new T.Color(j % 2 ? 0x25486c : 0x493d6d))
      b.tri(l, r, rr, tint)
      b.face(l, r, point(1, 0.965), point(0, 0.965), white)
      b.face(l, rr, point(0.94, 0), point(0.06, 1), white)
      b.face(l, ll, point(0.055, 0), point(0.055, 1), porcelain)
      // Warm lobby windows sit behind the A-frames on each folded bay.
      const window = (u, v) => {
        const p = point(u, v)
        p[0] += (p[0] - 19) * 0.012
        p[2] *= 1.012
        return p
      }
      for (let k = 0; k < 4; k++) {
        const a = k * 0.24 + 0.03
        b.face(
          window(a, 0.015),
          window(a + 0.213, 0.015),
          window(a + 0.213, 0.156),
          window(a, 0.156),
          k === 1 ? 0x987c6f : warm,
        )
      }
      for (let k = 0; k < (mobile ? 3 : 6); k++) {
        const v = 0.08 + k * (mobile ? 0.24 : 0.13)
        b.face(
          point(0, v),
          point(1, v),
          point(1, v + 0.016),
          point(0, v + 0.016),
          v < 0.28 ? warm : 0xa6b8da,
        )
      }
    }
    if (lit) ring(led, rim(0.99, 0.13), rim(0.91, 0.13), white)
    else ring(b, rim(0.99, 0.1), rim(0.96, 0.1), 0x909dbc)
  }
}
export function buildKmc({ scene, batch, mobile, beam }) {
  const b = batch(),
    led = batch(),
    hall = batch(),
    gold = batch()
  waveTower(b, led, true, mobile)
  waveTower(b, led, false, mobile)
  // Five crossing escalators under the atrium skylight between the two waves.
  for (let i = 0; i < 5; i++) {
    const y = 1.35 + i * 4.2
    const x = i % 2 ? -18 : -30,
      X = i % 2 ? -30 : -18
    const low = [x, y, 7 - i * 0.5],
      high = [X, y + 4.2, 7 - i * 0.5]
    beam(b, low, high, 0.85, 0x364977)
    for (const end of [low, high]) end[1] += 0.57
    beam(b, low, high, 0.13, warm)
    b.box(-24, y - 0.18, -1, 15, 0.34, 14, 0x425777)
    b.box(-24, y + 0.12, 6.1, 12, 0.17, 0.25, 0xffc996)
  }
  b.box(-24, 22, -1, 12, 0.35, 14, 0xb5caea)
  for (let x = -28; x < -20; x += 1.5) b.box(x, 22.3, -1, 0.14, 0.16, 14, white)
  // Bake the local footprint into positions to keep drone queries consistent.
  const install = (part, tower, solid) => {
    const mesh = part.mesh()
    const v = mesh.geometry.attributes.position.array
    for (let i = 0; i < v.length; i += 3) {
      const x = v[i],
        z = v[i + 2]
      v[i] = tower ? x - z * 0.16 - 3 : 22 + (x - 19) * 1.12
      v[i + 2] = tower ? z + x * 0.22 - 2 : 5 + 1.19 * z
    }
    if (solid) mesh.userData.contact = 'building'
    scene.add(mesh)
    return mesh
  }
  const facade = install(b, true, true),
    lights = install(led, true, false)
  auditorium(hall, gold, mobile)
  const auditoriumShell = install(hall, false, true),
    roofLights = install(gold, false, false)

  // Sea-facing promenade, patterned white paving and hexagonal planters.
  const plaza = batch()
  for (let col = -10; col <= 1; col++)
    for (let row = 0; row < 6; row++) {
      const x = -15 + col * 2.6,
        z = 13 + row * 2.83 + (col % 2) * 1.41
      if (z < 18 && x > -8) continue
      const plant = (row + col * col) % 7 === 1 && row > 0
      const p = (r, h) => hex((u, v) => [x + r * u, h, z + r * v])
      const h = plant ? 1.53 : 1.07
      const edge = p(1.53, h)
      const center = [x, h, z]
      for (let j = 0; j < 6; j++)
        plaza.tri(
          edge[j],
          edge[(j + 1) % 6],
          center,
          new T.Color(plant ? 0x286353 : (row + col) % 3 ? 0x44556c : 0x8196a7),
        )
      if (!plant) continue
      ring(plaza, edge, p(1.53, 1), 0x6c7281)
      ring(plaza, p(1.53, h + 0.02), p(1.34, h + 0.02), warm)
      plaza.box(x, h, z, 0.18, 1.5, 0.18, 0x613d36)
      plaza.box(x, h + 1.13, z, 1.45, 1.6, 1.45, 0x357968, 0.4)
    }
  for (let i = -47; i < 49; i += 5) {
    plaza.box(i, 1, 29, 0.12, 1.75, 0.12, 0x465570)
    plaza.box(i, 2.75, 29, 0.42, 0.17, 0.42, warm)
    plaza.box(i, 1.06, 29, 2.9, 0.06, 0.11, 0xffb966)
  }
  const promenade = plaza.mesh()
  scene.add(promenade)
  // Two small material uniforms animate the architectural lighting, including
  // the low-resolution water pass. No re-upload of the mesh or texture data.
  return (t = 0, light = 0, lit = true) => {
    const intensity = (lit ? 1 : 0.065) + 0.46 * light
    lights.material.color
      .setHSL(0.745 + 0.144 * sin(t * 0.41), 0.87, 0.68)
      .multiplyScalar(2.2 * intensity)
    roofLights.material.color
      .setHSL(0.07 + 0.028 * cos(t * 0.51), 0.74, 0.71)
      .multiplyScalar(2.3 * intensity)
    facade.material.color
      .setRGB(0.79 + 0.43 * light, 0.8 + 0.36 * light, 1 + 0.13 * light)
      .multiplyScalar(lit ? 1 : 0.42)
    auditoriumShell.material.color.copy(facade.material.color)
    promenade.material.color.copy(facade.material.color)
  }
}
