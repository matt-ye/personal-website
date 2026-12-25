import assert from 'node:assert/strict'
import * as T from 'three'
import { fireworks } from './src/show.js'
import { taipeiScore } from './src/taipei-score.js'
import { voices, acoustics, waves, sample } from './src/sound.js'
const origin = { x: 0, y: 0, z: 0 }
const far = { x: 137.2, y: 0, z: 0 }
const near = { x: 68.6, y: 0, z: 0 }
assert(Math.abs(acoustics(origin, near).delay - 1) < 1e-6)
assert(Math.abs(acoustics(origin, far).delay - 2) < 1e-6)
for (const key of ['gain', 'frequency'])
  assert(acoustics(origin, far)[key] < acoustics(origin, near)[key])
const cue = { original: 0, time: 0, sound: 'shell', rays: [origin] }
const path = waves([cue])
let hits = 0
const hit = () => hits++
path.advance(0, 1.1, 1.1, far, hit)
assert.equal(hits, 0)
path.advance(1.1, 1.2, 0.1, near, hit)
assert.equal(hits, 1)
cue.time = 31.5
path.advance(31, 32, 1, far, hit)
path.advance(0, 1.6, 1.6, far, hit)
assert.equal(hits, 2)
path.advance(31, 32, 1, far, hit)
path.clear()
path.advance(0, 3, 3, far, hit)
assert.equal(hits, 2)
for (const mobile of [true, false]) {
  const { cues } = fireworks(new T.Scene(), mobile, taipeiScore)
  const groups = voices(cues)
  const types = new Set(groups.map((g) => g.cue.sound))
  assert.equal(types.size, 7)
  let total = 0
  for (const type of types) {
    const pcm = sample(type)
    total += pcm.byteLength
    assert(pcm.every(Number.isFinite) && pcm.some((v) => Math.abs(v) > 0.1))
  }
  console.log({ mobile, cues: cues.length, groups: groups.length, bytes: total })
}
