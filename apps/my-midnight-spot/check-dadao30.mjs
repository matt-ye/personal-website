import assert from 'node:assert/strict'
import * as T from 'three'
import { destination } from './src/tour26.js'
import { director } from './src/director.js'
import { batch } from './src/taipei.js'
import { fireworks } from './src/show.js'
import { createContact } from './src/contact15.js'
import { line } from './src/festival30.js'

const old = await destination('dadaocheng', false, false, false, true)
assert.ok(!old.data.dadao)
for (const mobile of [true, false]) {
  const site = await destination('dadaocheng')
  const { data, views } = site
  assert.equal(old.poster, site.poster)
  for (const [k, v] of Object.entries(old.views)) assert.deepEqual(views[k], v)
  assert.equal(site.chapters.length, 9)
  for (const {
    at: [x, , z],
  } of line)
    assert.equal(data.ground(x, z), 0)
  assert.equal(data.ground(0, -5), 1.1)
  assert.equal(data.ground(0, 395), 1.1)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera()
  const render = fireworks(scene, mobile, site.score, 0)
  data.lakeTrace = render.trace
  const update = site.create(scene, data, mobile, new T.Texture(), batch)
  const vehicles = scene.getObjectByName('Bridge cars')
  assert.ok(vehicles.isInstancedMesh && scene.getObjectByName('Pier crowd').isInstancedMesh)
  const pose = (t) => {
    update(t, 0, 32, t, true, t, true)
    return Array.from(vehicles.instanceMatrix.array.slice(16, 32))
  }
  assert.notDeepEqual(pose(0), pose(1))
  assert.deepEqual(pose(0), pose(96))
  const contact = createContact(scene, data)
  assert.ok(contact.sites.length)
  for (const [key, [, , pos, target]] of Object.entries(views)) {
    data.view = key
    data.aimTarget = target
    camera.position.set(...pos)
    const cruise = director(camera, (p) => (p.y = Math.max(p.y, 32)), site.stage)
    for (let j = 0; j < 150; j++) {
      cruise(j % 9, 0.5, 0.1, 2)
      const { x, y, z } = camera.position
      assert.ok(y > data.ground(x, z), key)
      assert.ok(contact.distance(camera.position, 0.28) > 0.22, key)
    }
  }
  const probe = new T.Vector3(-352, 17, 207),
    end = probe.clone().setY(2)
  contact.move(probe, end)
  assert.ok(end.y > 9)
  let peak = 0
  for (let i = 0; i < 640; i++) {
    const t = i * 0.05
    update(t, render(t, 0.05), 32, t, true, t, true)
    peak = Math.max(peak, render.trace.count)
    for (const c of data.illumination.colors) assert.ok(Number.isFinite(c.length()))
  }
  scene.traverse((o) => {
    if (o.geometry) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
  })
  console.log({ mobile, peak, cues: render.cues.length, sites: contact.sites.length })
  update.water.dispose()
}
