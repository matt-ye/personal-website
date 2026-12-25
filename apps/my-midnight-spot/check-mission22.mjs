import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MathUtils, Scene } from 'three'
import { batch } from './src/taipei.js'
import { cloudMap } from './src/atmosphere.js'
import { createContact } from './src/contact15.js'
import { create } from './src/penghu20.js'
import { createRun } from './src/course22.js'

for (const mobile of [true, false]) {
  const data = JSON.parse(readFileSync(new URL('./src/magong20.json', import.meta.url)))
  const scene = new Scene()
  const update = create(scene, data, mobile, cloudMap(), batch)
  update(0, 0, 1, 0, true, 0, true)
  const contact = createContact(scene, data)
  for (const fps of [15, 30, 60]) {
    // Sample controls once per frame and subdivide movement as in mission22.js.
    function fly(horizontal, vertical = () => 0, tilt = 0) {
      const run = createRun(contact)
      for (let frame = 0; frame < fps * 8 && !run.failed; frame++) {
        const t = frame / fps
        const target = (frame + 1) / fps
        while (run.t < target - 1e-7 && !run.failed) {
          const dt = Math.min(1 / 60, target - run.t)
          const pitch = 0.035 + MathUtils.smoothstep(run.t + dt, 5.65, 7.15) * 1.25 + tilt * 0.49
          run.step(dt, horizontal(t), vertical(t), pitch)
        }
      }
      return run
    }
    const right = (t) => Number(t < 0.6)
    const route = (t) => (t >= 4.02 && t < 5.18 ? -1 : right(t))
    const label = (mobile ? 'mobile' : 'desktop') + ' ' + fps + ' fps'
    const win = fly(route)
    assert.equal(win.failed, '', label)
    assert(Math.abs(win.t - 8) < 1e-7, label)
    assert.equal(win.passed, 3, label)
    assert.equal(Math.round(win.line), 56, label)
    assert.equal(Math.round(win.framing), 35, label)
    assert.equal(win.score, 91, label)

    const low = fly(route, undefined, -1)
    assert.equal(low.failed, '', label)
    assert.equal(low.line, win.line, label)
    assert.equal(low.score, 61, label)

    for (const [run, reason, passed, score] of [
      [fly(() => 0), 'flare', 0, 0],
      [fly(right), 'flare', 2, 37],
      [fly(() => 1), 'gate', 0, 0],
      [fly(route, () => -1), 'sea', 0, 0],
      [fly(route, (t) => Number(t >= 2)), 'bridge', 1, 19],
    ]) {
      assert.equal(run.failed, reason, label)
      assert.equal(run.passed, passed, label)
      assert.equal(run.score, score, label)
      const stopped = { ...run }
      run.step(1 / 60, 1, 1, 0)
      assert.deepEqual({ ...run }, stopped, label)
    }
    console.log(label, { passed: win.passed, score: win.score, lowPitch: low.score })
  }
}
