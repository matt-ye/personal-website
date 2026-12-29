import assert from 'node:assert/strict'
import { stickInput } from './src/stick34.js'
const at = (deg, r = 40, single = true, last = '') =>
  stickInput(
    Math.sin((deg * Math.PI) / 180) * r,
    -Math.cos((deg * Math.PI) / 180) * r,
    30,
    single,
    last,
  )
// A thumb leaning 20 or 40 degrees while climbing must not turn the drone.
for (const deg of [-40, -20, 20, 40]) {
  assert.equal(at(deg).x, 0)
  assert(at(deg).y < -0.7)
}
assert.equal(at(90).y, 0)
assert(at(90).x > 0.99)
// Near the diagonal the current axis holds; a clear change still switches.
assert.equal(at(50, 40, true, 'y').axis, 'y')
assert.equal(at(40, 40, true, 'x').axis, 'x')
assert.equal(at(70, 40, true, 'y').axis, 'x')
assert.equal(at(10, 40, true, 'x').axis, 'y')
// The movement stick keeps diagonals, the dead zone and full-scale clamping.
const diagonal = at(45, 90, false)
assert(Math.abs(Math.hypot(diagonal.x, diagonal.y) - 1) < 1e-9 && diagonal.x > 0.7)
assert.deepEqual(stickInput(3, 3, 30), { x: 0, y: 0, axis: '' })
console.log('stick input ok')
