import assert from 'node:assert/strict'
import * as T from 'three'
import { destination } from './src/tour26.js'
import { createContact } from './src/contact15.js'
import { batch } from './src/taipei.js'
import { fireworks } from './src/show.js'
import { mounts } from './src/harbor-score27.js'
import { route } from './src/tram27.js'

const old = await destination('love', true)
function inside([x, , z], ring) {
  let found = false
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = ring[i],
      [c, d] = ring[(i + 1) % ring.length]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) found = !found
  }
  return found
}
for (const mobile of [true, false]) {
  const site = await destination('love')
  for (const [key, view] of Object.entries(old.views)) assert.deepEqual(site.views[key], view)
  assert.equal(site.poster, old.poster)
  assert.deepEqual(
    site.chapters.map((x) => x[0]),
    old.chapters.map((x) => x[0]),
  )
  const geo = site.data.harbor
  assert.equal(mounts.length, 7)
  for (const { at } of mounts) assert.ok(!geo.land.some((r) => inside(at, r)))
  assert.equal(geo.tracks.length, 2)
  for (const line of geo.tracks) {
    const r = route(line)
    const [x, y, z] = r.at(r.nearest(74.6, -5.3))
    assert.ok(Math.hypot(x - 74.6, z + 5.3) < 5 && y > 4)
  }
  const scene = new T.Scene()
  const render = fireworks(scene, mobile, site.score, 0)
  const update = site.create(scene, site.data, mobile, new T.Texture(), batch)
  for (let i = 0; i <= 320; i++) {
    const t = i / 10
    update(t, render(t, 0.1), 32, t, true, t, true)
  }
  let count = 0
  scene.traverse((o) => {
    if (o.isInstancedMesh) {
      count += o.count
      assert.ok(o.instanceMatrix.array.every(Number.isFinite))
    }
    if (o.geometry) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
  })
  assert.ok(count >= 10)
  assert.ok(createContact(scene, site.data).sites.length)
  update.water.dispose()
}
console.log('V27 geometry, tram, water, score and V26 camera parity passed')
