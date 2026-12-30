import * as T from 'three'
import { random } from './taipei.js'

const gold = 0xffc16e,
  white = 0xffefd1,
  blue = 0x3796dd,
  tile = 0x39688a
export async function prepare(data) {
  const path = new URL('./eda33.json', import.meta.url)
  const geo =
    path.protocol === 'file:'
      ? JSON.parse(await (await import('node:fs/promises')).readFile(path, 'utf8'))
      : await fetch(path).then((r) => r.json())
  data.ground = groundSampler(geo.grid, 1)
  const project = (p) => p.map(([x, z]) => [x * 5, z * 5])
  data.parks.push(project(geo.grass), project(geo.park))
  data.roads = geo.roads.map(([w, p]) => [w, project(p)])
  data.buildings = geo.blocks.map(([, h, p]) => [h * 3 || 16, 0, project(p)])
  data.eda = geo
}

function inside(x, z, ring) {
  let yes = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [c, d] = ring[j]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) yes = !yes
  }
  return yes
}

// Use the same diagonal as the triangles, including the coarser phone mesh.
function groundSampler({ heights: h, size: n, step }, stride) {
  const half = (n - 1) / 2,
    datum = h[half * n + half],
    span = (n - 1) / stride
  return (x, z) => {
    const i = T.MathUtils.clamp(span / 2 + x / (step * stride), 0, span - 0.00001)
    const j = T.MathUtils.clamp(span / 2 + z / (step * stride), 0, span - 0.00001)
    const k = stride * (Math.floor(i) + Math.floor(j) * n)
    const u = i % 1,
      v = j % 1
    const mid = u > v ? h[k + stride] : h[k + stride * n]
    return (
      ((1 - Math.max(u, v)) * h[k] +
        Math.abs(u - v) * mid +
        Math.min(u, v) * h[k + stride * (n + 1)] -
        datum) /
      2
    )
  }
}

export function resort({ scene, batch, beam, mobile, data, lamps }, b) {
  const { blocks, roads, grass, park, rides } = data.eda
  data.ground = groundSampler(data.eda.grid, mobile ? 2 : 1)
  const height = data.ground,
    rng = random(3302),
    land = batch(),
    trim = batch()
  const step = mobile ? 20 : 10
  const pt = (x, z, offset = 0) => [x, height(x, z) + offset, z]
  const color = new T.Color()
  for (let z = -800; z < 800; z += step)
    for (let x = -800; x < 800; x += step) {
      const a = pt(x, z),
        d = pt(x, z + step),
        c = pt(x + step, z + step),
        e = pt(x + step, z)
      const slope = (a[1] - c[1]) / step
      const lawn = inside(x + step / 2, z + step / 2, grass)
      color
        .set(lawn ? 0x315143 : inside(x, z, park) ? 0x384454 : 0x173333)
        .multiplyScalar(Math.max(0.55, 1 + slope * 0.65))
      land.tri(a, d, c, color)
      land.tri(a, c, e, color)
    }
  // Tree stands are sampled outside developed areas; the DEM supplies their elevation.
  for (let i = 0; i < (mobile ? 1050 : 2350); i++) {
    const x = rng() * 1250 - 570,
      z = rng() * 930 - 470
    if ((x > -95 && x < 480 && z > -140 && z < 110) || Math.hypot(x - 255, z - 250) < 130) continue
    const y = height(x, z),
      s = 3 + rng() * 5
    land.box(x, y - s * 0.43, z, s, s * 1.34, s, rng() < 0.5 ? 0x245244 : 0x193c3f, 0.17)
  }
  for (const [w, path] of roads)
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i],
        len = Math.hypot(u - x, v - z)
      if (!len || Math.hypot(x, z) > (mobile ? 485 : 580)) continue
      const p = (t, a) =>
        pt(x + (u - x) * t + (a * (v - z)) / len, z + (v - z) * t - (a * (u - x)) / len, 0.35)
      const count = Math.ceil(len / 6)
      for (let j = 0; j < count; j++) {
        const a = j / count,
          c = (j + 1) / count
        land.face(p(a, -w / 2), p(c, -w / 2), p(c, w / 2), p(a, w / 2), w > 2 ? 0x3b4250 : 0x484853)
        if (j % (w > 2 ? 3 : mobile ? 7 : 5) === 0) {
          const [l, y, m] = p(a, w * 0.59)
          land.box(l, y - 0.55, m, 0.14, 3.8, 0.14, 0x637288)
          land.box(l, y + 3.25, m, 0.46, 0.28, 0.46, gold)
          lamps?.push([l, y, m, 3.4])
        }
      }
    }
  // Planted walks around the lawn and an arcade along the retail street.
  function tree(x, z, y) {
    land.box(x, y - 0.8, z, 0.32, 3.6, 0.32, 0x574034)
    land.box(x, y + 1.8, z, 2.5, 2.8 + rng() * 1.6, 2.5, rng() < 0.5 ? 0x2e6959 : 0x235048, 0.38)
  }
  for (const p of [grass, park]) {
    p.forEach(([x, z], i) => {
      if (!i) return
      const [u, v] = p[i - 1],
        d = Math.hypot(u - x, v - z)
      for (let j = 1; j < d; j += mobile ? 9 : 6) {
        const a = x + ((u - x) * j) / d,
          c = z + ((v - z) * j) / d
        tree(a, c, height(a, c))
      }
    })
  }
  for (let j = 0; j < 31; j++) {
    const x = 23 + j * 5,
      z = 15 + 0.38 * (x - 24)
    const h = height(x, z + 6)
    tree(x, z + 5, h)
    land.box(x + 1, h, z + 6, 0.14, 3.5, 0.14, 0x576478)
    land.box(x + 1, h + 3.5, z + 6, 0.55, 0.44, 0.55, gold)
    lamps?.push([x + 1, h, z + 6, 3.7])
    b.box(x, 18, z - 9, 4, 1.5, 7, 0x393951)
    b.box(x, 19.5, z - 9, 4, 0.32, 7, 0x587491)
    b.box(x, h - 0.5, z, 0.58, 6 - h, 0.58, 0xceb798)
  }
  for (let j = 0; j < 45; j++) {
    const x = 24 + j * 3.3,
      z = 13.3 + 0.38 * (x - 24)
    b.box(x, 3.1, z, 3.36, 1.4, 2.1, j % 3 ? 0x9e4141 : 0x1e656a)
    b.box(x, 2.93, z + 0.2, 3.5, 0.18, 2.4, gold)
  }
  for (let j = 0; j < 36; j++) {
    const x = 326 + j * 2.1,
      z = -8 - 0.18 * (x - 326)
    tree(x, z, height(x, z))
  }
  for (let j = 0; j < 60; j++) {
    const x = 5 + (j % 6) * 4,
      z = 103 + Math.floor(j / 6) * 6
    if (j % 3 !== 0) tree(x, z, height(x, z))
  }
  scene.add(land.mesh())
  // Long facade bays follow each mapped edge, including the bend between outlet wings.
  for (const [id, floors, p] of blocks) {
    const mall = id === 221985402,
      castle = id === 733307158,
      hotel = [221985408, 221985410].includes(id)
    const town = id === 733307159,
      temple = id === 733307160
    const detail = mall || hotel || castle || temple || id === 221985392
    const ys = p.map((q) => height(...q))
    const low = Math.min(...ys) - 3
    const roof = mall
      ? 18
      : castle
        ? 10
        : town
          ? -2
          : temple
            ? 10
            : hotel
              ? id === 221985410
                ? 25
                : 21
              : Math.max(...ys) + (floors ? floors * 1.65 : 3 + rng() * 6)
    const shade = castle
      ? 0xa78067
      : town
        ? 0xc0cfea
        : temple
          ? 0xe2c09d
          : mall
            ? 0xb48866
            : hotel
              ? 0xbca995
              : 0x596477
    const top = (i) => [p[i][0], roof, p[i][1]]
    for (const [i, j, k] of T.ShapeUtils.triangulateShape(
      p.map((q) => new T.Vector2(...q)),
      [],
    ))
      b.tri(top(i), top(j), top(k), new T.Color(detail ? 0x373347 : 0x343d50))
    p.forEach(([x, z], i) => {
      const [u, v] = p[(i + 1) % p.length],
        len = Math.hypot(x - u, z - v)
      if (!len) return
      const at = (s, y) => [x + s * (u - x), y, z + s * (v - z)]
      b.face(
        at(0, low),
        at(1, low),
        at(1, roof),
        at(0, roof),
        new T.Color(shade).multiplyScalar(0.51 + 0.22 * Math.abs((u - x) / len)),
      )
      const dx = (v - z) / len,
        dz = (x - u) / len
      const paint = (a, c, y, h, col, offset = 0.09) => {
        for (const sign of [-1, 1]) {
          const f = (s, t) => [
            x + s * (u - x) + sign * dx * offset,
            t,
            z + s * (v - z) + sign * dz * offset,
          ]
          b.face(f(a, y), f(c, y), f(c, y + h), f(a, y + h), col)
        }
      }
      if (!detail) {
        if (len > 5) {
          paint(0, 1, roof - 2, 0.88, 0x314259)
          // Offices, dormitories and classrooms keep some rooms lit on every floor.
          for (let y = roof - 4.4; y > low + 3.4; y -= mobile ? 3.6 : 2.4)
            for (let i = 0; i < Math.floor(len / 3); i++)
              if (rng() < 0.3)
                paint((i * 3 + 0.5) / len, (i * 3 + 2.4) / len, y, 1.05, rng() < 0.75 ? 0xe9b06f : 0x7fb0cf, 0.15)
          for (let i = 0; i < Math.floor(len / 6); i++)
            paint((i * 6) / len, (i * 6 + 3) / len, roof - 1.9, 0.52, rng() < 0.48 ? gold : 0x577897, 0.15)
        }
        return
      }
      beam(trim, at(0, roof), at(1, roof), 0.35, gold)
      if (len < 2.6) return
      if (hotel && len > 12) {
        const count = Math.floor(len / 7)
        for (let j = 0; j < count; j++) {
          const [cx, , cz] = at((j + 0.5) / count, roof)
          b.box(cx, roof, cz, 3, 1.1, 3, 0x8d766a)
          b.box(cx, roof + 1.1, cz, 3.6, 1.5, 3.6, 0x41475c, 0.18)
        }
      }
      const n = Math.ceil(len / (mobile ? 4.5 : 3.35))
      const levels = hotel ? 6 : castle ? 6 : 4
      const pitch = hotel ? 2.54 : castle ? 4.4 : 4
      for (let j = 0; j < n; j++) {
        const mid = (j + 0.5) / n
        for (let k = 0; k < levels; k++) {
          const y = roof - 3.1 - k * pitch
          if (y + 1 < height(x + mid * (u - x), z + mid * (v - z))) continue
          const a = (j + 0.24) / n,
            c = (j + 0.76) / n
          paint(a, c, y, hotel ? 1.54 : 2.1, rng() < 0.36 ? 0xe8b37d : 0x293049)
          if (!mobile && k === 0) paint(a, c, y - 0.2, 0.17, white)
        }
        if (j % 2 === 0) beam(b, at(j / n, Math.max(low, roof - 16)), at(j / n, roof), 0.4, 0xdec0a2)
        if (mall && len > 24 && j % 3 === 1) {
          const [a, , c] = at(mid, roof)
          b.box(a, roof, c, 2.7, 1.55, 2.7, 0x957164)
          b.box(a, roof + 1.55, c, 3.2, 2.4, 3.2, 0x354366, 0.05)
        }
      }
      beam(b, at(0, roof - 0.6), at(1, roof - 0.6), 0.74, 0xdebb96)
      beam(b, at(0, roof - 8), at(1, roof - 8), 0.52, 0xe3c097)
      if (mall || castle) beam(b, at(0, roof - 12), at(1, roof - 12), 0.74, gold)
    })
  }
  // Polygonal drums and tapered roofs with stacked profiles.
  function drum(x, y, z, r, h, top, c, n = mobile ? 8 : 12) {
    const p = (i, r, y) => [
      x + r * Math.cos((2 * Math.PI * i) / n),
      y,
      z + r * Math.sin((2 * Math.PI * i) / n),
    ]
    for (let i = 0; i < n; i++)
      b.face(
        p(i, r, y),
        p(i + 1, r, y),
        p(i + 1, top, y + h),
        p(i, top, y + h),
        new T.Color(c).multiplyScalar(0.83 + 0.17 * Math.cos((i * 6.28) / n)),
      )
  }
  function turret(x, z, y, r) {
    drum(x, Math.min(y - 17, height(x, z) - 3), z, r, Math.max(17, y - height(x, z) + 3), r, 0xbf9678)
    drum(x, y - 0.7, z, r * 1.1, 0.8, r * 1.1, gold)
    drum(x, y, z, r * 1.24, r * 2.2, 0.12, 0x395985)
    b.box(x, y + r * 2.2, z, 0.2, 1.8, 0.2, white)
    for (let k = 0; k < 8; k++)
      b.box(
        x + r * Math.cos((k * Math.PI) / 4),
        y - 4,
        z + r * Math.sin((k * Math.PI) / 4),
        0.65,
        2,
        0.65,
        white,
      )
  }
  for (const x of [-15, 16]) turret(x, 6 + x * 0.2, 19, 2.35)
  for (const x of [36, 68, 106, 144, 186, 218]) turret(x, Math.min(62, 5 + x * 0.32), 19, 2.2)
  b.box(0, 17.8, 0, 37, 0.55, 11, 0x4a5368)
  b.box(0, 18, 0, 12, 1.9, 6, 0x477393)
  b.box(0, 19.9, 0, 13, 0.26, 7, white)
  for (let i = -6; i <= 6; i++) b.box(i * 2, 18, 3, 0.14, 1.9, 0.2, gold)
  // Paired arch across the entrance approach, as seen in the aerial footage.
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 16; i++) {
      const p = (k) => [87 + 2 * j, 11 + 5 * Math.sin((Math.PI * k) / 16), 33 + 1.9 * k]
      beam(b, p(i), p(i + 1), 0.44, j ? gold : tile)
      beam(b, p(i), [p(i)[0], 10, p(i)[2]], 0.14, white)
    }
  b.box(88, 9.5, 48, 3, 0.55, 32, 0x73574d)
  // Acropolis colonnade, white hillside houses, domes and fortress.
  for (let j = 0; j < 10; j++) {
    const x = 245 + j * 2.8
    drum(x, -8, 11, 0.72, 17, 0.56, white)
    b.box(x, 8.8, 11, 1.9, 0.65, 1.9, gold)
  }
  b.box(258, 9.4, 11, 30, 1, 4, white)
  b.face([243, 10, 13], [273, 10, 13], [258, 15, 13], [258, 15, 13], 0xeac28b)
  for (let j = 0; j < 32; j++) {
    const x = 282 + (j % 8) * 6,
      z = -25 + Math.floor(j / 8) * 7
    const y = Math.max(height(x, z) + 3, -2) + (3 - Math.floor(j / 8)) * 1.5 + rng() * 3
    b.box(x, y - 16, z, 5, 16, 5, 0x8195ad)
    b.box(x, y, z, 5.3, 0.32, 5.3, white)
    b.box(x, y - 3, z + 2.55, 1.4, 2.5, 0.22, blue)
    for (const s of [-1, 1]) b.box(x + 1.62 * s, y - 2, z + 2.55, 0.72, 1, 0.2, gold)
    if (j % 5 === 0) {
      drum(x, y, z, 2, 1.5, 2, white)
      drum(x, y + 1.5, z, 2.2, 1.5, 1.55, blue)
      drum(x, y + 3, z, 1.55, 0.7, 0, blue)
    }
  }
  for (const [x, z] of [
    [406, -19],
    [437, -21],
    [451, -38],
    [438, -63],
    [423, -55],
    [419, -21],
  ])
    turret(x, z, 14, 3.6)
  for (const path of rides)
    for (let i = 1; i < path.length; i++) {
      const p = (k) => [path[k][0], 2 + 5 * Math.sin((k / path.length) * Math.PI), path[k][1]]
      beam(b, p(i - 1), p(i), 1.15, 0x34728e)
      const [x, y, z] = p(i),
        [u, h, v] = p(i - 1)
      const count = Math.ceil(Math.hypot(x - u, z - v) / 6)
      for (let j = 0; j < count; j++) {
        const a = x + ((u - x) * j) / count,
          c = z + ((v - z) * j) / count
        beam(b, [a, y + ((h - y) * j) / count, c], pt(a, c), 0.32, 0x8b6761)
      }
    }
  const lights = trim.mesh()
  lights.userData.showTrim = true
  scene.add(lights)
  return lights
}
export const labels = [
  ['山城序曲', 'Overture'],
  ['環場追光', 'Sweep'],
  ['扇面齊放', 'Fans'],
  ['空中花束', 'Afterbloom'],
  ['雙星環', 'Rings'],
  ['光之柱', 'Light pillars'],
  ['黃金瀑布', 'Cascade'],
  ['綠冠金樹', 'Fire tree'],
  ['山城金幕', 'Golden sky'],
]
export function score(fx) {
  const purple = 0xc28aff,
    green = 0x72ff81,
    pink = 0xff5498
  const row = Array.from({ length: 8 }, (_, i) => ({
    at: [-9 + 18 * i, 10, -80 + 12 * Math.sin((i * Math.PI) / 7)],
    yaw: i % 2 ? 0 : Math.PI,
  }))
  const colors = [purple, gold, pink, white]
  function shell(t, i, h, c, s = 30) {
    const p = row[i].at,
      end = [p[0], h, p[2]]
    fx.lift(t - 0.88, p, end, gold)
    fx.burst(t, end, c, { count: 100, speed: s, glitter: c === white || c === gold })
  }
  fx.chase(0.04, row, colors, 0.075, 'inward')
  for (const i of [1, 3, 5, 7]) shell(1 + i * 0.055, i, 78, colors[(i - 1) / 2])
  fx.chase(2.85, row, colors, 0.13)
  fx.chase(4.1, [...row].reverse(), [white, purple], 0.12)
  for (let i = 0; i < 8; i++) shell(3.84 + 0.18 * i, i, 54 + 16 * Math.sin(i), purple, 18)
  row.forEach((p, i) => fx.fan(6 + 0.085 * i, p, i % 2 ? pink : gold, i % 2 ? 1 : -1))
  shell(7.46, 4, 99, white, 43)
  for (const i of [1, 3, 5, 7]) {
    const end = [row[i].at[0], 73, -73]
    fx.lift(9.12 + 0.16 * i, row[i].at, end, gold)
    fx.split(10 + 0.16 * i, end, pink, white)
  }
  for (const i of [2, 5]) {
    const end = [row[i].at[0], 81, -78]
    fx.lift(12.65, row[i].at, end, white)
    fx.rings(13.53, end, colors)
  }
  for (let i = 0; i < 8; i++) {
    const p = row[i].at
    for (let j = 0; j < 3; j++)
      fx.lift(16.1 + j * 0.65 + i * 0.05, p, [p[0], 67 + j * 7, p[2]], j % 2 ? purple : white)
  }
  shell(18.66, 3, 92, purple, 45)
  fx.curtain(20.16, [-8, 39, -78], [118, 39, -78], gold, 52)
  for (const i of [1, 3, 5, 7]) shell(21.2 + i * 0.15, i, 84, gold, 35)
  for (let i = -3; i <= 3; i++) {
    const tip = [54 + i * 10, 94 - 3 * i * i, -76]
    fx.lift(24.08 + Math.abs(i) * 0.06, [54, 10, -76], tip, gold)
    fx.burst(24.96 + Math.abs(i) * 0.06, tip, green, { count: 90, speed: 23, glitter: true })
  }
  fx.chase(27.08, row, [white, gold], 0.085, 'inward')
  for (let i = 0; i < 8; i++)
    shell(
      28.59 + 0.045 * Math.abs(i - 3.5),
      i,
      77 + 20 * Math.sin((i * Math.PI) / 7),
      i % 3 ? gold : white,
      36,
    )
}
