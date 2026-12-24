import * as T from 'three'
import sites from './trees19.json' with { type: 'json' }
import { ground } from './terrain18.js'

// Representative proportions and evening foliage tint keyed by New Taipei tree_N.
const profiles = {
  '-1': ['scrub', 4, 0x205048],
  0: ['round', 8, 0x20504b],
  1: ['wide', 7, 0x275547],
  2: ['round', 7, 0x24574a],
  8: ['round', 9, 0x205043],
  11: ['wide', 8, 0x495442],
  12: ['wide', 9, 0x1e493f],
  14: ['round', 9, 0x24544c],
  17: ['wide', 8, 0x365c49],
  18: ['wide', 9, 0x265341],
  27: ['round', 7, 0x485d43],
  28: ['spire', 10, 0x4f4242],
  29: ['tier', 10, 0x255547],
  54: ['palm', 7, 0x34594b],
  72: ['round', 7, 0x1c4941],
  75: ['palm', 10, 0x28564b],
  99: ['spire', 10, 0x20524e],
  103: ['tier', 8, 0x40564a],
  112: ['spire', 11, 0x365558],
  115: ['spire', 6, 0x1d4744],
}

function template(batch, shape, mobile) {
  const b = batch()
  const sides = mobile ? 4 : 6
  function crown(base, top, radius, offset = 0) {
    const ring = Array.from({ length: sides }, (_, i) => {
      const a = (2 * Math.PI * i) / sides
      return [
        offset + radius * Math.sin(a),
        base + (top - base) * (0.33 + 0.09 * (i % 2)),
        radius * Math.cos(a),
      ]
    })
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % sides]
      b.tri(p, q, [offset + 0.035, top, 0], new T.Color().setScalar(0.68 + 0.12 * (i % 4)))
      b.tri(q, p, [offset, base, 0], new T.Color().setScalar(0.32 + 0.08 * (i % 3)))
    })
  }
  if (shape === 'scrub') {
    crown(-0.18, 1, 0.89)
    if (!mobile) crown(-0.15, 0.74, 0.58, 0.55)
  } else {
    const palm = shape === 'palm'
    b.box(0, -0.05, 0, 0.052, palm ? 0.95 : 0.65, 0.052, 0xc18492, 0.58)
    if (palm) {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4
        const leaf = (r, h, d) => [r * Math.cos(a + d), h, r * Math.sin(a + d)]
        b.face(
          [0, 0.86, 0],
          leaf(0.12, 1, -0.38),
          leaf(0.29, 0.72 + 0.13 * (i % 2), 0),
          leaf(0.12, 1, 0.38),
          new T.Color().setScalar(0.68 + 0.1 * (i % 4)),
        )
      }
    } else if (shape === 'tier') {
      crown(0.36, 0.77, 0.44)
      crown(0.64, 1, 0.31)
    } else if (shape === 'spire') crown(0.19, 1, 0.22)
    else {
      const wide = shape === 'wide'
      crown(wide ? 0.43 : 0.3, 1, wide ? 0.53 : 0.4)
      if (!mobile) crown(0.37, 0.89, 0.29, 0.22)
    }
  }
  return b.mesh()
}

export function trees19(scene, data, batch, mobile) {
  const groups = new Map()
  for (const [east, south, id] of sites) {
    const hash = (Math.imul(east, 73856093) ^ Math.imul(south, 19349663)) >>> 0

    const [shape, height, tint] = profiles[id]
    if (!groups.has(shape)) groups.set(shape, [])
    groups.get(shape).push([east / 5, south / 5, height / 5, tint, hash, id])
  }
  const transform = new T.Object3D()
  const layers = []
  for (const [shape, rows] of groups) {
    const model = template(batch, shape, mobile)
    const mesh = new T.InstancedMesh(model.geometry, model.material, rows.length)
    mesh.name = 'trees19-' + shape
    rows.forEach(([x, z, size, tint, hash], i) => {
      const h = size * (0.76 + (hash % 49) / 100)
      const radius = shape === 'scrub' && mobile ? 1.22 * h : h
      transform.position.set(x, ground(x, z), z)
      transform.rotation.y = (hash % 63) / 10
      transform.scale.set(radius, h, radius * (0.78 + ((hash >>> 8) % 40) / 100))
      transform.updateMatrix()
      mesh.setMatrixAt(i, transform.matrix)
      mesh.setColorAt(i, new T.Color(tint).multiplyScalar(0.73 + ((hash >>> 16) % 60) / 100))
    })
    scene.add(mesh)
    // The tidal fringe is small and stays dense. Elsewhere retain a stable
    // subset in the distance, thinning gradually over a band around the eye.
    if (shape === 'scrub') continue
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    const matrices = mesh.instanceMatrix.array.slice(),
      colors = mesh.instanceColor.array.slice()
    layers.push((x, z) => {
      let count = 0
      for (let i = 0; i < rows.length; i++) {
        const [east, south, , , hash, id] = rows[i]
        const street = id > 0
        const d2 = (east - x) ** 2 + (south - z) ** 2
        const r = mobile ? (street ? 74 : 49) : street ? 175 : 125
        const keep = mobile ? (street ? 0.2 : 0.09) : street ? 0.48 : 0.21
        const weight = keep + (1 - keep) * Math.max(0, Math.min(1, 2 - d2 / (r * r)))
        if ((hash >>> 4) % 10000 >= weight * 10000) continue
        const a = mesh.instanceMatrix.array,
          b = mesh.instanceColor.array
        for (let k = 0; k < 16; k++) a[16 * count + k] = matrices[16 * i + k]
        for (let k = 0; k < 3; k++) b[3 * count + k] = colors[3 * i + k]
        count++
      }
      mesh.count = count
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
    })
  }
  let lastX = Infinity,
    lastZ = Infinity
  const focus = (camera) => {
    const x = camera.position.x + (data.origin?.[0] ?? 339.6),
      z = camera.position.z + (data.origin?.[1] ?? -277.7)
    if ((lastX - x) ** 2 + (lastZ - z) ** 2 < 16) return
    lastX = x
    lastZ = z
    for (const layer of layers) layer(x, z)
  }
  focus({ position: { x: 0, z: 0 } })
  return focus
}
