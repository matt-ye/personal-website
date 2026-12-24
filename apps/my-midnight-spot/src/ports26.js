// Waterfront studies, compressed for a river-level audience. Positive Z faces the water.
import { Color } from 'three'

const ivory = 0xffe6b9,
  amber = 0xffab49,
  aqua = 0xa3efff,
  steel = 0x475167
const wave = Math.PI * 2
const palette = [0x30455f, 0x394664, 0x253445, 0x373953, 0x242e43, 0x2f3a49]

function town({ box, face }, mobile, port) {
  // Seed by place so cuts and reloads retain the same illuminated addresses.
  let seed = port ? 931 : 217
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const curb = port ? 8 : 4
  box(0, -2, -216, 1100, 3, 432 + 2 * curb, 0x40465b)
  box(0, 1, -21, 900, 0.06, 10, 0x242e40)
  for (let row = 0; row < 4; row++) {
    const z = -43 - row * 42
    for (let x = -390; x < 390; x += 13 + rand() * 17) {
      const w = 8 + rand() * 7,
        h = 5 + rand() * (10 + row * (port ? 15 : 10))
      const color = palette[Math.floor(rand() * 6)]
      box(x, 1, z, w, h, 12, color)
      box(x, 1 + h, z, w * 0.55, 1 + rand() * 2, 7, steel)
      if (h > 38) box(x, 1 + h, z + 6, w, 0.5, 0.25, rand() > 0.6 ? amber : aqua)
      for (let y = 3; y < h; y += 3) {
        for (let j = -1; j <= 1; j++) {
          if (rand() > (mobile ? 0.28 : 0.38)) continue
          const u = x + j * w * 0.31,
            v = z + 6.02
          face(
            [u - 1, y, v],
            [u + 1, y, v],
            [u + 1, y + 0.78, v],
            [u - 1, y + 0.78, v],
            (j + y) % 3 ? 0xeabf89 : 0x87a6bc,
          )
        }
      }
    }
  }
  for (let x = -320; x <= 320; x += 7) {
    box(x, 1, -15, 0.4, 2, 0.4, steel)
    box(x, 2.3, -15, 4.6, 3 + rand() * 2, 4.6, rand() > 0.5 ? 0x235057 : 0x1b4142, 0.55)
    box(x, 1, curb - 0.5, 0.16, 2.2, 0.16, steel)
    box(x, 3.2, curb - 0.5, 0.45, 0.32, 0.45, port ? aqua : ivory)
    box(x, 1.1, -21, 2, 0.05, 0.16, ivory)
  }
}

function ferry({ batch, scene }, port) {
  const { box, mesh } = batch()
  box(0, 0.08, 0, 12, 0.8, 3.3, steel, 1.12)
  box(0, 0.76, 0, 13.3, 0.18, 3.7, ivory)
  box(0, 0.94, 0, 9, 1.1, 3, 0x16293c, 0.9)
  for (let n = -3; n <= 3; n++) box(n, 0.99, 0, 0.87, 0.89, 3.02, n % 3 ? 0xffc680 : ivory)
  box(0, 2, 0, 10, 0.18, 3.4, port ? 0x79dee7 : 0xe8613a)
  box(2, 2.18, 0, 2, 0.6, 2, steel)
  for (const s of [-1, 1]) box(s * 5.9, 1, 0, 0.25, 0.28, 0.25, s === 1 ? 0xff4151 : 0x88ffd3)
  const boat = mesh()
  scene.add(boat)
  return (t) => {
    const a = (t * wave) / 96
    boat.position.set(116 * Math.sin(a), 0.08 * Math.cos(2 * t), 47 + 11 * Math.cos(a))
    boat.rotation.y = Math.atan2(11 * Math.sin(a), 116 * Math.cos(a))
  }
}

function wharf(b, { beam, mobile }) {
  const { box, face } = b
  const shades = [0xc44530, 0x169792, 0x395886, 0xdc8038, 0x8c4855, 0x4d94a0]
  // Deck, cycling path and floodwall, punctuated by the entrance.
  box(0, 1, -8, 760, 0.12, 3, 0x30706d)
  for (const s of [-1, 1]) box(s * 148, 1, -12, 282, 3, 1.4, steel)
  for (let x = -182; x < 182; x += 4) box(x, 1.15, -8, 1, 0.06, 0.12, ivory)
  box(0, 1, 5, 138, 0.36, 10, 0x755a49)
  for (let x = -68; x <= 68; x += 4) box(x, 0, 9, 0.62, 1.55, 0.62, 0x362938)
  for (let i = -8; i <= 8; i++) {
    if (!i) continue
    const x = i * 7.8,
      tone = shades[(i + 8) % 6],
      neon = [0xffbd54, 0xff8c80, 0x8edbff][(i + 8) % 3]
    box(x, 1, -2, 7.45, 3.65, 5, tone)
    box(x, 1.66, 0.55, 5.7, 1.64, 0.08, 0x382d37)
    box(x, 1.64, 0.76, 6, 0.22, 0.8, ivory)
    box(x, 3.25, 0.76, 6, 0.2, 0.92, neon)
    box(x, 3.74, 0.56, 3.9, 0.46, 0.12, ivory)
    box(x, 4.62, -2, 7.7, 0.23, 5.3, steel)
    for (let j = -2; j <= 2; j++) {
      box(x + j * 1.34, 4.85, 0.52, 0.07, 1, 0.08, steel)
      box(x + j * 1.2, 1.88, 0.65, 0.5, 0.15 + 0.4 * ((i + j + 12) % 2), 0.11, neon)
      if (!mobile) box(x + j, 1, -4.52, 0.13, 3.6, 0.1, steel)
    }
    box(x, 5.84, 0.52, 7.7, 0.1, 0.09, ivory)
    // Open canopies and raised tables at the shipping-container market.
    for (const j of [-1, 1]) {
      const u = x + j * 1.85
      box(u, 1.36, 5, 0.16, 2.35, 0.16, steel)
      box(u, 1.92, 5, 1, 0.1, 1, 0xce9871)
      box(u, 3.58, 5, 3, 0.66, 3, i % 3 ? 0xe0b377 : 0xe76653, 0.08)
    }
  }
  for (const z of [2, 8]) {
    for (let i = -4; i < 4; i++) {
      const x = i * 16
      box(x, 1.36, z, 0.15, 5.6, 0.15, steel)
      const lamp = (j) => [x + j, 6.94 - 0.021 * j * (16 - j), z]
      for (let j = 0; j < 16; j++) {
        beam(b, lamp(j), lamp(j + 1), 0.05, 0x482d34)
        box(...lamp(j), 0.23, 0.31, 0.23, j % 3 ? ivory : amber)
      }
    }
    box(64, 1.36, z, 0.15, 5.6, 0.15, steel)
  }
  // Illuminated gantry and a hand-built marquee legible above the roofline.
  for (const x of [-18, 18]) {
    box(x, 1, -5.6, 0.54, 14, 0.54, steel)
    beam(b, [x, 7, -5.6], [x, 1, -10], 0.28, steel)
  }
  box(0, 9.2, -5.6, 38, 6, 0.6, 0x333440)
  const alphabet = {
    D: [6, 5, 5, 5, 6],
    A: [2, 5, 7, 5, 5],
    O: [7, 5, 5, 5, 7],
    C: [7, 4, 4, 4, 7],
    H: [5, 5, 7, 5, 5],
    E: [7, 4, 6, 4, 7],
    N: [5, 7, 7, 7, 5],
    G: [7, 4, 7, 5, 7],
  }
  Array.from('DADAOCHENG').forEach((letter, i) =>
    alphabet[letter].forEach((bits, j) => {
      for (let k = 0; k < 3; k++)
        if (bits & (4 >> k)) {
          const x = (i * 4 + k - 19) * 0.87,
            y = 13.7 - j * 0.93
          face(
            [x - 0.37, y - 0.42, -5.2],
            [x + 0.37, y - 0.42, -5.2],
            [x + 0.37, y + 0.42, -5.2],
            [x - 0.37, y + 0.42, -5.2],
            i < 5 ? ivory : amber,
          )
        }
    }),
  )
  for (const s of [-1, 1]) {
    box(s * 58, 0.16, 17, 3, 0.66, 15, steel)
    box(s * 54, 0.16, 24, 15, 0.66, 2, 0x877262)
    for (let j = 0; j < 3; j++) {
      const u = s * (47 + 3.8 * j)
      box(u, 0.21, 19, 2, 0.68, 7, ivory, 1.15)
      box(u, 0.9, 18.5, 1.84, 0.85, 4.8, 0x315577)
      box(u, 1.75, 18.5, 2, 0.14, 5.2, j % 2 ? aqua : amber)
    }
  }
}

function musicCenter(b, { beam }) {
  const { box, face, tri } = b
  const edge = 0xb9d9ff
  // Faceted sound-wave towers. A folded hexagonal skin wraps the glass core.
  function tower(cx, cz, rows, r) {
    const ring = (x, y, z, k) =>
      Array.from({ length: 6 }, (_, j) => [
        x + k * Math.cos((j * wave) / 6),
        y + k * Math.sin((j * wave) / 6),
        z,
      ])
    for (let i = 0; i < rows.length; i++) {
      const height = rows[i],
        x = cx + i * r * 1.5
      for (let j = 0; j < height; j++) {
        const y = 1 + (j + 0.5 + 0.5 * (i % 2)) * r * Math.sqrt(3)
        const z = cz + 1.2 * Math.sin(i * 0.75 + j * 0.35)
        const front = ring(x, y, z, r),
          back = ring(x, y, cz - 14, r),
          glass = ring(x, y, z - 0.45, r * 0.81)
        const tone = new Color([0x5c65bf, 0x416fc4, 0x967ed6, 0x394a8a, 0x5f9dcb][(i + j * 3) % 5])
        for (let k = 0; k < 6; k++) {
          const p = (k + 1) % 6
          face(front[k], front[p], back[p], back[k], k < 3 ? 0x7089bd : 0x293559)
          face(front[k], front[p], glass[p], glass[k], k < 3 ? edge : 0x8dbbf5)
          tri(glass[k], glass[p], [x, y, z - 0.75], tone)
          tri(back[k], back[p], [x, y, cz - 14], tone)
        }
      }
    }
  }
  box(-32, 1, -5, 72, 4, 20, 0x27334e)
  tower(-55, 4, [2, 3, 5, 6, 7, 6, 5, 5, 3, 2, 2], 3.4)
  tower(1, 3, [2, 2, 3, 4, 4, 3, 3, 1], 2.75)
  // Clusters of coral-like inverted frusta with illuminated cap rims.
  for (let i = 0; i < 12; i++) {
    const x = 48 + (i % 6) * 9,
      z = i < 6 ? 1 : -6,
      y = 6 + ((i * 7) % 5)
    const vertex = (j, r, h) => [
      x + Math.cos((j * wave) / 6) * r,
      h,
      z + Math.sin((j * wave) / 6) * r,
    ]
    for (let j = 0; j < 6; j++) {
      face(
        vertex(j, 2, 1),
        vertex(j + 1, 2, 1),
        vertex(j + 1, 4.5, y),
        vertex(j, 4.5, y),
        j % 2 ? 0x529baf : 0x3680a0,
      )
      face(
        vertex(j, 4.5, y),
        vertex(j + 1, 4.5, y),
        vertex(j + 1, 4.5, y + 0.4),
        vertex(j, 4.5, y + 0.4),
        aqua,
      )
      tri(
        vertex(j, 4.5, y + 0.4),
        vertex(j + 1, 4.5, y + 0.4),
        [x, y + 0.4, z],
        new Color(0x4a7191),
      )
    }
  }
  // Bow-shaped LRT causeway and the segmented green-and-white low-floor cars.
  const track = (x) => 13 - 0.00018 * x * x
  for (let x = -180; x < 180; x += 6) {
    const z = track(x)
    if (x % 18 === 0) box(x, 0, z, 1.1, 5, 1.1, steel)
    beam(b, [x, 5, z], [x + 6, 5, track(x + 6)], 1.7, 0x73809a)
    for (const side of [-1, 1])
      beam(b, [x, 5.35, z + side * 0.88], [x + 6, 5.35, track(x + 6) + side * 0.88], 0.12, ivory)
  }
  for (let i = 0; i < 5; i++) {
    const x = 8 + 4 * i,
      z = track(x)
    box(x, 5.86, z, 3.92, 1.95, 1.62, 0xbbdadf)
    box(x, 6.13, z, 3.94, 0.36, 1.68, 0x71bd59)
    box(x, 6.55, z, 3.94, 0.84, 1.68, 0x183e45)
    for (let j = -1; j <= 1; j++) box(x + j, 6.67, z, 0.79, 0.6, 1.7, ivory)
  }
  for (let x = -95; x <= 95; x += 5) box(x, 0.45, 8, 0.76, 0.32, 0.19, x % 3 ? 0x51bfff : 0x956aff)
}

export function build(id, kit) {
  const b = kit.batch(),
    port = id === 'love'
  town(b, kit.mobile, port)
  if (port) musicCenter(b, kit)
  else wharf(b, kit)
  const land = b.mesh()
  land.userData.contact = 'building'
  kit.scene.add(land)
  return ferry(kit, port)
}
