import { front, heritage, streetPoint } from './dihua31.js'
import { visitors } from './life31.js'
import * as T from 'three'
import { random } from './taipei.js'
import { facades, lanterns } from './night29.js'
import { lakeLight } from './lake-light.js'
import { bridges, crossings } from './taipei-bridge30.js'
import { pier } from './quay30.js'
export { score, chapters } from './festival30.js'

function inside(r, x, z) {
  let yes = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [a, b] = r[j],
      [c, d] = r[i]
    if (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b)) yes = !yes
  }
  return yes
}
export async function prepare(data, views) {
  const url = new URL('./dadao30.json', import.meta.url)
  const g =
    url.protocol === 'file:'
      ? JSON.parse(await (await import('node:fs/promises')).readFile(url, 'utf8'))
      : await (await fetch(url)).json()
  const path = (r) => r.map(([x, z]) => [5 * x, 5 * z])
  const [lake, ...islands] = g.water
  const ground = (x, z) => (inside(lake, x, z) && !islands.some((r) => inside(r, x, z)) ? 0 : 1.1)
  Object.assign(data, {
    dadao: g,
    surface: { lake, islands },
    ground,
    northOffset: Math.atan2(0.91, -0.414),
    banks: g.land.map(([r]) => [path(r)]),
    bridgeWays: crossings.map(path),
    buildings: g.buildings.map(([h, r]) => [2 * h, 0, path(r)]),
    roads: g.roads.map(([w, r]) => [w, path(r)]),
  })
  Object.assign(views, {
    dihua: ['迪化街', 'Dihua St', streetPoint(8, 3.18, -0.95), streetPoint(20, 3.58, -0.28)],
    traffic31: ['橋上車流', 'Bridge traffic', [-322, 17, 254], [-354, 10, 206]],
    night31: ['市集夜遊', 'Night market', [6, 3.8, 7], [0, 2.22, -1.4]],
  })
  Object.assign(views, {
    marina: ['貨櫃市集', 'Pier 5', [13, 10, 36], [0, 2, -4]],
    north: ['台北橋', 'Taipei Bridge', [-266, 34, 108], [-355, 8, 209]],
    south: ['三重河岸', 'Sanchong', [124, 30, 225], [26, 14, 412]],
    ferry: ['船席夜色', 'Floating docks', [-78, 11, 58], [-34, 2, 19]],
    boulevard: ['岸上看煙火', 'From the quay', [0, 16, -28], [0, 39, 49]],
    mangrove: ['兩岸鳥瞰', 'Both banks', [312, 293, 108], [-90, 0, 108]],
  })
}
export function build(kit, data) {
  kit.refined = !data.v30
  const shop = kit.refined ? heritage(kit) : null
  const { scene, batch, beam, mobile } = kit,
    g = data.dadao
  const b = batch(),
    town = batch(),
    road = batch(),
    windows = facades(scene, batch, mobile),
    lamps = lanterns(scene)
  const rng = random(301)
  function cap(b, r, y, c) {
    const pts = r.map((p) => new T.Vector2(...p))
    for (const [i, j, k] of T.ShapeUtils.triangulateShape(pts, [])) {
      const v = (i) => [r[i][0], y, r[i][1]]
      b.tri(v(i), v(j), v(k), new T.Color(c))
    }
  }
  for (const [r] of g.land) {
    cap(b, r, 1.1, 0x1d3839)
    r.forEach(([x, z], i) => {
      const [u, v] = r[(i + 1) % r.length]
      b.face([x, -0.1, z], [u, -0.1, v], [u, 1.1, v], [x, 1.1, z], 0x524f54)
    })
  }
  // Thin out less prominent footprints on phones, keeping both waterfronts.
  for (const [i, [known, r]] of g.buildings.entries()) {
    if (i > (mobile ? 1650 : 2900) && known < 14) continue
    const face = shop && front(r)
    const roof = 1.1 + (face && !known ? 4 + (i % 3) * 0.8 : known || 3.5 + ((i * 17) % 9) * 0.94)
    if (face) shop.facade(r, face, roof, i)
    const tone = new T.Color([0xffe1bf, 0xc8d6e8, 0xb3c2da, 0xc59e87, 0xbfc7ca][i % 5])
    const dir = Math.sign(T.ShapeUtils.area(r.map((p) => new T.Vector2(...p))))
    cap(town, r, roof, 0x43485a)
    if (roof > 9 && i < 480) {
      const xs = r.map((p) => p[0]),
        zs = r.map((p) => p[1])
      const x = (Math.min(...xs) + Math.max(...xs)) * 0.5,
        z = (Math.min(...zs) + Math.max(...zs)) * 0.5
      if (inside(r, x, z)) town.box(x, roof, z, 1.8, 1.2, 1.75, 0x596678)
    }
    r.forEach(([x, z], j) => {
      const [u, v] = r[(j + 1) % r.length],
        l = Math.hypot(u - x, v - z)
      if (l < 0.02) return
      const p = (a, y) => [x + (u - x) * a, y, z + (v - z) * a]
      windows.wall(p, 1.1, roof, l, tone.clone().multiplyScalar(0.76 + (0.28 * dir * (u - x)) / l))
      if (l > 4 && Math.hypot(x, z) < 120) {
        beam(town, p(0, 2.72), p(1, 2.72), 0.25, [0xf5c982, 0xcd6147, 0x51b8ba][i % 3])
        if (i % 5 === 0)
          beam(town, p(0.1, 3), p(0.1, Math.min(6, roof)), 0.34, i % 2 ? 0xe96458 : 0x67cddb)
      }
      if (roof > 20 && l > 4 && i < 180)
        beam(town, p(0, roof), p(1, roof), 0.14, i % 2 ? 0xffb178 : 0x96ebed)
    })
  }
  const detail = shop?.finish()
  windows.finish()
  const block = town.mesh()
  block.userData.contact = 'building'
  scene.add(block)
  for (const [width, r, high] of g.roads) {
    if (width < 2 && mobile && Math.hypot(...r[0]) > 200) continue
    for (let j = 1; j < r.length; j++) {
      const [x, z] = r[j - 1],
        [u, v] = r[j],
        len = Math.hypot(u - x, v - z)
      if (len < 0.01) continue
      const y = high && width > 2 ? 6.2 : 1.13 + Math.min(width, 10) * 0.005
      const p = (s, h, d) => [
        x + s * (u - x) + (d * (v - z)) / len,
        y + h,
        z + s * (v - z) - (d * (u - x)) / len,
      ]
      const w = width * 0.5
      const target = y > 2 ? road : b
      target.face(p(0, 0, -w), p(0, 0, w), p(1, 0, w), p(1, 0, -w), width < 2 ? 0x725f53 : 0x354455)
      if (y > 2) {
        for (const a of [-w, w])
          road.face(p(0, 0, a), p(1, 0, a), p(1, -0.84, a), p(0, -0.84, a), 0x6b6c73)
        for (let i = 0; i < len; i += 22)
          beam(road, p(i / len, 0, 0), p(i / len, -5.1, 0), 0.82, 0x565761)
      }
      if (width < 3 || len < 5) continue
      b.face(
        p(0, 0.022, -0.035),
        p(0, 0.022, 0.035),
        p(1, 0.022, 0.035),
        p(1, 0.022, -0.035),
        0xc9ad72,
      )
      for (let a = 3; a < len; a += mobile ? 26 : 17) {
        const pt = p(a / len, 2.75, w)
        lamps.add(pt, 0xffb65c)
        if (Math.hypot(...pt) < 210) beam(b, p(a / len, 0, w), pt, 0.075, 0x84919e)
      }
    }
  }
  const viaduct = road.mesh()
  viaduct.userData.contact = 'bridge'
  scene.add(viaduct)
  const tree = (x, z) => {
    const y = data.ground(x, z)
    if (!y) return
    const h = 2.6 + rng() * 2.3,
      w = h * 0.49
    const ring = [
      [x - w, y + h * 0.55, z],
      [x, y + h * 0.5, z + w],
      [x + w, y + h * 0.6, z],
      [x, y + h * 0.51, z - w],
    ]
    const tint = new T.Color([0x355742, 0x164648, 0x275749, 0x406148][Math.floor(rng() * 4)])
    for (let i = 0; i < 4; i++) {
      const a = ring[i],
        c = ring[(i + 1) % 4]
      b.tri(a, c, [x, y + h, z], tint.clone().multiplyScalar(0.65 + i * 0.2))
      b.tri(c, a, [x, y, z], tint.clone().multiplyScalar(0.46))
    }
  }
  // Use road edges rather than a uniform scatter in the developed blocks.
  for (const [w, r, high] of g.roads) {
    if (high || w < 2.4 || Math.hypot(...r[0]) > 210) continue
    for (let j = 1; j < r.length; j++) {
      const [x, z] = r[j - 1],
        [u, v] = r[j],
        d = Math.hypot(u - x, v - z)
      for (let k = 5; k < d; k += mobile ? 14 : 9) {
        const off = w * 0.5 + 0.7
        const a = x + ((u - x) * k) / d + ((v - z) * off) / d,
          c = z + ((v - z) * k) / d - ((u - x) * off) / d
        if (c < -31 && Math.hypot(a, c) < 230) tree(a, c)
      }
    }
  }
  const shore = g.water[0]
  shore.forEach(([x, z], j) => {
    const [u, v] = shore[(j + 1) % shore.length],
      len = Math.hypot(u - x, v - z)
    if (Math.hypot(x, z) > 720) return
    for (let i = 0; i < len; i += mobile ? 5 : 3.5) {
      const a = x + ((u - x) * i) / len,
        c = z + ((v - z) * i) / len
      if (Math.hypot(a, c) < 39) continue
      if (i % 14 < 4 && Math.abs(a) < 450) {
        b.box(a, 1.08, c, 0.15, 0.84, 0.15, 0xf8c480)
        lamps.add([a, 1.95, c], 0xff974e)
      }
      for (let k = 0; k < 3; k++) tree(a + (rng() - 0.5) * 39, c + (rng() - 0.5) * 42)
    }
  })
  for (let i = -33; i <= 36; i++) {
    const x = i * 4.2,
      z = -18 - 0.14 * x
    if (Math.abs(x + 18) > 5) tree(x, z)
    if (i % 2 === 0) {
      b.box(x, 1.1, z + 3, 0.11, 3, 0.11, 0x666c70)
      b.box(x, 4.1, z + 3, 0.29, 0.17, 0.29, 0xffda9b)
      lamps.add([x, 4.33, z + 3], 0xffb264)
    }
  }
  scene.add(b.mesh())
  pier(kit, g, lamps)
  const tick = bridges(kit, lamps)
  lamps.finish()
  data.illumination = lakeLight(scene, mobile, 0.4)
  const crowd = kit.refined ? visitors(kit) : null
  data.detail31 = detail
  data.near31 = scene.children.filter((m) => m.isInstancedMesh)
  return (t) => {
    tick(t)
    crowd?.(t)
  }
}
