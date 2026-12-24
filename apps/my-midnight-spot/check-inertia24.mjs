import assert from 'node:assert/strict'
import { levels, pilot } from './src/inertia24.js'
import { createRun as penghu } from './src/course22.js'
import { createRun as taipei } from './src/skywalk23.js'
import { createRun as tamsui } from './src/chase23.js'

// Scene geometry is covered separately by check-mission22, check-skywalk23 and check-chase23.
const clear = { move: (_, to) => to, distance: () => Infinity }
const courses = { penghu, taipei, tamsui }
const routes = {
  penghu: (t) => (t < 0.6 ? 1 : t >= 3.85 && t < 5 ? -1 : 0),
  taipei: (t) => (t >= 2.8 && t < 3.8 ? -1 : 0),
  tamsui: (t) => Number(t % 2.7 >= 0.7 && t % 2.7 < 1.8),
}
const boosted = (t) => (t < 0.53 ? 1 : t >= 3.9 && t < 4.87 ? -1 : 0)
const input = (horizontal, boost = false) => ({ horizontal, vertical: 0, tilt: 0, boost })

function fly(place, mode, fps, boost = false) {
  const level = levels[mode]
  const run = courses[place](clear, level)
  const controls = pilot(run, place, level, clear)
  const steer = boost ? boosted : routes[place]
  const label = [place, mode, fps, boost].join(' ')
  let active = false
  for (let frame = 0; frame < 8 * fps; frame++) {
    // Match mission22's once-per-frame sampling and bounded substeps.
    const keys = input(steer(frame / fps), boost)
    const target = (frame + 1) / fps
    while (run.t < target - 1e-7) {
      const before = run.t
      controls.step(Math.min(1 / 60, target - before), keys)
      assert.equal(run.failed, '', label)
      assert(run.t > before, label)
      active ||= controls.pose().boost
    }
  }
  assert.equal(active, boost && mode !== 'assist', label)
  assert.equal(run.passed, 3, label)
  assert(Math.abs(run.t - 8) < 1e-7, label)
  assert(run.score >= 80 && run.score <= 100, label + ' score ' + run.score)
  return run.score
}

const rates = [15, 30, 60, 120, 144]
for (const mode of ['assist', 'sport', 'expert']) {
  for (const place of Object.keys(courses)) {
    console.log(mode, place, rates.map((fps) => fly(place, mode, fps)))
  }
  console.log(mode, 'penghu boost', rates.map((fps) => fly('penghu', mode, fps, true)))
}

// A brief right push, then release before the first flare becomes active.
function pulse(mode, boost = false, reduced = false) {
  const level = levels[mode]
  let distance = 0.2
  const contact = { ...clear, distance: () => distance }
  const run = penghu(contact, level)
  const controls = pilot(run, 'penghu', level, contact, reduced)
  for (let i = 0; i < 15; i++) controls.step(1 / 60, input(1, boost))
  const held = controls.pose()
  distance = Infinity
  for (let i = 0; i < 12; i++) controls.step(1 / 60, input(0))
  assert.equal(run.failed, '')
  return { held, released: controls.pose() }
}

const assist = pulse('assist')
assert.equal(assist.held.z, assist.released.z)
assert.deepEqual(pulse('assist', true), assist)
for (const mode of ['sport', 'expert']) {
  const plain = pulse(mode)
  const { held, released } = pulse(mode, true)
  assert(plain.held.z > assist.held.z && plain.held.z < 0)
  assert(plain.released.z < plain.held.z)
  assert(held.z < plain.held.z && held.speed > plain.held.speed)
  assert(held.boost && !released.boost)
  assert(held.roll < 0 && held.fov > 76)
  assert(held.near > released.near && released.near > 0)
  const quiet = pulse(mode, true, true)
  for (const key of ['held', 'released']) {
    const pose = key === 'held' ? held : released
    assert.deepEqual(quiet[key], { ...pose, roll: 0, near: 0, fov: 76 })
  }
}
console.log('Inertia, boost, near miss and reduced motion passed')
