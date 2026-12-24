import assert from 'node:assert/strict'
import * as T from 'three'
import { batch } from './src/taipei.js'
import { tower } from './src/tower.js'
for (const mobile of [true, false]) {
  const scene = new T.Scene()
  const illuminate = tower(scene, batch, mobile)
  assert.equal(scene.children.length, 3)
  let faces = 0
  for (const { geometry } of scene.children) {
    const { position, color, gridCell } = geometry.attributes
    for (const attr of Object.values(geometry.attributes)) assert(attr.array.every(Number.isFinite))
    assert.equal(position.count, color.count)
    if (gridCell) {
      assert.equal(position.count, gridCell.count)
      // 8 tiers, 4 sides, 5 wall facets per corner, plus base and crown.
      assert.equal(position.count, 6 * (8 * 4 * 5 + 8))
      for (let i = 0; i < gridCell.count; i++) assert(gridCell.getZ(i) > 0)
    }
    faces += position.count / 3
  }
  assert(Math.abs(new T.Box3().setFromObject(scene).max.y * 5 - 508) < 0.1)
  illuminate(0, false, true)
  assert(!scene.children[2].visible)
  illuminate(0.8, true)
  assert(scene.children[2].visible)
  console.log({ mobile, faces })
}
