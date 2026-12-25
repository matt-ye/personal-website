import * as T from 'three'
import { mounts } from './lake-score29.js'

// Shuishe -> Xuanguang -> Ita Thao -> Shuishe. Ease the turn between
// pontoons 2 and 3 rather than following the last OSM chord through berth 3.
export function loopPath(g) {
  const [ita, , xu, shui] = g.routes
  const ring = [
    [41, -10],
    ...xu.slice(0, -1).reverse(),
    ...ita.slice(2, -1).reverse(),
    [869, 782],
    ...shui.slice(1, -1).reverse(),
    [57, -9],
    [43, -8],
    [23, -27],
  ]
  // Round sharp bends before measuring the loop, including the wrap at Shuishe.
  const vertices = []
  ring.forEach(([x, z], i) => {
    const inset = ([u, v]) => {
      const f = Math.min(0.25, 5 / Math.hypot(u - x, v - z))
      return [x + (u - x) * f, z + (v - z) * f]
    }
    const a = inset(ring[(i + ring.length - 1) % ring.length]),
      b = inset(ring[(i + 1) % ring.length])
    for (let j = 0; j <= 4; j++) {
      const t = j / 4
      vertices.push([x, z].map((p, k) => a[k] * (1 - t) ** 2 + 2 * t * (1 - t) * p + b[k] * t * t))
    }
  })
  return [...vertices, vertices[0]]
}
export function voyage(g) {
  const points = loopPath(g)
  let length = 0
  const legs = points.slice(1).map(([u, v], i) => {
    const [x, z] = points[i],
      start = length,
      d = Math.hypot(u - x, v - z)
    length += d
    return { x, z, start, d, dx: (u - x) / d, dz: (v - z) / d }
  })
  function at(s, out = []) {
    const n = ((s % length) + length) % length
    let lo = 0,
      hi = legs.length - 1
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (legs[mid].start <= n) lo = mid
      else hi = mid - 1
    }
    const l = legs[lo]
    out[0] = l.x + (n - l.start) * l.dx
    out[1] = l.z + (n - l.start) * l.dz
    return out
  }
  return { at, length }
}
function hull(b, x, z, angle, paint, s = 1) {
  const c = Math.cos(angle),
    sn = Math.sin(angle)
  const p = (u, y, v) => [x + s * (u * c - v * sn), s * y, z + s * (u * sn + v * c)]
  const ring = [
    [-4, -1.05],
    [2.9, -1.05],
    [4.45, 0],
    [2.9, 1.05],
    [-4, 1.05],
  ]
  ring.forEach(([u, v], i) => {
    const [a, d] = ring[(i + 1) % ring.length]
    b.face(
      p(u * 0.88, -0.1, v * 0.8),
      p(a * 0.88, -0.1, d * 0.8),
      p(a, 0.58, d),
      p(u, 0.58, v),
      0xe3e9f0,
    )
    b.face(p(u, 0.58, v), p(a, 0.58, d), p(0, 0.58, 0), p(0, 0.58, 0), 0x607787)
  })
  function box(u, y, v, w, h, d, color) {
    const pts = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
    const top = pts.map(([i, j]) => p(u + (i * w) / 2, y + h, v + (j * d) / 2))
    const bot = pts.map(([i, j]) => p(u + (i * w) / 2, y, v + (j * d) / 2))
    for (let k = 0; k < 4; k++) b.face(bot[k], bot[(k + 1) % 4], top[(k + 1) % 4], top[k], color)
    b.face(...top, color)
  }
  box(-0.2, 0.58, 0, 6.2, 1, 1.91, 0x1c3549)
  box(-0.2, 1.58, 0, 6.73, 0.16, 2.16, paint)
  box(1, 1.74, 0, 1.9, 0.31, 1.25, 0xe8d4ae)
  box(0, 1.73, 0, 0.09, 0.89, 0.1, 0xede8dc)
  for (let j = -3; j < 4; j++)
    box(j * 0.84 - 0.15, 0.79, 0, 0.72, 0.62, 1.95, j % 3 ? 0xffd892 : 0x8bd5da)
  for (const side of [-1, 1]) box(2.83, 1.56, side, 0.2, 0.19, 0.2, side > 0 ? 0xff4a35 : 0x66ffa7)
}

export function fleet({ scene, batch, mobile }, g) {
  const dock = batch()
  const paint = [0x3ba6c5, 0xe77142, 0x71b17c, 0xffcc84]
  for (const {
    at: [x, , z],
  } of mounts) {
    dock.box(x, -0.1, z, 4.3, 0.63, 2.6, 0x374456)
    for (const s of [-1, 1]) dock.box(x + 1.84 * s, 0.54, z, 0.27, 0.22, 0.25, 0xe2a26b)
    for (let j = -1; j <= 1; j++) dock.box(x + j, 0.53, z, 0.84, 0.2, 1.9, 0x516070)
  }
  for (const [i, [x, z, dir]] of [
    [7, -16, 0.77],
    [15, -8, 0.77],
    [18, -27, 0.76],
    [26, -19, 0.76],
    [34, -33, 0.78],
    [43, -25, 0.78],
    [42, -38, 0.77],
    [50, -31, 0.77],
  ].entries()) {
    hull(dock, x, z, dir, paint[i % 4], 0.86)
  }
  scene.add(dock.mesh())
  const { length, at } = voyage(g)
  const offsets = [63, length - 124, 438, 796, 1350, 1760, 2010]
  const boats = offsets.slice(0, mobile ? 4 : 7).map((offset, i) => {
    const b = batch()
    hull(b, 0, 0, 0, paint[i % 4])
    const boat = b.mesh()
    scene.add(boat)
    return { boat, offset }
  })
  const wakes = batch()
  for (let i = 0; i < boats.length * 2 * 14; i++)
    wakes.face(
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      new T.Color(0x90ced1).multiplyScalar(0.68 * (1 - (i % 14) / 14)),
    )
  const wake = wakes.mesh()
  wake.frustumCulled = false
  const attr = wake.geometry.attributes.position
  attr.setUsage(T.DynamicDrawUsage)
  scene.add(wake)
  const point = [],
    ahead = []
  return (t) => {
    let k = 0
    for (const { boat, offset } of boats) {
      const s = (length * (t % 576)) / 576 + offset,
        [x, z] = at(s),
        a = at(s - 3),
        b = at(s + 3)
      boat.position.set(x, 0.035 * Math.sin(t * 2 + offset), z)
      boat.rotation.y = Math.atan2(a[1] - b[1], b[0] - a[0])
      for (const side of [-1, 1]) {
        let px, pz, qx, qz
        for (let j = 0; j <= 14; j++) {
          const u = s - 3.5 - j * 1.25,
            [a, b] = at(u, point),
            [m, n] = at(u + 0.6, ahead)
          const theta = Math.atan2(n - b, m - a),
            w = side * (0.7 + j * 0.23 + 0.12 * Math.sin(t * 4 + j))
          const outer = w + side * (0.21 + 0.14 * Math.sin(j * 3 - t * 5))
          const dx = -Math.sin(theta),
            dz = Math.cos(theta)
          const x = a + w * dx,
            z = b + w * dz,
            u2 = a + outer * dx,
            v2 = b + outer * dz
          if (j) {
            attr.setXYZ(k++, px, 0.055, pz)
            attr.setXYZ(k++, qx, 0.055, qz)
            attr.setXYZ(k++, u2, 0.055, v2)
            attr.setXYZ(k++, u2, 0.055, v2)
            attr.setXYZ(k++, x, 0.055, z)
            attr.setXYZ(k++, px, 0.055, pz)
          }
          px = x
          pz = z
          qx = u2
          qz = v2
        }
      }
    }
    attr.needsUpdate = true
  }
}
