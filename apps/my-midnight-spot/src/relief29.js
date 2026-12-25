import * as T from 'three'
import { random } from './taipei.js'

// One indexed, shoreline-clipped mesh. A 2-D lookup provides the same ground
// heights for streets, foundations, tree roots, camera and drone collision.
export function terrain(mesh) {
  const v = new Float32Array(mesh.points.length)
  for (let i = 0; i < v.length; i++) v[i] = mesh.points[i] / 100
  const idx = new Uint16Array(mesh.faces)
  const bins = new Map()
  const cell = (a) => Math.floor(a / 32)
  const key = (i, j) => j * 256 + i
  const colors = new Float32Array(v.length)
  const rand = random(290)
  for (let k = 0; k < idx.length; k += 3) {
    const a = 3 * idx[k],
      b = 3 * idx[k + 1],
      c = 3 * idx[k + 2]
    const ux = v[b] - v[a],
      uz = v[b + 2] - v[a + 2],
      uy = v[b + 1] - v[a + 1]
    const vx = v[c] - v[a],
      vz = v[c + 2] - v[a + 2],
      vy = v[c + 1] - v[a + 1]
    const det = ux * vz - uz * vx
    if (Math.abs(det) < 1e-6) continue
    const slope = ((uz * vy - uy * vz) * 0.75 + (ux * vy - uy * vx) * 0.45) / det
    const shade = 0.92 + 0.72 * Math.tanh(slope * 2.5)
    for (const i of [a, b, c]) {
      const h = v[i + 1]
      const tint = new T.Color(
        Math.abs(h - 0.46) < 0.001
          ? 0x514b44
          : h < 12
            ? 0x163644
            : h < 115
              ? 0x12303a
              : h < 260
                ? 0x173842
                : 0x233850,
      )
      tint.multiplyScalar(shade * (0.75 + rand() * 0.37)).toArray(colors, i)
    }
    const x1 = cell(Math.max(v[a], v[b], v[c])),
      z1 = cell(Math.max(v[a + 2], v[b + 2], v[c + 2]))
    for (let x = cell(Math.min(v[a], v[b], v[c])); x <= x1; x++)
      for (let z = cell(Math.min(v[a + 2], v[b + 2], v[c + 2])); z <= z1; z++) {
        const id = key(x, z)
        if (!bins.has(id)) bins.set(id, [])
        bins.get(id).push(k)
      }
  }
  function ground(x, z) {
    const ids = bins.get(key(cell(x), cell(z)))
    if (!ids) return 0
    for (const k of ids) {
      const a = 3 * idx[k],
        b = 3 * idx[k + 1],
        c = 3 * idx[k + 2]
      const ux = v[b] - v[a],
        uz = v[b + 2] - v[a + 2],
        vx = v[c] - v[a],
        vz = v[c + 2] - v[a + 2]
      const dx = x - v[a],
        dz = z - v[a + 2],
        d = ux * vz - uz * vx
      const l = (dx * vz - dz * vx) / d,
        r = (ux * dz - uz * dx) / d
      if (l >= -1e-6 && r >= -1e-6 && l + r <= 1.000001)
        return v[a + 1] * (1 - l - r) + v[b + 1] * l + v[c + 1] * r
    }
    return 0
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(v, 3))
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
  geometry.setIndex(new T.BufferAttribute(idx, 1))
  // Tile a seeded canopy pattern over distant slopes. Mipmaps merge the
  // crowns at altitude without adding thousands of meshes.
  const uv = new Float32Array((v.length / 3) * 2)
  for (let i = 0; i < v.length / 3; i++) {
    uv[i * 2] = v[i * 3] / 94
    uv[i * 2 + 1] = v[i * 3 + 2] / 94
  }
  geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
  const texels = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < 65536; i++) texels.set([82, 96, 115, 255], 4 * i)
  for (let i = 0; i < 2600; i++) {
    const x = Math.floor(rand() * 256),
      z = Math.floor(rand() * 256),
      r = 2 + rand() * 6,
      t = 120 + rand() * 90
    for (let j = -8; j <= 8; j++)
      for (let k = -8; k <= 8; k++) {
        if (j * j + k * k > r * r) continue
        const c = Math.round(t * (0.8 - (0.19 * j) / r))
        texels.set([c, c + 22, c + 19, 255], 4 * (((z + j) & 255) * 256 + ((x + k) & 255)))
      }
  }
  const map = new T.DataTexture(texels, 256, 256)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  const land = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide }),
  )
  return { ground, land }
}

export function forest({ scene, batch, mobile }, g, ground) {
  const b = batch(),
    rng = random(705),
    reed = random(799)
  const blocked = new Set()
  for (const [, p] of g.buildings) {
    const xs = p.map((a) => a[0]),
      zs = p.map((a) => a[1])
    for (let i = Math.floor(Math.min(...xs) / 4); i <= Math.floor(Math.max(...xs) / 4); i++)
      for (let j = Math.floor(Math.min(...zs) / 4); j <= Math.floor(Math.max(...zs) / 4); j++)
        blocked.add(i + j * 4096)
  }
  for (const [, p] of g.roads)
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        dx = p[i][0] - x,
        dz = p[i][1] - z,
        n = Math.ceil(Math.hypot(dx, dz) / 2)
      for (let j = 0; j < n; j++)
        blocked.add(Math.floor((x + (dx * j) / n) / 4) + Math.floor((z + (dz * j) / n) / 4) * 4096)
    }
  function pine(x, z, h) {
    const y = ground(x, z)
    if (y < 0.58 || blocked.has(Math.floor(x / 4) + 4096 * Math.floor(z / 4))) return
    const r = h * 0.71,
      tint = new T.Color([0x194446, 0x12393a, 0x315343, 0x1a4146, 0x1e3946][Math.floor(rng() * 5)])
    const crown = [x + r * 0.19, y + h, z - r * 0.27],
      base = [x, y - h * 0.35, z]
    const ring = [
      [x - r, y + 0.5 * h, z - r * 0.36],
      [x + r * 0.43, y + h * 0.63, z - r],
      [x + r, y + h * 0.51, z + r * 0.45],
      [x - r * 0.51, y + h * 0.47, z + r * 0.86],
    ]
    for (let i = 0; i < 4; i++) {
      const a = ring[i],
        c = ring[(i + 1) % 4]
      b.tri(a, c, crown, tint.clone().multiplyScalar([0.86, 1.25, 1, 0.7][i]))
      b.tri(c, a, base, tint.clone().multiplyScalar(0.37))
    }
  }
  for (let i = 0; i < (mobile ? 1680 : 3670); i++) {
    const r = 32 + rng() ** 1.55 * 480,
      a = rng() * 6.283
    pine(Math.sin(a) * r, Math.cos(a) * r, 2 + rng() * 4 + r * 0.01)
  }
  for (const [x, z] of g.lake)
    for (let i = 0; i < (mobile ? 1 : 3); i++)
      pine(x + (rng() - 0.5) * 26, z + (rng() - 0.5) * 26, 2 + rng() * 5)
  for (let i = 0; i < 45; i++)
    pine(-16 + (rng() - 0.5) * 12, 449 + (rng() - 0.5) * 12, 2 + rng() * 3)
  // Reeds around Lalu Island, as seen in the aerial footage.
  for (let j = 0; j < 22; j++) {
    const at = (a, r) => [-16 + Math.sin(a) * r, 0.2, 449 + Math.cos(a) * r]
    const a = (j * Math.PI) / 11,
      c = a + 0.255
    b.face(at(a, 13), at(a, 20), at(c, 20), at(c, 13), j % 2 ? 0x52583b : 0x435838)
    for (let k = 0; k < 16; k++) {
      const t = a + reed() * 0.25,
        r = 13 + reed() * 6.7
      const tip = at(t, r)
      tip[1] += 0.3 + reed() * 0.9
      b.tri(at(t - 0.043, r), at(t + 0.043, r), tip, new T.Color(k % 2 ? 0x8a9054 : 0x697b49))
    }
  }
  scene.add(b.mesh())
}
