import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { batch } from './src/taipei.js'
import { cloudMap } from './src/atmosphere.js'
import { createContact } from './src/contact15.js'
import { create, views, shot } from './src/penghu20.js'
import { row } from './src/penghu-score.js'

function onLand(data, point) {
  const x = (point.x + data.origin[0]) * 5
  const z = (point.z + data.origin[1]) * 5
  function inside(ring) {
    let odd = false
    for (const [i, [a, b]] of ring.entries()) {
      const [c, d] = ring[(i + 1) % ring.length]
      if (b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b)) odd = !odd
    }
    return odd
  }
  return data.banks.some(([outer, ...holes]) => inside(outer) && !holes.some(inside))
}

for (const mobile of [true, false]) {
  const data = JSON.parse(readFileSync(new URL('./src/magong20.json', import.meta.url)))
  const scene = new Scene()
  const update = create(scene, data, mobile, cloudMap(), batch)
  update(0, 0, 1, 0, true, 0, true)
  const contact = createContact(scene, data)
  const clear = (from, to, label) =>
    assert(contact.move(from, to.clone()).distanceTo(to) < 1e-6, label)
  function check(p, label) {
    assert(Math.hypot(p.x, p.z) <= 360 && p.y >= 0.24 && p.y <= 230, label)
    assert(contact.distance(p, 0.2) > 0.16, label)
    assert(contact.spawn(p.clone()).distanceTo(p) < 1e-6, label)
  }
  assert.equal(row.length, 7)
  for (const { at } of row) {
    const p = new Vector3(...at)
    assert(!onLand(data, p), 'Launch on land ' + at)
    clear(p, p.clone().setY(70), 'Launch blocked ' + at)
  }
  assert(contact.sites.length > 0)
  for (const site of contact.sites) {
    const top = site.clone().setY(180)
    assert(contact.roof(top)?.distanceTo(site) < 0.001, site.name)
    clear(top, site.clone().add(new Vector3(0, 0.21, 0)), site.name)
  }
  assert.equal(Object.keys(views).length, 11)
  for (const [id, [, , pos, target]] of Object.entries(views)) {
    const p = new Vector3(...pos)
    check(p, id)
    assert(p.distanceTo(new Vector3(...target)) > 0, id)
  }
  const camera = new PerspectiveCamera()
  const samples = 480
  let under = 0
  for (let pass = 0; pass < 3; pass++) {
    let previous
    for (let i = 0; i < samples; i++) {
      const beat = 8 * (pass + i / samples)
      assert.equal(
        shot(camera, () => {}, beat, 'fly'),
        'fly',
      )
      const p = camera.position.clone()
      const label = 'fly ' + beat + ' at ' + p.toArray()
      check(p, label)
      if (previous) clear(previous, p, label)
      if (!pass && contact.move(p, p.clone().setY(10)).y < 6) under++
      previous = p
    }
  }
  assert(under > 0 && under < samples)
  console.log({
    mobile,
    roofs: contact.sites.length,
    views: Object.keys(views).length,
    launches: row.length,
    flightSamples: 3 * samples,
    under,
  })
}
