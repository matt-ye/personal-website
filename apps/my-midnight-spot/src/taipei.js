import { tower as legacyTower } from './tower12.js'
import { glass } from './glass.js'
import { nightSky } from './atmosphere.js'
import { tower } from './tower.js'
import { district } from './district.js'
import * as T from 'three'

export function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}

// Collect the static faces into one draw per block and detail tier.
export function batch() {
  const pos = [],
    rgb = []
  function face(a, b, c, d, color) {
    const tint = new T.Color(color)
    for (const v of [a, b, c, c, d, a]) {
      pos.push(...v)
      rgb.push(tint.r, tint.g, tint.b)
    }
  }
  function box(x, y, z, w, h, d, color, flare = 1) {
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
    const ring = (s, Y) => corners.map(([i, j]) => [x + (i * w * s) / 2, Y, z + (j * d * s) / 2])
    const a = ring(1, y),
      b = ring(flare, y + h)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      face(a[i], a[j], b[j], b[i], new T.Color(color).multiplyScalar([0.48, 0.82, 1, 0.58][i]))
    }
    face(...b, new T.Color(color).multiplyScalar(1.45))
  }
  function mesh() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  }
  function tri(a, b, c, tint) {
    pos.push(...a, ...b, ...c)
    for (let i = 0; i < 3; i++) rgb.push(tint.r, tint.g, tint.b)
  }
  return { face, box, mesh, tri }
}

export function taipei(scene, data, grid, mobile, map, cues, trace) {
  const rand = random(101)
  const sky = nightSky(scene, map)
  const stars = []
  for (let i = 0; i < 4600; i++) {
    const a = rand() * 6.283
    stars.push(700 * Math.sin(a), rand() * 600, 700 * Math.cos(a))
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(stars, 3))
  const legacyStars = new T.Points(
    g,
    new T.PointsMaterial({ size: 1.15, sizeAttenuation: false, fog: false, color: 0x8182a5 }),
  )
  scene.add(legacyStars)
  const surroundings = new T.Group()
  surroundings.position.set(-6.3, 0, -6.4)
  const facade = glass(mobile, cues)
  const traffic = district(surroundings, data, grid, batch, rand, mobile, facade, random(318))
  scene.add(surroundings)
  const illuminate = (data.v12 ? legacyTower : tower)(scene, batch, mobile, trace, data.buildings)
  return (time, light, duration, clock, on, timecode, lit) => {
    sky(clock, on, data.sky)
    legacyStars.visible = data.sky === 'dusk'
    facade.update(timecode, light, lit)
    illuminate(light, lit)
    traffic(time, duration)
  }
}
