import { traffic31 } from './life31.js'
import * as T from 'three'

// Simplified bridge alignments from OSM. Deck section and pier spacing are estimates.
export const crossings = [
  [
    [-510, -238],
    [-460, -120],
    [-407, -3],
    [-382, 101],
    [-352, 207],
    [-322, 330],
    [-294, 382],
    [-240, 432],
  ],
  [
    [437, 10],
    [422, 65],
    [395, 115],
    [347, 192],
    [127, 551],
    [63, 673],
  ],
]
export function bridges({ batch, beam, scene, mobile, refined }, lamps) {
  const b = batch(),
    paths = []
  crossings.forEach((points, id) => {
    const curve = new T.CatmullRomCurve3(
      points.map(
        ([x, z], i) => new T.Vector3(x, i === 0 || i === points.length - 1 ? 1.25 : 9.6, z),
      ),
    )
    const n = Math.ceil(curve.getLength() / 15)
    const sample = (u, offset, h) => {
      const p = curve.getPointAt(u),
        d = curve.getTangentAt(u)
      return [p.x + offset * d.z, p.y + h, p.z - offset * d.x]
    }
    paths.push({ sample, n })
    const strips = id
      ? [[-4, 4]]
      : [
          [-8.9, -5.6],
          [-5.35, 5.35],
          [5.6, 8.9],
        ]
    for (let j = 0; j < n; j++) {
      const start = (s, h = 0) => sample(j / n, s, h),
        end = (s, h = 0) => sample((j + 1) / n, s, h)
      for (const [a, c] of strips) {
        b.face(start(a), start(c), end(c), end(a), 0x445165)
        b.face(start(a, -0.91), start(c, -0.91), end(c, -0.91), end(a, -0.91), 0x202834)
        for (const s of [a, c]) {
          b.face(start(s, -1), end(s, -1), end(s, 0.37), start(s, 0.37), 0x777f88)
          b.face(start(s, 0.32), end(s, 0.32), end(s, 0.4), start(s, 0.4), id ? 0xe0b786 : 0x87d7ea)
        }
        for (let k = 1; k < (id ? 4 : 6); k++) {
          if (a > 0 || c < 0) break
          const s = a + ((c - a) * k) / (id ? 4 : 6)
          b.face(
            start(s, 0.03),
            end(s, 0.03),
            end(s + 0.065, 0.03),
            start(s + 0.065, 0.03),
            k === (id ? 2 : 3) ? 0xe6ac53 : 0x949799,
          )
        }
      }
      if (refined && !id) {
        for (const side of [-1, 1]) {
          const edge = side * 8.88
          b.face(start(edge, 0.4), end(edge, 0.4), end(edge, 0.59), start(edge, 0.59), 0x9aa2af)
          for (const lane of [2.4, 6.7]) {
            const a = side * lane
            b.face(start(a, -0.88), end(a, -0.88), end(a, -1.47), start(a, -1.47), 0x404859)
            b.face(
              start(a - 0.24, -1.47),
              end(a - 0.24, -1.47),
              end(a + 0.24, -1.47),
              start(a + 0.24, -1.47),
              0x656f7f,
            )
          }
          if (j % 2 === 1) {
            const x = side * 5.6
            beam(b, start(x, -4.8), start(x + side * 2.34, -1.72), 0.95, 0x8c8b86)
            beam(b, start(x, -4.8), start(x - side * 2.34, -1.72), 0.95, 0x8c8b86)
            const foot = start(x, -9.6)
            b.box(foot[0], -0.22, foot[2], 3.6, 0.84, 3.8, 0x575e6a)
          }
        }
        b.face(start(0, 0), end(0, 0), end(0, 0.44), start(0, 0.44), 0xc5b38b)
      }
      if (j % 2 === 1) {
        for (const s of [-1, 1]) {
          const x = s * (id ? 2.35 : 5.6),
            foot = start(x, -1)
          beam(b, [foot[0], -0.3, foot[2]], foot, 1.78, 0x656776)
        }
        beam(b, start(id ? -3.8 : -8.55, -1.4), start(id ? 3.8 : 8.55, -1.4), 1.24, 0x686b78)
      }
      if (j % 2 === 0 || !id) {
        for (const side of [-1, 1]) {
          const s = side * (id ? 3.85 : 5.19)
          beam(b, start(s), start(s, 4.45), 0.083, 0x99a5ac)
          const bulb = start(s - side * 0.85, 4.48)
          beam(b, start(s, 4.45), bulb, 0.09, 0xffdda1)
          lamps.add(bulb, 0xffc372)
        }
      }
    }
  })
  const bridge = b.mesh()
  bridge.userData.contact = 'bridge'
  scene.add(bridge)
  if (refined) return traffic31({ scene, batch, mobile }, paths)
  const count = mobile ? 38 : 74,
    geo = new T.BufferGeometry(),
    pos = new T.BufferAttribute(new Float32Array(count * 3), 3)
  const colors = []
  for (let i = 0; i < count; i++) new T.Color(i % 2 ? 0xff6143 : 0xffefbc).toArray(colors, 3 * i)
  geo.setAttribute('position', pos.setUsage(T.DynamicDrawUsage))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const traffic = new T.Points(geo, new T.PointsMaterial({ size: 0.93, vertexColors: true }))
  traffic.frustumCulled = false
  scene.add(traffic)
  return (t) => {
    for (let i = 0; i < count; i++) {
      const dir = i % 2 ? 1 : -1,
        u = (1 + ((i * 0.61803 + (dir * t) / 96) % 1)) % 1
      pos.setXYZ(i, ...paths[i % 5 === 0 ? 1 : 0].sample(u, dir * (1.2 + (i % 3) * 0.85), 0.6))
    }
    pos.needsUpdate = true
  }
}
