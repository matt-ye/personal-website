import assert from 'node:assert/strict'
import * as T from 'three'
import { destination } from './src/tour26.js'
import { createContact } from './src/contact15.js'
import { batch } from './src/taipei.js'
import { fireworks } from './src/show.js'

const old = await destination('npm', false, false, false, false, false, false, false, true)
assert.ok(!old.data.south)
const counts = []
for (const mobile of [true, false]) {
  const site = await destination('npm')
  const { data } = site
  assert.deepEqual(site.views, old.views)
  assert.equal(data.south.bridge.length, 15)
  assert.equal(data.ground(54, 76), 0)
  assert.equal(data.ground(-44, -12), 1.22)
  assert.equal(site.chapters.length, 9)
  const scene = new T.Scene()
  const render = fireworks(scene, mobile, site.score, 0)
  const update = site.create(scene, data, mobile, new T.Texture(), batch)
  const contact = createContact(scene, data)
  let drops, core, water
  scene.traverse((obj) => {
    const m = obj.material
    if (m?.defines?.STREAM) core = obj
    if (m?.defines?.ZHISHAN) water = obj
    if (obj.isPoints && m.uniforms?.clock) drops = obj
  })
  assert.ok(core && water && drops)
  assert.equal(core.material.uniforms.clock, drops.material.uniforms.clock)
  counts.push(drops.geometry.attributes.position.count)
  for (const [, , pos] of Object.values(site.views)) {
    const p = new T.Vector3(...pos)
    contact.spawn(p)
    assert.ok(p.y >= data.ground(p.x, p.z))
  }
  for (const t of [0, 9, 16, 19, 29.07, 31.99, 0, 18, 3]) {
    update(t, render(t, 0.016), 32, t, true, t, true)
    assert.equal(drops.material.uniforms.clock.value, t)
    assert.equal(water.material.uniforms.seconds.value, t)
  }
  assert.ok(data.outline.every(Number.isFinite))
  update.water.dispose()
}
assert.ok(counts[0] < counts[1])
console.log('Southern NPM: survey, cameras, water, jets and seek passed', counts)
