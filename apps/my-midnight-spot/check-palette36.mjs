import assert from 'node:assert/strict'
import { Color, BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, Texture } from 'three'
import { settle, unify, night } from './src/palette36.js'

const luma = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b
const at = (hex, area) => settle(...new Color(hex).toArray(), area)
const close = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-6)

// Lamps, windows and trim are small and must keep their colour.
for (const hex of [0xffc77d, 0xffffff, 0x74d6f4]) assert(close(at(hex, 0.4), new Color(hex).toArray()))
// Large pale walls end up near the ceiling (tinted ones may sit just above), dark ones stay dark, order is kept.
const walls = [0x202739, 0x43485a, 0x927b76, 0xc0cfea].map((hex) => luma(at(hex, 40)))
walls.forEach((y, i) => assert(y <= night.limit * 1.1 && (!i || y >= walls[i - 1])))
// Grey walls turn towards night blue, lawns stay green, lit glass stays gold.
const grey = at(0x888888, 40),
  lawn = at(0x315143, 400),
  glass = at(0xfcd095, 8)
assert(grey[2] > grey[0] * 1.2)
assert(lawn[1] > lawn[0] * 1.5)
assert(luma(glass) > night.limit * 2 && glass[0] > glass[2] * 1.5)

const mesh = (material) => {
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 20, 0, 0, 0, 20, 0], 3))
  g.setAttribute('color', new Float32BufferAttribute(Array(9).fill(0.6), 3))
  return new Mesh(g, new MeshBasicMaterial({ vertexColors: true, ...material }))
}
const plain = mesh(),
  atlas = mesh({ map: new Texture() })
unify(plain)
unify(atlas)
assert(plain.geometry.attributes.color.array[0] < 0.2)
assert(Math.abs(atlas.geometry.attributes.color.array[0] - 0.6) < 1e-6)
console.log('Shared night palette OK')
