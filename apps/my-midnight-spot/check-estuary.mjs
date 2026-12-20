import assert from 'node:assert/strict'
import { Scene, Group, Vector3 } from 'three'
import { batch } from './src/taipei.js'
import { banks17 } from './src/banks17.js'
import { bridge17 } from './src/bridge17.js'
import { createContact } from './src/contact15.js'
import { voyage } from './src/ferry18.js'
import { road, spread, start, end } from './src/span18.js'
import { ground, relief18 } from './src/terrain18.js'
import map from './src/tamsui.json' with { type: 'json' }

const origin = new Vector3(339.6, 0, -277.7)
const near = (a, b, eps = 1e-6) => assert(Math.abs(a - b) < eps, a + ' vs ' + b)
const joints = []
for (const [id, s, side, first] of [
  [801, start, -1, false],
  [1027, start, 1, true],
  [1013, end, -1, true],
  [1014, end, 1, false],
]) {
  const [kind, line] = map.roads[id]
  assert.equal(kind, 4)
  const [x, z] = line.at(first ? 0 : -1)
  const [x1, z1] = line.at(first ? 1 : -2)
  const out = new Vector3(x1 - x, 0, z1 - z).normalize()
  const point = (station, w) => new Vector3(...road(station, 0, side * (spread(station) + w)))
  const p = point(s, 2.35)
  const goal = new Vector3(x / 5, ground(x / 5, z / 5) + 0.076, z / 5).addScaledVector(out, 0.7)
  near(p.x, goal.x)
  near(p.z, goal.z)
  near(p.y, goal.y, 0.003)
  const tangent = p
    .clone()
    .sub(point(s + (s === start ? 0.001 : -0.001), 2.35))
    .normalize()
  assert(tangent.dot(out) > 0.99999)
  const width = point(s, 4.7).sub(point(s, 0))
  near(width.length(), 2.84)
  near(width.dot(out), 0)
  joints.push(p.sub(origin))
}

let triangles = 0
relief18({
  tri(a, b, c) {
    const [x, y, z] = a.map((v, i) => (v + b[i] + c[i]) / 3)
    near(ground(x, z), y + 0.002)
    triangles++
  },
})
assert(triangles > 0)
console.log({ joints: joints.length, triangles })

function onLand(p) {
  const x = (p.x + origin.x) * 5,
    z = (p.z + origin.z) * 5
  function inside(ring) {
    let odd = false
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [a, b] = ring[i],
        [c, d] = ring[j]
      if (b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b)) odd = !odd
    }
    return odd
  }
  return map.banks.some(([outer, ...holes]) => inside(outer) && !holes.some(inside))
}

for (const mobile of [true, false]) {
  const scene = new Scene(),
    world = new Group()
  world.position.copy(origin).negate()
  scene.add(world)
  const update = banks17(world, map, batch, mobile)
  bridge17(world, batch, mobile)
  world.traverse((o) => {
    for (const a of Object.values(o.geometry?.attributes ?? {}))
      assert(a.array.every(Number.isFinite), a.name)
  })
  const contact = createContact(scene, { ...map, river: true, origin: [origin.x, origin.z] })
  for (const p of joints) assert(contact.distance(p, 0.1) < 0.005)
  let clearance = Infinity,
    separation = Infinity
  for (let i = 0; i <= 3520; i++) {
    const t = i / 10
    const boats = [voyage(t), voyage(t, 1)]
    separation = Math.min(separation, boats[0].distanceTo(boats[1]))
    for (const p of boats) {
      assert(!onLand(p), 'boat on land at ' + t)
      // Enclose the hull and mast in a sphere, allowing for bob and sample spacing.
      clearance = Math.min(clearance, contact.distance(p.setY(1), 5))
    }
  }
  console.log({ mobile, clearance, separation })
  assert(clearance > 3.35 && separation > 6.7)
  const fleet = world.children.find((o) => o.isInstancedMesh)
  assert(fleet.count > 76)
  const lights = world.children.find(
    (o) => o.isPoints && o.geometry.attributes.position.count === fleet.count * 2,
  )
  const poses = fleet.instanceMatrix.array,
    bulbs = lights.geometry.attributes.position.array
  update(0)
  const initial = poses.slice(),
    initialLights = bulbs.slice()
  for (let frame = 1; frame <= 32 * 30; frame++) {
    update(frame / 30)
    assert(poses.every(Number.isFinite) && bulbs.every(Number.isFinite))
  }
  assert.deepEqual(poses, initial)
  assert.deepEqual(bulbs, initialLights)
  // A lane may permute instance IDs every cycle. Match by location, excluding
  // vehicles entering at a road endpoint, then compare the visible paint.
  const paint = fleet.instanceColor.array.slice()
  update(32 - 1e-6)
  let matched = 0,
    repainted = 0
  const p = new Vector3(),
    q = new Vector3()
  for (let i = 0; i < fleet.count; i++) {
    p.fromArray(poses, 16 * i + 12)
    for (let j = 0; j < fleet.count; j++) {
      if (p.distanceTo(q.fromArray(initial, 16 * j + 12)) > 0.001) continue
      matched++
      if ([0, 1, 2].some((c) => paint[3 * j + c] !== fleet.instanceColor.array[3 * i + c]))
        repainted++
      break
    }
  }
  assert.equal(repainted, 0)
  console.log({ mobile, cars: fleet.count, matched, repainted })
  assert(matched >= fleet.count - 4)
}
