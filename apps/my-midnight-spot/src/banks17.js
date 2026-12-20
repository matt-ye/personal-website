import { feeders } from './span18.js'
import * as T from 'three'
import relief from './ridges17.json' with { type: 'json' }

// New Taipei DTM, see tools/ridges17.py. Preserve bearings and the apparent
// elevation from the pylon while fitting the skyline inside the far plane.
function backdrop(scene, batch, mobile) {
  const hills = batch(),
    { rings, step } = relief
  const n = rings[0].length,
    stride = mobile ? 2 : 1
  function vertex(i, j) {
    const angle = (2 * Math.PI * j) / n
    const meters = i * step
    const r = 576 + 490 * (1 - Math.exp(-(meters - 2880) / 3400))
    const height = rings[i][j % n]
    return [
      339.6 + r * Math.cos(angle),
      height ? (height * r) / meters : -1,
      -277.7 + r * Math.sin(angle),
    ]
  }
  for (let i = 12; i < rings.length - stride; i += stride) {
    for (let j = 0; j < n; j += stride) {
      const a = vertex(i, j),
        b = vertex(i, j + stride)
      const c = vertex(i + stride, j + stride),
        d = vertex(i + stride, j)
      if (Math.max(a[1], b[1], c[1], d[1]) <= 0) continue
      const tint = new T.Color(0x152634).lerp(new T.Color(0x394667), (i - 12) / 44)
      tint.multiplyScalar(1 + 0.25 * Math.tanh((b[1] - a[1]) * 0.16))
      hills.face(a, b, c, d, tint)
    }
  }
  const mesh = hills.mesh()
  mesh.userData.contact = 'terrain'
  scene.add(mesh)
}

import { duration } from './taipei-score.js'
import { ground, relief18, floors } from './terrain18.js'
import { traffic18 } from './traffic18.js'

// OSM outlines in metres. The grading, planting, lighting and untagged heights are illustrative.
export function banks17(scene, data, batch, mobile) {
  backdrop(scene, batch, mobile)
  const land = batch(),
    blocks = batch(),
    lights = batch()
  relief18(land)
  let seed = 17203
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const vec = (ring) => ring.map(([x, z]) => new T.Vector2(x / 5, z / 5))
  const pos = (p, y) => [p.x, y, p.y]
  const base = 0.64
  function fill(target, ring, y, color, holes = []) {
    const faces = T.ShapeUtils.triangulateShape(ring, holes)
    const all = ring.concat(...holes)
    const tint = new T.Color(color)
    for (const [a, b, c] of faces) {
      const points = [pos(all[a], y), pos(all[b], y), pos(all[c], y)]
      if (target === land && y === 0.656) drape(points, tint)
      else target.tri(...points, tint)
    }
    return faces
  }
  function segments(line, closed, draw) {
    for (let i = closed ? 0 : 1; i < line.length; i++) {
      const a = line[(i + line.length - 1) % line.length],
        b = line[i]
      const len = a.distanceTo(b)
      if (len < 0.02) continue
      const u = (b.x - a.x) / len,
        v = (b.y - a.y) / len
      draw(len, (s, y, d = 0) => [a.x + s * u - d * v, y, a.y + s * v + d * u], u, v)
    }
  }
  // Partition road and park polygons on the DTM grid before projecting them.
  function drape(polygon, color, axis = 0) {
    for (; axis < 3; axis++) {
      const key = ([x, , z]) => (axis === 0 ? x : axis === 1 ? z : x - z)
      const values = polygon.map(key)
      const cut = Math.ceil((Math.min(...values) + 1e-6) / 12) * 12
      if (cut >= Math.max(...values) - 1e-6) continue
      const halves = [[], []]
      for (let i = 0; i < polygon.length; i++) {
        const j = (i + 1) % polygon.length,
          a = polygon[i],
          b = polygon[j],
          u = values[i] - cut,
          v = values[j] - cut
        if (u <= 0) halves[0].push(a)
        if (u >= 0) halves[1].push(a)
        if (u * v < 0) {
          const q = a.map((val, k) => val + ((b[k] - val) * u) / (u - v))
          for (const half of halves) half.push(q)
        }
      }
      for (const half of halves) drape(half, color, axis)
      return
    }
    const raised = polygon.map(([x, y, z]) => [x, y + ground(x, z) - base, z])
    for (let i = 2; i < raised.length; i++) land.tri(raised[0], raised[i - 1], raised[i], color)
  }
  const strip = (target, p, start, end, y, w, color) => {
    const points = [p(start, y, -w), p(end, y, -w), p(end, y, w), p(start, y, w)]
    if (y < 0.68) target.face(...points, color)
    else drape(points, new T.Color(color))
  }
  for (const [outer, ...holes] of data.banks) {
    const ring = vec(outer)
    fill(land, ring, base, 0x172637, holes.map(vec))
    for (const path of [ring, ...holes.map(vec)])
      segments(path, true, (len, p) => {
        land.face(p(0, -0.4), p(len, -0.4), p(len, base), p(0, base), 0x344155)
        if (len < 80) strip(land, p, 0, len, base + 0.009, 0.19, 0x485365)
      })
  }
  for (const park of data.parks) {
    const ring = vec(park)
    const faces = fill(land, ring, 0.656, 0x102d30)
    for (const [a, b, c] of faces) {
      const tri = new T.Triangle(...[a, b, c].map((i) => new T.Vector3(...pos(ring[i], base))))
      const count = Math.min(32, Math.floor(tri.getArea() / (mobile ? 16 : 7) + rand()))
      for (let i = 0; i < count; i++) {
        const u = Math.sqrt(rand()),
          v = rand()
        const { x, z } = tri.a
          .clone()
          .multiplyScalar(1 - u)
          .addScaledVector(tri.b, u * v)
          .addScaledVector(tri.c, u * (1 - v))
        const h = 0.6 + rand() * 1.3
        land.box(x, ground(x, z), z, h * 0.7, h, h * 0.76, rand() < 0.5 ? 0x19443f : 0x103637, 0.48)
      }
    }
  }
  const dots = [],
    colors = []
  let streetCount = 0
  function bulb([x, y, z], color) {
    dots.push(x, y, z)
    const c = new T.Color(color)
    colors.push(c.r, c.g, c.b)
  }
  const routes = []
  const through = new Set(feeders.flat())
  for (const [index, [kind, line]] of data.roads.entries()) {
    const w = [0.34, 0.65, 0.88, 1.12, 1.42][kind],
      y = 0.68 + 0.009 * kind
    let next = rand() * 6
    const route = [],
      path = vec(line)
    let distance = 0
    segments(path, false, (len, p) => {
      distance += len
      if (kind >= 2) route.push({ end: distance, x: p(len, y)[0], z: p(len, y)[2] })
      strip(land, p, -0.04, len + 0.04, y, w, kind ? 0x394052 : 0x455063)
      if (through.has(index)) {
        for (const d of [0.37, 1.33, 2.29, 3.25]) {
          const offset = ((d - 2.35) * w) / 2.35
          const marker = (s, h, v) => p(s, h, v + offset)
          const solid = d === 0.37 || d === 3.25
          for (let a = 0; a < len; a += solid ? len : 3)
            strip(
              land,
              marker,
              a,
              solid ? len : Math.min(len, a + 1.45),
              y + 0.009,
              0.019,
              d === 0.37 ? 0xffd08e : 0xe2ded6,
            )
        }
      } else if (kind >= 2) strip(land, p, 0, len, y + 0.005, 0.034, 0xa18e69)
      for (; next < len; next += kind >= 2 ? 7 : 10) {
        const side = rand() > 0.5 ? w : -w,
          [x, , z] = p(next, y, side)
        const high = kind ? 1.45 : 0.8
        if (!mobile && Math.hypot(x - 339, z + 278) < 305)
          land.box(x, y + ground(x, z) - base, z, 0.055, high, 0.055, 0x788085)
        if (kind <= 1 && Math.hypot(x - 339, z + 278) < 270 && rand() < (mobile ? 0.22 : 0.42)) {
          const [tx, , tz] = p(next, y, side * 1.8)
          land.box(tx, y + ground(tx, tz) - base, tz, 0.08, 0.52, 0.08, 0x392e37)
          land.box(tx, y + ground(tx, tz) - base + 0.44, tz, 0.71, 0.83, 0.75, 0x27504b, 0.53)
        }
        bulb(
          [x, y + ground(x, z) - base + high, z],
          kind >= 2 ? 0xffcc85 : kind ? 0xffe4b0 : 0x9cdef2,
        )
        const r = kind ? 0.71 : 0.42
        if (!through.has(index))
          strip(
            land,
            (s, h, d) => p(s, h, d + side * 0.59),
            next - r,
            next + r,
            y + 0.007,
            r * 0.57,
            kind ? 0x715849 : 0x466077,
          )
      }
      next -= len
    })
    if (!through.has(index) && kind >= 2 && distance > 6) {
      for (let i = 0; i < Math.ceil(distance / (mobile ? 32 : 17)); i++) {
        routes.push({
          kind,
          route,
          start: path[0],
          distance,
          offset: rand() * distance,
          speed:
            (Math.max(1, Math.round(((1.4 + rand() * 1.6) * duration) / distance)) * distance) /
            duration,
          side: w * (rand() < 0.5 ? -0.44 : 0.44),
        })
      }
    }
  }
  const updateTraffic = traffic18(scene, routes, mobile, data.roads)
  for (const line of data.piers) {
    const path = vec(line)
    const closed = path[0].equals(path.at(-1))
    if (closed && path.length > 3) fill(land, path, 0.46, 0x526071)
    segments(path, closed, (len, p) => {
      strip(land, p, 0, len, 0.49, 0.34, 0x7b7580)
      land.face(p(0, -0.1), p(len, -0.1), p(len, 0.49), p(0, 0.49), 0x373e4b)
      for (let s = 1; s < len; s += 6) bulb(p(s, 0.98), 0xffcc91)
    })
  }
  streetCount = dots.length / 3
  for (const [idx, [height, known, outline]] of data.buildings.entries()) {
    const ring = vec(outline)
    const outside = T.ShapeUtils.isClockWise(ring) ? 0.014 : -0.014
    const h = known ? height / 5 : 0.64 * floors[idx]
    const levels = ring.map((p) => ground(p.x, p.y))
    const base = Math.max(...levels),
      foundation = Math.min(...levels) - 0.08
    const roof = base + h,
      tint = new T.Color([0x435068, 0x4f566a, 0x35435c, 0x514f60][Math.floor(rand() * 4)])
    fill(blocks, ring, roof, tint.clone().multiplyScalar(1.2))
    const near = Math.hypot(ring[0].x - 339, ring[0].y + 278) < (mobile ? 190 : 375)
    segments(ring, true, (len, p, u, v) => {
      blocks.face(
        p(0, foundation),
        p(len, foundation),
        p(len, roof),
        p(0, roof),
        tint.clone().multiplyScalar(0.58 + 0.23 * u - 0.17 * v),
      )
      if (len < 0.57) return
      if (near && len > 1.1 && h > 1.1) {
        const band = (y, height, offset, color) =>
          blocks.face(
            p(0, y, offset),
            p(len, y, offset),
            p(len, y + height, offset),
            p(0, y + height, offset),
            color,
          )
        band(roof - 0.09, 0.09, outside * 1.8, 0x8a92a0)
        band(base + 0.08, 0.46, outside * 0.6, 0x203549)
        if (!mobile || h > 3.4) {
          band(base + 0.56, 0.09, outside * 5, 0x947254)
          blocks.face(
            p(0, base + 0.65),
            p(len, base + 0.65),
            p(len, base + 0.65, outside * 5),
            p(0, base + 0.65, outside * 5),
            0xc6a27c,
          )
          for (let y = base + 1.25; y < roof - 0.2; y += 1.28)
            band(y, 0.045, outside * 0.8, 0x788592)
        }
      }
      const cols = Math.max(1, Math.floor(len / 0.8)),
        step = len / cols
      for (let y = base + 0.24; y < roof - 0.32; y += near ? 0.68 : 1.36) {
        for (let j = 0; j < cols; j++) {
          if (rand() > (near ? 0.39 : 0.24)) continue
          const color = [0xffcb86, 0xffe1b0, 0x9fbedb, 0xc1defb, 0xedb677][Math.floor(rand() * 5)]
          if (!near) {
            bulb(p((j + 0.5) * step, y), color)
            continue
          }
          const a = (j + 0.22) * step,
            b = (j + 0.77) * step
          // Offset toward the exterior for either winding.
          const d = outside
          lights.face(p(a, y, d), p(b, y, d), p(b, y + 0.3, d), p(a, y + 0.3, d), color)
        }
      }
    })
  }
  const terrain = land.mesh(),
    town = blocks.mesh(),
    windows = lights.mesh()
  terrain.userData.contact = 'terrain'
  town.userData.contact = 'building'
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(dots, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const lamps = new T.Points(
    geo,
    new T.PointsMaterial({
      size: 1.8,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  scene.add(terrain, town, windows, lamps)
  return (time, light, lit) => {
    updateTraffic(time)
    const flash = Number.isFinite(light) ? Math.min(1, Math.max(0, light)) : 0
    terrain.material.color.setScalar(1 + flash * 0.65)
    town.material.color.setScalar(1 + flash)
    geo.setDrawRange(0, lit === false ? streetCount : dots.length / 3)
    windows.visible = lit !== false
  }
}
