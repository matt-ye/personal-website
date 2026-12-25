import * as T from 'three'

// Reiser + Umemoto's three boarding halls and continuous folded office skin.
// https://www.reiser-umemoto.com/reiser-umemoto-selected-projects/kaohsiung-port-terminal
// Local +z faces the water. Dimensions are in 2 m units. The quay is at y=1.
export function buildTerminal({ scene, batch, beam, mobile }, { x, z, angle }) {
  const shell = batch(),
    trim = batch(),
    lamps = batch()
  const { sin, cos, PI } = Math
  const steel = 0x9fb3c4,
    glass = 0x183651,
    warm = 0xffce89,
    blue = 0x79defe
  const mix = (p, q, t) => p.map((v, j) => v + (q[j] - v) * t)
  const rib = (b, a, d, w, c) => beam(b, a, d, w, c)
  const ring = (b, outer, inner, c) =>
    outer.forEach((p, i) => {
      const next = (i + 1) % outer.length
      b.face(p, outer[next], inner[next], inner[i], c)
    })
  // The apron follows the OSM outline, with the south end inset from the quay.
  const apron = [
    [-64.7, 18.45],
    [35.7, 17.85],
    [46.9, 6.05],
    [42, 4.35],
    [41.4, 2.65],
    [43.9, -1.25],
    [45.2, -1.95],
    [54.4, -1.85],
    [64.7, -15.55],
    [5.3, -18.45],
    [-3.6, -18.05],
    [-7.9, -17.45],
    [-11.9, -14.55],
    [-14.9, -10.95],
    [-24.2, -9.15],
    [-39.8, -4.05],
    [-42.3, 1.95],
    [-47.2, 4.65],
    [-51.6, 6.25],
    [-64.7, 5.85],
  ]
  const floor = (y, k = 1) => apron.map(([u, v]) => [u * k, y, v * k])
  const top = floor(6.7)
  for (const face of T.ShapeUtils.triangulateShape(
    apron.map((p) => new T.Vector2(...p)),
    [],
  )) {
    shell.tri(...face.map((i) => top[i]), new T.Color(0x637686))
  }
  ring(shell, floor(1, 0.98), floor(5.95, 0.98), glass)
  ring(shell, floor(5.95, 0.98), top, 0x728397)
  ring(lamps, floor(6.63, 1.002), floor(6.76, 1.002), warm)
  for (let k = 0; k < apron.length; k++) {
    const a = top[k],
      b = top[(k + 1) % top.length]
    const n = Math.ceil(Math.hypot(a[0] - b[0], a[2] - b[2]) / (mobile ? 4.1 : 2.6))
    for (let i = 0; i < n; i++) {
      const pt = (t, y) => {
        const p = mix(a, b, (i + t) / n)
        return [p[0] * 0.984, y, p[2] * 0.984]
      }
      trim.face(pt(0, 1), pt(0.06, 1), pt(0.06, 5.98), pt(0, 5.98), steel)
      for (const y of [1.38, 3.88]) {
        if ((i + 3 * k + y * 10) % 7 < 1.5) continue
        lamps.face(
          pt(0.1, y),
          pt(0.91, y),
          pt(0.91, y + 1.33),
          pt(0.1, y + 1.33),
          (i + k) % 4 ? 0xe2b47e : 0x649fc4,
        )
      }
    }
  }
  // Cross-sections follow the bend from the office crown down to the concourse.
  // Each section gives x,y,z, transverse radii, bend in degrees and squareness.
  const sections = [
    [40.5, 40.575, -8.2, 7.7, 6.9, 0, 1],
    [40.3, 36, -8.25, 8.1, 7.3, 0, 0.98],
    [39.5, 31, -8.55, 8.8, 7.7, 1, 0.94],
    [38.2, 26, -8.6, 9.9, 8.2, 5, 0.86],
    [36.5, 21.8, -8.45, 10.6, 8.55, 13, 0.78],
    [34.4, 18.1, -8.3, 10.6, 8.75, 26, 0.72],
    [31.9, 15.3, -8, 9.85, 8.85, 44, 0.65],
    [29, 13.4, -7.65, 8, 8.84, 61, 0.56],
    [25.5, 12.48, -7, 6.65, 9.08, 75, 0.48],
    [21, 12.1, -6.3, 5.53, 9.45, 85, 0.4],
    [15, 12.1, -5.8, 5.3, 9.91, 90, 0.36],
    [8, 12.85, -5.2, 6.18, 10.84, 90, 0.34],
    [0, 13.7, -3.7, 6.85, 11.65, 90, 0.32],
    [-7, 13.4, -2.5, 6.1, 11.64, 90, 0.32],
    [-12.6, 12.5, -0.65, 5.5, 10.45, 90, 0.32],
  ]
  const N = mobile ? 32 : 52
  const pow = (v, n) => (Math.abs(v) < 1e-12 ? 0 : Math.sign(v) * Math.abs(v) ** n)
  function point(i, j, lift = 0) {
    const [u, y, v, rx, rz, degrees, n] = sections[i],
      theta = (degrees * PI) / 180,
      a = (j * 2 * PI) / N
    const dx = (rx + lift) * pow(cos(a), n)
    return [u + dx * cos(theta), y - dx * sin(theta), v + (rz + lift) * pow(sin(a), n)]
  }
  for (let i = 0; i < sections.length - 1; i++) {
    for (let j = 0; j < N; j++) {
      const a = point(i, j),
        b = point(i, j + 1),
        c = point(i + 1, j + 1),
        d = point(i + 1, j)
      const metallic = i >= 8 && j > N * 0.28 && j < N * 0.72
      shell.face(a, b, c, d, metallic ? 0x7188a1 : (j + 3 * i) % 6 === 0 ? 0x39637e : 0x1a364f)
      // Silver fins trace the same meridians through the bend. Interior lights
      // sit just behind their leading edges, broken up by dark office bays.
      trim.face(
        point(i, j, 0.13),
        point(i, j + 0.26, 0.13),
        point(i + 1, j + 0.26, 0.13),
        point(i + 1, j, 0.13),
        j % 4 === 0 ? 0xb2c8db : 0x8097ad,
      )
      if (metallic || (i * 17 + j * 41) % 13 > 6) continue
      const A = point(i, j + 0.32, 0.045),
        B = point(i, j + 0.87, 0.045)
      const C = point(i + 1, j + 0.87, 0.045),
        D = point(i + 1, j + 0.32, 0.045)
      lamps.face(
        mix(A, D, 0.29),
        mix(B, C, 0.29),
        mix(B, C, 0.69),
        mix(A, D, 0.69),
        (j + i) % 3 ? 0x89aeca : warm,
      )
    }
  }
  for (const i of [0, sections.length - 1]) {
    for (let j = 0; j < N; j++) {
      shell.tri(
        point(i, j),
        point(i, j + 1),
        sections[i].slice(0, 3),
        new T.Color(i ? glass : 0x56677d),
      )
      if (i === 0)
        lamps.face(
          point(0, j, 0.04),
          point(0, j + 1, 0.04),
          mix(point(0, j + 1, 0.04), point(1, j + 1, 0.04), 0.04),
          mix(point(0, j, 0.04), point(1, j, 0.04), 0.04),
          blue,
        )
    }
  }
  // Projecting concourses have bevelled metal cheeks and deeply recessed glazing.
  function hall(from, to, width, h) {
    const slice = (t, s = 1) => {
      const [cx, cy, cz] = mix(from, to, t)
      const r = width * s * (0.94 + 0.09 * sin(t * PI)),
        k = h * s * (0.86 + 0.14 * sin(t * PI * 0.85))
      return [
        [-1, -0.62],
        [-0.82, -1],
        [0.69, -1],
        [1, -0.68],
        [1, 0.58],
        [0.74, 0.88],
        [-0.6, 1],
        [-1, 0.76],
      ].map(([u, v]) => [cx + r * u, cy + k * v, cz])
    }
    for (let i = 0; i < 6; i++) {
      const a = slice(i / 6),
        b = slice((i + 1) / 6)
      for (let j = 0; j < 8; j++) {
        const k = (j + 1) % 8
        shell.face(
          a[j],
          a[k],
          b[k],
          b[j],
          [0x52667c, 0x34485c, 0x516577, glass, 0x8395a4, 0x8e9fb4, 0xa9c0cc, glass][j],
        )
      }
      for (const j of [3, 7])
        for (let f = 1; f < 7; f++) {
          const l = (j + 1) % 8
          const p = mix(a[j], a[l], f / 7),
            q = mix(b[j], b[l], f / 7)
          trim.face(p, q, mix(q, b[l], 0.07), mix(p, a[l], 0.07), steel)
        }
      rib(lamps, a[6], b[6], 0.11, blue)
    }
    ring(trim, slice(1), slice(1, 0.91), 0xe6efff)
    ring(shell, slice(1, 0.91), slice(0.94, 0.84), 0x516979)
    const pane = slice(0.94, 0.84)
    for (let i = 0; i < 8; i++)
      shell.tri(pane[i], pane[(i + 1) % 8], mix(from, to, 0.94), new T.Color(0x244461))
    const [cx, cy, cz] = mix(from, to, 0.94)
    for (let j = -4; j < 5; j++) {
      const u = cx + j * width * 0.17
      lamps.face(
        [u, cy - h * 0.42, cz + 0.03],
        [u + width * 0.14, cy - h * 0.42, cz + 0.03],
        [u + width * 0.14, cy + h * 0.42, cz + 0.03],
        [u, cy + h * 0.42, cz + 0.03],
        j % 3 ? 0xefbb78 : 0x669db7,
      )
    }
    ring(lamps, slice(1.006, 0.945), slice(1.006, 0.92), 0xb6ebff)
    const back = slice(0)
    for (let i = 0; i < 8; i++) shell.tri(back[i], back[(i + 1) % 8], from, new T.Color(0x374d64))
  }
  hall([-13, 11.8, -5], [-35, 12.35, 15.6], 10.6, 5.1)
  hall([6, 13.35, -6], [-12.4, 15.3, 16.45], 10.3, 6.02)
  hall([23, 11.5, -3], [15, 11.6, 14], 6.6, 4.5)
  // Public boardwalk rail and the street-side drop-off ramp.
  for (let i = -63; i < 36; i += 3) {
    trim.box(i, 6.7, 17.65, 0.09, 0.68, 0.09, steel)
    trim.box(i + 1.5, 7.38, 17.65, 3, 0.07, 0.08, 0xb4dfeb)
  }
  const ramp = (t) => [-49 + 99 * t, 1.25 + 2.9 * sin(PI * t), -5 - 12 * sin(PI * t * 0.8) - 5 * t]
  for (let i = 0; i < 28; i++) {
    const a = ramp(i / 28),
      b = ramp((i + 1) / 28)
    const edge = (p, k, y = 0) => [p[0], p[1] + y, p[2] + k]
    shell.face(edge(a, -1.5), edge(a, 1.5), edge(b, 1.5), edge(b, -1.5), 0x55616b)
    for (const side of [-1.5, 1.5]) {
      shell.face(edge(a, side), edge(b, side), edge(b, side, -0.44), edge(a, side, -0.44), steel)
      rib(lamps, edge(a, side, 0.12), edge(b, side, 0.12), 0.085, warm)
    }
    if (i % 2 === 0) trim.box(a[0], 1, a[2], 0.54, a[1] - 1, 0.67, steel)
  }
  function add(b, solid = false) {
    const m = b.mesh()
    m.geometry.rotateY(angle).translate(x, 0, z)
    if (solid) m.userData.contact = 'building'
    scene.add(m)
    return m.material
  }
  const outer = add(shell, true),
    ribs = add(trim),
    led = add(lamps)
  return (t = 0, light = 0, lit = true) => {
    const k = (lit ? 1 : 0.08) + light * 0.43
    led.color.setRGB(k, k * (0.95 + 0.05 * Math.sin(t * 0.28)), k)
    ribs.color.setRGB(0.72 + light * 0.48, 0.84 + light * 0.42, 1 + light * 0.38)
    outer.color.setRGB(0.76 + light * 0.44, 0.82 + light * 0.38, 0.96 + light * 0.34)
  }
}
