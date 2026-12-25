import { network, drive } from './traffic14.js'
import { schedules, sample } from './traffic13.js'
import * as T from 'three'

// Stagger arrivals so the lead car clears the Songzhi stop line after green.
export const arrival = 27

// One shared low-poly model. Local +X is forward. Only body paint varies.
export function fleet(scene, batch, level, segments, mobile, modern, v13) {
  const body = batch()
  body.box(0, 0, 0, 0.84, 0.132, 0.355, 0xeeeeee, 0.96)
  body.box(-0.025, 0.132, 0, 0.52, 0.118, 0.335, 0x253549, 0.76)
  body.box(-0.025, 0.25, 0, 0.402, 0.023, 0.261, 0xdddddd)
  for (const sign of [-1, 1]) {
    body.box(-0.05, 0.13, sign * 0.15, 0.025, 0.12, 0.038, 0x202433)
    body.box(0.412, 0.06, sign * 0.115, 0.026, 0.062, 0.093, 0xe6faff)
    body.box(-0.412, 0.06, sign * 0.115, 0.026, 0.062, 0.093, 0xff271a)
    for (const axle of [-0.266, 0.266])
      body.box(axle, -0.047, sign * 0.17, 0.137, 0.125, 0.044, 0x151828)
  }
  const { geometry, material } = body.mesh()
  const colors = geometry.attributes.color
  const mask = new Float32Array(colors.count)
  for (let i = 0; i < colors.count; i++) mask[i] = i < 30 || (i >= 60 && i < 90) ? 1 : 0
  geometry.setAttribute('paint', new T.BufferAttribute(mask, 1))
  const status = new T.InstancedBufferAttribute(new Float32Array((mobile ? 64 : 136) * 2), 2)
  geometry.setAttribute('status', status)
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute float paint; attribute vec2 status;\n' +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        `
      vColor.xyz = color.xyz * mix(vec3(1.),instanceColor.xyz,paint);
      if(position.x<-.39 && position.y>.055 && color.r>color.g*3.) {
        vColor.xyz*=status.x;
        if(status.y*position.z>0.) vColor.xyz=vec3(1.,.42,.02);
      }
    `,
      )
  }
  const cars = new T.InstancedMesh(geometry, material, mobile ? 64 : 136)
  cars.name = 'Lane vehicles'
  cars.frustumCulled = false
  cars.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(cars)
  const transform = new T.Object3D()
  const palette = [0xf4eee6, 0x678aaf, 0xfbc448, 0x9aabb9, 0xd16858, 0x404a69, 0xeaf7ff].map(
    (c) => new T.Color(c),
  )
  const runs = modern ? (v13 ? schedules(mobile) : network(mobile)).map((run) => ({ run })) : [],
    active = []
  // A single instanced pass for direction-aligned tail glows.
  let trails
  if (modern) {
    const plane = new T.PlaneGeometry(1, 1)
    plane.rotateX(-Math.PI / 2)
    plane.translate(-0.5, 0, 0)
    trails = new T.InstancedMesh(
      plane,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 st;void main(){float k=st.x*(1.-smoothstep(.02,.5,abs(st.y-.5)));gl_FragColor=vec4(1.,.09,.02,k*.6);}`,
      }),
      cars.instanceMatrix.count,
    )
    trails.frustumCulled = false
    scene.add(trails)
  }
  return (clock) => {
    let k = 0
    if (modern) {
      active.length = 0
      for (const car of runs) if ((v13 ? sample : drive)(car.run, clock * 32, car)) active.push(car)
      for (const car of active) {
        if (k >= cars.instanceMatrix.count) break
        const { x, z, angle, scale, speed, braking, blink, paint } = car
        transform.position.set(x / 5, level(x, z) + 0.239, z / 5)
        transform.rotation.y = angle
        transform.scale.setScalar(scale)
        transform.updateMatrix()
        cars.setMatrixAt(k, transform.matrix)
        cars.setColorAt(k, palette[paint])
        status.setXY(k, braking ? 3 : 0.27, Number(blink))
        transform.position.y -= 0.025
        transform.scale.set(scale * (0.42 + speed * 0.86), 1, scale * 0.46)
        transform.updateMatrix()
        trails.setMatrixAt(k++, transform.matrix)
      }
      trails.count = k
      trails.instanceMatrix.needsUpdate = true
      status.needsUpdate = true
    } else
      for (const { x, z, u, v, L, n, split, half, east, along } of segments) {
        const phase = (clock * 2 + (east ? 0 : 0.5)) % 1
        for (let lane = 0; lane < n; lane++) {
          const dir = lane < split ? -1 : 1
          const progress = dir * (phase * 154 - arrival - ((lane * 17) % 24)) - along
          positions: for (let d = ((progress % 154) + 154) % 154; d < L; d += 154) {
            if (k >= cars.instanceMatrix.count) break
            const offset = (((lane + 0.5) * 2) / n - 1) * half
            const a = x + u * d - v * offset,
              b = z + v * d + u * offset
            if (Math.hypot(a, b) > (mobile ? 225 : 365)) continue
            // Adjacent OSM ways may both own the same vehicle at a split.
            const matrices = cars.instanceMatrix.array
            for (let j = 0; j < k; j++) {
              const dx = matrices[j * 16 + 12] * 5 - a,
                dz = matrices[j * 16 + 14] * 5 - b
              if (dx * dx + dz * dz < 6.25) continue positions
            }
            transform.position.set(a / 5, level(a, b) + 0.239, b / 5)
            transform.rotation.y = Math.atan2(-v * dir, u * dir)
            transform.updateMatrix()
            status.setXY(k, 1, 0)
            cars.setMatrixAt(k, transform.matrix)
            cars.setColorAt(
              k++,
              palette[(lane + (east ? 0 : 3) + (dir < 0 ? 1 : 0)) % palette.length],
            )
          }
        }
      }
    cars.count = k
    cars.instanceMatrix.needsUpdate = true
    if (cars.instanceColor) cars.instanceColor.needsUpdate = true
  }
}
