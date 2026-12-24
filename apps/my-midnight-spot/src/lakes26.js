// Hand-built miniatures referenced to Shuishe Pier and NPM Southern Branch photos.
// X follows the panorama, +Z faces the viewer. Distances are deliberately compressed.
import * as T from 'three'
import { random } from './taipei.js'

const { sin, cos, PI } = Math
const warm = 0xffdb92
const paper = 0xfff4d4

function shore(b, beam, rand, edge, museum) {
  for (let x = -360; x < 360; x += 5) {
    const a = [x, 1.2, edge(x)],
      c = [x + 5, 1.2, edge(x + 5)]
    const back = ([u, y]) => [u, y, -380]
    const base = ([u, , z]) => [u, -0.4, z]
    b.face(a, c, back(c), back(a), museum ? 0x163335 : 0x182d37)
    b.face(base(a), base(c), c, a, 0x4f5555)
    beam(b, a, c, 0.36, 0x9a9989)
    if (x % 10 === 0) {
      b.box(x, 1.2, a[2], 0.11, 1.6, 0.11, 0x606573)
      b.box(x, 2.8, a[2], 0.36, 0.43, 0.36, warm)
    }
    const n = museum ? 4 : 2
    for (let j = 0; j < n; j++) {
      const u = x + rand() * 5,
        z = edge(u) - 3 - 10 * j - rand() * 4
      const nearRamp = [-34, -11, 12, 35].some((x) => Math.abs(x - u) < 2)
      if (museum ? u > -77 && u < 78 : Math.abs(u) < 95 && (j > 0 || nearRamp)) continue
      const h = 2 + rand() * 3.5
      b.box(u, 1, z, 0.29, 2, 0.29, 0x4a4842)
      b.box(u, 2.3, z, h * 0.83, h, h * 0.83, [0x235552, 0x284247, 0x1b4744][j % 3], 0.27)
    }
  }
}

// A pair of faceted ridges sweeping down into the Hanbi peninsula.
function hills(b, rand) {
  for (let k = 0; k < 3; k++) {
    let last
    for (let x = -450; x <= 450; x += 15) {
      const z = -60 - k * 77 - rand() * 14
      const h =
        (26 + k * 16 + 12 * sin(x * 0.037 + k) + 8 * cos(x * 0.075) + rand() * 7) *
        (1 - 0.4 * Math.exp((-x * x) / 4500))
      const next = [
        [x, 0, z + 24],
        [x, h * 0.5, z],
        [x, h, z - 24],
        [x, 0, z - 72],
      ]
      if (last)
        for (let i = 0; i < 3; i++) {
          const color = new T.Color([0x17383e, 0x1b3245, 0x26384d][k]).multiplyScalar(
            0.62 + 0.38 * rand(),
          )
          b.tri(last[i], next[i], next[i + 1], color)
          b.tri(last[i], next[i + 1], last[i + 1], color.multiplyScalar(0.85))
        }
      last = next
    }
  }
}

function ferry(b, x, z, stripe) {
  const p = (u, y, v) => [x + u, y, z + v]
  for (const s of [-1, 1]) {
    b.face(p(s * 1.4, 1, 2.6), p(0, 1, 5), p(0, 0, 3.4), p(s, 0, 2.6), 0xa3c4d1)
    b.tri(p(s * 1.4, 1, 2.6), p(0, 1, 5), p(0, 1, 2.6), new T.Color(paper))
  }
  b.box(x, -0.12, z - 0.8, 2.1, 1.12, 6, 0xb0c4cb, 1.33)
  b.box(x, 0.72, z - 0.8, 2.81, 0.28, 6.81, stripe)
  b.box(x, 1, z - 0.7, 2.36, 1.08, 5.65, 0x24435b)
  b.box(x, 2.08, z - 0.7, 2.84, 0.22, 6.16, paper)
  b.box(x, 2.3, z - 1.3, 1, 0.3, 1.8, stripe)
  b.box(x, 1.3, z + 2.14, 2, 0.55, 0.06, warm)
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++)
      b.box(x + s * 1.2, 1.3, z - 2.94 + i * 1.1, 0.05, 0.59, 0.84, i === 1 ? 0x5c8097 : warm)
}

function shuishe({ batch, scene, beam, mobile }, b, rand) {
  const edge = (x) => -6 + 42 * Math.exp(-(((x + 140) / 47) ** 2)) + 5 * sin(x * 0.034)
  hills(b, rand)
  shore(b, beam, rand, edge, false)
  for (let i = -8; i <= 8; i++) {
    const x = i * 11,
      z = edge(x) - 14,
      floors = 3 + Math.floor(rand() * 7)
    const h = 1.9 * floors
    b.box(x, 1, z, 10, h, 11, [0x54687a, 0x354355, 0x836f69][(i + 9) % 3])
    b.box(x, h + 1, z, 10.5, 0.5, 11.5, 0xa9a99f)
    b.box(x, h + 1.5, z, 5, 1.25, 4, 0x576776)
    for (let j = 0; j < floors; j++) {
      const y = j * 1.9 + 1.4
      b.box(x, y, z + 5.75, 10.3, 0.19, 1.34, 0x8c9399)
      for (let c = -2; c <= 2; c++)
        b.box(
          x + 1.85 * c,
          y + 0.33,
          z + 5.6,
          1.29,
          0.98,
          0.3,
          rand() < 0.48 ? 0x1b2f42 : rand() < 0.75 ? warm : 0xd7edff,
        )
    }
    if (i % 3 === 0)
      b.box(x + 4.6, h * 0.52, z + 6.55, 0.63, h * 0.45, 0.65, i % 2 ? 0xee7a61 : 0x67c4dd)
  }
  const fleet = batch()
  for (let i = 0; i < 4; i++) {
    const x = i * 23 - 34,
      z = edge(x),
      end = 16 + (i % 2) * 5
    const ramp = (side, t, up = 0) => [x + side * 1.1, 1.35 - 0.79 * t + up, z - 1 + 7 * t]
    b.face(ramp(-1, 0), ramp(1, 0), ramp(1, 1), ramp(-1, 1), 0xc0ab85)
    for (const side of [-1, 1]) {
      beam(b, ramp(side, 0, 0.69), ramp(side, 1, 0.69), 0.09, paper)
      for (let j = 0; j <= 4; j++)
        beam(b, ramp(side, j / 4), ramp(side, j / 4, 0.69), 0.07, 0xc6cece)
    }
    b.box(x, 0, (z + 5 + end) / 2, 3.2, 0.54, end - z - 5, 0x927353)
    b.box(x, 0, end, 13, 0.56, 2.8, 0xa58a65)
    for (const s of [-1, 1]) {
      b.box(x + s * 6, 0.55, end, 0.22, 1.38, 0.22, 0x7a7570)
      b.box(x + s * 6, 1.93, end, 0.35, 0.36, 0.35, paper)
      ferry(fleet, x + s * 3.7, end - 6.6, [0xe26a40, 0x32799f, 0x4baf9c][i % 3])
      if (!mobile) ferry(fleet, x + s * 7.8, end - 6 + s, 0x3f7894)
    }
    for (let k = 0; k < 3; k++)
      for (const s of [-1, 1]) b.box(x + s * 1.39, 0.5, end - 2 - k * 3, 0.18, 2.1, 0.18, 0xacbcca)
    b.box(x, 2.6, end - 5, 3.4, 0.3, 8, 0xbad7dd)
    b.box(x, 2.3, end - 1.13, 2.83, 0.3, 0.23, warm)
  }
  const boats = fleet.mesh()
  scene.add(boats)
  return (t) => {
    boats.position.y = 0.08 * sin(t * 1.8)
  }
}

// Two interlocking volumes, the opaque ink stroke and the bright glass atrium.
function gallery(b, beam, glass, mobile) {
  const p = (u, v, rear = 0) => {
    const curve = sin(PI * u)
    const x = (glass ? -22 : -79) + u * (glass ? 88 : 99)
    const y = 1.2 + v * (glass ? 4 + 12 * curve + 4 * u : 3 + 18 * curve + 6 * u)
    const z = (glass ? -11 + 10 * curve : -6.6 + 7 * sin(u * 5)) + 2.6 * v - rear * (6 + 17 * curve)
    return [x, y, z]
  }
  const n = mobile ? 36 : 54
  for (let i = 0; i < n; i++) {
    const u = i / n,
      w = (i + 1) / n
    b.face(p(u, 0), p(w, 0), p(w, 1), p(u, 1), glass ? 0xeaa861 : 0x283347)
    b.face(p(u, 0, 1), p(w, 0, 1), p(w, 1, 1), p(u, 1, 1), glass ? 0x96816d : 0x212633)
    b.face(p(u, 1), p(w, 1), p(w, 1, 1), p(u, 1, 1), glass ? 0x98a3b3 : 0x445364)
    beam(b, p(u, 1), p(w, 1), 0.53, glass ? paper : 0x88afd4)
    if (glass) {
      beam(b, p(u, 0), p(u, 1), 0.33, 0x44485b)
      for (const h of [0.21, 0.5, 0.8]) {
        beam(b, p(u, h), p(w, h), 0.42, 0x63544f)
        beam(b, p(u, h + 0.038), p(w, h + 0.038), 0.21, paper)
      }
    } else {
      for (let row = 1; row < 17; row++) {
        const v = row / 17
        const [x, y, z] = p(u + ((row % 2) * 0.5) / n, v)
        const gleam = sin(13 * u + 4 * v) + cos(9 * v - 2 * u)
        const size = 0.38 + 0.15 * gleam
        b.box(x, y, z + 0.22, size, size, 0.19, gleam > 0.8 ? 0xb8d6ef : 0x7c90ac)
      }
      beam(b, p(u, 0.075), p(w, 0.075), 0.32, warm)
    }
  }
  for (const u of [0, 1]) b.face(p(u, 0), p(u, 1), p(u, 1, 1), p(u, 0, 1), 0x454655)
}

function museum({ beam, mobile }, b, rand) {
  const edge = (x) => 2 + 6 * cos(x * 0.042) + 63 / (1 + Math.exp(-(x - 63) / 5))
  shore(b, beam, rand, edge, true)
  b.box(-5, 1, -15, 145, 0.42, 30, 0x847969)
  gallery(b, beam, false, mobile)
  gallery(b, beam, true, mobile)
  // Zhimei Bridge sweeps toward the camera, with a low asymmetric illuminated arch.
  const deck = (u, side = 0, extra = 0) => [
    -13 + 86 * u,
    1.65 + 2.1 * sin(PI * u) + extra,
    4 + 38 * u + 4 * sin(PI * 2 * u) + side,
  ]
  const arch = (u, side) =>
    deck(u, side * 2.4 - 2.6 * sin(PI * u), (12 - side * 2) * sin(PI * u) * (1.4 - u))
  const n = mobile ? 44 : 64
  for (let i = 0; i < n; i++) {
    const u = i / n,
      w = (i + 1) / n
    b.face(deck(u, -2.25), deck(w, -2.25), deck(w, 2.25), deck(u, 2.25), 0xaba7a2)
    for (const side of [-1, 1]) {
      const hue = new T.Color().setHSL(0.54 + 0.17 * sin(u * 6 - 1.2), 0.85, 0.69)
      beam(b, deck(u, side * 2.2), deck(w, side * 2.2), 0.5, hue)
      beam(b, arch(u, side), arch(w, side), 0.91, hue)
      if (i % 2 === 1) beam(b, deck(u, side * 2.2), arch(u, side), 0.1, 0xa9dcff)
      beam(b, deck(u, side * 2.2, 0.74), deck(w, side * 2.2, 0.74), 0.13, paper)
    }
  }
}

export function build(id, kit) {
  const b = kit.batch(),
    rand = random(2626)
  const update = id === 'sunmoon' ? shuishe(kit, b, rand) : museum(kit, b, rand)
  const land = b.mesh()
  land.userData.contact = 'building'
  kit.scene.add(land)
  return update
}
