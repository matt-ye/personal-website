import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { batch, random } from './src/taipei.js'
import { district } from './src/district.js'
import { tower } from './src/tower.js'
import { addRetail } from './src/skywalk.js'
import { createContact } from './src/contact15.js'
import { createRun } from './src/skywalk23.js'
const json = (id) => JSON.parse(readFileSync(new URL('./src/' + id + '.json', import.meta.url)))
globalThis.location = { search: '' }
globalThis.document = {
  createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {} }) }),
}
for (const mobile of [true, false]) {
  const data = json('xinyi'),
    grid = json('terrain')
  for (const [i, h] of json('heights10')) data.buildings[i][0] = h
  addRetail(data, json('podiums'), json('skywalk'))
  data.lanes = json('lanes')
  data.trees = json('trees10')
  data.lamps = json('lamps10')
  const scene = new T.Scene(),
    group = new T.Group()
  group.position.set(-6.3, 0, -6.4)
  scene.add(group)
  district(group, data, grid, batch, random(101), mobile, { windows: [], coat() {} }, random(318))
  tower(scene, batch, mobile)

  const contact = createContact(scene, data, grid)
  for (const fps of [15, 30, 60]) {
    function simulate(turn, tilt = 0, vertical = 0) {
      const run = createRun(contact)
      let min = Infinity
      for (let i = 0; i < 8 * fps && !run.failed; i++) {
        const t = i / fps
        run.step(1 / fps, turn && t >= 2.8 && t < 5.5 ? -1 : 0, vertical, t > 5.3 ? tilt : 0)
        min = Math.min(min, contact.distance(new T.Vector3(run.x, run.y, run.z)))
      }
      return { ...run, min }
    }
    const normal = simulate(true),
      best = simulate(true, 0.32)
    console.log({
      mobile,
      fps,
      t: normal.t,
      score: normal.score,
      best: best.score,
      min: normal.min,
      fail: normal.failed,
    })
    assert.equal(normal.passed, 3)
    assert.equal(normal.failed, '')
    assert(normal.min >= 0.14)
    assert(best.score > normal.score)
    assert.equal(simulate(false).failed, 'turn')
    assert.equal(simulate(true, 0, 1).failed, 'bridge')
  }
}
