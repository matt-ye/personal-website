import assert from 'node:assert/strict'
import * as T from 'three'
import { destination } from './src/tour26.js'
import { createContact } from './src/contact15.js'
import { batch } from './src/taipei.js'
import { fireworks } from './src/show.js'

const old = await destination('eda', false, false, false, false, false, false, true)
assert.ok(!old.data.eda)
const counts = []
for (const mobile of [true, false]) {
  const site = await destination('eda')
  const { data } = site
  assert.deepEqual(site.views, old.views)
  assert.equal(data.ground(0, 0), 0)
  assert.ok(data.ground(420, -35) < -10)
  assert.ok(data.eda.blocks.some(([id]) => id === 221985402))
  const scene = new T.Scene()
  const fx = fireworks(scene, mobile, site.score, 0)
  const update = site.create(scene, data, mobile, new T.Texture(), batch)
  const contact = createContact(scene, data)
  assert.ok(contact.sites.length)
  let cars,
    tris = 0
  scene.traverse((obj) => {
    if (obj.isInstancedMesh && obj.count === 40) cars = obj
    if (obj.isMesh)
      tris += ((obj.geometry.index ?? obj.geometry.attributes.position).count * (obj.count ?? 1)) / 3
  })
  counts.push(tris)
  for (const [, , pos] of Object.values(site.views)) {
    const p = new T.Vector3(...pos)
    contact.spawn(p)
    assert.ok(p.y >= data.ground(p.x, p.z))
    assert.ok(Math.hypot(p.x, p.z) < 600)
  }
  const frame = (t) => {
    update(t, fx(t % 32, 0.016), 32, t, true, t % 32, true)
    const m = new T.Matrix4()
    cars.getMatrixAt(0, m)
    const p = new T.Vector3().setFromMatrixPosition(m)
    assert.ok(Math.abs(Math.hypot(p.x, p.y - 43) - 20) < 0.0001)
    assert.ok(m.setPosition(0, 0, 0).equals(new T.Matrix4()))
    return p
  }
  const start = frame(0)
  for (let i = 1; i <= 64; i++) frame(i / 2)
  assert.ok(frame(32).distanceTo(start) > 2)
  assert.ok(frame(1080).distanceTo(start) < 0.0001)
  assert.ok(data.outline.every(Number.isFinite))
}
assert.ok(counts[0] < counts[1])
console.log('E-DA terrain, poses, contacts, cabins, cues and LOD passed', counts)
