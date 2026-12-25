import { road } from './src/span18.js'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Scene, Group, PerspectiveCamera, Vector3 } from 'three'
import { batch } from './src/taipei.js'
import { banks17 } from './src/banks17.js'
import { bridge17 } from './src/bridge17.js'
import { createContact } from './src/contact15.js'
import { shot, tamsuiScore, chapters } from './src/tamsui17.js'
import { row } from './src/tamsui-score.js'
import { fireworks } from './src/show.js'
import { duration } from './src/taipei-score.js'

for (const mobile of [true, false]) {
  const data = JSON.parse(readFileSync(new URL('./src/tamsui.json', import.meta.url)))
  data.origin = [339.6, -277.7]
  data.river = true
  function land(X, Z) {
    const x = (X + 339.6) * 5,
      y = (Z - 277.7) * 5
    function inside(p) {
      return p.reduce((r, [a, b], j) => {
        let [c, d] = p[(j + 1) % p.length]
        return b > y != d > y && x < ((c - a) * (y - b)) / (d - b) + a ? !r : r
      }, false)
    }
    return data.banks.some(([ring, ...holes]) => inside(ring) && !holes.some(inside))
  }
  for (const {
    at: [x, , z],
  } of row)
    assert(!land(x, z), 'launch point on land')
  const scene = new Scene()
  const world = new Group()
  world.position.set(-339.6, 0, 277.7)
  scene.add(world)
  banks17(world, data, batch, mobile)
  bridge17(world, batch, mobile)
  const contact = createContact(scene, data)
  console.log({ mobile, sites: contact.sites.length })
  assert(contact.sites.length > 0)
  for (const site of contact.sites) {
    const top = site.clone().setY(180)
    assert(contact.roof(top)?.distanceTo(site) < 0.001, site.name)
    const pad = site.clone().add(new Vector3(0, 0.21, 0))
    assert(contact.move(top, pad.clone()).distanceTo(pad) < 1e-5, site.name)
  }
  assert(contact.distance(new Vector3(0, 40.3, 0)) < 0.01)
  for (const { at } of row) {
    const start = new Vector3(...at)
    const sky = start.clone().setY(70)
    assert(contact.move(start, sky.clone()).distanceTo(sky) < 1e-5, JSON.stringify(at))
  }
  for (const station of [-60, 26]) {
    const deck = new Vector3(...road(station, 0, 2)).sub(new Vector3(339.6, 0, -277.7))
    assert(contact.distance(deck) < 0.01)
  }
  const camera = new PerspectiveCamera()
  for (let pass = 0; pass < 3; pass++) {
    let prev,
      min = Infinity,
      under = 0
    for (let i = 0; i < 240; i++) {
      shot(camera, () => {}, 8 * pass + i / 30, 'fly')
      const p = camera.position.clone()
      assert(p.y > 0)
      min = Math.min(min, contact.distance(p, 4))
      if (prev) assert(contact.move(prev, p.clone()).distanceTo(p) < 1e-6, JSON.stringify(p))
      if (!pass && contact.move(p, p.clone().setY(9)).y < 6) under++
      prev = p
    }
    console.log({ pass, min: min === Infinity ? '>4' : min, under })
    assert(min > 0.16)
    if (!pass) assert(under > 0 && under < 240)
  }
  const particles = new Scene()
  const render = fireworks(particles, mobile, tamsuiScore)
  const [lines, points] = particles.children.map((o) => o.geometry)
  let peak = 0
  function checkFrame(time) {
    const light = render(time)
    assert(light >= 0 && light <= 1)
    for (const g of [lines, points]) assert(g.drawRange.count <= g.attributes.position.count)
    assert.equal(lines.drawRange.count, points.drawRange.count * (mobile ? 6 : 10))
    peak = Math.max(peak, points.drawRange.count)
  }
  for (let frame = 0; frame <= duration * 60; frame++) checkFrame(frame / 60)
  assert(peak > 0)
  assert.equal(points.drawRange.count, 0)
  console.log({ mobile, peak, capacity: points.attributes.position.count })
  peak = 0
  const lengths = chapters.map(([t], i) => (chapters[i + 1]?.[0] ?? duration) - t)
  for (const a of chapters.keys()) {
    for (const b of chapters.keys()) {
      if (a === b) continue
      const offsets = chapters.map(() => duration)
      offsets[a] = 0
      offsets[b] = lengths[a]
      render.arrange(chapters, offsets, duration)
      for (let i = 0; i < lengths[b] * 60; i++) checkFrame(lengths[a] + i / 60)
    }
  }
  console.log({ mobile, shuffledPeak: peak })
}
