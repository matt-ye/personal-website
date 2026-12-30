import assert from 'node:assert/strict'
import * as T from 'three'
import { destination } from './src/tour26.js'
import { createContact } from './src/contact15.js'
import { batch } from './src/taipei.js'
import { fireworks } from './src/show.js'
import { director } from './src/director.js'

for (const id of ['dadaocheng', 'love', 'sunmoon', 'npm', 'dream', 'eda']) {
  for (const mobile of [true, false]) {
    const d = await destination(id,true)
    const scene = new T.Scene()
    const camera = new T.PerspectiveCamera()
    const render = fireworks(scene, mobile, d.score, 0)
    const update = d.create(scene, d.data, mobile, new T.Texture(), batch)
    assert.equal(d.chapters.length, 9)
    assert.equal(Object.keys(d.views).length, 8)
    assert.equal(Boolean(update.water), !['dream', 'eda'].includes(id))
    for (const t of [0, 4, 14, 22, d.poster, 31.9]) {
      update(t, render(t, 0.01), 32, t, true, t, true)
      d.shot(camera, () => {}, t, 'mix')
      director(camera, () => {}, d.stage)(2, 0.4, 0.05, 1)
      assert.ok(camera.position.toArray().every(Number.isFinite))
    }
    assert.ok(d.data.outline.every(Number.isFinite))
    const contact = createContact(scene, d.data)
    if (id !== 'npm') assert.ok(contact.sites.length > 0)
    for (const site of contact.sites) assert.ok(site.y > 0)
    update.water?.dispose()
  }
}
console.log('Six miniatures, two detail tiers, views, fireworks and landing checks passed')
