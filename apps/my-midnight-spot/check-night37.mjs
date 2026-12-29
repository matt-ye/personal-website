import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { destination } from './src/tour26.js'
import { chain, lane, lanesOf } from './src/night37.js'
import { batch } from './src/taipei.js'

const flat = () => 0
assert.equal(chain([[[0, 0], [10, 0]], [[20, 0], [30, 0]], [[10, 0], [20, 0]]]).length, 1)
assert.equal(chain([[[0, 0], [10, 0]], [[10, 0], [10, 10]]]).length, 2, 'a right-angle turn is a junction')
// Taiwan drives on the right: heading east (+x), the right side is south (+z).
assert.equal(lane([[0, 0], [100, 0]], 1, flat).at(50, {}).z, 1)
// A lone road carries both directions, a mapped pair one direction each.
assert.deepEqual(lanesOf([[[0, 0], [100, 0]]], flat, 999).map((l) => Math.round(l.at(50, {}).dx)), [1, -1])
assert.equal(lanesOf([[[0, 0], [100, 0]], [[100, 8], [0, 8]]], flat, 999).length, 4)

// The far tower must sit where it stands: 85 Sky Tower against the wheel, from OSM.
const [lon, lat] = JSON.parse(readFileSync('src/dream28.json', 'utf8')).origin
const dx = (120.30016 - lon) * 51400,
  dz = (lat - 22.611616) * 55390
const bearing = Math.atan2(dx * 8 - dz * 3, -(dx * 3 + dz * 8))
assert(Math.abs(bearing - Math.atan2(-1.6, 431)) < 0.01)

for (const id of ['dream', 'eda', 'npm', 'love'])
  for (const mobile of [true, false]) {
    const site = await destination(id)
    const scene = new T.Scene()
    const update = site.create(scene, site.data, mobile, new T.Texture(), batch)
    const get = (name) => scene.getObjectByName(name)
    const cars = get('Street cars'),
      pools = get('Lamp pools')
    assert(cars && cars.count >= 8, id + ' has traffic')
    assert(cars.count <= (mobile ? 72 : 170))
    assert(pools.count > 60 && pools.count <= (mobile ? 420 : 1000), id + ' has lamps')
    assert.equal(!!get('Light rail'), id === 'dream')
    const m = new T.Matrix4(),
      ground = id === 'eda' ? (x, z) => site.data.ground(x, z) + 0.4 : null
    const pose = (t, lit = true) => {
      update(t % 32, 0, 32, t, true, t % 32, lit)
      return Array.from({ length: cars.count }, (_, i) => {
        cars.getMatrixAt(i, m)
        const p = new T.Vector3().setFromMatrixPosition(m)
        assert(p.toArray().every(Number.isFinite))
        if (ground) assert(Math.abs(p.y - ground(p.x, p.z)) < 0.01, 'a car left the hillside road')
        return { p, s: m.getMaxScaleOnAxis() }
      })
    }
    const a = pose(4),
      b = pose(4 + 1 / 30),
      again = pose(4)
    let moved = 0
    a.forEach((c, i) => {
      assert(c.p.equals(again[i].p), 'seeking back must repeat the same street')
      const d = c.p.distanceTo(b[i].p)
      if (d > 0.05 && c.s > 0.9) moved++
      if (d > 1) assert(Math.min(c.s, b[i].s) < 0.1, id + ' car jumps in plain sight')
    })
    assert(moved > cars.count * 0.4)
    pose(4, false)
    assert(!pools.visible, 'the lights switch covers the street lamps')
    let tris = 0
    scene.traverse((o) => {
      if (o.isMesh) tris += ((o.geometry.index ?? o.geometry.attributes.position).count * (o.count ?? 1)) / 3
    })
    console.log(id.padEnd(6), mobile ? 'phone  ' : 'desktop', cars.count, 'cars', pools.count, 'lamps', Math.round(tris / 1000) + 'k triangles')
  }
console.log('street traffic, trams, lamps and the far skyline passed')
