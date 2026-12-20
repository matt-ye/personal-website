// Five metres per unit. Positive station runs towards Bali.
export function bridge17(scene, batch, mobile) {
  const structure = batch(),
    lights = batch(),
    port = batch(),
    walkway = batch()
  const sides = [-1, 1]
  const white = 0xffedcf,
    ice = 0xaadfff,
    gold = 0xffba61

  function frame(x, z, dx, dz) {
    const length = Math.hypot(dx, dz)
    return (s, y, w = 0) => [x + (dx * s + dz * w) / length, y, z + (dz * s - dx * w) / length]
  }
  function join(b, a, c, colors) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length
      b.face(a[i], a[j], c[j], c[i], colors[i % colors.length])
    }
  }
  function block(b, p, s, y, w, length, h, width, color, taper = 1) {
    const ring = (t, k) =>
      [-1, 1, 1, -1].map((u, i) =>
        p(s + (u * length * k) / 2, t, w + ((i < 2 ? -1 : 1) * width * k) / 2),
      )
    const top = ring(y + h, taper)
    join(b, ring(y, 1), top, [color])
    b.face(...top, color)
  }
  // Crossed ribbons keep the fine stays visible from above and from shore.
  function stay(a, b, r, color) {
    for (const axis of [0, 1, 2]) {
      if (Math.abs(a[axis] - b[axis]) >= Math.hypot(...a.map((x, i) => x - b[i])) * 0.72) continue
      const offset = (v, k) => v.map((x, i) => (i === axis ? x + k * r : x))
      lights.face(offset(a, -1), offset(a, 1), offset(b, 1), offset(b, -1), color)
    }
  }
  const p = frame(339.6, -277.7, -0.243, 0.97)
  const road = (s, y = 0, w = 0) =>
    p(
      s,
      y + 5.75 - Math.max(0, s - 98) * 0.056 - Math.max(0, -s - 29) * 0.103,
      w - 0.004 * Math.max(0, s - 105) ** 2,
    )
  const spread = (s) => 0.46 + 2.12 * Math.exp(-(s * s) / 525)
  for (const side of sides) {
    function deck(s) {
      const at = (w, y) => road(s, y, side * (spread(s) + w))
      return [
        at(0, 0),
        at(3.9, 0),
        at(4.7, 0.06),
        at(4.7, -0.13),
        at(3.8, -0.24),
        at(3.15, -0.95),
        at(0.52, -0.95),
        at(0, -0.34),
      ]
    }
    for (let s = -78; s < 189; s += 3) {
      join(structure, deck(s), deck(s + 3), [
        0x30313e,
        0x574c51,
        gold,
        0xb67754,
        0x766278,
        0x302738,
        0x474359,
        0xffce90,
      ])
      const line = (d, w, y) => road(d, y, side * (spread(d) + w))
      for (const w of [0.09, 3.55, 4.68]) {
        lights.face(
          line(s, w, 0),
          line(s + 3, w, 0),
          line(s + 3, w, 0.21),
          line(s, w, 0.21),
          w > 4 ? white : 0xc99262,
        )
      }
      structure.face(
        line(s, 1.83, 0.015),
        line(s + 1.4, 1.83, 0.015),
        line(s + 1.4, 1.9, 0.015),
        line(s, 1.9, 0.015),
        0xc6b6a4,
      )
      if (s % 6 === 0) {
        stay(line(s, 3.58, 0), line(s, 3.58, 1.52), 0.033, 0xa29687)
        stay(line(s, 3.58, 1.52), line(s, 3.06, 1.62), 0.063, white)
      }
    }
    for (const s of [-66, -51, -35, 90, 109, 127, 145, 163, 181]) {
      const [x, y, z] = road(s, -0.9, side * 2.6)
      const pier = frame(x, z, -0.243, 0.97)
      block(structure, pier, 0, -0.3, 0, 1.35, y + 0.3, 1.34, 0x63566d, 1.2)
      block(structure, pier, 0, y - 0.85, 0, 1.5, 0.85, 1.7, 0xa28d81, 1.72)
    }
    for (const [direction, count, span] of [
      [1, 27, 89],
      [-1, 20, 35],
    ]) {
      for (let i = 0; i < count; i++) {
        const f = i / (count - 1),
          s = direction * (8 + (span - 8) * f)
        stay(
          p(direction * 0.75, 17 + 23.6 * f, side * (1.14 - 0.52 * f)),
          road(s, 0.17, side * (spread(s) + 0.07)),
          mobile ? 0.055 : 0.044,
          side > 0 ? 0xffe7c6 : 0xa9c8f8,
        )
      }
    }
  }
  block(structure, p, 0, -0.4, 0, 9.4, 1.4, 6.1, 0x45405a, 0.92)
  // Concave flanks, a flared foot and a narrow, faceted crown.
  const towerRing = (y) => {
    const a = 0.69 + 3.49 * Math.exp(-y / 8.4),
      w = 0.55 + 1.7 * Math.exp(-y / 16)
    return [
      [-a, -w],
      [-a * 0.86, -w],
      [0, -w * 0.38],
      [a * 0.86, -w],
      [a, -w],
      [a, w],
      [a * 0.86, w],
      [0, w * 0.38],
      [-a * 0.86, w],
      [-a, w],
    ].map(([s, d]) => p(s, y, d))
  }
  for (let i = 0; i < 28; i++) {
    const a = towerRing(1 + (41.2 * i) / 28),
      b = towerRing(1 + (41.2 * (i + 1)) / 28)
    const tint = i < 6 ? 0xffab7d : i < 14 ? 0xffdaf2 : 0xdadfff
    join(lights, a, b, [white, tint, 0x867db2, ice, 0xfce8da, ice, 0xb2a5db, tint, white, 0xb3cde9])
  }
  block(lights, p, 0, 42.2, 0, 1.44, 0.08, 1.35, white)
  block(lights, p, 0, 42.28, 0, 0.24, 0.22, 0.24, 0xff463a)

  const foot = frame(200.2, -459.92, -4.9, 29.1)
  const arch = (s, y, w) => foot(s, 0.68 + 2.4 * Math.sin((Math.PI * s) / 32) + y, w)
  for (let s = 0; s < 32; s++) {
    const section = (d) =>
      [
        [0, -1],
        [0, 1],
        [-0.32, 0.8],
        [-0.32, -0.8],
      ].map(([y, w]) => arch(d, y, w))
    join(walkway, section(s), section(s + 1), [0xac7061, 0xffabc5, 0x523858, ice])
    for (const side of sides) stay(arch(s, 0.22, side), arch(s + 1, 0.22, side), 0.05, white)
  }
  for (const side of sides) {
    const mast = (t) => {
      const a = 0.96 - 0.79 * t,
        w = side * (1.25 - t)
      return [
        [-a, -0.22],
        [a, -0.22],
        [a, 0.22],
        [-a, 0.22],
      ].map(([s, d]) => foot(22 - 3 * t * t + s, 11 * t, w + d))
    }
    for (let i = 0; i < 9; i++)
      join(walkway, mast(i / 9), mast((i + 1) / 9), [ice, white, 0xff9ab9, 0xa193cd])
    for (const s of [2, 4, 6, 8, 10, 12, 14, 29, 30, 31])
      stay(foot(19, 10.95, side * 0.3), arch(s, 0, side), 0.046, white)
  }

  const hotel = frame(287.7, -426.7, 1, 0.78)
  for (let i = 0; i < 9; i++) {
    const len = 34 - Math.max(0, i - 2) * 3,
      y = 0.58 + i * 0.83
    block(port, hotel, 0, y, 0, len, 0.8, 7.6, 0x826476)
    block(port, hotel, 0, y + 0.8, 0, len + 0.5, 0.12, 8.1, 0xffc085)
    for (const side of sides)
      for (let j = 1; j < len - 1; j++) {
        const s = j - len / 2,
          w = side * 3.81
        port.face(
          hotel(s, y + 0.2, w),
          hotel(s + 0.58, y + 0.2, w),
          hotel(s + 0.58, y + 0.7, w),
          hotel(s, y + 0.7, w),
          (j * 17 + i * 5) % 7 < 4 ? white : 0x312b43,
        )
      }
  }
  for (const s of [-7, 7]) {
    block(port, hotel, s, 6.3, 0, 3.8, 3, 4.5, 0xdbaa89)
    block(port, hotel, s, 9.3, 0, 4, 0.23, 4.7, white)
    block(port, hotel, s, 9.53, 0, 4, 2.8, 4.7, 0x433555, 0.04)
  }
  const ring = (r, y) =>
    Array.from({ length: 16 }, (_, i) => [
      304.55 + r * Math.cos((i * Math.PI) / 8),
      y,
      -415.4 + r * Math.sin((i * Math.PI) / 8),
    ])
  for (const [r, y, h, c] of [
    [0.38, 0.5, 20, ice],
    [1.52, 17, 0.28, 0x559aff],
    [1.49, 17.28, 0.85, 0x524577],
    [1.52, 18.13, 0.21, ice],
    [0.69, 19.5, 1.05, 0xc99fff],
    [0.09, 20.55, 2.8, white],
  ]) {
    join(port, ring(r, y), ring(r, y + h), [c, c, 0x8388bf])
  }
  for (const [x, z, len] of [
    [255.64, -454.68, 14.7],
    [248.76, -460.4, 18.4],
    [241.06, -461.84, 18.4],
  ]) {
    const dock = frame(x, z, -0.17, 1)
    block(port, dock, len / 2, 0, 0, len, 0.32, 0.6, 0xa6765a)
    for (let s = 2; s < len; s += mobile ? 4 : 2.4)
      for (const side of sides) {
        const w = side * 1.78
        block(port, dock, s, -0.08, w, 1, 0.39, 2.75, 0xbac4df, 1.18)
        block(port, dock, s, 0.31, w, 0.82, 0.32, 1.38, 0x39324e, 0.82)
        block(port, dock, s, 0.63, w, 0.77, 0.09, 1.33, white)
        if (side === 1) stay(dock(s, 0.63, w), dock(s, 2.67, w), 0.026, ice)
      }
  }
  let material
  for (const b of [structure, lights, port, walkway]) {
    const mesh = b.mesh()
    mesh.userData.contact = b === port ? 'building' : 'bridge'
    scene.add(mesh)
    if (b === lights) {
      material = mesh.material
    }
  }
  return (time, light, lit) => {
    const glow = lit === false ? 0.78 : 1 + 0.045 * Math.sin(time * 0.75)
    const pulse = lit ? Math.min(1, light) : 0
    material.color.setRGB(glow + 0.33 * pulse, glow + 0.14 * pulse, glow + 0.04 * pulse)
  }
}
