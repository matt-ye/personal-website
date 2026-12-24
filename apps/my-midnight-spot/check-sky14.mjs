import assert from 'node:assert/strict'
import * as T from 'three'
import { nightSky, cloudMap } from './src/atmosphere.js'
import { localStar } from './src/sky14.js'
import catalog from './src/stars14.js'

assert.equal(catalog.length, 2188)
let previous = -Infinity
for (const [ra, dec, mag] of catalog) {
  assert(mag >= previous && mag <= 5.25)
  previous = mag
  assert(Math.abs(Math.hypot(...localStar(ra, dec)) - 1) < 1e-8)
}
// Sirius transits near midnight, high in the south. Polaris is in the north.
const [east, up, south] = localStar(101.2872, -16.7161)
assert(Math.abs(east) < 0.02 && Math.abs(up - 0.746) < 0.005 && south > 0)
assert(localStar(37.95, 89.26)[2] < -0.88)

const scene = new T.Scene()
const render = nightSky(scene, cloudMap())
const field = scene.children.find((o) => o.isPoints)
const { geometry, material } = field
render(0, true)
assert(field.visible)
assert.equal(geometry.drawRange.count, 97)
const density = scene.fog.density
render(1, false, 'stars')
assert.equal(geometry.drawRange.count, 1035)
assert.equal(material.uniforms.enabled.value, false)
assert(scene.fog.density < density)
render(2, true, 'dusk')
assert(!field.visible)
assert.equal(scene.fog.color.getHex(), 0x69567f)
render(3, true, 'midnight')
assert.equal(material.uniforms.wind.value, 3)
assert.equal(field.geometry, geometry)
assert.equal(geometry.drawRange.count, 97)
assert(field.visible)
console.log('Taipei midnight projection, star visibility, fog and preset switching OK')
