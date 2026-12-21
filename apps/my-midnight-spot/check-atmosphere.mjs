import assert from 'node:assert/strict'
import * as T from 'three'
import { smoke } from './src/smoke.js'
import { cloudMap } from './src/atmosphere.js'
import { fireworks } from './src/show.js'
import { taipeiScore } from './src/taipei-score.js'

const map = cloudMap()
for (const mobile of [true, false]) {
  const scene = new T.Scene()
  const score = fireworks(scene, mobile, taipeiScore)
  const render = smoke(scene, mobile, map, score.cues)
  const mesh = scene.children.at(-1)
  let peak = 0
  for (let frame = 0; frame < 960; frame++) {
    if (frame % 71 === 0) render.bridge()
    render(frame / 30, true, 1, 1 / 30)
    if (mesh.visible) peak = Math.max(peak, mesh.geometry.instanceCount)
  }
  assert(peak > 0 && peak <= (mobile ? 32 : 80))
  console.log({ mobile, peak })
  render(2, false, 1, 0)
  assert(!mesh.visible)
}

// A second flash must light the first plume before its own smoke appears.
const scene = new T.Scene()
const burst = (time) => ({
  time,
  count: 100,
  tint: 0xff0000,
  rays: [{ x: 0, y: 100, z: 0, vx: 0, vy: 0, vz: 0 }],
})
const render = smoke(scene, false, map, [burst(0), burst(2)])
const mesh = scene.children[0]
const { centerSize, shade } = mesh.geometry.attributes
render(1, true, 1, 0)
const x = centerSize.getX(0),
  y = centerSize.getY(0)
render(2, true, 1, 0)
const red = shade.getX(0)
render(2.05, true, 1, 0)
assert.equal(mesh.geometry.instanceCount, 1)
assert(centerSize.getX(0) > x && centerSize.getY(0) > y)
assert(shade.getX(0) > red + 0.3 && shade.getX(0) > shade.getZ(0))
render(8, true, 1, 0)
assert(!mesh.visible)
