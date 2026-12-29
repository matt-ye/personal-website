import assert from 'node:assert/strict'
import * as T from 'three'
import { destination } from './src/tour26.js'
import { director } from './src/director.js'
import { createContact } from './src/contact15.js'
import { batch } from './src/taipei.js'

const previous = await destination('love', false, true)
assert.equal(previous.data.area, undefined)
for (const mobile of [true, false]) {
  const site = await destination('love')
  const { data, views } = site
  assert.equal(previous.poster, site.poster)
  for (const [id, view] of Object.entries(previous.views)) assert.deepEqual(views[id], view)
  assert.ok(data.harbor.replaced >= 0)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera()
  const update = site.create(scene, data, mobile, new T.Texture(), batch)
  const contact = createContact(scene, data)
  for (const name of ['harborView', 'skyline', 'gate85', 'tower85', 'terminal', 'pier28']) {
    const [, , p, q] = views[name]
    data.view = name
    data.aimTarget = q
    camera.position.set(...p)
    camera.lookAt(...q)
    const cruise = director(camera, (p) => (p.y = Math.max(p.y, 32)), site.stage)
    for (let i = 0; i < 160; i++) {
      cruise(0, 0, 0.1, 2)
      assert.ok(camera.position.toArray().every(Number.isFinite))
      assert.ok(camera.position.length() < 850)
      assert.ok(contact.distance(camera.position, 1) > 0.5)
    }
    update(1, 0.4, 32, 0.1, true, 29, true)
    update.focusDetail(camera)
  }
  const [x, z, a] = data.area.tower
  const point = (u, v) =>
    new T.Vector3(x + u * Math.cos(a) + v * Math.sin(a), 62, z - u * Math.sin(a) + v * Math.cos(a))
  const start = point(0, -48),
    end = point(0, 35)
  contact.move(start, end)
  assert.ok(end.distanceTo(point(0, 35)) < 0.1)
  const blocked = point(21, 0)
  contact.move(point(0, 0), blocked)
  assert.ok(blocked.distanceTo(point(0, 0)) < 11)
  const limit = new T.Vector3(0, 220, 875)
  contact.move(new T.Vector3(0, 220, 844), limit)
  assert.ok(Math.abs(limit.z - 850) < 1e-6)
  scene.traverse((o) => {
    if (o.geometry)
      for (const a of Object.values(o.geometry.attributes))
        assert.ok(a.array.every(Number.isFinite))
  })
  update.water.dispose()
}
const dream = await destination('dream')
assert.ok(dream.data.area.buildings.length > 100)
console.log('V28 matched views, flight, clearance, two LOD tiers and Dream Mall passed')
