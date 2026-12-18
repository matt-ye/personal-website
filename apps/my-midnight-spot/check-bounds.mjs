import { addRetail } from './src/skywalk.js'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { flightBounds } from './src/flight-bounds.js'

const load = (name) => JSON.parse(readFileSync(new URL('./src/' + name + '.json', import.meta.url)))
const data = load('xinyi'),
  grid = load('terrain')
for (const [id, height] of load('heights10')) data.buildings[id][0] = height
addRetail(data, load('podiums'), load('skywalk'))
const constrain = flightBounds(data, grid)
const at = (x, z, y = -10) => constrain(new Vector3(x, y, z))
assert.equal(at(0, 0).y, 105)
assert.ok(at(0, 55).y < 40)
assert.ok(at(266 / 5 - 6.3, -50 / 5 - 6.4).y > 54.4)
assert.ok(at(224 - 6.3, 160 - 6.4).y > 40)
assert.deepEqual(at(300, 400, 300).toArray(), [216, 230, 288])
let checked = 0
for (const [height, , ring] of data.buildings) {
  for (const [east, south] of ring) {
    const x = east / 5 - 6.3,
      z = south / 5 - 6.4
    if (Math.hypot(x, z) > 360) continue
    const level = at(x, z).y
    assert.ok(level > height / 5 && level <= 230)
    assert.ok(Math.abs(at(x + 0.1, z).y - level) < 0.23)
    checked++
  }
}
assert.ok(checked > 10000)
console.log('Validated tower, landmarks, terrain, limits and footprint vertices:', checked)
