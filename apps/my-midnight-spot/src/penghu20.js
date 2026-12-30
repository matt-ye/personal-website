import { skyshow } from './skyshow21.js'
import * as T from 'three'
import { nightSky } from './atmosphere.js'
import { riverSurface } from './river17.js'
import { magong20 } from './magong20.js'
import { center, endpoints, temple, xiying20 } from './xiying20.js'
import { row } from './penghu-score.js'
export { chapters, penghuScore as score } from './penghu-score.js'

// East +X, south +Z, local origin on the central arch. Watch west over the sea.
const shrine = [temple[0] - center[0], 2.1, temple[1] - center[1]]
export const stage = { radius: 0.88, altitude: 0.42, focus: 0.31, from: 55, look: [-10, 0] }
export const views = {
  formation: ['燈光秀', 'Light show', [69, 12, -12], [-80, 56, 12]],
  hill: ['海上花火', 'Festival', [111, 16, -19], [-6, 17, 0]],
  street: ['觀音亭', 'Temple', [27, 10, 32], shrine],
  avenue: ['海堤步道', 'Seawall', [41, 5, -48], [2, 4, -7]],
  air: ['海灣空拍', 'Aerial', [77, 102, 76], [-5, 6, 0]],
  closeup: ['彩虹橋拱', 'Arches', [15, 2, 12], [0, 2, 0]],
  mirror: ['海面倒影', 'Reflections', [48, 4, -6], [0, 3.1, 0]],
  bridge: ['橋上望海', 'On deck', [1.9, 4.2, 9], [-6, 4.05, -16]],
  junction: ['馬公夜色', 'City', [181, 36, 62], [65, 8, 23]],
  north: ['北堤', 'North pier', [2, 8, -48], [0, 4, 1]],
  south: ['南堤', 'South pier', [8, 7, 36], [0, 4, 0]],
  ferry: ['海上回望', 'Offshore', [-117, 28, 94], [2, 12, 0]],
}

function fleet(scene, batch, mobile) {
  const boats = batch()
  // Seven low floating platforms in the arc of the show.
  for (const {
    at: [x, , z],
  } of row) {
    boats.box(x, -0.14, z, 1.26, 0.42, 2.65, 0x29354f, 0.9)
    boats.box(x, 0.28, z, 1.15, 0.045, 2.42, 0x606876)
    for (const sign of [-1, 1]) boats.box(x, 0.32, z + sign, 0.09, 0.15, 0.09, 0xff9f56)
  }
  const moorings = batch()
  for (let i = 0; i < (mobile ? 9 : 15); i++) {
    const x = -66 - ((i * 47) % 40),
      z = (i % 2 ? -1 : 1) * (8 + ((i * 29) % 87))
    const paint = [0xea8557, 0x72cbd3, 0xe8c76f][i % 3]
    const size = 0.78 + (i % 4) * 0.13
    const p = (u, y, v) => [x + size * (u * 0.83 + v * 0.56), y, z + size * (v * 0.83 - u * 0.56)]
    const hull = [
      [-1.65, -0.48],
      [0.66, -0.54],
      [1.72, 0],
      [0.66, 0.54],
      [-1.65, 0.48],
    ]
    for (let j = 0; j < hull.length; j++) {
      const [a, b] = hull[j],
        [c, d] = hull[(j + 1) % hull.length]
      moorings.face(p(a, -0.09, b), p(c, -0.09, d), p(c, 0.38, d), p(a, 0.38, b), paint)
      moorings.face(p(a, 0.38, b), p(c, 0.38, d), p(0, 0.38, 0), p(0, 0.38, 0), 0xe3ecf0)
    }
    const block = (u, y, v, w, h, l, tint) => {
      const ring = (Y) =>
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([a, b]) => p(u + (a * w) / 2, Y, v + (b * l) / 2))
      const bottom = ring(y),
        top = ring(y + h)
      for (let j = 0; j < 4; j++)
        moorings.face(bottom[j], bottom[(j + 1) % 4], top[(j + 1) % 4], top[j], tint)
      moorings.face(...top, tint)
    }
    block(-0.3, 0.38, 0, 1.6, 0.51, 0.76, 0x3b5364)
    block(-0.3, 0.61, 0, 1.56, 0.17, 0.79, 0xffcd80)
    block(-0.3, 0.89, 0, 1.73, 0.08, 0.9, 0xf1e8cc)
    block(0.18, 0.97, 0, 0.04, 0.71, 0.04, 0xc2cad4)
    block(0.18, 1.68, 0, 0.1, 0.1, 0.1, 0xff8251)
  }
  const anchored = boats.mesh(),
    boatsAtSea = moorings.mesh()
  anchored.userData.contact = 'bridge'
  scene.add(anchored, boatsAtSea)
  return (clock) => {
    boatsAtSea.position.y = 0.036 * Math.sin(clock * Math.PI * 0.875)
  }
}
export function create(scene, data, mobile, map, batch, legacy = false) {
  const sky = nightSky(scene, map)
  data.river = true
  data.penghu = true
  data.origin = center
  data.bridgeWays = [[endpoints[0], center, endpoints[1]].map(([x, z]) => [x * 5, z * 5])]
  const world = new T.Group()
  world.position.set(-center[0], 0, -center[1])
  scene.add(world)
  const city = magong20(world, data, batch, mobile, legacy)
  const bridge = xiying20(world, batch, mobile, legacy)
  const swarm = legacy ? null : skyshow(scene, mobile)
  const sea = riverSurface(scene, mobile, true)
  const bob = fleet(scene, batch, mobile)
  const update = (time, light, duration, clock, on, timecode, lit) => {
    sky(clock, on, data.sky)
    scene.fog.density *= 0.77
    city(time, light, lit)
    bridge(time, light, lit)
    swarm?.(timecode, data.swarm !== false)
    bob(clock)
    sea.update(clock)
  }
  update.water = sea
  return update
}
export function shot(camera, constrain, beat, style) {
  const b = Math.max(beat, 0),
    phrase = Math.floor(b / 8),
    u = (b % 8) / 8
  const kind =
    style === 'mix'
      ? ['orbit', 'fly', 'cut', 'orbit', 'fly', 'cut', 'fly', 'orbit'][phrase % 8]
      : style
  if (kind === 'fly') {
    if (phrase % 3 === 0) {
      // Slip through the centre arch, then rise after clearing the span.
      const rise = T.MathUtils.smoothstep(u, 0.62, 1)
      camera.position.set(16 - 31 * u, 1.38 + rise * 6, -1 + u * 2)
      camera.lookAt(camera.position.x - 14, 1.72 + rise * 17, camera.position.z - 0.6)
    } else if (phrase % 3 === 1) {
      camera.position.set(56 - 32 * u, 18 + 18 * u, -66 + 98 * u)
      camera.lookAt(-7, 10, 0)
    } else {
      camera.position.set(32 + 60 * u, 31 - 11 * u, 95 - 54 * u)
      camera.lookAt(-5, 15, 0)
    }
  } else if (kind === 'cut') {
    const [, , p, q] = views[['hill', 'mirror', 'air', 'south'][Math.floor(b / 2) % 4]]
    camera.position.set(...p).multiplyScalar(1 - 0.035 * (b % 2))
    camera.lookAt(...q)
  } else {
    const a = -0.73 + b * 0.075
    camera.position.set(Math.cos(a) * 122, 42 + 17 * Math.sin(b * 0.16), Math.sin(a) * 122)
    camera.lookAt(-10, 18, 0)
  }
  return kind
}
