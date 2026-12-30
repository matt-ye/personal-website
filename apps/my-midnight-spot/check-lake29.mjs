import assert from 'node:assert/strict'
import * as T from 'three'
import { destination } from './src/tour26.js'
import { director } from './src/director.js'
import { createContact } from './src/contact15.js'
import { batch } from './src/taipei.js'
import { fireworks } from './src/show.js'
import { voyage } from './src/yacht29.js'
import { mounts } from './src/lake-score29.js'

const previous = await destination('sunmoon', false, false, true)
assert.ok(!previous.data.lake)
for (const mobile of [true, false]) {
  const d = await destination('sunmoon')
  const { data, views } = d
  assert.equal(previous.poster, d.poster)
  for (const [id, view] of Object.entries(previous.views)) assert.deepEqual(views[id], view)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera()
  const render = fireworks(scene, mobile, d.score, 0)
  data.lakeTrace = render.trace
  const update = d.create(scene, data, mobile, new T.Texture(), batch)
  const facade = scene.getObjectByProperty('name', 'Shuishe windows')
  assert.equal(facade.material.map.image.width, mobile ? 384 : 768)
  const { uv, position } = facade.geometry.attributes
  assert.equal(uv.count, position.count)
  assert.ok(uv.array.every(Number.isFinite))
  // The red opening should affect both halves, then disappear on seeking back.
  const { colors, sources } = data.illumination
  const sample = (t) => update(t, render(t, 0), 32, t, true, t, true)
  sample(1.25)
  assert.ok(colors.every((c) => c.x > c.y && c.x > 0))
  assert.ok(sources[0].x < 4 && sources[1].x >= 4)
  const red = colors.map((c) => c.toArray())
  sample(0)
  assert.ok(colors.every((c) => c.lengthSq() === 0))
  sample(1.25)
  assert.deepEqual(
    colors.map((c) => c.toArray()),
    red,
  )
  const contact = createContact(scene, data)
  assert.ok(contact.sites.length)
  assert.equal(d.chapters.length, 9)
  const route = voyage(data.lake)
  assert.deepEqual(route.at(route.length), route.at(0))
  for (let s = 0; s < route.length; s += 0.5) {
    const [x, z] = route.at(s)
    assert.ok(Number.isFinite(x + z))
    assert.equal(data.ground(x, z), 0)
    assert.ok(contact.distance(new T.Vector3(x, 1, z), 2) > 1.2)
    for (const { at } of mounts) assert.ok(Math.hypot(x - at[0], z - at[2]) > 5)
  }
  for (const [id, [, , pos, target]] of Object.entries(views)) {
    data.view = id
    data.aimTarget = target
    camera.position.set(...pos)
    camera.lookAt(...target)
    const cruise = director(camera, (p) => (p.y = Math.max(p.y, 32)), d.stage)
    for (let i = 0; i < 160; i++) {
      cruise(i % 9, 0.4, 0.1, 2)
      const { x, y, z } = camera.position
      assert.ok(y > data.ground(x, z), id)
    }
  }
  for (const t of [0, 4, 14, 22, d.poster, 31.9, 576]) {
    update(t, render(t % 32, 0.01), 32, t, true, t, true)
    update.focusDetail(camera)
    scene.traverse((o) => {
      if (o.geometry) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
    })
  }
  console.log({ mobile, sites: contact.sites.length, cues: render.cues.length, loop: route.length })
  update.water.dispose()
}
