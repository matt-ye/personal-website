import assert from 'node:assert/strict'
import * as T from 'three'
import { droneRig } from './src/rig15.js'

const scene = new T.Scene()
const camera = new T.PerspectiveCamera(48, 9 / 16, 0.5, 1600)
const pov = { value: 'fpv' }
let ticks = 0
const rig = droneRig({ scene, camera, wake: () => ticks++, pov })
const step = () => rig.render(1 / 30)
assert.equal(step(), camera)
assert.equal(ticks, 0)
pov.value = 'chase'
step()
await import('./src/drone-mesh.js')
await new Promise((resolve) => setImmediate(resolve))
const eye = step()
assert.notEqual(eye, camera)
assert.ok(eye.position.z > 0 && eye.near < 0.1)
assert.equal(camera.position.length(), 0)
const [model] = scene.children
const blade = () => model.children[1].rotation.y
const initial = blade()
const awake = ticks
for (let i = 0; i < 10; i++) step()
assert.ok(blade() > initial && ticks === awake + 10)
assert.equal(model.children[2].rotation.y, -blade())
for (let i = 0; i < 20; i++) {
  camera.position.z -= 0.3
  camera.position.x += 0.1
  step()
}
assert.ok(model.rotation.x < -0.1 && model.rotation.z < -0.04)
for (let i = 0; i < 20; i++) {
  camera.position.z += 0.3
  step()
}
assert.ok(model.rotation.x > 0.1)
camera.position.x += 150
step()
assert.equal(model.rotation.x, 0)
assert.equal(model.rotation.z, 0)
pov.value = 'front'
assert.ok(step().position.z < camera.position.z)
assert.equal(rig.render(0.03, false, 0, { move: (from, to) => to.copy(from) }), camera)
assert.equal(model.visible, false)
const parked = blade()
const sleeping = ticks
for (let i = 0; i < 5; i++) rig.render(0.03, true, 1)
assert.equal(ticks, sleeping)
assert.equal(blade(), parked)
step()
assert.ok(blade() > parked)
pov.value = 'fpv'
assert.equal(step(), camera)
assert.equal(model.visible, false)
rig.dispose()
assert.equal(scene.children.length, 0)
console.log(
  'POV isolation, continuous rotors, forward/reverse pitch, bank, cuts, walls and landing OK',
)
