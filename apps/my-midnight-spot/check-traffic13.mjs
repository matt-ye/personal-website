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

// V14 only. Test oriented body bounds here, never in the render loop.
import { network, drive } from './src/traffic14.js'
function separate(p, q) {
  const dx = p.x - q.x,
    dz = p.z - q.z
  if (dx * dx + dz * dz > 25) return true
  const c = Math.abs(Math.cos(p.angle - q.angle)),
    s = Math.abs(Math.sin(p.angle - q.angle))
  for (const a of [p.angle, q.angle]) {
    const x = Math.abs(Math.cos(a) * dx - Math.sin(a) * dz)
    const z = Math.abs(Math.sin(a) * dx + Math.cos(a) * dz)
    if (x >= 2.1 * (1 + c) + 0.9 * s || z >= 0.9 * (1 + c) + 2.1 * s) return true
  }
  return false
}

for (const mobile of [false, true]) {
  const trips = network(mobile)
  const links = trips.filter((r) => r.src)
  assert.equal(
    new Set(links.map((r) => junctions.indexOf(r.src.j) + '>' + junctions.indexOf(r.dst.j))).size,
    8,
  )
  assert(links.some((r) => links.some((next) => next.src === r.dst)))
  for (const edge of links) {
    assert(edge.span > 0 && edge.span < 32)
    for (const [a, b, t] of [
      [edge.src, edge, edge.epoch],
      [edge, edge.dst, edge.epoch + edge.span],
    ]) {
      const p = {},
        q = {}
      assert(drive(a, (t + 32 - 0.001) % 32, p) && drive(b, (t + 0.001) % 32, q))
      assert.equal(p.paint, q.paint)
      assert(p.scale === 1 && q.scale === 1)
      assert(Math.hypot(p.x - q.x, p.z - q.z) < 0.04)
    }
    if (edge.change) {
      const p = {}
      assert(drive(edge, (edge.epoch + edge.span / 2) % 32, p))
      assert(
        Math.abs(Math.hypot(p.x - edge.a.x - edge.dx / 2, p.z - edge.a.z - edge.dz / 2) - 3.4) <
          0.001,
      )
    }
  }
  let peak = 0,
    left = 0,
    changes = 0
  for (let i = 0; i < 1920; i++) {
    const cars = []
    for (const r of trips) {
      const p = {}
      if (!drive(r, i / 60, p)) continue
      for (const q of cars) assert(separate(p, q), 'overlapping vehicles at frame ' + i)
      if (r.left && p.blink === -1 && p.d > 0) left++
      if (r.change && p.blink) changes++
      cars.push(p)
    }
    peak = Math.max(peak, cars.length)
  }
  assert(peak <= (mobile ? 64 : 136) && left && changes)
  console.log({ version: 14, mobile, links: links.length, peak })
}
