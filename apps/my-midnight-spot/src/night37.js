import * as T from 'three'
import { bulbs, pools } from './street-furniture.js'

// Street life shared by the later sites: lamp glow, moving cars and trams.
// Everything is a function of the clock, so pausing, seeking and replays agree.
// Distances are scene units, 2 m each.
const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.6
const heading = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0])
const turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))

// Map ways stop at every junction. Join the ones that carry straight on.
export function chain(ways) {
  const left = ways.filter((p) => p.length > 1).map((p) => p.slice())
  const out = []
  while (left.length) {
    const path = left.shift()
    for (let grown = true; grown; ) {
      grown = false
      for (let i = 0; i < left.length; i++) {
        const p = left[i]
        if (near(path.at(-1), p[0]) && turn(heading(path.at(-2), path.at(-1)), heading(p[0], p[1])) < 0.6)
          path.push(...p.slice(1))
        else if (near(p.at(-1), path[0]) && turn(heading(p.at(-2), p.at(-1)), heading(path[0], path[1])) < 0.6)
          path.unshift(...p.slice(0, -1))
        else continue
        left.splice(i, 1)
        grown = true
        break
      }
    }
    out.push(path)
  }
  return out
}

// Arc-length table for one lane, shifted to the right of the travel direction.
export function lane(path, offset, level, range = Infinity) {
  const s = [0],
    pts = []
  for (let i = 0; i < path.length; i++) {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    pts.push([path[i][0] - ((b[1] - a[1]) * offset) / d, path[i][1] + ((b[0] - a[0]) * offset) / d])
    if (i) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  }
  const length = s.at(-1)
  function at(d, out) {
    let lo = 1,
      hi = s.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (s[mid] < d) lo = mid + 1
      else hi = mid
    }
    const [x, z] = pts[lo - 1],
      [u, v] = pts[lo],
      span = s[lo] - s[lo - 1] || 1,
      k = (d - s[lo - 1]) / span
    out.x = x + (u - x) * k
    out.z = z + (v - z) * k
    out.dx = (u - x) / span
    out.dz = (v - z) / span
    out.y = level(out.x, out.z)
    // Ends of the mapped road are out of sight or at a junction. Ease in and out there.
    out.scale = Math.max(0, Math.min(1, d / 5, (length - d) / 5, (range - Math.hypot(out.x, out.z)) / 8))
    return out
  }
  return { length, at }
}

// Keep the stretches the model draws, so the car budget is spent where it shows.
function within(path, range) {
  const out = []
  let run = null
  const visit = (p) => {
    if (Math.hypot(...p) > range) run = null
    else if (run) run.push(p)
    else out.push((run = [p]))
  }
  visit(path[0])
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i]
    const n = Number.isFinite(range) ? Math.ceil(Math.hypot(u - x, v - z) / 12) || 1 : 1
    for (let k = 1; k <= n; k++) visit([x + ((u - x) * k) / n, z + ((v - z) * k) / n])
  }
  return out.filter((p) => p.length > 1)
}

// Dual carriageways are mapped as opposite ways side by side; the rest run both ways.
export function lanesOf(roads, level, range, offset = 1.2) {
  const paths = chain(roads).flatMap((p) => within(p, range))
  const middle = (p) => {
    const i = Math.floor(p.length / 2)
    return [(p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2, heading(p[i - 1], p[i])]
  }
  const twin = (path) => {
    const [x, z, a] = middle(path)
    return paths.some((q) => {
      if (q === path) return false
      return q.some((p, i) => {
        if (!i || turn(heading(q[i - 1], p), a) < 2.7) return false
        const u = p[0] - q[i - 1][0],
          v = p[1] - q[i - 1][1]
        const t = Math.max(0, Math.min(1, ((x - q[i - 1][0]) * u + (z - q[i - 1][1]) * v) / (u * u + v * v || 1)))
        return Math.hypot(x - q[i - 1][0] - u * t, z - q[i - 1][1] - v * t) < 17
      })
    })
  }
  const lanes = []
  for (const path of paths) {
    const oneway = twin(path)
    for (const l of oneway
      ? [lane(path, -offset, level, range), lane(path, offset, level, range)]
      : [lane(path, offset, level, range), lane(path.slice().reverse(), offset, level, range)])
      if (l.length > 34) lanes.push(l)
  }
  return lanes
}

function sedan(batch) {
  const b = batch()
  b.box(0, 0.09, 0, 2.1, 0.34, 0.9, 0xe7e9ee, 0.95)
  b.box(-0.09, 0.43, 0, 1.3, 0.3, 0.8, 0x3b4e6b, 0.72)
  for (const s of [-1, 1]) {
    b.box(1.04, 0.22, s * 0.28, 0.05, 0.13, 0.22, 0xfffac9)
    b.box(-1.04, 0.22, s * 0.28, 0.05, 0.13, 0.22, 0xff3628)
  }
  return b.mesh()
}

const paint = [0xc6d5ef, 0xe0a458, 0x889bad, 0xf3edda, 0x779ab6, 0xb95660, 0x566078]

export function traffic({ scene, batch, mobile }, lanes) {
  if (!lanes.length) return () => {}
  const limit = mobile ? 72 : 170
  const total = lanes.reduce((n, l) => n + l.length, 0)
  const gap = Math.max(15, total / limit)
  const cars = []
  lanes.forEach((l, k) => {
    const n = Math.max(1, Math.round(l.length / gap))
    // One speed per lane keeps the spacing, so nobody drives through the car ahead.
    for (let i = 0; i < n && cars.length < limit; i++)
      cars.push({ l, from: ((i + ((k * 0.37) % 1)) * l.length) / n, speed: 5.2 + ((k * 7) % 5) * 0.55 })
  })
  const { geometry, material } = sedan(batch)
  const fleet = new T.InstancedMesh(geometry, material, cars.length)
  fleet.name = 'Street cars'
  cars.forEach((_, i) => fleet.setColorAt(i, new T.Color(paint[(i * 5) % 7])))
  const g = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array(cars.length * 6), 3)
  const tint = new Float32Array(cars.length * 6)
  for (let i = 0; i < cars.length; i++) tint.set([1, 0.88, 0.66, 1, 0.1, 0.04], i * 6)
  const power = new T.BufferAttribute(new Float32Array(cars.length * 2), 1)
  g.setAttribute('position', pos)
  g.setAttribute('tint', new T.BufferAttribute(tint, 3))
  g.setAttribute('power', power)
  const lights = new T.Points(g, bulbs(true))
  fleet.frustumCulled = lights.frustumCulled = false
  scene.add(fleet, lights)
  const dummy = new T.Object3D(),
    p = {}
  return (clock) => {
    cars.forEach(({ l, from, speed }, i) => {
      l.at((from + clock * speed) % l.length, p)
      dummy.position.set(p.x, p.y, p.z)
      dummy.rotation.y = -Math.atan2(p.dz, p.dx)
      dummy.scale.setScalar(Math.max(p.scale, 0.0001))
      dummy.updateMatrix()
      fleet.setMatrixAt(i, dummy.matrix)
      for (const [j, s] of [1.1, -1.1].entries()) {
        pos.setXYZ(i * 2 + j, p.x + p.dx * s, p.y + 0.3, p.z + p.dz * s)
        power.setX(i * 2 + j, p.scale * (j ? 0.5 : 0.62))
      }
    })
    fleet.instanceMatrix.needsUpdate = pos.needsUpdate = power.needsUpdate = true
  }
}

// Low-floor trams of five short sections that bend with the track.
export function trams({ scene, batch }, lines) {
  const b = batch()
  b.box(0, 0.25, 0, 3.3, 0.62, 1.3, 0xe6ece9)
  b.box(0, 0.87, 0, 3.32, 0.56, 1.26, 0xffe2a8)
  b.box(0, 1.43, 0, 3.3, 0.2, 1.3, 0x49b98c)
  for (const x of [-1.62, -0.55, 0.55, 1.62]) b.box(x, 0.86, 0, 0.12, 0.6, 1.31, 0x31475a)
  const { geometry, material } = b.mesh()
  const units = lines.flatMap((l, k) =>
    [0, 0.52].flatMap((u) => Array.from({ length: 5 }, (_, i) => ({ l, from: (u + k * 0.27) * l.length - i * 3.42 }))),
  )
  const mesh = new T.InstancedMesh(geometry, material, units.length)
  mesh.name = 'Light rail'
  mesh.frustumCulled = false
  scene.add(mesh)
  const dummy = new T.Object3D(),
    p = {}
  return (clock) => {
    units.forEach(({ l, from }, i) => {
      l.at((((from + clock * 4.6) % l.length) + l.length) % l.length, p)
      dummy.position.set(p.x, p.y, p.z)
      dummy.rotation.y = -Math.atan2(p.dz, p.dx)
      dummy.scale.setScalar(Math.max(p.scale, 0.0001))
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }
}

// rows: [x, ground, z, lamp height]. The poles already stand in each model.
export function lamplight({ scene, mobile }, rows) {
  const limit = mobile ? 420 : 1000
  const sorted = rows.slice().sort((a, b) => Math.hypot(a[0], a[2]) - Math.hypot(b[0], b[2]))
  const count = Math.min(limit, sorted.length)
  const floor = new T.InstancedMesh(new T.PlaneGeometry(1, 1), pools(), count)
  const dummy = new T.Object3D()
  dummy.rotation.x = -Math.PI / 2
  for (let i = 0; i < count; i++) {
    const [x, y, z, h] = sorted[i]
    dummy.position.set(x, y + 0.1, z)
    dummy.scale.setScalar(4.2 + h * 1.15)
    dummy.updateMatrix()
    floor.setMatrixAt(i, dummy.matrix)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(sorted.flatMap(([x, y, z, h]) => [x, y + h, z]), 3))
  g.setAttribute('power', new T.Float32BufferAttribute(sorted.map(() => 0.8), 1))
  const heads = new T.Points(g, bulbs())
  floor.name = 'Lamp pools'
  floor.frustumCulled = heads.frustumCulled = false
  scene.add(floor, heads)
  return (lit) => (floor.visible = heads.visible = lit)
}
