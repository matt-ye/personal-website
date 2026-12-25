import assert from 'node:assert/strict'
import * as T from 'three'
import { flightControls } from './src/flight.js'
import { tradeRoof } from './src/drone.js'
import data from './src/xinyi.json' with { type: 'json' }
import grid from './src/terrain.json' with { type: 'json' }
import heights from './src/heights10.json' with { type: 'json' }
for (const [index, h] of heights) data.buildings[index][0] = h

const nodes = {},
  events = {}
const $ = (id) =>
  (nodes[id] ??= { setAttribute() {}, firstElementChild: { style: {} }, value: 'fpv' })
globalThis.window = {
  addEventListener(name, fn) {
    events[name] = fn
  },
}
globalThis.matchMedia = () => ({ matches: false })
const camera = new T.PerspectiveCamera(48, 9 / 16, 0.5, 1600)
camera.position.set(128, 68, -38)
const scene = new T.Scene()
const flight = flightControls({
  $,
  en: true,
  camera,
  orbit: {},
  canvas: window,
  data,
  grid,
  wake() {},
  scene,
})
let eye
const tick = (n) => {
  for (let i = 0; i < n; i++) {
    flight.step(1 / 30)
    eye = flight.render(1 / 30)
  }
}
flight.toggle(true)
tick(1)
const origin = camera.position.clone()
const dir = new T.Vector3(0, 55, 0).sub(origin).normalize()
assert(camera.getWorldDirection(new T.Vector3()).dot(dir) > 0.999)
$('#pov').value = 'chase'
tick(1)
await import('./src/drone-mesh.js')
await new Promise((resolve) => setImmediate(resolve))
tick(1)
const craft = scene.children[0]
assert.equal(craft.children.length, 6)
assert(craft.position.equals(origin))
assert(eye.position.clone().sub(origin).dot(dir) < 0)
$('#pov').value = 'front'
tick(1)
assert(eye.position.clone().sub(origin).dot(dir) > 0)
$('#land').onclick()
tick(84)
const pos = camera.position.clone(),
  rot = camera.quaternion.clone()
flight.freeze(true)
tick(40)
assert(camera.position.equals(pos) && camera.quaternion.equals(rot))
flight.freeze(false)
tick(150)
assert.equal($('#land').textContent, 'Take off')
assert(craft.position.distanceTo(tradeRoof(grid)) < 1e-6)
const bounds = new T.Box3().setFromObject(craft)
assert(Math.abs(bounds.min.y - 7.8294) < 0.001)
$('#land').onclick()
tick(60)
assert(craft.position.y >= 40)
$('#pov').value = 'fpv'
$('#home').onclick()
tick(2)
assert(camera.position.equals(origin))
assert(!craft.visible)
flight.toggle(false)
flight.dispose()
assert.equal(scene.children.length, 0)
console.log('POVs, freeze, TWTC roof, takeoff, home and disposal passed.')
