import * as T from 'three'
import { ground } from './terrain18.js'
import { road, spread, start, end, feeders } from './span18.js'
import { batch } from './taipei.js'

// Local +X points in the travel direction. One instanced draw plus a single distant light layer.
function sedan(mobile) {
  const b = batch()
  b.box(0, 0.045, 0, 0.88, 0.14, 0.35, 0xe7e9ee, 0.95)
  b.box(-0.038, 0.185, 0, 0.55, 0.125, 0.332, 0x3b4e6b, 0.7)
  if (!mobile) b.box(-0.038, 0.31, 0, 0.39, 0.016, 0.237, 0xe8eff8)
  for (const sign of [-1, 1]) {
    if (!mobile) b.box(0.443, 0.112, sign * 0.113, 0.014, 0.055, 0.09, 0xfffac9)
    if (!mobile) b.box(-0.443, 0.116, sign * 0.113, 0.014, 0.059, 0.093, 0xff3628)
    if (!mobile)
      for (const x of [-0.265, 0.27]) b.box(x, 0, sign * 0.164, 0.134, 0.116, 0.046, 0x121524)
  }
  return b.mesh()
}
export function traffic18(scene, routes, mobile, roads) {
  const template = sedan(mobile)
  const per = mobile ? 18 : 24
  const stride = (k) => (mobile ? 3 : k % 2 ? 4 : 6)
  const count = routes.length + per * 4
  const fleet = new T.InstancedMesh(template.geometry, template.material, count)
  fleet.name='vehicle-fleet'
  fleet.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const dummy = new T.Object3D()
  const palette = [0xc6d5ef, 0xffbb52, 0x889bad, 0xf3edda, 0x779ab6, 0xb95660, 0x566078]
  const geo = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array(count * 6), 3).setUsage(T.DynamicDrawUsage)
  const colors = new Float32Array(count * 6)
  for (let i = 0; i < count; i++) {
    colors.set([1, 0.93, 0.74, 1, 0.065, 0.012], i * 6)
    // The next car at a loop boundary has moved by one stride.
    const n = i - routes.length,
      k = Math.floor(n / per)
    const paint = n < 0 ? i * 13 : k * 2 + ((n % per) % stride(k))
    fleet.setColorAt(i, new T.Color(palette[paint % palette.length]))
  }
  geo.setAttribute('position', pos)
  geo.setAttribute('color', new T.BufferAttribute(colors, 3))
  const bulbs = new T.Points(
    geo,
    new T.PointsMaterial({ size: mobile ? 1.5 : 1.9, sizeAttenuation: false, vertexColors: true }),
  )
  fleet.frustumCulled = bulbs.frustumCulled = false
  scene.add(fleet, bulbs)
  function place(i, x, y, z, dx, dz, slope, scale) {
    dummy.position.set(x, y, z)
    dummy.rotation.set(0, -Math.atan2(dz, dx), slope, 'YXZ')
    dummy.scale.setScalar(scale)
    dummy.updateMatrix()
    fleet.setMatrixAt(i, dummy.matrix)
    const l = 0.45 * scale
    pos.setXYZ(i * 2, x + l * dx, y + 0.15 + l * slope, z + l * dz)
    pos.setXYZ(i * 2 + 1, x - l * dx, y + 0.15 - l * slope, z - l * dz)
  }
  // The stream repeats after 32 seconds, staggered across lanes. Precompute
  // road poses so vehicles share the exact deck curve and ramp grade.
  const lanes = []
  for (const side of [-1, 1])
    for (const lane of [0.85, 1.81]) {
      const points = []
      const [north, south] = feeders[side < 0 ? 0 : 1]
      function append(index, first) {
        // A straight OSM link can be hundreds of metres long. Sample the terrain
        // between its endpoints as well so the tyres follow the rise on the Bali side.
        const raw = roads[index][1]
        const line = [raw[0]]
        for (let i = 1; i < raw.length; i++) {
          const [x, z] = raw[i - 1],
            dx = raw[i][0] - x,
            dz = raw[i][1] - z
          const steps = Math.ceil(Math.hypot(dx, dz) / 10)
          for (let j = 1; j <= steps; j++) line.push([x + (dx * j) / steps, z + (dz * j) / steps])
        }
        if (side > 0) line.reverse()
        const offset = (side * (lane - 2.35) * 1.42) / 2.35
        for (let i = 0; i < line.length; i++) {
          if (i === (first ? line.length - 1 : 0)) continue
          const a = line[Math.max(0, i - 1)],
            b = line[Math.min(line.length - 1, i + 1)]
          const dx = b[0] - a[0],
            dz = b[1] - a[1],
            len = Math.hypot(dx, dz)
          const x = line[i][0] / 5 + (dz * offset) / len,
            z = line[i][1] / 5 - (dx * offset) / len
          points.push(new T.Vector3(x, ground(x, z) + 0.095, z))
        }
      }
      append(north, true)
      for (let s = start; s <= end; s += 3)
        points.push(new T.Vector3(...road(s, 0.025, side * (spread(s) + lane))))
      append(south, false)
      const path = new T.CatmullRomCurve3(points)
      path.arcLengthDivisions = 2048
      const samples = path.getSpacedPoints(1024).map((p) => p.toArray())
      lanes.push({ side, samples })
    }
  return (time) => {
    let i = 0
    for (const { route, start: origin, distance, offset, speed, side, kind } of routes) {
      const dir = Math.sign(side)
      const at = (((offset + (time % 32) * speed * dir) % distance) + distance) % distance
      const j = route.findIndex((s) => s.end >= at),
        a = route[j - 1],
        b = route[j]
      const len = b.end - (a?.end ?? 0)
      const dx = (b.x - (a?.x ?? origin.x)) / len,
        dz = (b.z - (a?.z ?? origin.y)) / len
      const x = b.x + (at - b.end) * dx - side * dz,
        z = b.z + (at - b.end) * dz + side * dx
      const grade = ground(x + 0.5 * dx, z + 0.5 * dz) - ground(x - 0.5 * dx, z - 0.5 * dz)
      place(
        i++,
        x,
        ground(x, z) + 0.054 + 0.009 * kind,
        z,
        dx * dir,
        dz * dir,
        Math.atan(grade * dir),
        0.92,
      )
    }
    for (const [k, { side, samples }] of lanes.entries()) {
      const steps = stride(k)
      for (let j = 0; j < per; j++) {
        const u = (((j + k * 0.45 - (side * (time % 32) * steps) / 32) / per + 2) % 1) * 1024
        const idx = Math.floor(u),
          f = u - idx
        const [x, y, z] = samples[idx],
          [b, c, d] = samples[idx + 1]
        const len = Math.hypot(b - x, d - z)
        place(
          i++,
          x + (b - x) * f,
          y + (c - y) * f,
          z + (d - z) * f,
          ((x - b) * side) / len,
          ((z - d) * side) / len,
          Math.atan(((y - c) * side) / len),
          1,
        )
      }
    }
    fleet.instanceMatrix.needsUpdate = pos.needsUpdate = true
  }
}
