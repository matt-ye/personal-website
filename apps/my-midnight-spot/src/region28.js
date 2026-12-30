import * as T from 'three'
import { random } from './taipei.js'

// V27 can use the same reverse camera without loading the extended dataset.
export async function prepare(data, views) {
  if (data.harbor) {
    views.skyline = ['亞灣煙火', 'Bay fireworks', [56, 62, -153], [0, 44, 40]]
    views.harborView = ['港灣天際線', 'Harbor skyline', [-369, 71, 242], [-200, 48, 470]]
    if (!data.extended) return
  }
  async function read(file) {
    const url = new URL(file, import.meta.url)
    return url.protocol === 'file:'
      ? JSON.parse(await (await import('node:fs/promises')).readFile(url, 'utf8'))
      : await fetch(url).then((r) => {
          if (!r.ok) throw Error(r.status)
          return r.json()
        })
  }
  const [geo, distant] = await Promise.all(
    data.extended ? [read('./skyline28.json'), read('./distant28.json')] : [read('./dream28.json')],
  )
  if (distant) geo.far = distant.towers
  data.area = geo
  if (data.extended) {
    const base = data.harbor
    base.replaced = base.buildings.findIndex(([, p]) =>
      p.some(([x, z]) => Math.abs(x + 257.9) < 0.2 && Math.abs(z - 333.2) < 0.2),
    )
    for (const name of ['land', 'parks', 'piers', 'roads', 'bridges']) base[name].push(...geo[name])
    const [{ build85 }, { buildTerminal }] = await Promise.all([
      import('./tower85.js'),
      import('./terminal28.js'),
    ])
    data.models = [build85, buildTerminal]
    Object.assign(views, {
      tower85: ['85 大樓', 'Sky Tower', [-248, 100, 499], [-57.62, 88, 677.63]],
      gate85: ['雙塔近景', 'Twin piers', [-102, 62, 634], [-57.62, 62, 677.63]],
      terminal: ['旅運中心', 'Terminal', [-406, 51, 309], [-239, 15, 398]],
      pier28: ['登船廊', 'Boarding deck', [-310, 24, 385], [-239, 15, 412]],
    })
  }
  if(data.dream32){
    data.dream=await read('./dream32.json')
    geo.far=(await read('./skyline37.json')).towers
    // Two mapped footprints are the canopies of the tram stop, modelled in dream32.js.
    geo.buildings=geo.buildings.filter(([,p])=>!(p[0][0]>-102&&p[0][0]<-97&&Math.abs(p[0][1]+27.3)<0.1))
    // 85 Sky Tower at its true bearing, shrunk like the rest of the far skyline.
    data.far85=(await import('./tower85.js')).build85
  }
  const project = (p) => p.map(([x, z]) => [5 * x, 5 * z])
  data.banks.push(...(geo.land ?? []).map((p) => [project(p)]))
  data.parks.push(...geo.parks.map(project))
  data.roads.push(...geo.roads.map(([w, p]) => [w, project(p)]))
  data.buildings = geo.buildings.map(([h, p]) => [h * 2, 0, project(p)])
}

// One mipmapped window atlas per scene keeps geometry independent of floor count.
function windows(material, rand) {
  const w = 256,
    h = 128,
    pixels = new Uint8Array(w * h * 4)
  const palette = [
    [255, 178, 92],
    [255, 205, 128],
    [255, 226, 170],
    [120, 190, 232],
  ]
  for (let y = 0; y < h; y += 4)
    for (let x = 0; x < w; x += 4) {
      const c = rand() < 0.2 ? palette[Math.floor(rand() * 4)] : [0, 0, 0]
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const n = ((y + j) * w + x + i) * 4
          if (i < 3 && j > 0 && j < 3) pixels.set(c, n)
          pixels[n + 3] = 255
        }
    }
  const atlas = new T.DataTexture(pixels, w, h)
  atlas.wrapS = atlas.wrapT = T.RepeatWrapping
  atlas.generateMipmaps = true
  atlas.minFilter = T.LinearMipmapLinearFilter
  atlas.magFilter = T.NearestFilter
  atlas.needsUpdate = true
  const amount = { value: 1 }
  material.map = atlas
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWindows = amount
    shader.fragmentShader =
      'uniform float uWindows;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        '',
      )
      .replace(
        '#include <color_fragment>',
        // Panes glow on their own. Adding them before the wall tint left them almost black.
        '#include <color_fragment>\ndiffuseColor.rgb += texture2D(map,vMapUv).rgb*uWindows;',
      )
  }
  return amount
}

function district(kit, geo, port) {
  const { batch, scene, mobile } = kit
  const shell = batch(),
    roofs = batch(),
    uv = [],
    rand = random(285)
  const ground = port ? 1 : 0
  const all = geo.buildings.slice()
  const outline = batch()
  if (geo.far) {
    // OSM center + recorded height; simplified plan beyond the flight boundary.
    for (const [x, z, h, half] of geo.far) {
      const w = half ?? 6 + rand() * 5,
        d = half ?? 5 + rand() * 5
      all.push([
        h,
        [
          [x - w, z - d],
          [x + w, z - d],
          [x + w, z + d],
          [x - w, z + d],
        ],
      ])
    }
  }
  for (const [height, p] of all) {
    const y = ground + (height || 3 + Math.pow(rand(), 2) * (port ? 18 : 14))
    const tint = new T.Color().setHSL(
      0.56 + rand() * 0.15,
      0.23 + rand() * 0.22,
      0.032 + rand() * 0.056,
    )
    const roof = tint.clone().multiplyScalar(1.48)
    const start = rand(),
      v = rand()
    for (let i = 0; i < p.length; i++) {
      const [x, z] = p[i],
        [a, b] = p[(i + 1) % p.length]
      const width = Math.hypot(a - x, b - z)
      if (width < 0.04) continue
      shell.face(
        [x, ground, z],
        [a, ground, b],
        [a, y, b],
        [x, y, z],
        tint.clone().multiplyScalar(0.65 + (0.45 * Math.abs(x - a)) / width),
      )
      if (y > 24 && width > 3) {
        const color = [0xfcc078, 0x90d0e8, 0xd1c5ef, 0xffddb9][Math.floor(start * 4)]
        const dx = ((b - z) * 0.1) / width,
          dz = ((x - a) * 0.1) / width
        for (const level of y > 50 ? [y, y - 2.2, y * 0.42] : [y]) {
          const h = level === y ? 0.56 : 0.29
          outline.face(
            [x + dx, level, z + dz],
            [a + dx, level, b + dz],
            [a + dx, level + h, b + dz],
            [x + dx, level + h, z + dz],
            color,
          )
        }
        if (y > 40 && i % 2 === 0) {
          outline.box(x, y * 0.61, z, 0.39, y * 0.39, 0.39, color)
        }
      }
      const u = start + width / 96,
        end = v + (y - ground) / 53
      uv.push(start, v, u, v, u, end, u, end, start, end, start, v)
    }
    const ring = p.map(([x, z]) => new T.Vector2(x, z))
    for (const f of T.ShapeUtils.triangulateShape(ring, [])) {
      roofs.tri(...f.map((i) => [p[i][0], y, p[i][1]]), roof)
    }
    if (y > 25) {
      const [x, z] = p[0]
      roofs.box(x, y, z, 0.45, 0.68, 0.45, 0xff5938)
    }
  }
  const walls = shell.mesh(),
    caps = roofs.mesh()
  walls.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const amount = windows(walls.material, rand)
  walls.userData.contact = caps.userData.contact = 'building'
  scene.add(walls, caps, outline.mesh())
  if (!port) {
    const streets = batch()
    for (const [w, p] of geo.roads) {
      for (let i = 1; i < p.length; i++) {
        const [x, z] = p[i - 1],
          [a, b] = p[i],
          d = Math.hypot(a - x, b - z)
        if (!d || Math.hypot(x, z) > (mobile ? 310 : 410)) continue
        const dx = (b - z) / d,
          dz = (x - a) / d
        function strip(width, y, color) {
          const j = (dx * width) / 2,
            k = (dz * width) / 2
          streets.face(
            [x + j, y, z + k],
            [a + j, y, b + k],
            [a - j, y, b - k],
            [x - j, y, z - k],
            color,
          )
        }
        strip(w, 0.035, 0x263145)
        // Side streets keep a sparse row of lamps, so blocks do not end in darkness.
        if (kit.lamps && w < 5)
          for (let t = 6; t < d; t += mobile ? 34 : 22) {
            const u = x + ((a - x) * t) / d + dx * w * 0.6,
              r = z + ((b - z) * t) / d + dz * w * 0.6
            if (Math.abs(u) < 84 && Math.abs(r) < 54) continue
            streets.box(u, 0, r, 0.11, 2.6, 0.11, 0x627286)
            streets.box(u, 2.6, r, 0.4, 0.17, 0.4, 0xffc071)
            kit.lamps.push([u, 0, r, 2.7])
          }
        if (w >= 5) {
          strip(0.1, 0.051, 0xb5895a)
          for (let t = 1; t < d; t += 14) {
            const u = x + ((a - x) * t) / d + dx * w * 0.53,
              r = z + ((b - z) * t) / d + dz * w * 0.53
            if (Math.abs(u) < 70 && Math.abs(r) < 45) continue
            streets.box(u, 0, r, 0.11, 3, 0.11, 0x627286)
            streets.box(u, 3, r, 0.44, 0.19, 0.44, 0xffc071)
            kit.lamps?.push([u, 0, r, 3.1])
          }
        }
      }
    }
    for (const p of geo.parks)
      for (const f of T.ShapeUtils.triangulateShape(
        p.map(([x, z]) => new T.Vector2(x, z)),
        [],
      ))
        streets.tri(...f.map((i) => [p[i][0], 0.02, p[i][1]]), new T.Color(0x193b35))
    scene.add(streets.mesh())
  }
  return (lit) => (amount.value = lit ? 0.62 : 0.002)
}

export function buildRegion(kit, data) {
  const g = data.area
  if (!g) return
  const lamps = district(kit, g, data.extended)
  if (data.extended) quay(kit)
  let skyline
  if (data.far85) {
    const tower = new T.Group()
    tower.position.set(-1.6, 0, -431)
    tower.scale.setScalar(431 / 987.4)
    kit.scene.add(tower)
    // V28 draws the tower in the Love Bay frame, 42.87 degrees from this one.
    skyline = data.far85({ ...kit, scene: tower, mobile: true }, { x: 0, z: 0, angle: 0.791 + 0.7482 })
    // Contacts read untransformed geometry, and this tower is out of flying range.
    for (const part of tower.children) delete part.userData.contact
  }
  const landmarks = (data.models ?? []).map((build, i) => {
    const [x, z, angle] = i === 0 ? g.tower : g.terminal
    const group = new T.Group()
    kit.scene.add(group)
    const update = build({ ...kit, scene: group }, { x, z, angle })
    if (i === 0) group.children[0].userData.contact = 'arch85'
    return { update, x, z, group }
  })
  const animate = (t, light, lit) => {
    lamps(lit)
    skyline?.(t, light, lit)
    for (const { update } of landmarks) update(t, light, lit)
  }
  animate.focus = (camera) => {
    for (const { group, x, z } of landmarks) {
      const range = Math.hypot(camera.position.x - x, camera.position.z - z)
      // The fine steelwork is separate from the solid shell and glazing.
      group.children[1].visible = range < (kit.mobile ? 330 : 560)
    }
  }
  return animate
}

// Bumpers, painted service lane, mooring bollards and pools of apron light.
function quay({ batch, scene, mobile, lamps }) {
  const pier = batch()
  for (let i = 0; i < 31; i++) {
    const z = 315 + i * 5
    pier.box(-269.3, 1, z, 1, 0.27, 4.98, 0x8391a3)
    pier.box(-270.5, 0.06, z, 1.08, 1.02, 1.65, 0x17202b)
    pier.box(-269, 1.24, z, 0.81, 0.4, 0.64, 0xcb933f)
    pier.box(-265, 1.08, z, 0.14, 0.03, 3, 0xf4db99)
    pier.box(-260, 1.08, z, 0.15, 0.03, 5, 0x99afc2)
    if (i % 3 === 0) {
      pier.box(-267.4, 1, z, 0.14, 3.95, 0.14, 0x508297)
      pier.box(-267.4, 4.95, z, 0.74, 0.18, 0.46, 0xffd796)
      lamps?.push([-267.4, 1, z, 4])
      for (let j = 0; j < 3; j++)
        pier.box(
          -267.4,
          1.06 + j * 0.013,
          z,
          4 - j,
          0.01,
          6 - j * 1.7,
          [0x454d5e, 0x635c5a, 0x8b7456][j],
        )
    }
  }
  for (let i = 0; i < 21; i++) {
    const x = -206 + (i % 2) * 8,
      z = 323 + i * 6.6
    pier.box(x, 1, z, 0.34, 3, 0.34, 0x665648)
    pier.box(x, 3.3, z, 2.8, 2.5, 2.8, 0x295751, 0.47)
  }
  // Planting and pavement around the two landmark entrances.
  for (const s of [-1, 1]) {
    for (let i = -6; i <= 6; i++) {
      const u = i * 5,
        v = s * 20
      const x = -57.62 + u * 0.703 + v * 0.711,
        z = 677.63 - u * 0.711 + v * 0.703
      if (Math.abs(i) < 2) continue
      pier.box(x, 1, z, 2.6, 0.22, 2.6, 0x435969)
      pier.box(x, 1.2, z, 0.22, 2.82, 0.22, 0x705339)
      pier.box(x, 3.15, z, 1.9, 1.88, 1.9, 0x2c6760, 0.6)
      pier.box(x, 1.32, z + 0.9, 0.47, 0.31, 0.47, 0xffd180)
    }
  }
  // Low, continuous land beyond the measured tile avoids a second false waterline.
  pier.box(465, -2, 1230, 1750, 2.6, 660, 0x1f2c3b)
  pier.box(1230, -2, 0, 660, 2.6, 1800, 0x1f2c3b)
  scene.add(pier.mesh())
}
