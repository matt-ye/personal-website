import { road, spread, start, end } from './span18.js'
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
    for (let s = start; s < end; s += 3) {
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
      // Lane paint, sidewalks and edge barriers follow both taper and grade.
      for (const w of [0.37, 1.33, 2.29, 3.25]) {
        const stop = w === 0.37 || w === 3.25 ? s + 3 : s + 1.45
        structure.face(
          line(s, w, 0.018),
          line(stop, w, 0.018),
          line(stop, w + 0.047, 0.018),
          line(s, w + 0.047, 0.018),
          w === 0.37 ? 0xffd08e : 0xe2ded6,
        )
      }
      structure.face(
        line(s, 3.66, 0.064),
        line(s + 3, 3.66, 0.064),
        line(s + 3, 4.6, 0.064),
        line(s, 4.6, 0.064),
        0x996857,
      )
      if (!mobile) {
        for (const w of [3.57, 4.67]) {
          stay(line(s, w, 0.07), line(s, w, 0.33), 0.028, 0xe5d4cd)
          stay(line(s, w, 0.33), line(s + 3, w, 0.33), 0.022, 0xe5d4cd)
        }
        const low = (d) => Math.max(-0.91, 0.65 - line(d, 0, 0)[1])
        structure.face(
          line(s, 3.18, low(s)),
          line(s + 3, 3.18, low(s + 3)),
          line(s + 3, 3.52, -0.62),
          line(s, 3.52, -0.62),
          0x605467,
        )
      }
      if (s % 6 === 0) {
        stay(line(s, 3.58, 0), line(s, 3.58, 1.52), 0.033, 0xa29687)
        stay(line(s, 3.58, 1.52), line(s, 3.06, 1.62), 0.063, white)
      }
    }
    // Retaining walls seal the shallow last sections on both riverbanks.
    for (const from of [start, end - 21]) {
      for (let s = from; s < from + 21; s += 3) {
        for (const k of [0.1, 3.9]) {
          const at = (d, y) => road(d, y, side * (spread(d) + k))
          const ground = (d) => {
            const v = at(d, 0)
            v[1] = 0.59
            return v
          }
          structure.face(ground(s), ground(s + 3), at(s + 3, -0.16), at(s, -0.16), 0x65596a)
        }
      }
    }
    for (const s of [-66, -51, -35, 90, 109, 127, 145, 163, 181]) {
      const [x, y, z] = road(s, -0.9, side * 2.6)
      if (y < 0.7) continue
      const [x2, , z2] = road(s + 1, -0.9, side * 2.6)
      const pier = frame(x, z, x2 - x, z2 - z)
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
          p(direction * 0.75, 17 + 21.4 * f, side * (1.14 - 0.52 * f)),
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
    const a = towerRing(1 + (39 * i) / 28),
      b = towerRing(1 + (39 * (i + 1)) / 28)
    const tint = i < 6 ? 0xffab7d : i < 14 ? 0xffdaf2 : 0xdadfff
    join(lights, a, b, [white, tint, 0x867db2, ice, 0xfce8da, ice, 0xb2a5db, tint, white, 0xb3cde9])
    // Recessed central seams and edge strips follow the two sculpted faces.
    for (const k of [1, 2, 3, 6, 7, 8]) {
      const seam = k === 2 || k === 7
      stay(a[k], b[k], seam ? 0.084 : 0.042, seam ? 0x474e73 : 0xfff4d6)
    }
    if (i % 3 === 1 && !mobile) {
      for (const k of [1, 2, 6, 7]) stay(a[k], a[k + 1], 0.013, 0x958fb2)
    }
  }
  for (const side of sides) {
    for (let i = 0; i < (side > 0 ? 27 : 20); i++) {
      const y = 17 + (21.4 * i) / (side > 0 ? 26 : 19)
      block(structure, p, side * 0.748, y - 0.12, 0, 0.23, 0.24, 0.88, 0x655e77)
    }
  }
  block(lights, p, 0, 40, 0, 1.44, 0.08, 1.35, white)
  block(lights, p, 0, 40.08, 0, 0.24, 0.22, 0.24, 0xff463a)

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
    for (const side of sides) {
      stay(arch(s, 0.24, side), arch(s + 1, 0.24, side), 0.033, white)
      stay(arch(s, 0, side), arch(s, 0.24, side), 0.026, 0xc688a0)
      stay(
        arch(s, -0.24, 0.82 * side),
        arch(s + 1, -0.24, 0.82 * side),
        0.051,
        side > 0 ? 0xff8fbc : ice,
      )
      if (!mobile) stay(arch(s, 0.12, side), arch(s + 1, 0.12, side), 0.014, 0x9585ae)
    }
    if (!mobile) stay(arch(s, 0.01, -0.97), arch(s, 0.01, 0.97), 0.014, 0x805458)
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
    for (const s of [2, 5, 8, 11, 14, 28, 31])
      stay(foot(19, 10.95, side * 0.3), arch(s, 0, side), 0.046, white)
  }

  for (const side of sides) {
    for (let i = 0; i < 9; i++) {
      const point = (t) => foot(22 - 3 * t * t, 11 * t, side * (1.47 - t))
      stay(point(i / 9), point((i + 1) / 9), 0.052, side > 0 ? 0xff99ac : 0x9cbfff)
    }
    block(walkway, foot, 22, -0.15, side * 1.24, 3.1, 1.15, 1.15, 0x6e6685, 0.74)
  }
  for (const s of [3, 28]) {
    const top = arch(s, -0.26, 0)[1]
    block(walkway, foot, s, -0.15, 0, 0.76, top + 0.15, 1.36, 0x7d7089, 1.3)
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
    // Keep the fingers on the mapped pontoons. Each slip shares the same
    // static batches as the harbour, including its reflection and collision mesh.
    block(port, dock, len / 2, 0, 0, len, 0.49, 0.61, 0x916c54)
    for (const sign of sides)
      block(port, dock, len / 2, 0.48, 0.28 * sign, len, 0.04, 0.045, 0xffc38a)
    const step = mobile ? 3.6 : 2.4
    for (let s = 1.35, j = 0; s < len - 0.42; s += step, j++) {
      block(port, dock, s, 0.45, 0, 0.14, 0.36, 0.14, 0x465773)
      block(port, dock, s, 0.81, 0, 0.15, 0.09, 0.15, white)
      for (const side of sides) {
        const id = Math.floor(x) + j * 7 + side
        const sail = id % 3 === 0,
          scale = 0.9 + 0.045 * (id % 4)
        const accent = [0x1d6475, 0xda6e44, 0x3c5179, 0x283554, 0xaa554c][id % 5]
        // Local fore-aft axis points out of the berth.
        const point = (u, y, v = 0) => dock(s + v * side * scale, y, side * (1.82 + u * scale))
        const outline = [
          [-1.26, -0.37],
          [-1, -0.5],
          [0.45, -0.5],
          [1.06, -0.33],
          [1.49, 0],
          [1.06, 0.33],
          [0.45, 0.5],
          [-1, 0.5],
          [-1.26, 0.37],
        ]
        const rail = (h, k) =>
          outline.map(([u, v]) => point(u * k, h + Math.max(u, 0) * 0.067, v * k))
        let prev = rail(-0.055, 0.78)
        for (const [h, k, c] of [
          [0.075, 0.94, 0x253651],
          [0.14, 0.96, accent],
          [0.36, 1, 0xd7e2ed],
        ]) {
          const next = rail(h, k)
          join(port, prev, next, [c])
          prev = next
        }
        for (let i = 0; i < prev.length; i++)
          port.face(prev[i], prev[(i + 1) % prev.length], point(0, 0.36), point(0, 0.36), 0xe2d3b6)
        block(port, point, -0.08, 0.36, 0, 1.43, 0.13, 0.79, 0xdee9fb, 0.92)
        block(port, point, -0.08, 0.49, 0, 1.27, sail ? 0.17 : 0.28, 0.715, 0x233950, 0.77)
        const h = sail ? 0.66 : 0.77
        block(port, point, -0.11, h, 0, 1.12, 0.059, 0.67, id % 4 === 0 ? accent : 0xfff7dc)
        if (sail) {
          stay(point(0.08, h), point(0.08, 3.15), 0.019, ice)
          stay(point(0.08, 0.98), point(-1.09, 0.96), 0.033, accent)
          if (!mobile)
            for (const u of [-1.15, 1.37]) stay(point(0.08, 3.07), point(u, 0.45), 0.008, 0x90a5be)
        } else if (!mobile) {
          block(port, point, 0.01, h + 0.06, 0, 0.31, 0.1, 0.24, 0xe6eaf2)
          stay(point(0.13, h + 0.09), point(0.13, 1.24), 0.018, ice)
        }
        for (const sign of sides) {
          if (id % 4 !== 1)
            block(port, point, -0.19, 0.52, sign * 0.348, 0.45, 0.084, 0.02, 0xffc477)
          if (mobile) continue
          stay(
            point(-1.23, 0.39, 0.31 * sign),
            dock(s + 0.64 * sign * side, 0.55, 0.25 * side),
            0.011,
            0xc3ac89,
          )
          for (const u of [-0.74, 0.16])
            block(port, point, u, 0.15, 0.506 * sign, 0.082, 0.26, 0.082, 0x556886)
          stay(point(0.53, 0.55, 0.46 * sign), point(1.41, 0.63), 0.013, white)
          stay(point(0.53, 0.41, 0.46 * sign), point(0.53, 0.55, 0.46 * sign), 0.013, white)
        }
      }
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
