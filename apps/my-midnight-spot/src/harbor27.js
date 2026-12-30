import * as T from 'three'
import { buildKmc } from './kmc27.js'
import { tram } from './tram27.js'
import { mounts } from './harbor-score27.js'
export { score, chapters } from './harbor-score27.js'
import { random } from './taipei.js'

export async function load(data, views) {
  const url = new URL('./kaohsiung27.json', import.meta.url)
  const geo =
    url.protocol === 'file:'
      ? JSON.parse(await (await import('node:fs/promises')).readFile(url, 'utf8'))
      : await fetch(url).then((r) => r.json())
  const map = (p) => p.map(([x, z]) => [x * 5, z * 5])
  data.banks = geo.land.map((r) => [map(r)])
  data.parks = geo.parks.map(map)
  data.roads = geo.roads.map(([w, p]) => [w, map(p)])
  data.bridgeWays = geo.tracks.map(map)
  data.northOffset = -Math.atan2(2, 1)
  Object.assign(views, {
    north: ['輕軌過灣', 'Harbor tram', [102, 22, 55], [63, 6, -17]],
    south: ['鯨魚堤岸', 'Whale Pier', [-18, 32, 134], [-25, 6, 213]],
    ferry: ['珊瑚礁群', 'Coral Zone', [6, 32, 94], [101, 6, 129]],
    marina: ['海風廣場', 'Sea Breeze', [-57, 10, 69], [-18, 17, -6]],
  })
  return geo
}

const gold = 0xffcd85,
  ice = 0x74d6f4
function lid(b, r, y, color) {
  const points = r.map(([x, z]) => new T.Vector2(x, z))
  const tint = new T.Color(color)
  for (const f of T.ShapeUtils.triangulateShape(points, [])) {
    const p = f.map((i) => [r[i][0], y, r[i][1]])
    b.tri(...p, tint)
  }
}
function edges(r, callback, closed = true) {
  for (let i = closed ? 0 : 1; i < r.length; i++) {
    const a = r[(i + r.length - 1) % r.length],
      c = r[i]
    const d = Math.hypot(a[0] - c[0], a[1] - c[1])
    if (d > 0.01) callback(a, c, d, i)
  }
}
function ribbon(b, [x, z], [u, v], y, w, color) {
  const scale = (w * 0.5) / Math.hypot(x - u, z - v),
    dx = (v - z) * scale,
    dz = (x - u) * scale
  b.face([x + dx, y, z + dz], [x - dx, y, z - dz], [u - dx, y, v - dz], [u + dx, y, v + dz], color)
}
function wall(b, a, c, y, h, color) {
  b.face([a[0], y, a[1]], [c[0], y, c[1]], [c[0], h, c[1]], [a[0], h, a[1]], color)
}

function city({ batch, scene, mobile, beam, lamps }, g) {
  const blocks = batch(),
    base = batch(),
    details = batch(),
    bridges = batch()
  for (const p of [...g.land, ...g.piers]) {
    lid(base, p, 1, 0x37445a)
    edges(p, (a, c, d) => {
      wall(base, a, c, -0.2, 1, 0x546578)
      if (Math.max(...a.map(Math.abs), ...c.map(Math.abs)) > 445) return
      ribbon(base, a, c, 1.03, 0.8, 0x99a1a9)
      for (let s = 1; s < d; s += mobile ? 10 : 7) {
        const x = T.MathUtils.lerp(a[0], c[0], s / d),
          z = T.MathUtils.lerp(a[1], c[1], s / d)
        if (Math.abs(x) < 50 && Math.abs(z - 30) < 3) continue
        details.box(x, 1, z, 0.14, 1.74, 0.14, 0x36445b)
        details.box(x, 2.74, z, 0.44, 0.23, 0.44, gold)
        details.box(x, 0.62, z, 0.6, 0.13, 0.6, ice)
      }
    })
  }
  const rand = random(270)
  for (const p of g.parks) {
    lid(base, p, 1.03, 0x173a39)
    edges(p, (a, c, d) => {
      for (let t = 1; t < d; t += mobile ? 8 : 4) {
        const x = a[0] + ((c[0] - a[0]) * t) / d,
          z = a[1] + ((c[1] - a[1]) * t) / d
        if (Math.hypot(x, z) > 280) continue
        details.box(x, 1, z, 0.26, 1.8, 0.26, 0x5e483a)
        details.box(
          x,
          2.2,
          z,
          1.8,
          1.4 + rand() * 1.8,
          1.8,
          rand() > 0.5 ? 0x276354 : 0x205047,
          0.46,
        )
      }
    })
  }
  for (const [width, p] of g.roads)
    edges(
      p,
      (a, c, d) => {
        if (mobile && width < 2 && Math.hypot(...a) > 135) return
        ribbon(base, a, c, 1.065, width, width >= 2 ? 0x1b2639 : 0x505664)
        if (width < 2.4) return
        if (width >= 3.2) ribbon(base, a, c, 1.09, 0.11, 0xc9935f)
        for (let s = 3; s < d; s += mobile ? 18 : 11) {
          const x = a[0] + ((c[0] - a[0]) * s) / d + ((c[1] - a[1]) * width * 0.51) / d
          const z = a[1] + ((c[1] - a[1]) * s) / d - ((c[0] - a[0]) * width * 0.51) / d
          if (Math.hypot(x, z) > (mobile ? 230 : 360)) {
            if (g.replaced!=null && z>235 && z<855 && x>-275 && x<180) {
              details.box(x,1,z,.16,3.5,.16,0x46556b)
              details.box(x,4.5,z,.66,.3,.66,s%2 ? 0xffc580 : ice)
              lamps?.push([x, 1, z, 3.6])
              details.box(x,1.12,z,2.45,.04,2.45,0x795e4d)
            }
            continue
          }
          if (Math.hypot(x, z) < 195) details.box(x, 1, z, 0.13, 3.5, 0.13, 0x516075)
          details.box(x, 4.5, z, 0.5, 0.24, 0.5, 0xffc77d)
          lamps?.push([x, 1, z, 3.6])
        }
      },
      false,
    )
  for (const [width, p] of g.bridges)
    edges(
      p,
      (a, c, d) => {
        const h = width >= 3 ? 3.1 : 2.25
        ribbon(bridges, a, c, h, width, 0x718198)
        for (const s of [-1, 1]) {
          const dx = (((s * (c[1] - a[1])) / d) * width) / 2,
            dz = (((s * (a[0] - c[0])) / d) * width) / 2
          beam(bridges, [a[0] + dx, h, a[1] + dz], [c[0] + dx, h, c[1] + dz], 0.29, 0x536585)
          beam(
            details,
            [a[0] + dx, h + 0.49, a[1] + dz],
            [c[0] + dx, h + 0.49, c[1] + dz],
            0.1,
            ice,
          )
        }
        for (let s = 1; s < d; s += 12)
          bridges.box(
            a[0] + ((c[0] - a[0]) * s) / d,
            0,
            a[1] + ((c[1] - a[1]) * s) / d,
            0.74,
            h,
            0.74,
            0x556984,
          )
      },
      false,
    )
  for (const [i, [height, p]] of g.buildings.entries()) {
    if(g.replaced === i) continue
    const [x, z] = p[0],
      range = Math.hypot(x, z)
    const whale = z > 199 && z < 229 && x > -100 && x < 40
    const rng = random(i * 917 + 59)
    const top = 1 + (height || (whale ? 5 : range < 110 ? 4 + rng() * 6 : 5 + rng() ** 2 * 24))
    const windows = range < (mobile ? 244 : 340) || top > 29
    const wallTone = [0x293752, 0x374866, 0x253450, 0x48455a][i % 4]
    lid(blocks, p, top, whale ? 0x627d75 : 0x54627a)
    edges(p, (a, c, d, k) => {
      const v = new T.Color(wallTone).multiplyScalar(0.65 + 0.4 * Math.abs((a[0] - c[0]) / d))
      wall(blocks, a, c, 1, top, v)
      if ((!windows && !whale) || d < 2) return
      if (top > 14 || whale) ribbon(details, a, c, top + 0.03, 0.27, whale ? ice : 0x819db2)
      const band = (t, y) => [a[0] + ((c[0] - a[0]) * t) / d, y, a[1] + ((c[1] - a[1]) * t) / d]
      for (let y = 2.2; y < top - 0.6; y += mobile ? 3.6 : 2.4) {
        if (rng() < 0.33) continue
        for (let s = 0.4; s < d - 0.7; s += mobile ? 6 : 3.1) {
          if (rng() < 0.35) continue
          const t = Math.min(d - 0.3, s + (mobile ? 4.9 : 2.25))
          details.face(
            band(s, y),
            band(t, y),
            band(t, y + 0.61),
            band(s, y + 0.61),
            rng() > 0.5 ? 0xffc988 : i % 2 ? 0x86c5e1 : 0xb7a89b,
          )
        }
      }
    })
    if (whale) {
      // Six waterfront venues, each with its own footprint and sloping green roof.
      const point = (u, v) => {
        const a = u < 0.5 ? 0 : 1,
          f = u * 2 - a
        const side = (k, l) =>
          T.MathUtils.lerp(
            T.MathUtils.lerp(p[a][k], p[a + 1][k], f),
            T.MathUtils.lerp(p[5 - a][k], p[4 - a][k], f),
            l,
          )
        return [
          side(0, v),
          top + 0.12 + 2.7 * Math.sin(u * Math.PI) + 0.52 * Math.sin(v * Math.PI),
          side(1, v),
        ]
      }
      for (let j = 0; j < 10; j++) {
        const u = j / 10,
          v = (j + 1) / 10
        for (const k of [0, 0.5])
          details.face(
            point(u, k),
            point(v, k),
            point(v, k + 0.5),
            point(u, k + 0.5),
            j % 3 ? 0x356657 : 0x437963,
          )
        for (const s of [0, 1]) {
          const a = point(u, s),
            b = point(v, s)
          details.face(a, b, [b[0], top, b[2]], [a[0], top, a[2]], 0x758896)
          beam(details, a, b, 0.19, 0xbbefff)
        }
      }
      for (let j = 0; j < 8; j++) {
        const a = point(0, j / 8),
          b = point(0, (j + 0.82) / 8)
        wall(details, [a[0], a[2]], [b[0], b[2]], 1.5, 4.7, j % 3 ? 0xffcc8a : 0x387c8b)
      }
    }
  }
  for (const [name, p] of g.landmarks) {
    if (name.includes('高低塔')) continue
    const high = name.includes('礁群') ? 5.8 : 3.6
    lid(blocks, p, high, 0x55657a)
    if (name.includes('礁群')) {
      const contains = (x, z) => {
        let inside = false
        edges(p, ([a, b], [c, d]) => {
          if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside
        })
        return inside
      }
      for (let i = 0; i < 11; i++)
        for (let j = 0; j < 13; j++) {
          const x = 68 + i * 5.7,
            z = 91 + (j + (i % 2) * 0.5) * 6.58
          if (!contains(x, z)) continue
          const skylight = (i === 3 && j === 5) || (i === 6 && j === 7) || (i === 7 && j === 3)
          const top = high + (skylight ? 1.85 : 0.35 + rand() * 0.6)
          const at = (a, r, y) => [
            x + Math.cos((a * Math.PI) / 3) * r,
            y,
            z + Math.sin((a * Math.PI) / 3) * r,
          ]
          for (let k = 0; k < 6; k++) {
            const a = at(k, 3.79, high + 0.12),
              b = at(k + 1, 3.79, high + 0.12)
            const c = at(k + 1, 2.6, top),
              d = at(k, 2.6, top)
            details.face(a, b, c, d, skylight ? 0xc4474b : k % 3 ? 0x94a5bf : 0xd3d8dc)
            details.tri(c, d, [x, top, z], new T.Color(skylight ? 0xf77160 : 0x597e91))
          }
        }
    }
    edges(p, (a, c, d, i) => {
      wall(blocks, a, c, 1, high, i % 2 ? 0x37415e : 0x506581)
      ribbon(details, a, c, high + 0.04, 0.36, i % 3 ? 0x92eef7 : 0xbb94ee)
      if (d > 2) {
        wall(details, a, c, 1.62, 2.45, i % 3 ? 0xffc884 : 0x689aad)
        wall(details, a, c, 3.17, high - 0.5, i % 3 ? 0x406078 : 0xcbac85)
      }
      if (d > 2) beam(details, [a[0], 1, a[1]], [a[0], high, a[1]], 0.23, 0xacdaf7)
    })
  }
  // Palm clusters around the forecourt and the waterfront promenade.
  for (const [x0, z0, n, dx, dz] of [
    [-88, 25, 8, 4, 0],
    [-88, 20, 8, 4, 0],
    [-90, -30, 7, 0, 6],
    [-94, 198, 27, 5, 0],
    [-67, -16, 6, 1, 4],
    [56, 20, 3, 3, -3],
    [64, 101, 6, 0, 5],
  ]) {
    for (let j = 0; j < n; j++) {
      const x = x0 + j * dx,
        z = z0 + j * dz,
        h = 3.9 + rand() * 2
      details.box(x, 1, z, 0.31, h - 1, 0.31, 0x6a5341, 0.6)
      for (let i = 0; i < 7; i++) {
        const a = i * 0.8976 + rand() * 0.25,
          dx = Math.sin(a),
          dz = Math.cos(a)
        details.face(
          [x, h, z],
          [x + dx + 0.5 * dz, h + 0.5, z + dz - 0.5 * dx],
          [x + 2 * dx, h - 0.48, z + 2 * dz],
          [x + dx - 0.5 * dz, h + 0.5, z + dz + 0.5 * dx],
          i % 2 ? 0x328065 : 0x20564e,
        )
      }
    }
  }
  const mesh = blocks.mesh(),
    rail = bridges.mesh(),
    trim = details.mesh()
  trim.material.polygonOffset = true
  trim.material.polygonOffsetFactor = -1
  trim.material.polygonOffsetUnits = -1
  mesh.userData.contact = 'building'
  rail.userData.contact = 'bridge'
  scene.add(mesh, base.mesh(), trim, rail)
  return mesh.geometry.attributes.position.array
}

function harborFleet({ batch, scene }) {
  const platforms = batch()
  for (const {
    at: [x, , z],
  } of mounts) {
    platforms.box(x, -0.2, z, 4.8, 0.63, 2.3, 0x273346, 0.92)
    for (const i of [-1, 1])
      platforms.box(x + i * 2, 0.44, z, 0.22, 0.28, 0.22, i > 0 ? 0xff5533 : 0xffcc72)
    for (let j = -1; j <= 1; j++) platforms.box(x + j, 0.43, z, 0.72, 0.28, 1.2, 0x5a6370)
  }
  // Moored yachts off the coral zone, away from the moving launch.
  for (let i = 0; i < 7; i++) {
    const x = 50 - i * 7,
      z = 165 + (i % 2) * 2
    platforms.box(x, 0, z, 2.6, 0.81, 8, 0xdce6e6, 1.23)
    platforms.box(x, 0.8, z, 2.6, 1.14, 4.7, 0x365175, 0.82)
    platforms.box(x, 1.9, z, 2.6, 0.19, 4.8, 0xf1dbc1)
    platforms.box(x, 1.99, z, 0.15, 1.22, 0.16, 0x889ab1)
    platforms.box(x, 3.2, z, 0.19, 0.23, 0.2, i % 2 ? gold : ice)
  }
  platforms.box(29, 0.11, 171, 52, 0.42, 1.4, 0x9a8875)
  platforms.box(53, 0.11, 183, 1.48, 0.42, 25, 0x9a8875)
  const b = batch()
  b.box(0, -0.3, 0, 10, 1, 2.4, 0xc5d5dc, 1.17)
  b.box(-0.4, 0.71, 0, 8, 1.1, 2.36, 0x192c42)
  for (let n = -3; n <= 3; n++) b.box(n, 0.89, 0, 0.82, 0.7, 2.4, n % 3 ? gold : ice)
  b.box(-0.4, 1.83, 0, 8.6, 0.15, 2.6, 0x93d5e8)
  for (const s of [-1, 1]) b.box(s * 4.9, 0.7, 0, 0.24, 0.22, 0.3, s === 1 ? 0xff5052 : 0x86ffc0)
  for (let i = 0; i < 15; i++)
    for (const sign of [-1, 1])
      b.box(-6 - i * 1.3, 0.04, sign * (1 + i * 0.28), 1, 0.034, 0.18, 0x899db3)
  const boat = b.mesh()
  scene.add(platforms.mesh(), boat)
  return (t) => {
    const a = (t * Math.PI) / 48
    boat.position.set(-40 + 79 * Math.sin(a), 0.045 * Math.cos(2 * t), 100 + 28 * Math.cos(a))
    boat.rotation.y = Math.atan2(28 * Math.sin(a), 79 * Math.cos(a))
  }
}
export function build(kit, g) {
  g.outline = city(kit, g)
  const lights = buildKmc(kit),
    train = tram(kit, g),
    boat = harborFleet(kit)
  return (t, light, lit) => {
    lights(t, light, lit)
    train(t)
    boat(t)
  }
}
