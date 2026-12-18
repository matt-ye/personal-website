import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { flightBounds } from './src/flight-bounds.js'
import { scoreMV, shot } from './src/mv.js'
import { fireworks } from './src/show.js'
import { taipeiScore } from './src/taipei-score.js'

const data = (name) => JSON.parse(readFileSync('src/' + name + '.json'))
const constrain = flightBounds(data('xinyi'), data('terrain'))
const camera = new T.PerspectiveCamera()
const kinds = new Set()
for (let i = 0; i < 64 * 30; i++) {
  kinds.add(shot(camera, constrain, i / 30, 'mix'))
  assert(camera.position.toArray().every(Number.isFinite))
  assert(camera.position.distanceTo(constrain(camera.position.clone())) < 1e-6)
}
assert.equal(kinds.size, 3)
for (const mobile of [true, false]) {
  const scene = new T.Scene()
  const show = fireworks(scene, mobile, taipeiScore)
  scoreMV(show.cues)
  const cap = scene.children[1].geometry.attributes.position.count
  let peak = 0
  for (const { time } of show.cues) {
    assert(time >= 0 && time < 32)
    const n = show.cues.reduce(
      (n, c) => n + (time >= c.time && time < c.time + c.life ? c.rays.length : 0),
      0,
    )
    peak = Math.max(peak, n)
  }
  console.log({ mobile, peak, cap })
  assert(peak <= cap)
}
