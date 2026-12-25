import * as T from 'three'

// arc length table, shared by the viaduct, stations and all five articulated cars
export function route(points) {
  const path = points.map(([x, z]) => new T.Vector3(x, 0, z))
  let length = 0
  const spans = path
    .slice(1)
    .map((b, i) => {
      const a = path[i],
        start = length
      const d = b.distanceTo(a)
      length += d
      return { a, b, start, d, dir: b.clone().sub(a).normalize() }
    })
    .filter((s) => s.d > 0)
  function nearest(x, z) {
    let best = Infinity,
      distance = 0
    for (const { a, dir, start, d } of spans) {
      const t = T.MathUtils.clamp((x - a.x) * dir.x + (z - a.z) * dir.z, 0, d)
      const r = Math.hypot(a.x + t * dir.x - x, a.z + t * dir.z - z)
      if (r < best) {
        best = r
        distance = start + t
      }
    }
    return distance
  }
  const begin = nearest(-82, -138),
    end = nearest(137, 154)
  function at(s, offset = 0) {
    s = T.MathUtils.clamp(s, 0, length)
    let lo = 0,
      hi = spans.length - 1
    while (lo < hi) {
      const m = (lo + hi + 1) >> 1
      if (spans[m].start > s) hi = m - 1
      else lo = m
    }
    const { a, dir, start } = spans[lo]
    const ramp = Math.min(
      T.MathUtils.smoothstep(s, begin - 36, begin + 28),
      1 - T.MathUtils.smoothstep(s, end - 18, end + 38),
    )
    return [
      a.x + dir.x * (s - start) - dir.z * offset,
      1.33 + ramp * 4.9,
      a.z + dir.z * (s - start) + dir.x * offset,
    ]
  }
  return { at, length, nearest }
}

export function tram({ scene, batch, beam, mobile }, geo) {
  const deck = batch(),
    trains = []
  const lines = geo.tracks.map(route)
  const move = ([x, y, z], h) => [x, y + h, z]
  for (const [i, { at, length, nearest }] of lines.entries()) {
    const side = i ? 1 : -1
    for (let s = 0; s < length; s += mobile ? 7.5 : 5) {
      const end = Math.min(s + (mobile ? 7.5 : 5), length)
      const a = at(s),
        b = at(end)
      const near = Math.hypot(a[0], a[2]) < (mobile ? 125 : 280)
      deck.face(at(s, -1.15), at(end, -1.15), at(end, 1.15), at(s, 1.15), 0x5f737c)
      if (near)
        for (const j of [-0.36, 0.36])
          beam(deck, move(at(s, j), 0.08), move(at(end, j), 0.08), 0.095, 0xb6d6ce)
      if (a[1] > 1.4 || b[1] > 1.4) {
        for (const j of [-1.15, 1.15]) {
          const p = at(s, j),
            q = at(end, j)
          deck.face(p, q, move(q, -0.78), move(p, -0.78), 0x657084)
          if (near) beam(deck, move(p, 0.38), move(q, 0.38), 0.083, 0x8ddcd2)
        }
        deck.face(
          move(at(s, -1.15), -0.78),
          move(at(end, -1.15), -0.78),
          move(at(end, 1.15), -0.78),
          move(at(s, 1.15), -0.78),
          0x374150,
        )
        if (s % 15 === 0) deck.box(a[0], -0.16, a[2], 1.14, a[1] - 0.5, 1.12, 0x46576b, 1.45)
      }
    }
    const stop = nearest(74, -6)
    for (const [, x, z] of geo.stations) {
      const s = nearest(x, z)
      const p = at(s, side * 2)
      if (Math.hypot(p[0] - x, p[2] - z) > 14) continue
      for (let j = -10; j < 10; j += 2) {
        const l = at(s + j, side * 2.1),
          r = at(s + j + 2, side * 2.1)
        for (const [y, w, c] of [
          [0.09, 1.2, 0xa9afa9],
          [2.13, 1.38, 0x668598],
        ]) {
          deck.face(
            move(at(s + j, side * 2.1 - w), y),
            move(at(s + j + 2, side * 2.1 - w), y),
            move(at(s + j + 2, side * 2.1 + w), y),
            move(at(s + j, side * 2.1 + w), y),
            c,
          )
        }
        beam(deck, move(l, 2), move(r, 2), 0.18, 0xffdf9f)
        if (j % 4 === 0) deck.box(l[0], l[1], l[2], 0.16, 2.1, 0.16, 0xc4d1cd)
      }
    }
    const body = batch()
    body.box(0, 0.14, 0, 3.16, 1.46, 1.36, 0xe0eeee, 0.93)
    body.box(0, 0.58, 0, 3.19, 0.76, 1.38, 0x112a41)
    body.box(0, 0.39, 0, 3.18, 0.21, 1.39, 0x87d438)
    body.box(0, 1.6, 0, 2.1, 0.15, 0.97, 0x54717b)
    for (let k = -2; k < 3; k++)
      body.box(k * 0.58, 0.71, 0, 0.5, 0.52, 1.4, k === 2 ? 0x6dbfd4 : 0xffdf98)
    const m = body.mesh(),
      cars = new T.InstancedMesh(m.geometry, m.material, 5)
    cars.frustumCulled = false
    scene.add(cars)
    const dummy = new T.Object3D()
    trains.push((t) => {
      // Both ends of the reset lie outside the central waterfront.
      const f = ((t / 192 + (i ? 0.36 : 0.5)) % 1) * 2 - 1
      const s = stop + side * f * 395
      for (let k = 0; k < 5; k++) {
        const distance = s + (k - 2) * 3.27,
          a = at(distance - 1.55),
          b = at(distance + 1.55)
        dummy.position.set(...at(distance))
        dummy.rotation.set(
          0,
          Math.atan2(a[2] - b[2], b[0] - a[0]),
          Math.atan2(b[1] - a[1], 3.1),
          'YXZ',
        )
        dummy.updateMatrix()
        cars.setMatrixAt(k, dummy.matrix)
      }
      cars.instanceMatrix.needsUpdate = true
    })
  }
  const structure = deck.mesh()
  structure.userData.contact = 'bridge'
  scene.add(structure)
  return (t) => trains.forEach((move) => move(t))
}
