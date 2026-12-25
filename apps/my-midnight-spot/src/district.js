import { roadNetwork } from './roads.js'
import { skywalks } from './skywalk.js'
import * as T from 'three'
import { landscape } from './landscape.js'
import { landmark } from './landmarks.js'

// TM2 metres east and south of Taipei 101. One world unit is five metres.
export function district(scene, data, grid, batch, rand, mobile, glass, treeRandom) {
  const { n, step, heights: h } = grid
  const mid = (n - 1) / 2,
    datum = h[mid * n + mid]
  const level = (x, z) => {
    const u = x / step + mid,
      v = z / step + mid,
      i = Math.floor(u),
      j = Math.floor(v)
    const a = u - i,
      b = v - j,
      k = j * n + i
    // Interpolate the same diagonal as the ground triangles.
    const m =
      a > b
        ? h[k] * (1 - a) + h[k + 1] * (a - b) + h[k + n + 1] * b
        : h[k] * (1 - b) + h[k + n] * (b - a) + h[k + n + 1] * a
    return (m - datum) / 5
  }
  const ground = batch(),
    asphalt = batch()
  const vertex = (i, j) => [
    ((i - mid) * step) / 5,
    (h[j * n + i] - datum) / 5,
    ((j - mid) * step) / 5,
  ]
  for (let j = 0; j < n - 1; j++)
    for (let i = 0; i < n - 1; i++) {
      const a = vertex(i, j),
        b = vertex(i + 1, j),
        c = vertex(i + 1, j + 1),
        d = vertex(i, j + 1)
      for (const [p, q, r] of [
        [a, b, c],
        [c, d, a],
      ]) {
        const normal = new T.Triangle(...[p, q, r].map((x) => new T.Vector3(...x))).getNormal(
          new T.Vector3(),
        )
        const alt = (p[1] + q[1] + r[1]) / 3
        const tone = new T.Color(0x161e33).lerp(
          new T.Color(0x116053),
          T.MathUtils.smoothstep(alt, 1, 18),
        )
        tone.multiplyScalar(Math.max(0.32, 0.88 + normal.x * 0.93 + normal.z * 0.75))
        ground.tri(p, q, r, tone)
      }
    }
  // Drape park boundaries directly on the terrain to avoid floating triangles.
  const land = ground.mesh()
  const mask = document.createElement('canvas')
  mask.width = mask.height = 1024
  const ctx = mask.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, mask.width, mask.height)
  ctx.translate(512, 512)
  const span = (n - 1) * step
  ctx.scale(1024 / span, 1024 / span)
  ctx.fillStyle = '#60ff95'
  for (const ring of data.parks) {
    ctx.beginPath()
    for (const [x, z] of ring) ctx.lineTo(x, z)
    ctx.fill()
  }
  const positions = land.geometry.getAttribute('position')
  const uv = new Float32Array(positions.count * 2)
  for (let i = 0; i < positions.count; i++) {
    uv[i * 2] = 0.5 + (positions.getX(i) * 5) / span
    uv[i * 2 + 1] = 0.5 - (positions.getZ(i) * 5) / span
  }
  land.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
  land.material.map = new T.CanvasTexture(mask)
  land.userData.contact = 'terrain'
  scene.add(land)
  function polygon(ring, base, color, target) {
    const vertices = ring.map(([x, z]) => new T.Vector2(x, z))
    const pts = ring.map(([x, z]) => [x / 5, base, z / 5])
    for (const [a, b, c] of T.ShapeUtils.triangulateShape(vertices, []))
      target.tri(pts[a], pts[b], pts[c], color)
  }
  const streets = data.lanes && roadNetwork(scene, data, level, batch, mobile)
  for (const [rank, path] of data.roads) {
    const w = [0, 3, 5, 7, 9][rank]
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        dx = path[i][0] - x,
        dz = path[i][1] - z,
        L = Math.hypot(dx, dz)
      if (L < 0.2) continue
      function at(t, offset, y) {
        const u = x + dx * t - (dz / L) * offset,
          v = z + dz * t + (dx / L) * offset
        return [u / 5, level(u, v) + y, v / 5]
      }
      const count = Math.ceil(L / 22)
      for (let j = 0; j < count; j++) {
        const a = j / count,
          b = (j + 1) / count
        function strip(lo, hi, y, color) {
          asphalt.face(at(a, lo, y), at(b, lo, y), at(b, hi, y), at(a, hi, y), color)
        }
        if (!streets) strip(-w, w, 0.18, rank >= 3 ? 0x614452 : 0x393147)
        if (rank >= 2) {
          if (!streets) strip(-0.24, 0.24, 0.22, rank >= 3 ? 0xcb8849 : 0x956040)
          // Preserve the seed sequence used by V9 for facade colours.
          if (L / count > 8) rand()
        }
      }
    }
  }
  if (!streets) scene.add(asphalt.mesh())
  const blocks = new Map()
  const radius = mobile ? 260 : 350
  for (const [height, source, ring, start = 0] of data.buildings) {
    const [x, z] = ring[0],
      u = Math.round(x / 450) * 90,
      v = Math.round(z / 450) * 90
    const key = u + ',' + v
    if (!blocks.has(key)) blocks.set(key, { u, v, shell: batch(), detail: batch() })
    const { shell, detail } = blocks.get(key)
    if (landmark(height, ring, shell, level, rand, mobile)) continue
    const trade = x === -134.7 && z === 9.5
    const hotel = x === -168.2 && z === -189.1
    const office = x === -325.3 && z === -18.5
    const feature = trade || hotel || office
    // Keep a flat roof above the uphill corners of steep hillside footprints.
    const top = ring.reduce(
      (roof, [east, south]) => Math.max(roof, level(east, south) + 0.2),
      level(x, z) + (trade ? 6.5 : height / 5),
    )
    const tone = new T.Color(
      [0x293855, 0x19273d, 0x293451, 0x233448, 0x282948][Math.floor(rand() * 5)],
    )
    if (feature) tone.set(trade ? 0x834e48 : hotel ? 0x75655b : 0x384e66)
    if (trade) {
      shell.box(-43, top, 1, 24, 1.1, 22, 0x574b58)
      for (let i = 0; i < 6; i++) shell.box(-52 + i * 3.6, top + 1.1, 1, 1.2, 0.36, 19, 0x758595)
      shell.box(-43.5, 1.7, 18.8, 8, 0.35, 2.4, 0xffcb91)
    }
    if (hotel) {
      shell.box(-38, top, -29, 15, 1.2, 5, 0x504d5d)
      shell.box(-38, top + 1.2, -29, 15, 0.16, 5, 0x775381)
    }
    polygon(ring, top, tone.clone().multiplyScalar(feature ? 0.56 : 1.65), shell)
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = ring[i],
        [c, d] = ring[(i + 1) % ring.length]
      const length = Math.hypot(c - a, d - b)
      if (length < 0.1) continue
      const point = (t, y) => [(a + (c - a) * t) / 5, y, (b + (d - b) * t) / 5]
      const shade = 0.58 + 0.65 * Math.abs((c - a) / length)
      shell.face(
        point(0, start ? level(x, z) + start / 5 - 0.2 : level(a, b) - 0.4),
        point(1, start ? level(x, z) + start / 5 - 0.2 : level(c, d) - 0.4),
        point(1, top),
        point(0, top),
        tone.clone().multiplyScalar(shade),
      )
      if (source === 3 || length < 5 || height < 6) continue
      function light(l, r, y, size, col, target) {
        target.face(point(l, y), point(r, y), point(r, y + size), point(l, y + size), col)
      }
      if (source === 4 && length > 8) {
        for (let y = top - 0.8; y > level(x, z) + start / 5; y -= 0.96) {
          light(0, 1, y, 0.045, 0x546077, shell)
        }
        for (let j = 1; j < length / 6; j++)
          light(
            (j * 6) / length - 0.007,
            (j * 6) / length,
            top - (height - start) / 5,
            (height - start) / 5,
            0x566883,
            detail,
          )
      }
      if (length >= 10 && rand() < 0.45) light(0.12, 0.6, top - 0.69, 0.22, 0xe4aa68, shell)
      if (feature) {
        const rows = trade ? 6 : hotel ? 22 : 32
        for (let row = 1; row <= rows; row++) {
          const y = top - row * (trade ? 1 : hotel ? 0.73 : 0.86)
          light(0.01, 0.99, y, 0.5, 0x172339, shell)
          const count = Math.ceil(length / (mobile ? 6 : 4))
          for (let k = 0; k < count; k++) {
            if (rand() > 0.46) continue
            light(
              (k + 0.12) / count,
              (k + 0.77) / count,
              y + 0.04,
              0.39,
              hotel ? 0xfac995 : 0x95cad9,
              detail,
            )
          }
        }
        light(0, 1, top - 0.2, 0.16, hotel ? 0xa184c5 : 0xffcf9c, shell)
        continue
      }
      if (Math.hypot(u, v) > radius) continue
      if (height > 80) {
        for (let row = 2; row * 4 < height - start; row += 3)
          light(0.03, 0.97, top - row * 0.8, 0.23, row % 2 ? 0x649abb : 0xbda16c, shell)
      }
      const cols = Math.ceil(length / (mobile ? 10 : 7))
      for (let row = 1; row * 4 < height - start; row++)
        for (let k = 0; k < cols; k++) {
          if (rand() < 0.67) continue
          light(
            (k + 0.17) / cols,
            (k + 0.66) / cols,
            top - row * 0.8,
            0.33,
            rand() < 0.6 ? 0xffcf83 : 0x81cafa,
            detail,
          )
        }
    }
  }
  const full = new URLSearchParams(location.search).has('full')
  for (const { u, v, shell, detail } of blocks.values()) {
    const base = shell.mesh()
    glass.coat(base, Math.hypot(u, v) < (mobile ? 174 : 265))
    base.material.polygonOffset = true
    base.material.polygonOffsetFactor = 1
    base.material.polygonOffsetUnits = 1
    base.userData.contact = 'building'
    scene.add(base)
    if (Math.hypot(u, v) > radius) continue
    const lod = new T.LOD(),
      windows = detail.mesh()
    lod.position.set(u, 0, v)
    windows.position.set(-u, 0, -v)
    windows.material.polygonOffset = true
    windows.material.polygonOffsetFactor = -2
    windows.material.polygonOffsetUnits = -2
    glass.windows.push(windows.material)
    lod.addLevel(windows, 0)
    if (!full) lod.addLevel(new T.Group(), mobile ? 212 : 260, 0.08)
    scene.add(lod)
  }
  if (data.skywalk) skywalks(scene, data, level, batch, glass, mobile)
  const oldTraffic = landscape(scene, data, level, batch, treeRandom, mobile)
  return streets || oldTraffic
}
