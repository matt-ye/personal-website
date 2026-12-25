import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Scene, Texture, PerspectiveCamera } from 'three'
import { create } from './src/tamsui17.js'
import { batch } from './src/taipei.js'
import { ground } from './src/terrain18.js'
import data from './src/tamsui.json' with { type: 'json' }
import lamps from './src/lamps19.json' with { type: 'json' }
import trees from './src/trees19.json' with { type: 'json' }

const key = (x, z) => Math.round(x * 50) + ',' + Math.round(z * 50)
function sites(rows, fields) {
  const points = new Map()
  for (const row of rows) {
    assert.equal(row.length, fields)
    assert(row.every(Number.isFinite))
    points.set(key(row[0] / 5, row[1] / 5), row)
  }
  assert.equal(points.size, rows.length)
  return points
}
const lights = sites(lamps, 7)
const vegetation = sites(trees, 3)
for (const [, , h, watts, angle, kind, clearance] of lamps) {
  assert(h >= 1 && h <= 16 && watts >= 0 && Math.abs(angle) <= 180)
  assert(Number.isInteger(kind) && kind >= 0 && kind <= 4 && clearance >= 0 && clearance <= 12)
}

function positions(mesh, source, seen) {
  const matrix = mesh.instanceMatrix.array
  for (let i = 0; i < mesh.count * 16; i += 16) {
    const x = matrix[i + 12],
      y = matrix[i + 13],
      z = matrix[i + 14]
    const id = key(x, z)
    assert(source.has(id) && !seen.has(id), id)
    assert(Math.abs(y - ground(x, z)) < 0.001 && matrix[i + 5] > 0)
    seen.add(id)
  }
}

function check(mobile) {
  const scene = new Scene()
  const state = { ...data }
  const update = create(scene, state, mobile, new Texture(), batch)
  const limit = mobile ? 400 : 1000
  const objects = []
  scene.traverseVisible((m) => objects.push(m))
  const forest = objects.filter((m) => m.name.startsWith('trees19-'))
  const posts = objects.find((m) => m.isInstancedMesh && m.count === limit)
  const bulbs = objects.find(
    (m) => m.isPoints && m.geometry.attributes.position.count === lamps.length,
  )
  const patches = lamps.filter((r) => r[6] >= 2).length
  const pools = objects.find(
    (m) => m.isMesh && m.geometry.index?.count === patches * (mobile ? 6 : 24),
  )
  assert(posts && bulbs && pools && forest.length === 6)
  assert(objects.some((m) => m.userData.contact === 'bridge'))
  const eye = new PerspectiveCamera()
  eye.position.set(-207, 25, -170)
  update.focusDetail(eye)
  function canopy() {
    const planted = new Set()
    for (const mesh of forest) positions(mesh, vegetation, planted)
    for (const [id, [, , kind]] of vegetation) if (kind === -1) assert(planted.has(id))
    return planted
  }
  let planted = canopy()

  const ends = [
    lamps.reduce((a, b) => (a[0] < b[0] ? a : b)),
    lamps.reduce((a, b) => (a[0] > b[0] ? a : b)),
  ]
  let previous
  for (const [east, south] of ends) {
    eye.position.set(east / 5 - state.origin[0], 5, south / 5 - state.origin[1])
    update.focusDetail(eye)
    const moved = canopy()
    assert.notDeepEqual(moved, planted)
    planted = moved
    const selected = new Set()
    positions(posts, lights, selected)
    assert.equal(selected.size, limit)
    assert(selected.has(key(east / 5, south / 5)))
    if (previous) assert(!selected.has(previous))
    previous = key(east / 5, south / 5)
    const near = [],
      far = []
    for (const [id, [x, z]] of lights) {
      ;(selected.has(id) ? near : far).push(Math.hypot(x - east, z - south))
    }
    assert(Math.max(...near) <= Math.min(...far) + 10.001)
    const version = posts.instanceMatrix.version
    eye.position.x += 1
    update.focusDetail(eye)
    assert.equal(posts.instanceMatrix.version, version)
  }

  let triangles = 0
  for (const m of [...forest, posts, bulbs, pools]) {
    const g = m.geometry
    assert(m.material.visible && m.material.opacity > 0 && g.drawRange.count > 0)
    for (const attr of [...Object.values(g.attributes), m.instanceMatrix, m.instanceColor]) {
      if (attr) assert(attr.array.every(Number.isFinite))
    }
    if (g.index) assert(g.index.array.every((i) => i < g.attributes.position.count))
    if (m.isMesh) triangles += ((g.index ?? g.attributes.position).count / 3) * (m.count ?? 1)
  }
  return { mobile, trees: planted.size, poles: posts.count, bulbs: lamps.length, triangles }
}

const html = readFileSync(new URL('./src/index.html', import.meta.url), 'utf8')
for (const token of ['lamps19.json', 'trees19.json', '123962', '125339', '燈位', '推估']) {
  assert(html.includes(token), token)
}
const desktop = check(false)
const phone = check(true)
assert(phone.trees < desktop.trees)
assert(phone.triangles < desktop.triangles)
console.table([desktop, phone])
