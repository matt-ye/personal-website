import { ferries } from './ferry18.js'
import { road, start, end, spread } from './span18.js'
import { row } from './tamsui-score.js'
import * as T from 'three'
import { nightSky } from './atmosphere.js'
import { banks17 } from './banks17.js'
import { bridge17 } from './bridge17.js'
import { riverSurface } from './river17.js'
export { chapters, tamsuiScore, tamsuiScore as score } from './tamsui-score.js'

// Local east/south in 5 m units, with the main pylon at the origin.
export const stage = { radius: 1.34, altitude: 0.61, focus: 0.41, from: 22 }
export const views = {
  marina: ['遊艇泊區', 'Marina', [-108, 6.3, -152], [-94, 1.2, -169]],
  mangrove: ['挖子尾', 'Wetland', [-20, 21, 273], [-15, 5, 211]],
  boulevard: ['夜間街道', 'Night road', [25, 8, -175], [41, 1.5, -135]],
  north: ['淡水橋頭', 'North ramp', [13, 22, -107], [22, 1, -80]],
  south: ['八里橋頭', 'South ramp', [-100, 19, 177], [-73, 1, 173]],
  ferry: ['河上渡輪', 'Ferries', [-63, 6, 51], [-42, 2, 36]],
  hill: ['淡江大橋', 'Bridge', [-137, 25, -150], [0, 24, 0]],
  street: ['漁人碼頭', 'Wharf', [-207, 25, -170], [-122, 4, -163]],
  avenue: ['八里左岸', 'Bali', [-156, 21, 291], [-119, 10, 209]],
  air: ['河口空拍', 'Estuary', [-97, 191, -110], [0, 9, 0]],
  closeup: ['主塔', 'Pylon', [-51, 15, 43], [0, 21, 0]],
  mirror: ['水面倒影', 'Water', [-169, 4, -65], [0, 18, 0]],
  bridge: ['情人橋', 'Lovers', [-164, 9, -182], [-142, 4, -167]],
  junction: ['淡水右岸', 'Tamsui', [204, 29, -100], [120, 11, -59]],
}
// One transparent draw for the six moving light fans, also visible in the water pass.
function lights(scene) {
  const geometry = new T.BufferGeometry(),
    vertices = [],
    params = []
  for (const [
    i,
    {
      at: [x, , z],
    },
  ] of row.entries()) {
    for (let k = -1; k <= 1; k++) {
      for (const [u, v] of [
        [0, 0],
        [-1, 1],
        [1, 1],
      ]) {
        vertices.push(x, 0.55, z)
        params.push(u, v, k, i)
      }
    }
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('beam', new T.Float32BufferAttribute(params, 4))
  const clock = { value: 0 }
  const mesh = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      uniforms: { clock },
      vertexShader: `
 attribute vec4 beam;
 uniform float clock;
 varying vec2 p;
 void main(){
 p=beam.xy;
 float angle=.24*beam.z+.5*sin(clock*1.570796+beam.w*.75);
 vec3 d=vec3(.243*sin(angle),cos(angle),-.97*sin(angle));
 vec3 side=normalize(cross(d,cameraPosition-position)+vec3(.00001));
 gl_Position=projectionMatrix*viewMatrix*vec4(position+d*33.*p.y+side*1.1*p.x,1.);
 }`,
      fragmentShader: `
 varying vec2 p;
 void main(){
 float f=(1.-smoothstep(.0,1.,abs(p.x)/max(.001,p.y)))*pow(max(0.,1.-p.y),2.);
 gl_FragColor=vec4(.12,.8,1.,.32*f);
 }`,
    }),
  )
  mesh.frustumCulled = false
  mesh.material.forceSinglePass = true
  scene.add(mesh)
  return clock
}
export function create(scene, data, mobile, map, batch) {
  const sky = nightSky(scene, map)
  data.origin = [339.6, -277.7]
  data.river = true
  const world = new T.Group()
  world.position.set(-data.origin[0], 0, -data.origin[1])
  scene.add(world)
  const banks = banks17(world, data, batch, mobile)
  const bridge = bridge17(world, batch, mobile)
  const sail = ferries(scene, batch, mobile)
  data.bridgeWays = [-1, 1].map((side) =>
    Array.from({ length: end - start + 1 }, (_, i) => {
      const s = start + i,
        [x, , z] = road(s, 0, side * (spread(s) + 2.35))
      return [x * 5, z * 5]
    }),
  )
  const beams = lights(scene)
  const water = riverSurface(scene, mobile)
  const update = (time, light, duration, clock, on, timecode, lit) => {
    sky(clock, on, data.sky)
    scene.fog.density *= 0.84
    banks(time, light, lit)
    bridge(time, light, lit)
    beams.value = time
    sail(clock)
    water.update(clock)
  }
  update.focusDetail = banks.focusDetail
  update.water = water
  return update
}
export function shot(camera, constrain, beat, style) {
  const b = Math.max(0, beat),
    phrase = Math.floor(b / 8),
    u = (b % 8) / 8
  const type =
    style === 'mix'
      ? ['orbit', 'fly', 'cut', 'orbit', 'fly', 'cut', 'fly', 'orbit'][phrase % 8]
      : style
  if (type === 'fly') {
    if (phrase % 3 === 0) {
      camera.position.set(-49.6 + 75 * u, 2.2, 34.7 + 19 * u)
      camera.lookAt(camera.position.x + 18, 2.35, camera.position.z + 4.56)
    } else if (phrase % 3 === 1) {
      camera.position.set(-115 + 85 * u, 17 + 40 * u, -63 + 101 * u)
      camera.lookAt(0, 22, 0)
    } else {
      camera.position.set(-224 + 94 * u, 39 + 16 * u, -71 - 37 * u)
      camera.lookAt(-118, 8, -164)
    }
  } else if (type === 'cut') {
    const v = views[['hill', 'air', 'mirror', 'closeup'][Math.floor(b / 2) % 4]]
    camera.position.set(...v[2]).multiplyScalar(1 - 0.04 * (b % 2))
    camera.lookAt(...v[3])
  } else {
    const theta = -0.59 + b * 0.073
    camera.position.set(Math.sin(theta) * 218, 62 + 26 * Math.sin(b * 0.14), Math.cos(theta) * 218)
    camera.lookAt(0, 23, 0)
  }
  return type
}
