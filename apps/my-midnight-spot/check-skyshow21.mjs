import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Scene } from 'three'
import { cloudMap } from './src/atmosphere.js'
import { create } from './src/penghu20.js'
import { skyshow } from './src/skyshow21.js'
import { batch } from './src/taipei.js'

for (const mobile of [true, false]) {
  const scene = new Scene()
  const show = skyshow(scene, mobile)
  const [points] = scene.children
  assert(points.isPoints && !Array.isArray(points.material))
  const { position, color } = points.geometry.attributes
  assert.equal(position.count, mobile ? 144 : 216)
  assert.equal(color.count, position.count)
  const xyz = position.array
  const rgb = color.array
  function frame(t) {
    show(t, true)
    assert(points.visible)
    assert(xyz.every(Number.isFinite))
    assert(rgb.every((v) => v >= 0 && v <= 1))
    assert(rgb.some((v) => v > 0))
    return [xyz.slice(), rgb.slice()]
  }

  // Check each hold, transition and seam, including the wrap to the first design.
  const designs = [0, 8, 16, 24].map((t) => frame(t)[0])
  for (const [i, design] of designs.entries()) {
    for (const other of designs.slice(0, i)) assert.notDeepEqual(design, other)
    const t = i * 8
    assert.deepEqual(frame(t + 4)[0], design)
    const transition = frame(t + 6.5)
    assert.notDeepEqual(transition[0], design)
    assert.notDeepEqual(transition[0], designs[(i + 1) % 4])
    const before = frame(t - 0.001)[0]
    assert(before.every((v, j) => Math.abs(v - design[j]) < 0.001))
    assert.deepEqual(frame(t + 38.5), transition)
    frame(t - 13)
    assert.deepEqual(frame(t + 6.5), transition)
  }
  assert.equal(scene.children.length, 1)
  assert.equal(points.geometry.attributes.position.array, xyz)
  assert.equal(points.geometry.attributes.color.array, rgb)

  // Exercise actual scene wiring with unrelated clock, cloud and building states.
  for (const legacy of [false, true]) {
    const world = new Scene()
    const data = JSON.parse(readFileSync(new URL('./src/magong20.json', import.meta.url)))
    const update = create(world, data, mobile, cloudMap(), batch, legacy)
    update(0, 0, 1, 0, false, -1, false)
    const swarm = world.getObjectByName(points.name)
    if (legacy) {
      assert.equal(swarm, undefined)
      continue
    }
    assert(swarm.visible)
    const attrs = swarm.geometry.attributes
    const versions = () => [attrs.position.version, attrs.color.version]
    const initial = versions()
    data.swarm = false
    update(1, 0, 1, 1, true, 12, true)
    assert(!swarm.visible)
    assert.deepEqual(versions(), initial)
    data.swarm = true
    update(2, 0, 1, 2, false, 6.5, false)
    assert(swarm.visible)
    assert.deepEqual([attrs.position.array, attrs.color.array], frame(6.5))
  }
  console.log({ mobile, points: position.count, designs: designs.length, cycleSeconds: 32 })
}
