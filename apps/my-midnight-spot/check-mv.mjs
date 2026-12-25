import { addRetail } from './src/skywalk.js'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { flightBounds } from './src/flight-bounds.js'
import { scoreMV, shot } from './src/mv.js'
import { fireworks } from './src/show.js'
import { taipeiScore } from './src/taipei-score.js'

const data = (name) => JSON.parse(readFileSync('src/' + name + '.json'))
const city = data('xinyi')
for (const [id, h] of data('heights10')) city.buildings[id][0] = h
addRetail(city, data('podiums'), data('skywalk'))
const constrain = flightBounds(city, data('terrain'))
const near = city.buildings.filter(([h, , ring]) =>
  ring.some(([x, z]) => x > 140 && x < 350 && z < -100 && z > -660),
)
const span = city.skywalk.find(({ id }) => id === 1339401653)
assert(span.covered)
const [[ax, az], [bx, bz]] = span.path.slice(1, 3)
const { n, step, heights } = data('terrain')
function ground(x, z) {
  const m = (n - 1) / 2
  const u = x / step + m,
    v = z / step + m
  const i = Math.floor(u),
    j = Math.floor(v),
    k = i + j * n
  const a = u - i,
    b = v - j
  return (
    heights[k] * (1 - Math.max(a, b)) +
    heights[k + n + 1] * Math.min(a, b) +
    heights[k + (a > b ? 1 : n)] * Math.abs(a - b) -
    heights[m * n + m]
  )
}
const west = ground(ax, az),
  east = ground(bx, bz)
function clearRail(p) {
  const x = (p.x + 6.3) * 5,
    z = (p.z + 6.4) * 5,
    y = p.y * 5
  if (y < 12) {
    const t = (x - ax) / (bx - ax)
    const deck = span.height + west + (east - west) * t
    assert(x > ax + 6 && x < bx - 20)
    assert(Math.abs(z - az - (bz - az) * t) < span.width / 2 - 1.8)
    assert(y - deck > 1.35 && deck + 3.12 - y > 1.35)
    return
  }
  assert(y >= 15 && y < 34)
  for (const bridge of city.skywalk) {
    for (let i = 1; i < bridge.path.length; i++) {
      const [a, b] = bridge.path[i - 1],
        [c, d] = bridge.path[i]
      const t = Math.max(
        0,
        Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1)),
      )
      if (Math.hypot(x - a - t * (c - a), z - b - t * (d - b)) > bridge.width / 2 + 2) continue
      const top =
        ground(a, b) * (1 - t) + ground(c, d) * t + bridge.height + (bridge.covered ? 3.7 : 1.25)
      assert(y - top > 2)
    }
  }
  for (const [height, , ring] of near) {
    if (height + 2 < y) continue
    let inside = false
    for (let k = 0; k < ring.length; k++) {
      const [a, b] = ring[k],
        [c, d] = ring[(k + 1) % ring.length]
      if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside
      const u = Math.max(
        0,
        Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1)),
      )
      assert(Math.hypot(x - a - u * (c - a), z - b - u * (d - b)) > 1.8)
    }
    assert(!inside)
  }
}

const camera = new T.PerspectiveCamera(48, 9 / 16, 0.5, 1600)
function inFrame(x, y, z) {
  const p = new T.Vector3(x / 5 - 6.3, y / 5, z / 5 - 6.4).project(camera)
  return Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && Math.abs(p.z) < 1
}
for (let i = 0; i < 64 * 60; i++) {
  shot(camera, constrain, i / 60, 'fly')
  camera.updateMatrixWorld()
  if (i === 8 * 60) assert(inFrame(252, 11.35, -206))
  if (i === 16 * 60) assert(inFrame(234.6, 15.5, -400))
  if (i >= 8 * 60 && i < 24 * 60) {
    assert(inFrame(31.5, 190, 32))
    if (i % (8 * 60) >= 6 * 60) assert(inFrame(31.5, 505, 32))
  }
  if (i < 8 * 60) assert(camera.position.y * 5 < 12)
  if (camera.position.y < 8) clearRail(camera.position)
}
const kinds = new Set()
for (let i = 0; i < 64 * 30; i++) {
  const type = shot(camera, constrain, i / 30, 'mix')
  kinds.add(type)
  assert(camera.position.toArray().every(Number.isFinite))
  if (type === 'fly' && camera.position.y < 8) clearRail(camera.position)
  else assert(camera.position.distanceTo(constrain(camera.position.clone())) < 1e-6)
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
