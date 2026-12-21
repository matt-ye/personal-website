import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { batch, random } from './src/taipei.js'
import { district } from './src/district.js'
import { tower } from './src/tower.js'
import { addRetail } from './src/skywalk.js'
import { createContact } from './src/contact15.js'
import { shot } from './src/mv.js'
const json = (id) => JSON.parse(readFileSync(new URL('./src/' + id + '.json', import.meta.url)))
globalThis.location = { search: '' }
globalThis.document = {
  createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {} }) }),
}
for (const mobile of [true, false]) {
  const data = json('xinyi'),
    grid = json('terrain')
  for (const [i, h] of json('heights10')) data.buildings[i][0] = h
  addRetail(data, json('podiums'), json('skywalk'))
  data.lanes = json('lanes')
  data.trees = json('trees10')
  data.lamps = json('lamps10')
  const scene = new T.Scene(),
    group = new T.Group()
  group.position.set(-6.3, 0, -6.4)
  scene.add(group)
  district(group, data, grid, batch, random(101), mobile, { windows: [], coat() {} }, random(318))
  tower(scene, batch, mobile)
  console.time('index')
  const contact = createContact(scene, data, grid)
  console.timeEnd('index')
  const camera = new T.PerspectiveCamera()
  let prev,
    min = Infinity
  for (let i = 0; i < 240; i++) {
    shot(camera, () => {}, i / 30, 'fly')
    const p = camera.position.clone()
    assert(contact.spawn(p.clone()).equals(p))
    min = Math.min(min, contact.distance(p))
    if (prev) assert(contact.move(prev, p.clone()).distanceTo(p) < 1e-6)
    prev = p
  }
  console.log({ mobile, min, sites: contact.sites.length })
  assert(min > 0.16)
  // Other scripted cuts are discrete. Check each continuous pass in isolation.
  for (let pass = 1; pass < 8; pass++) {
    let previous
    for (let i = 0; i < 240; i++) {
      shot(camera, () => {}, pass * 8 + i / 30, 'fly')
      const current = camera.position.clone()
      assert(contact.distance(current) > 0.16)
      if (previous) assert(contact.move(previous, current.clone()).distanceTo(current) < 1e-6)
      previous = current
    }
  }
  shot(camera, () => {}, 4, 'fly')
  const p = camera.position,
    dest = p.clone()
  dest.y -= 6
  contact.move(p, dest)
  assert(dest.y > p.y - 0.4 && Math.abs(contact.distance(dest) - 0.16) < 0.001)
  dest.copy(p).y += 6
  contact.move(p, dest)
  assert(dest.y < p.y + 0.4 && Math.abs(contact.distance(dest) - 0.16) < 0.001)
  assert(!contact.roof(p))
  const recovered = contact.spawn(new T.Vector3(41, -53.53, 19.38))
  assert(recovered.y > 0 && contact.distance(recovered) >= 0.16)
  const start = new T.Vector3(13, 55, 0)
  const blocked = contact.move(start, new T.Vector3(-13, 55, 0))
  assert(blocked.x > 4 && blocked.x < 8 && contact.distance(blocked) > 0.159)
  assert(contact.sites.length >= 6)
  for (const q of contact.sites) {
    const top = q.clone()
    top.y = 180
    const pad = q.clone()
    pad.y += 0.21
    assert(contact.move(top, pad.clone()).distanceTo(pad) < 0.00001, q.name)
    assert(contact.roof(top)?.distanceTo(q) < 0.001)
    assert(Math.abs(contact.distance(q) - 0.051) < 0.001)
  }
}
