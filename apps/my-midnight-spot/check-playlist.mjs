import assert from 'node:assert/strict'
import { createShuffle } from './src/playlist.js'

const ids = Array.from({ length: 9 }, (_, i) => i)
const seeded = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const generators = [() => 0, () => 0.999999, ...Array.from({ length: 100 }, (_, i) => seeded(i))]
const openings = new Set()
for (const random of generators) {
  const next = createShuffle(random)
  let previous = ids
  for (let group = 0; group < 20; group++) {
    const square = Array.from({ length: 9 }, next)
    const transitions = new Set()
    if (!group) openings.add(square[0].join())
    for (const row of square) {
      assert.deepEqual([...row].sort(), ids)
      assert.notDeepEqual(row, previous)
      assert.notEqual(previous.at(-1), row[0])
      for (let i = 1; i < 9; i++) transitions.add(row[i - 1] * 9 + row[i])
      previous = row
    }
    for (const i of ids) assert.deepEqual(square.map((row) => row[i]).sort(), ids)
    assert.equal(transitions.size, 63)
  }
}
assert(openings.size > 1)
console.log('Passed 18,360 playlists across 102 generators, including block boundaries')
