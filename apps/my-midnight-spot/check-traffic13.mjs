import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { sample, schedules, signal, junctions } from './src/traffic13.js'
import { roadNetwork } from './src/roads.js'
import { batch } from './src/taipei.js'
const runs = schedules()
let turns = 0,
  queued = 0,
  started = 0
const previous = new Map()
for (let i = -1; i < 1920; i++) {
  const t = i / 60
  const cars = []
  for (const r of runs) {
    const p = {}
    if (!sample(r, t, p)) {
      previous.delete(r)
      continue
    }
    const last = previous.get(r)
    if (!last && i >= 0) assert(p.scale < 0.04, 'visible car popped into scene')
    previous.set(r, p)
    if (last) {
      assert(Math.hypot(p.x - last.x, p.z - last.z) < 0.25, 'teleport')
      if (p.d > 0 && last.d <= 0) {
        assert.equal(signal(t, 1 - (r.dir % 2), r.j.offset), 2)
        if (r.turn) turns++
      }
      if (last.braking && !p.braking) started++
    }
    for (const q of cars) assert(Math.hypot(p.x - q.x, p.z - q.z) > 3, 'centre separation')
    cars.push(p)
    if (p.braking && p.speed === 0 && r.index === 2) queued++
  }
}
assert(turns && queued && started)
console.log({ locations: junctions.length, turns, queued, started })
const read = (id) => JSON.parse(readFileSync('src/' + id + '.json'))
for (const mobile of [false, true]) {
  const trips = schedules(mobile)
  const counts = Array.from(
    { length: 1920 },
    (_, i) => trips.filter((r) => sample(r, i / 60, {})).length,
  )
  assert(Math.max(...counts) <= (mobile ? 64 : 136))
  console.log({ mobile, trips: trips.length, low: Math.min(...counts), peak: Math.max(...counts) })
  const scene = new T.Scene()
  const update = roadNetwork(
    scene,
    { roads: read('xinyi').roads, lanes: read('lanes') },
    () => 0,
    batch,
    mobile,
  )
  const fleet = scene.getObjectByName('Lane vehicles')
  const snapshot = (t) => {
    update(t, 32)
    assert(fleet.count > 0 && fleet.count <= (mobile ? 64 : 136))
    return [
      fleet.instanceMatrix.array.slice(0, fleet.count * 16),
      fleet.geometry.attributes.status.array.slice(0, fleet.count * 2),
    ]
  }
  const a = snapshot(0),
    b = snapshot(18.5)
  snapshot(7.5)
  assert.deepEqual(snapshot(32), a)
  assert.deepEqual(snapshot(18.5), b)
}
