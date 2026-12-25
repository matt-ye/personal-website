import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spaced } from './src/street-furniture.js'
import { glass } from './src/glass.js'
const read = (name) => JSON.parse(readFileSync('src/' + name + '.json'))
const { buildings } = read('xinyi'),
  heights = read('heights10')
const ids = new Set()
for (const [id, h, kind] of heights) {
  assert(!ids.has(id) && buildings[id][1] !== 2)
  ids.add(id)
  assert(h > 0 && h < 500 && [3, 4].includes(kind))
}
assert.equal(heights.filter((h) => h[2] === 4).length, 309)
for (const [file, limit, cell] of [
  ['trees10', 1150, 16],
  ['lamps10', 2000, 22],
]) {
  const rows = read(file)
  const centres = new Set()
  for (const row of rows) {
    const [x, z, h, r] = row
    assert(row.every(Number.isFinite) && h > 0 && r > 0 && Math.hypot(x, z) < 1900)
    centres.add(x + ',' + z)
  }
  assert.equal(centres.size, rows.length)
  const sampled = spaced(rows, limit, cell)
  assert.equal(sampled.length, limit)
  assert(sampled.every((r) => rows.includes(r)))
}
const facade = glass(true, [])
const window = { visible: true }
facade.windows.push(window)
facade.update(1, 0.75, false)
assert(!window.visible)
facade.update(1, 0.75, true)
assert(window.visible)
console.log('Street lights, trees, heights and blackout passed')
