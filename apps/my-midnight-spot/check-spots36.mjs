import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { spots } from './src/spots36.js'
import { director } from './src/director.js'
import { fireworks } from './src/show.js'
import { destination } from './src/tour26.js'
import * as tamsui from './src/tamsui17.js'
import * as penghu from './src/penghu20.js'

const html = readFileSync('src/index.html', 'utf8')
const vague = /^(左側|右側|遠眺|斜俯瞰|倒影|高空|空拍|街景|街廓|全景煙火|主塔|路口)$/
const sites = { tamsui, penghu }
for (const id of ['dadaocheng', 'sunmoon', 'npm', 'dream', 'love', 'eda'])
  sites[id] = await destination(id)

let total = 0
for (const [place, rows] of Object.entries(spots)) {
  const list = rows.flat()
  total += list.length
  assert.equal(rows.length, 3)
  for (const column of [0, 1, 2])
    assert.equal(new Set(list.map((s) => s[column])).size, list.length, place + ' repeats a spot')
  for (const [id, zh] of list) {
    assert(html.includes(`id="${id}"`), place + ' has no button ' + id)
    assert(!vague.test(zh), place + ' ' + zh)
    if (sites[place]) assert(sites[place].views[id], place + ' has no pose ' + id)
  }
}
assert.equal(total, 92)

// Every shared stage: smooth flight, on the audience side, with the show in a phone frame.
for (const [place, starts] of Object.entries({
  dadaocheng: ['hill', 'dihua'],
  sunmoon: ['hill', 'mangrove'],
  npm: ['lake34', 'hill'],
  dream: ['hill', 'whale32'],
  love: ['skyline', 'hill', 'tower85'],
  eda: ['hill', 'troy33'],
})) {
  const site = sites[place],
    scene = new T.Scene(),
    render = fireworks(scene, true, site.score, 0)
  for (const start of starts) {
    const camera = new T.PerspectiveCamera(48, 390 / 600, 0.5, 9000)
    const [, , from, to] = site.views[start]
    camera.position.set(...from)
    camera.lookAt(...to)
    const advance = director(camera, (p) => (p.y = Math.max(p.y, 32)), site.stage)
    const previous = new T.Vector3(),
      v = new T.Vector3()
    let seen = 0,
      all = 0,
      frame = 0
    site.chapters.forEach(([t0], i) => {
      const t1 = site.chapters[i + 1]?.[0] ?? 32
      for (let t = t0; t < t1; t += 1 / 30, frame++) {
        advance(i, (t - t0) / (t1 - t0), 1 / 30, 1)
        // The first frame may cut from a far landmark; nothing after it may jump.
        if (frame) assert(camera.position.distanceTo(previous) < 6, place + ' jumps from ' + start)
        previous.copy(camera.position)
        if (frame % 15) continue
        render(t, 0.5)
        camera.updateMatrixWorld()
        for (const { geometry: g } of scene.children)
          for (let k = 0; k < g.drawRange.count; k += 9) {
            v.fromBufferAttribute(g.attributes.position, k).project(camera)
            all++
            if (Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1) seen++
          }
      }
    })
    assert(seen / all > 0.8, `${place} from ${start} frames ${seen / all}`)
    console.log(place.padEnd(11), start.padEnd(9), Math.round((100 * seen) / all) + '% framed')
  }
}
console.log('92 named spots in nine places and the shared nine-shot director passed')
