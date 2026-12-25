import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Scene } from 'three'
import { createRun, startTime } from './src/chase23.js'
import { voyage } from './src/ferry18.js'
import { batch } from './src/taipei.js'
import { cloudMap } from './src/atmosphere.js'
import { create } from './src/tamsui17.js'
import { createContact } from './src/contact15.js'

for (const mobile of [true, false]) {
  const scene = new Scene()
  const data = JSON.parse(readFileSync(new URL('./src/tamsui.json', import.meta.url)))
  create(scene, data, mobile, cloudMap(), batch)
  const geometry = createContact(scene, data)
  for (const contact of [geometry, null])
    for (const fps of [15, 30, 60]) {
      function record(steer, climb = 0, tilt = 0) {
        const r = createRun(contact)
        for (let i = 0; i < fps * 8; i++) {
          r.step(1 / fps, steer(i / fps), climb, tilt)
          const p = voyage(startTime + r.t)
          assert.equal(r.target[0], p.x)
          assert.equal(r.target[2], p.z)
        }
        return r
      }
      const track = (t) => +(t % 2.7 >= 0.7 && t % 2.7 < 1.8)
      const r = record(track)
      assert.equal(r.failed, '')
      assert.equal(r.passed, 3)
      assert.equal(r.t, 8)
      assert(r.score >= 80 && r.score <= 100)
      assert.equal(record(() => 0).failed, 'lost')
      assert.equal(record(() => 1).failed, 'lost')
      assert.equal(record(track, -1).failed, 'sea')
      assert(record(track, 0, 0.5).score < r.score)
      console.log({ mobile, fps, score: r.score })
    }
}
