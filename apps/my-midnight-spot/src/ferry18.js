import * as T from 'three'

// Two boats on opposite legs of a stylised out-and-back service. Coordinates
// are relative to the pylon, not navigation data. Clock continues across shows.
const channel = new T.CatmullRomCurve3(
  [
    [-138, -110],
    [-106, -77],
    [-77, -22],
    [-42, 36],
    [-8, 47],
    [65, 39],
    [148, 32],
    [196, 34],
    [203, 50],
    [171, 65],
    [79, 66],
    [0, 69],
    [-58, 52],
    [-97, -4],
    [-132, -62],
    [-155, -97],
  ].map(([x, z]) => new T.Vector3(x, 0, z)),
  true,
)
const length = channel.getLength()
const period = 352
let dock = 0
for (let i = 0, best = Infinity; i < 1000; i++) {
  const p = channel.getPointAt(i / 1000)
  const d = Math.hypot(p.x + 42, p.z - 36)
  if (d < best) {
    best = d
    dock = i / 1000
  }
}
export function voyage(t, boat = 0, behind = 0) {
  const u = dock + (t - 29.05) / period + boat * 0.5 - behind / length
  return channel.getPointAt(u - Math.floor(u))
}

function hull(batch, trim, mobile) {
  const b = batch()
  // Rounded transom, flared bow, rub rail and open aft deck.
  const outline = [
    [-2.6, -0.72],
    [-2.35, -0.88],
    [1.28, -0.88],
    [2.17, -0.62],
    [2.8, 0],
    [2.17, 0.62],
    [1.28, 0.88],
    [-2.35, 0.88],
    [-2.6, 0.72],
  ]
  function ring(y, k) {
    return outline.map(([x, z]) => [x * k, y + Math.max(0, x - 1.4) * 0.09, z * k])
  }
  let base = ring(-0.12, 0.82)
  for (const [y, scale, color] of [
    [0.17, 0.99, 0x173358],
    [0.28, 1, trim],
    [0.51, 1, 0xe6eff4],
    [0.56, 1.02, 0x364454],
  ]) {
    const top = ring(y, scale)
    top.forEach((p, i) => {
      const j = (i + 1) % top.length
      b.face(base[i], base[j], top[j], p, color)
    })
    base = top
  }
  base.forEach((p, i) =>
    b.face(p, base[(i + 1) % base.length], [0, 0.56, 0], [0, 0.56, 0], 0xb3c4cf),
  )
  b.box(-0.12, 0.56, 0, 3.76, 0.55, 1.52, 0xe3eced, 0.93)
  b.box(-0.16, 1.11, 0, 4.02, 0.085, 1.64, trim)
  b.box(0.59, 1.19, 0, 1.55, 0.47, 1.18, 0xd3e5fd, 0.85)
  b.box(0.59, 1.66, 0, 1.65, 0.075, 1.28, 0xfaf2ce)
  b.box(1.32, 1.33, 0, 0.09, 0.22, 0.96, 0x193e55)
  b.box(0.17, 1.73, 0, 0.045, 0.56, 0.045, 0xb5d5ef)
  b.box(0.17, 2.27, 0, 0.095, 0.084, 0.095, 0xffe3a1)
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 8; j++)
      b.box(
        -1.71 + j * 0.445,
        0.73,
        0.742 * sign,
        0.37,
        0.275,
        0.04,
        j % 3 === 0 ? 0xfdb471 : 0xffeaab,
      )
    b.box(0.6, 1.33, 0.558 * sign, 1.15, 0.23, 0.04, 0x22456a)
    b.box(0.6, 1.74, 0.55 * sign, 0.14, 0.07, 0.12, sign > 0 ? 0x1cffad : 0xff4537)
    b.box(-0.1, 0.57, 0.78 * sign, 4.06, 0.049, 0.07, 0xffda96)
    if (!mobile) {
      for (let j = 0; j < 6; j++)
        b.box(-1.95 + j * 0.36, 1.2, 0.715 * sign, 0.022, 0.23, 0.022, 0xd3dfe2)
      b.box(-1.05, 1.43, 0.715 * sign, 1.85, 0.026, 0.026, 0xe9eff7)
      for (let i = 0; i < 3; i++)
        b.box(-1.65 + i * 0.39, 1.2, sign * 0.38, 0.3, 0.135, 0.48, 0xff8544)
    }
  }
  return b.mesh()
}
export function ferries(scene, batch, mobile) {
  const boats = [0x0da1af, 0xea7147].map((c) => hull(batch, c, mobile))
  const n = mobile ? 20 : 36
  const geo = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array(2 * (n + 1) * 8 * 3), 3).setUsage(
    T.DynamicDrawUsage,
  )
  const colors = [],
    indices = []
  for (let k = 0; k < 2; k++)
    for (let j = 0; j <= n; j++) {
      const u = j / n
      for (let a = 0; a < 8; a++) {
        const idx = colors.length / 4
        colors.push(0.56, 0.86, 1, (a % 4 === 1 ? 0.52 : a % 4 === 2 ? 0.16 : 0) * (1 - u) ** 1.5)
        if (j < n && a % 4 < 3) indices.push(idx, idx + 1, idx + 8, idx + 1, idx + 9, idx + 8)
      }
    }
  geo.setAttribute('position', pos)
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
  geo.setIndex(indices)
  const foam = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  foam.frustumCulled = false
  foam.material.forceSinglePass = true
  scene.add(...boats, foam)
  return (t) => {
    let i = 0
    for (const [k, boat] of boats.entries()) {
      const p = voyage(t, k),
        q = voyage(t, k, 0.25)
      boat.position.set(p.x, 0.023 * Math.sin(t * 2 + k), p.z)
      boat.rotation.set(
        0.035 * Math.sin(t * 2.55 + k),
        -Math.atan2(p.z - q.z, p.x - q.x),
        0.013 * Math.sin(t * 2.1),
        'YXZ',
      )
      let prev = p
      for (let j = 0; j <= n; j++) {
        const u = j / n,
          a = voyage(t, k, 1.6 + u * 21)
        const dx = prev.x - a.x,
          dz = prev.z - a.z,
          len = Math.hypot(dx, dz)
        const w = 0.56 + u * 5 + 0.14 * Math.sin(33 * u - 4 * t) + 0.09 * Math.cos(67 * u - 2 * t)
        for (const sign of [-1, 1])
          for (const d of [0.04, w * 0.68, w, w + 0.45 + u]) {
            pos.setXYZ(i++, a.x - (sign * d * dz) / len, 0.048, a.z + (sign * d * dx) / len)
          }
        prev = a
      }
    }
    pos.needsUpdate = true
  }
}
