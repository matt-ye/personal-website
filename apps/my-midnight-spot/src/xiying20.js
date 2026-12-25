import {
  Color,
  Points,
  BufferGeometry,
  Float32BufferAttribute,
  ShaderMaterial,
  AdditiveBlending,
} from 'three'

// OSM ways 378468033 and 686992287, projected at five metres per unit.
export const endpoints = [
  [1.78, -4.16],
  [-1.96, -52.02],
]
export const center = [0.66, -25.68]
export const temple = [40.265, 8.54]

export function xiying20(world, batch, mobile, legacy = false) {
  const steel = batch(),
    glow = batch(),
    hall = batch()
  const sides = [-1, 1]
  function mount(b, kind) {
    const m = b.mesh()
    m.userData.contact = kind
    world.add(m)
    return m
  }
  // Sweep a rectangular section along a beam. Bake the orientation into vertices
  // because the contact grid only applies translations.
  function beam(b, p, a, c, h, w, tint) {
    const section = ([s, y, z]) => [
      p(s, y, z - w / 2),
      p(s, y + h, z - w / 2),
      p(s, y + h, z + w / 2),
      p(s, y, z + w / 2),
    ]
    const u = section(a),
      v = section(c)
    const shade = new Color(tint).multiplyScalar(0.63)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      b.face(u[i], u[j], v[j], v[i], i === 1 ? tint : shade)
    }
    b.face(...u, shade)
    b.face(...v, shade)
  }
  function block(b, p, x, y, z, l, h, w, color) {
    beam(b, p, [x - l / 2, y, z], [x + l / 2, y, z], h, w, color)
  }
  const south = [3.54, -6.98],
    north = [-1.26, -39.98]
  // Main span and flat approach walks follow the bends of the mapped footpath.
  function point(s, y, w) {
    if (Math.abs(s + 18.92) < 1e-6) return [south[0] + 1.045 * w, y, south[1] + 0.215 * w]
    if (s < -18.92)
      return [
        south[0] + 0.53 * (s + 18.92) + 0.847 * w,
        y,
        south[1] - 0.847 * (s + 18.92) + 0.53 * w,
      ]
    if (s > 14.43)
      return [
        north[0] - 0.058 * (s - 14.43) + 0.998 * w,
        y,
        north[1] - 0.998 * (s - 14.43) - 0.058 * w,
      ]
    const dx = s < 0 ? -0.15222 : -0.13306
    const dz = -Math.sqrt(1 - dx * dx)
    return [center[0] + dx * s - dz * w, y, center[1] + dz * s + dx * w]
  }
  const deck = (s) => 0.72 + 3.48 * Math.max(0, 1 - ((s - 1.08) / 20) ** 2)
  const blue = 0x3765ad,
    slate = 0x778698
  function segment(a, c) {
    const u = deck(a),
      v = deck(c)
    beam(steel, point, [a, u - 0.19, 0], [c, v - 0.19, 0], 0.19, 0.92, legacy ? slate : 0x487ca5)
    for (const side of sides) {
      const w = side * 0.44
      beam(glow, point, [a, u - 0.136, w], [c, v - 0.136, w], 0.14, 0.09, 0xffffff)
      beam(steel, point, [a, u + 0.218, w], [c, v + 0.218, w], 0.035, 0.038, blue)
      if (!mobile) beam(steel, point, [a, u + 0.085, w], [c, v + 0.085, w], 0.018, 0.024, blue)
      if (!legacy) {
        beam(steel, point, [a, u + 0.04, w], [c, v + 0.04, w], 0.026, 0.044, 0xc7e0e8)
        beam(steel, point, [a, u + 0.253, w], [c, v + 0.253, w], 0.018, 0.042, 0x86b8df)
      }
      const posts = mobile ? 2 : 5
      for (let k = 0; k < posts; k++) {
        const s = a + ((c - a) * k) / posts
        block(steel, point, s, deck(s) - 0.01, w, 0.024, 0.25, 0.024, blue)
      }
    }
    if ((!mobile || !legacy) && Math.abs(v - u) > 0.024) {
      const steps = Math.ceil(Math.abs(v - u) / (mobile ? 0.089 : 0.045))
      for (let k = 0; k < steps; k++) {
        const s = a + ((c - a) * (k + 0.5)) / steps
        if (legacy)
          block(steel, point, s, deck(s) - 0.045, 0, (c - a) / steps, 0.077, 0.83, 0xa4b1be)
        else {
          const edge = s - (Math.sign(v - u) * (c - a)) / steps / 2
          block(
            steel,
            point,
            s,
            deck(s) - 0.06,
            0,
            (c - a) / steps,
            mobile ? 0.113 : 0.09,
            0.83,
            0x568fc4,
          )
          if (!mobile) block(steel, point, edge, deck(s) + 0.024, 0, 0.023, 0.009, 0.82, 0xbcdcef)
        }
      }
    }
  }
  // The stairs run ABOVE three arches. Vertical web members and diagonals
  // connect the deck to the lower ribs, leaving the central channel open.
  for (const [left, right, rise, count] of [
    [-18.92, -9.32, 1.22, 9],
    [-9.32, 11.48, 3.16, 20],
    [11.48, 21.08, 1.22, 9],
  ]) {
    const rib = (t) => 0.58 + 4 * t * (1 - t) * rise
    for (let i = 0; i < count; i++) {
      const a = left + ((right - left) * i) / count,
        c = left + ((right - left) * (i + 1)) / count
      const u = rib(i / count),
        v = rib((i + 1) / count)
      segment(a, c)
      for (const side of sides) {
        const w = side * 0.386
        beam(glow, point, [a, u, w], [c, v, w], 0.15, 0.108, blue)
        if (deck(a) - u > 0.23)
          block(steel, point, a, u, w, 0.052, deck(a) - u - 0.15, 0.055, 0x6487ac)
        if (i % 2 === 1 && deck(c) - v > 0.45) {
          const f = i < count / 2
          beam(
            steel,
            point,
            [a, f ? u : deck(a) - 0.19, w],
            [c, f ? deck(c) - 0.19 : v, w],
            0.07,
            0.04,
            0x6384a1,
          )
        }
      }
      if (!legacy) {
        // Tie the two arch ribs together above the navigation opening.
        beam(steel, point, [a, u + 0.024, -0.37], [c, v + 0.024, 0.37], 0.053, 0.067, 0x326ea4)
        if (!mobile)
          beam(steel, point, [a, u + 0.024, 0.37], [c, v + 0.024, -0.37], 0.053, 0.067, 0x326ea4)
        for (const side of sides) {
          const w = side * 0.386
          beam(steel, point, [a, u - 0.065, w], [c, v - 0.065, w], 0.073, 0.135, 0x225285)
        }
      }
      if (i % 2 === 0) block(steel, point, a, u, 0, 0.095, 0.08, 0.78, blue)
    }
  }
  for (const [a, c] of [
    [-22.25, -18.92],
    [21.08, 26.49],
  ]) {
    for (let i = 0; i < 4; i++) segment(a + ((c - a) * i) / 4, a + ((c - a) * (i + 1)) / 4)
  }
  for (const s of [-18.92, -9.32, 11.48, 21.08]) {
    block(steel, point, s, -0.12, 0, 0.94, 0.74, 1.32, 0x666475)
    if (deck(s) < 1) continue
    if (!legacy) {
      block(steel, point, s, -0.09, 0, 0.82, 0.71, 1.19, 0xd45036)
      block(steel, point, s, 0.57, 0, 0.94, 0.13, 1.25, 0xff8657)
      block(steel, point, s, 0.7, 0, 0.31, deck(s) - 0.89, 0.87, 0xb93d32)
      for (const side of sides) {
        for (const offset of [-0.18, 0.18])
          block(steel, point, s + offset, 0.63, side * 0.458, 0.082, deck(s) - 0.82, 0.09, 0xf45238)
        block(steel, point, s, 0.08, side * 0.608, 0.77, 0.07, 0.055, 0xffc279)
      }
      continue
    }
    for (const side of sides) {
      block(steel, point, s, 0.6, side * 0.35, 0.45, deck(s) - 0.75, 0.23, 0x465387)
      for (let i = 0; i < 5; i++) {
        const h = (deck(s) - 0.8) / 5
        beam(
          steel,
          point,
          [s - 0.2, 0.6 + h * (i + (side > 0 ? 1 : 0)), side * 0.47],
          [s + 0.2, 0.6 + h * (i + (side > 0 ? 0 : 1)), side * 0.47],
          0.042,
          0.04,
          0xe87653,
        )
      }
    }
  }
  mount(steel, 'bridge')
  const strip = mount(glow, 'bridge')
  const { position, color } = strip.geometry.attributes
  const palette = [
    0xff228a, 0xfd50ff, 0x6646ff, 0x00dfff, 0x11ff94, 0xffea18, 0xff781d, 0xff2020,
  ].map((v) => new Color(v))
  const tint = new Color()
  for (let i = 0; i < position.count; i++) {
    const t = Math.max(0, Math.min(6.999, ((-position.getZ(i) - 7) * 7) / 39.6))
    const j = Math.floor(t)
    tint.copy(palette[j]).lerp(palette[j + 1], t - j)
    color.setXYZ(i, tint.r, tint.g, tint.b)
  }

  // Soft LED spill along the edge of the deck. One draw in each camera.
  const dots = [],
    tints = []
  for (let s = -21.9; s < 26.4; s += 0.19) {
    const pos = point(s, deck(s) - 0.06, 0)
    const v = Math.max(0, Math.min(6.999, ((-pos[2] - 7) * 7) / 39.6)),
      j = Math.floor(v)
    tint.copy(palette[j]).lerp(palette[j + 1], v - j)
    for (const side of sides) {
      dots.push(...point(s, deck(s) - 0.055, side * 0.5))
      tints.push(tint.r, tint.g, tint.b)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(dots, 3))
  g.setAttribute('tint', new Float32BufferAttribute(tints, 3))
  const halo = new Points(
    g,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: `attribute vec3 tint;
      varying vec3 hue;
      void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);
       hue=tint*smoothstep(2.,15.,-p.z);
       gl_Position=projectionMatrix*p;
       gl_PointSize=clamp(830./max(1.,-p.z),3.,28.);
      }`,
      fragmentShader: `varying vec3 hue;
      void main(){
       float r=length(gl_PointCoord-.5)*2.;
       gl_FragColor=vec4(hue,.23*max(0.,1.-r)*max(0.,1.-r));
      }`,
    }),
  )
  world.add(halo)

  // Five bays facing the sea, paired side wings, courtyard and second hall.
  const local = (x, y, z) => [temple[0] + 0.29 * x + 0.957 * z, y, temple[1] + 0.957 * x - 0.29 * z]
  const stone = 0x978478,
    vermilion = 0xda3926,
    gold = 0xffcb6a
  const box = (...args) => block(hall, local, ...args)
  box(0, 0.61, 0, 5.64, 0.19, 6.5, stone)
  function roof(x, z, width, depth, h, rise) {
    const n = legacy ? (mobile ? 8 : 16) : mobile ? 6 : 12
    const vertex = (i, t, side) => {
      const q = (2 * i) / n - 1
      return [
        x + (q * width) / 2,
        h + rise * t * t + q ** 4 * (0.11 + 0.19 * t),
        z + (side * (1 - t) * depth) / 2,
      ]
    }
    for (let i = 0; i < n; i++) {
      for (const side of sides) {
        const at = (j, t) => vertex(j, t, side)
        for (const t of [0, 0.5]) {
          hall.face(
            ...[at(i, t), at(i + 1, t), at(i + 1, t + 0.5), at(i, t + 0.5)].map((v) => local(...v)),
            legacy ? (side < 0 ? 0xcf5c36 : 0x8e3725) : side < 0 ? 0xd76f48 : 0xa44733,
          )
        }
        beam(hall, local, at(i, 0), at(i + 1, 0), 0.045, 0.06, 0xf2a569)
        if (!legacy) {
          for (const t of [0, 0.5]) {
            const a = at(i, t),
              c = at(i, t + 0.5)
            const w = i === 0 ? 0.042 : 0.012
            const tile = (p, k) => local(p[0] + w * k, p[1] + 0.019, p[2])
            hall.face(
              tile(a, -1),
              tile(a, 1),
              tile(c, 1),
              tile(c, -1),
              i === 0 ? 0xf8dcc2 : 0xf9ab7a,
            )
          }
        } else if (!mobile)
          for (const t of [0, 0.5])
            beam(hall, local, at(i, t), at(i + 0.15, t + 0.5), 0.025, 0.03, 0xea8756)
      }
      beam(hall, local, vertex(i, 1, 1), vertex(i + 1, 1, 1), 0.085, 0.095, 0xfadba2)
    }
    for (const side of sides) {
      const a = vertex(side < 0 ? 0 : n, 1, 1)
      beam(hall, local, a, [a[0] + 0.12 * side, a[1] + 0.24, z], 0.068, 0.07, gold)
      if (!legacy) {
        const end = side < 0 ? 0 : n
        for (const dir of sides) {
          for (const t of [0, 0.5]) {
            const b = vertex(end, t, dir),
              c = vertex(end, t + 0.5, dir)
            hall.face(
              local(...b),
              local(...c),
              local(c[0], h, c[2]),
              local(b[0], h, b[2]),
              0xb7a899,
            )
          }
        }
        beam(
          hall,
          local,
          [a[0] - side * 0.21, a[1] - 0.03, z],
          [a[0] + side * 0.03, a[1] + 0.17, z],
          0.069,
          0.095,
          0xffead1,
        )
      }
    }
  }
  // Side doors are semicircular recesses set into white plaster, framed by dark stone.
  function moonDoor(x) {
    box(x, 0.8, -2.68, 1.04, 1.13, 0.79, 0xe8d6bf)
    box(x, 0.8, -3.09, 0.53, 0.46, 0.04, 0x322927)
    const arc = (i, r) =>
      local(x + r * Math.cos((Math.PI * i) / 10), 1.26 + r * Math.sin((Math.PI * i) / 10), -3.119)
    for (let i = 0; i < 10; i++) {
      hall.face(arc(i, 0.265), arc(i + 1, 0.265), arc(i + 1, 0), arc(i, 0), 0x322927)
      hall.face(arc(i, 0.265), arc(i + 1, 0.265), arc(i + 1, 0.307), arc(i, 0.307), 0x79706b)
    }
    for (const sign of sides) box(x + sign * 0.286, 0.8, -3.1, 0.042, 0.46, 0.045, 0x79706b)
    box(x, 1.59, -3.1, 0.42, 0.15, 0.053, 0xb8884f)
    box(x, 1.78, -3.16, 0.18, 0.14, 0.15, 0xff4824)
  }
  if (!legacy) {
    for (let i = 0; i < 3; i++)
      box(0, 0.59 + i * 0.065, -3.53 + i * 0.13, 4.1 - i * 0.1, 0.077, 0.34, 0xaca49a)
    for (const sign of sides) {
      moonDoor(sign * 1.16)
      const x = sign * 2.25
      box(x, 1.45, -3.13, 1, 0.076, 0.04, 0x3c5691)
      for (const dir of sides) {
        box(x + dir * 0.31, 0.86, -3.13, 0.037, 0.55, 0.04, 0xc5b6a6)
        beam(
          hall,
          local,
          [x - 0.2, 1.24 + dir * 0.18, -3.14],
          [x + 0.2, 1.24 - dir * 0.18, -3.14],
          0.035,
          0.024,
          0xe3d4bd,
        )
      }
      // Raised bell and drum pavilions above the connecting wings.
      box(x, 1.93, 0, 0.94, 0.102, 0.96, 0x606774)
      for (const dx of sides)
        for (const dz of sides) box(x + dx * 0.35, 2.03, dz * 0.34, 0.073, 0.35, 0.073, vermilion)
      box(x, 2.08, 0, 0.33, 0.25, 0.32, 0xce9f57)
      roof(x, 0, 1.08, 1.01, 2.38, 0.21)
      box(x, 2.63, 0, 0.08, 0.21, 0.09, gold)
    }
  }
  for (const side of sides) {
    box(2.25 * side, 0.8, 0, 1.02, 0.87, 6.2, stone)
    for (const z of [-2, 0, 2]) roof(2.25 * side, z, 1.23, 2.15, 1.67, 0.31)
    box(2.25 * side, 1.04, -3.11, 0.47, 0.41, 0.035, 0x433339)
  }
  for (const [z, h] of [
    [-2, 1.94],
    [1.89, 2.14],
  ]) {
    box(0, 0.8, z + 0.24, 3.57, h - 0.8, 1.47, 0x793528)
    for (const x of [-1.76, -0.6, 0.6, 1.76]) {
      box(x, 0.8, z - 0.91, 0.105, h - 0.8, 0.105, vermilion)
      box(x, 0.8, z - 0.91, 0.15, 0.22, 0.15, stone)
      box(x, h - 0.16, z - 0.91, 0.21, 0.09, 0.21, gold)
    }
    for (const x of [-1.17, 0, 1.17]) {
      box(x, 0.8, z - 0.52, 0.65, 0.77, 0.08, 0x301b22)
      box(x, h - 0.3, z - 0.96, 0.48, 0.17, 0.07, gold)
      if (!mobile)
        for (const sign of sides)
          box(x + sign * 0.38, h - 0.41, z - 0.87, 0.114, 0.18, 0.114, 0xff5228)
    }
    box(0, h - 0.09, z - 0.91, 3.79, 0.12, 0.17, vermilion)
    if (!legacy && z < 0) {
      for (const side of sides) {
        roof(side * 1.2, z, 1.19, 2.43, h, 0.31)
        box(side * 0.49, 0.81, -3.02, 0.095, 0.94, 0.118, 0x695249)
        box(side * 0.49, 1.26, -3.09, 0.043, 0.47, 0.018, gold)
        box(side * 0.31, 1.75, -3.14, 0.087, 0.14, 0.087, gold)
      }
      box(0, 1.62, -3.1, 0.51, 0.204, 0.07, 0x342623)
      for (const x of [-0.15, 0, 0.15]) box(x, 1.68, -3.145, 0.067, 0.086, 0.01, gold)
      roof(0, z, 1.35, 2.66, h + 0.058, 0.39)
    } else roof(0, z, 3.84, 2.32, h, 0.57)
  }
  mount(hall, 'building')
  return (time, light, lit) => {
    strip.material.color.setScalar(
      lit === false ? 0.78 : 2.1 + 0.13 * Math.sin(time * 0.8) + Math.min(1, light || 0),
    )
  }
}
