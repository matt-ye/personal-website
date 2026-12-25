import * as T from 'three'

const tau = Math.PI * 2
const sides = [-1, 1]
const gold = 0xffc077
const cream = 0xffefcc

// Published diameters and nominal ride times. The local model uses 2 m per unit.
// https://khh.travel/zh-tw/attractions/detail/192/
// https://www.edathemepark.com.tw/Intro/Info/31
function wheel({ scene, batch, beam, dream, resort }, base, eda) {
  const r = eda ? 20 : 12.5
  const y = eda ? 43 : 38.75
  const count = eda ? 40 : 36
  const rim = batch()
  const step = tau / count
  const at = (i, s, z) => [Math.cos(i * step) * s, Math.sin(i * step) * s, z]
  const lights = eda
    ? [0xff7292, 0xffbb69, 0xfcfdae, 0x4beecf, 0x68b8ff, 0xc785ff]
    : [0x4781ff, 0x45dcff, 0xafffff, 0x73baff, 0x7b88ff, 0x96afff]
  for (const side of sides) {
    const z = side * 1.65
    for (const foot of sides) {
      const x = foot * r * 0.64
      const height = eda ? 18 : 24
      beam(base, [x, height, side * 4], [0, y, z], 0.68, 0xa1a7ba)
      beam(base, [x, height, side * 4.4], [0, y, z + side * 0.4], 0.18, cream)
    }
    for (let i = 0; i < count; i++) {
      const c = resort ? 0xde7f80 : lights[Math.floor((i * 6) / count)]
      beam(rim, at(i, r, z), at(i + 1, r, z), 0.28, c)
      beam(rim, at(i, r - 1.45, z), at(i + 1, r - 1.45, z), 0.12, cream)
      beam(rim, at(i, r, z), at(i + 1, r - 1.45, z), 0.1, c)
      beam(rim, at(i, 1.3, z), at(i + 1, r - 1.45, z), 0.12, c)
      if (i % 2 === 0) beam(rim, at(i, 1.3, z), at(i - 1, r - 1.45, z), 0.1, 0x7587ad)
      if (side > 0) beam(rim, at(i, r, z), at(i, r, -z), 0.15, 0x98baca)
      base.face(
        [0, y, side * 2.2],
        ...[i, i + 1].map((k) => [
          r * 0.1 * Math.cos(k * step),
          y + r * 0.1 * Math.sin(k * step),
          side * 2.2,
        ]),
        [0, y, side * 2.2],
        i % 2 ? gold : cream,
      )
    }
  }

  const cab = batch()
  cab.box(0, -1.45, 0, 1.13, 0.43, 1.32, eda ? 0xe65e60 : 0x36b4dc, 1.18)
  cab.box(0, -1.02, 0, 1.32, 0.71, 1.52, 0xffdea4)
  cab.box(0, -0.31, 0, 1.5, 0.32, 1.7, 0x476185, 0.71)
  if (dream || resort) {
    for (const sign of sides) {
      cab.box(0, -1.03, sign * 0.78, 1.2, 0.63, 0.08, 0x24537b)
      cab.box(0, -0.98, sign * 0.83, 0.09, 0.62, 0.07, cream)
      cab.box(0, -0.47, sign * 0.83, 1.4, 0.11, 0.1, 0xff7092)
      cab.box(sign * 0.59, -1.04, 0, 0.12, 0.74, 1.6, 0x99dfff)
      cab.box(sign * 0.42, -0.25, 0, 0.1, 0.4, 0.1, cream)
    }
    for (const sign of sides)
      for (let i = 0; i < count; i++) {
        beam(rim, at(i, r - 1.45, sign * 1.65), at(i + 1, r, -sign * 1.65), 0.075, 0x8eacc5)
        beam(rim, at(i, 1.4, sign * 1.8), at(i + 2, r - 1.45, sign * 1.65), 0.065, 0xffdfc5)
      }
  }
  const rotating = rim.mesh()
  // Vary the spoke colour in one material, independent of the cabin transforms.
  if (dream || resort) rotating.userData.showTrim = true
  rotating.position.y = y
  const car = cab.mesh()
  const cabins = new T.InstancedMesh(car.geometry, car.material, count)
  cabins.frustumCulled = false
  const m = new T.Matrix4()
  const positions = []
  for (const side of sides) {
    for (let i = 0; i < count; i++) {
      for (const s of [r, r - 1.45, r * 0.55]) positions.push(...at(i, s, side * 1.86))
    }
  }
  const bulbs = new T.BufferGeometry()
  bulbs.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  const rgb = new T.Float32BufferAttribute(new Float32Array(positions.length), 3)
  bulbs.setAttribute('color', rgb)
  const lamps = new T.Points(
    bulbs,
    new T.PointsMaterial({
      vertexColors: true,
      size: dream ? 1.24 : 0.92,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  rotating.add(lamps)
  scene.add(rotating, cabins)
  const tint = new T.Color()
  return (t, cue = t) => {
    const angle = (t * tau) / (eda ? 1080 : 900)
    rotating.rotation.z = angle
    if (resort)
      rotating.material.color.setHSL(cue >= 24 && cue < 27 ? 0.34 : (cue / 16 + 0.79) % 1, 0.84, 0.65)
    if (dream)
      rotating.material.color.setHSL(
        cue >= 27 ? 0.94 : cue >= 20 ? 0.09 : 0.56 + 0.12 * Math.sin(cue),
        0.9,
        0.67,
      )
    for (let i = 0; i < count; i++) {
      const a = angle + i * step
      cabins.setMatrixAt(i, m.makeTranslation(Math.cos(a) * r, y + Math.sin(a) * r, 0))
      for (let j = 0; j < 3; j++) {
        const phase = i / count + j / 8 - t * 0.13
        tint.setHSL(eda ? phase : 0.56 + Math.sin(phase * tau) * 0.1, 0.88, 0.5)
        if (resort)
          tint.setHSL(
            cue < 16 ? 0.58 + 0.19 * Math.sin(phase * tau) : cue < 24 ? 0.1 : cue < 27 ? 0.35 : 0.04,
            0.97,
            0.6,
          )
        if (dream) {
          const chase = cue / 4 + (i / count) * 2 + j * 0.06
          tint.setHSL(
            (cue >= 27 ? 0.94 : cue >= 20 ? 0.045 : cue >= 12 ? 0.72 : 0.53) + 0.09 * Math.sin(tau * chase),
            0.87,
            0.62,
          )
        }
        tint.multiplyScalar(0.8 + 0.72 * Math.sin(phase * tau * 3))
        const k = 3 * i + j
        rgb.setXYZ(k, tint.r, tint.g, tint.b)
        rgb.setXYZ(k + count * 3, tint.r, tint.g, tint.b)
      }
    }
    cabins.instanceMatrix.needsUpdate = true
    rgb.needsUpdate = true
  }
}

function outlet(b) {
  const { box } = b
  const stone = 0x996c5c
  box(0, 0, 0, 96, 18, 36, stone)
  for (const y of [1, 6, 13, 17.7]) {
    box(0, y, 0, 97, 0.65, 37, 0xbc8a67)
    box(0, y + 0.65, 0, 97, 0.12, 37, gold)
  }
  for (const sign of sides) {
    for (let x = -46; x <= 46; x += 4) {
      const z = sign * 18.16
      box(x, 1, z, 0.65, 16.6, 1.06, 0xf1c592)
      box(x, 12, z, 1.12, 0.7, 1.22, cream)
      if (x === 46) continue
      box(x + 2, 1.2, z, 2.5, 4, 0.25, 0xffb968)
      box(x + 2, 13.8, z, 1.7, 2.8, 0.22, 0x613e43)
      box(x + 2, 7, z, 2.55, 3.65, 0.22, 0x3e3141)
      box(x + 2, 10.65, z, 2.55, 1.15, 0.22, 0x3e3141, 0.42)
      box(x + 2, 7.2, z, 1.76, 2.75, 0.32, 0xffd284)
    }
    for (const x of [-43, 43]) {
      box(x, 0, 14 * sign, 12, 22, 12, stone)
      box(x, 21.5, 14 * sign, 13, 0.6, 13, gold)
      box(x, 22, 14 * sign, 13, 5, 13, 0x446375, 0.36)
      box(x, 27, 14 * sign, 5, 1, 5, gold)
      box(x, 28, 14 * sign, 2.1, 4, 2.1, 0xc1e6ea, 0.08)
      for (const dx of [-3, 0, 3]) {
        for (let y = 2; y < 21; y += 5) box(x + dx, y, sign * 20, 1.5, 3.2, 0.3, cream)
      }
    }
  }
  box(0, 0, 19, 20, 13, 6, 0x634349)
  for (let x = -9; x <= 9; x += 3) box(x, 0, 22, 1, 13, 2, cream)
  box(0, 13, 19, 22, 0.6, 9, gold)
  box(0, 13.6, 19, 22, 4.7, 9, 0xb87b53, 0.01)
}

function mall({ beam }, b) {
  const { box } = b
  box(-8, 0, 0, 76, 24, 36, 0x534767)
  box(46, 0, 0, 21, 18, 31, 0x2c4c65)
  for (const y of [5, 15]) box(33, y, 0, 9, 2.4, 9, 0xffbe80)
  for (let y = 1; y < 24; y += 3) {
    box(-8, y, 0, 76.5, 1.8, 36.5, 0x28283c)
    box(-8, y, 0, 77, 0.18, 37, y < 10 ? gold : 0xec6257)
    if (y < 18) box(46, y, 0, 21.2, 0.35, 31.5, 0x7fdefe)
  }
  for (let x = -44; x < 30; x += 4) {
    box(x, 0, 18.5, 1.72, 23.4, 1.4, 0xb15f56)
    box(x, 2, 19.25, 0.25, 21, 0.18, 0xff9967)
    box(x + 2, 1, 18.25, 1.9, 4.5, 0.38, cream)
  }
  // Bowed glass atrium and swept steel ribs
  function p(i, y) {
    const u = i / 20
    return [-31 + 50 * u + 0.21 * y, y, 19.4 + 5 * Math.sin(Math.PI * u) + 0.14 * y]
  }
  for (let i = 0; i < 20; i++) {
    const h = (k) => 16 + Math.sin((k / 18) * Math.PI) * 8 + k * 0.35
    b.face(p(i, 0), p(i + 1, 0), p(i + 1, h(i + 1)), p(i, h(i)), i % 3 ? 0x27597b : 0x326988)
    beam(b, p(i, 0), p(i, h(i)), 0.33, 0xa1d9e5)
    beam(b, p(i, h(i)), p(i + 1, h(i + 1)), 0.68, 0x91faff)
    for (let j = 1; j < 7; j++)
      beam(b, p(i, (j * h(i)) / 7), p(i + 1, (j * h(i + 1)) / 7), 0.2, j === 1 ? cream : 0x79bace)
  }
  box(-5, 3, 24, 28, 0.55, 7, cream)
}

export function build(id, kit) {
  const eda = id === 'eda'
  const { scene, batch, mobile } = kit
  const b = batch()
  const { box } = b
  const update = wheel(kit, b, eda)
  if (kit.resort) {
    const lights = kit.resort(kit, b)
    const mesh = b.mesh()
    mesh.userData.contact = 'building'
    scene.add(mesh)
    return (t, cue, lit) => {
      update(t, cue)
      lights.visible = lit
      lights.material.color.setHSL(
        cue >= 24 && cue < 27 ? 0.34 : 0.09,
        0.6,
        0.75 + 0.12 * Math.sin(cue * 3),
      )
    }
  }
  const ribbons = kit.plaza?.(kit, b)
  if (eda) outlet(b)
  else if (!ribbons) mall(kit, b)
  box(0, -1, 0, 1250, 1, 1250, eda ? 0x112423 : 0x131c30)
  if (!ribbons) {
    box(0, 0, 30, 820, 0.1, 21, 0x2d3242)
    box(0, 0.1, 32, 820, 0.07, 10, 0x171929)
  }
  let seed = 812
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  for (let x = -300; !ribbons && x < 300; x += 10) {
    box(x, 0.17, 32, 5, 0.04, 0.18, 0xffcc70)
    for (const z of [26, 38]) {
      box(x, 0, z, 0.16, 4, 0.16, 0x667186)
      box(x, 4, z, 0.54, 0.5, 0.54, cream)
      box(x + 4, 0, z, 0.43, 3, 0.43, 0x543831)
      box(x + 4, 2.7, z, 3.3, 2 + 3 * rand(), 3.3, 0x21504b, eda ? 0.06 : 0.62)
    }
  }
  for (let i = 0; (eda || !kit.mapped) && i < (mobile ? 160 : 330); i++) {
    const x = rand() * 520 - 260
    const z = rand() * 400 - 230
    if ((Math.abs(x) < 72 && z > -95) || Math.abs(z - 32) < 26) continue
    if (eda) {
      const h = 10 + 22 * rand()
      box(x, -3, z, 60, h, 51, i % 2 ? 0x192d38 : 0x11282b, 0.32)
      for (let j = 0; j < 7; j++) {
        box(x + rand() * 18 - 9, h - 4, z + rand() * 14 - 7, 4, 3 + rand() * 5, 4, 0x21453b, 0.08)
      }
      if (i % 2) continue
      box(x, h - 3, z, 12, 6, 8, 0x65474a)
      box(x, h + 3, z, 13, 4, 9, 0x825143, 0.2)
      box(x, h, z, 10, 1, 8.2, gold)
    } else {
      const h = 6 + rand() ** 2 * 42
      box(x, 0, z, 14, h, 14, i % 2 ? 0x293552 : 0x343654)
      for (let j = 3; j < h; j += 3) {
        box(x, j, z, 14.2, 0.63, 14.2, rand() < 0.56 ? 0x1d2132 : i % 3 ? 0xd2a575 : 0x7db3db)
      }
    }
  }
  if (eda || !kit.mapped) {
    // Tree-lined boulevard and plaza on the camera side of the wheel.
    for (const side of [-1, 1]) {
      const x = side * 20
      box(x, 0, 90, 13, 0.18, 101, 0x282e42)
      box(x, 0.18, 90, 9, 0.05, 101, 0x141b2b)
      for (let i = 0; i < 19; i++) {
        const z = 43 + i * 5
        box(x, 0.23, z, 0.15, 0.02, 2, 0xffce79)
        if (i % 2 === 0) {
          for (const dir of [-1, 1]) {
            const a = x + dir * 6
            box(a, 0.18, z, 0.17, 4, 0.17, 0x546383)
            box(a, 4.18, z, 0.6, 0.3, 0.6, cream)
            box(a + dir * 3, 0, z, 0.6, 3, 0.6, 0x583e33)
            box(a + dir * 3, 2.2, z, 4, 3 + rand() * 3, 4, 0x245047, 0.38)
          }
        }
      }
    }
    for (let i = 0; i < 12; i++) {
      const z = 44 + i * 9
      box(0, 0, z, 20, 0.14, 8.95, eda ? 0x233d3b : 0x343649)
      box(0, 0.14, z, 6, 0.04, 8.95, 0x505060)
      for (const s of [-1, 1]) {
        box(s * 7, 0.14, z, 4, 0.7, 6, 0x29504d)
        box(s * 4, 0.14, z, 0.35, 0.48, 6, 0xffc980)
      }
    }
    for (let i = 0; (eda || !kit.mapped) && i < 36; i++) {
      const x = (i % 2 ? 1 : -1) * (40 + rand() * 95),
        z = 54 + rand() * 85
      if (eda) {
        box(x, 0, z, 13, 6 + rand() * 9, 15, 0x1c3b3e, 0.35)
      } else {
        const h = 4 + rand() * 13
        box(x, 0, z, 10, h, 12, 0x283954)
        for (let j = 2; j < h; j += 3) box(x, j, z, 10.2, 0.5, 12.2, i % 2 ? 0xeab47c : 0x6c9cb7)
      }
    }
  } else {
    for (let i = -16; i <= 16; i++) {
      const x = i * 4
      box(x, 0, 40, 3.94, 0.09, 3.5, 0x49536a)
      if (i % 2 === 0) {
        box(x, 0.09, 40, 0.32, 2.4, 0.32, 0x86593c)
        box(x, 2.48, 40, 2.65, 1.9, 2.65, 0x387267, 0.36)
      }
    }
  }
  const land = b.mesh()
  land.userData.contact = 'building'
  scene.add(land)
  update(0)
  if (ribbons) {
    ribbons.userData.showTrim = true
    return (t, cue, lit) => {
      update(t, cue)
      ribbons.visible = lit
      ribbons.material.color.setHSL(
        cue >= 27 ? 0.96 : cue >= 20 ? 0.09 : 0.56 + 0.095 * Math.sin(cue),
        0.68,
        0.68 + 0.14 * Math.sin(cue * Math.PI),
      )
    }
  }
  return update
}
