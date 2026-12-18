import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import { batch } from './src/taipei.js'
import { roadNetwork, section } from './src/roads.js'

const read = (id) => JSON.parse(readFileSync('src/' + id + '.json'))
const { roads } = read('xinyi'),
  lanes = read('lanes')
assert.equal(roads.length, lanes.roads.length)
assert.equal(section({ lanes: 3, oneway: -1 }, 2).split, 3)
assert.equal(section({ lanes: 3, oneway: 1 }, 2).split, 0)
assert.equal(section({ forward: 1, backward: 2 }, 2).split, 2)
assert.equal(section({ width: 8.4 }, 2).width, 8.4)
for (const mobile of [true, false]) {
  const scene = new T.Scene()
  const update = roadNetwork(scene, { roads, lanes,v12:true }, () => 0, batch, mobile)
  const cars = scene.getObjectByName('Lane vehicles')
  let max = 0,
    min = Infinity
  const snapshot = () => cars.instanceMatrix.array.slice(0, cars.count * 16)
  update(0, 32)
  const first = snapshot()
  for (let i = 0; i < 960; i++) {
    const t = i / 60
    update(t, 32)
    max = Math.max(max, cars.count)
    min = Math.min(min, cars.count)
    const arr = snapshot()
    assert(arr.every(Number.isFinite))
    for (let k = 0; k < arr.length; k += 16) {
      const x = arr[k + 12] * 5,
        z = arr[k + 14] * 5
      if (Math.abs(x - 93) > 22 || Math.abs(z - 117) > 25) continue
      const east = Math.abs(arr[k]) > 0.8
      if (east && t >= 8) assert(Math.abs(x - 93) > 17, 'Xinyi red at ' + t)
      if (!east && t < 8) assert(Math.abs(z - 117) > 22, 'Songzhi red at ' + t)
    }
  }
  update(32, 32)
  assert.deepEqual(snapshot(), first)
  assert(min > 0 && max < cars.instanceMatrix.count)
  console.log({ mobile, min, max })
}
