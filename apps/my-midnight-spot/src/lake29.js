import { lakeLight } from './lake-light.js'
import { terrain, forest } from './relief29.js'
import { fleet, loopPath } from './yacht29.js'
import { town } from './shuishe29.js'
export { score, chapters } from './lake-score29.js'

async function read(name) {
  const url = new URL(name + '.json', import.meta.url)
  if (url.protocol === 'file:')
    return JSON.parse(await (await import('node:fs/promises')).readFile(url, 'utf8'))
  return (await fetch(url)).json()
}
export async function prepare(data, views) {
  const [g, mesh] = await Promise.all(['lake29', 'relief29'].map(read))
  const path = (r) => r.map(([x, z]) => [x * 5, z * 5])
  Object.assign(data, terrain(mesh), {
    lake: g,
    roads: g.roads.map(([w, r]) => [w, path(r)]),
    buildings: g.buildings.map(([h, r]) => [h * 2, 0, path(r)]),
    parks: g.parks.map(path),
    bridgeWays: [path(loopPath(g))],
  })
  Object.assign(views, {
    boulevard: ['隔潭山色', 'Across the lake', [-175, 66, -24], [20, 37, 62]],
    north: ['涵碧半島', 'Hanbi Peninsula', [-100, 51, 207], [-143, 26, 42]],
    marina: ['水社浮台', 'Pontoons', [54, 13, 29], [19, 3, -28]],
    ferry: ['遊艇航線', 'Ferry', [85, 10, 57], [63, 1, 30]],
    south: ['拉魯島', 'Lalu Island', [-70, 38, 516], [-16, 4, 449]],
    mangrove: ['全潭鳥瞰', 'Entire lake', [480, 4860, 1430], [480, 0, 620]],
  })
}
export function build(kit, data) {
  const { lake, land, ground } = data
  kit.scene.add(land)
  town(kit, lake, ground)
  forest(kit, lake, ground)
  const tick = fleet(kit, lake)
  data.illumination = lakeLight(kit.scene, kit.mobile)
  return tick
}
