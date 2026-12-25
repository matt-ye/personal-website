import { lighting, spaced } from './street-furniture.js'
import * as T from 'three'

// Street colours and speeds are illustrative. The strips follow the OSM centrelines.
function traffic(scene, data, level, rand, mobile) {
  const vertices = [],
    flow = [],
    indices = []
  const limit = mobile ? 950 : 1450
  for (const [rank, path] of data.roads) {
    if (rank < 2) continue
    const widths = [0, 3, 5, 7, 9]
    // Whole 91 m trail periods per show keep every lane continuous at wrap.
    const cycles = rank + 1 + Math.floor(rand() * 2)
    const phase = rand() * 95
    let distance = 0
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1]
      const dx = path[i][0] - x,
        dz = path[i][1] - z
      const len = Math.hypot(dx, dz)
      if (len < 0.2) continue
      if (Math.hypot(x + dx * 0.5, z + dz * 0.5) > limit) {
        distance += len
        continue
      }
      const steps = Math.ceil(len / 22)
      for (const side of [-1, 1]) {
        for (let j = 0; j <= steps; j++) {
          const t = j / steps
          const k = vertices.length / 3
          for (const edge of [-1, 1]) {
            const offset = side * widths[rank] * 0.55 + edge * 2
            const u = x + dx * t - (dz * offset) / len,
              v = z + dz * t + (dx * offset) / len
            vertices.push(u / 5, level(u, v) + 0.34, v / 5)
            flow.push((distance + len * t) * side + phase + side * 19, edge, cycles)
          }
          if (j) {
            const pair =
              side > 0 ? [k - 2, k - 1, k, k, k - 1, k + 1] : [k - 2, k, k - 1, k, k + 1, k - 1]
            indices.push(...pair)
          }
        }
      }
      distance += len
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('flow', new T.Float32BufferAttribute(flow, 3))
  geometry.setIndex(indices)
  const clock = { value: 0 }
  const material = new T.ShaderMaterial({
    uniforms: { clock },
    vertexShader: `
      attribute vec3 flow;
      varying vec3 lane;
      void main() {
        lane = flow;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform float clock;
      varying vec3 lane;
      void main() {
        float d = mod(clock * lane.z * 91. - lane.x, 91.);
        float trail = 1. - smoothstep(0., 46., d);
        float head = 1. - smoothstep(0., 5., d);
        float core = 1. - smoothstep(.09, .84, abs(lane.y));
        vec3 tint = gl_FrontFacing ? vec3(1., .116, .047) : vec3(.72, .87, 1.);
        gl_FragColor = vec4(tint * (.96 * trail + head) * core, 1.);
      }`,
    side: T.DoubleSide,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  material.forceSinglePass = true
  scene.add(new T.Mesh(geometry, material))
  return (t, duration) => {
    clock.value = (Math.max(0, t) % duration) / duration
  }
}

export function landscape(scene, data, level, batch, rand, mobile) {
  // One shared faceted crown. Trunks are merged in a separate static mesh.
  const crown = mobile ? new T.OctahedronGeometry(1, 0) : new T.IcosahedronGeometry(1, 0)
  const colors = []
  const normals = crown.attributes.normal
  for (let i = 0; i < normals.count; i++) {
    const shade = 0.68 + 0.55 * normals.getY(i) - 0.23 * normals.getX(i)
    colors.push(shade, shade, shade)
  }
  crown.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  lighting(scene, data.lamps, level, batch, mobile, !!data.skywalk)
  const street = spaced(data.trees, mobile ? 1150 : 3150, mobile ? 16 : 9)
  const capacity = street.length + (mobile ? 650 : 1450)
  const trees = new T.InstancedMesh(
    crown,
    new T.MeshBasicMaterial({ vertexColors: true }),
    capacity,
  )
  const trunks = batch()
  const transform = new T.Object3D()
  let count = 0
  function plant(x, z, radius, street, metres) {
    if (count >= capacity) return
    const y = level(x, z)
    const height = street ? metres * 0.072 : radius * (0.83 + rand() * 0.54)
    const base = street ? y + metres * 0.081 : y - 0.18
    if (street && (!mobile || count < 450)) {
      const u = x / 5,
        v = z / 5,
        top = base + height * 0.6
      trunks.face(
        [u - 0.065, y, v],
        [u + 0.065, y, v],
        [u + 0.065, top, v],
        [u - 0.065, top, v],
        0x382e39,
      )
      trunks.face(
        [u, y, v - 0.065],
        [u, y, v + 0.065],
        [u, top, v + 0.065],
        [u, top, v - 0.065],
        0x382e39,
      )
    }
    transform.position.set(x / 5, base + height * 0.65, z / 5)
    transform.rotation.set(0.24 * Math.sin(x), rand() * Math.PI, 0.31 * Math.cos(z))
    transform.scale.set(radius, height, radius * 0.94)
    transform.updateMatrix()
    trees.setMatrixAt(count, transform.matrix)
    const color = street
      ? new T.Color([0x277764, 0x49805b, 0x33684e, 0x458477][count % 4])
      : new T.Color(0x115148)
    trees.setColorAt(count++, color.multiplyScalar(0.54 + rand() * 0.8))
  }

  // Exclude nearby streets, including cross streets. Grid cells are 4 metres wide.
  const blocked = new Set()
  const cell = (x, z) => Math.round(x / 4) + Math.round(z / 4) * 2048

  for (const [rank, path] of data.roads) {
    const width = [0, 3, 5, 7, 9][rank]
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        dx = path[i][0] - x,
        dz = path[i][1] - z
      const len = Math.hypot(dx, dz)
      if (len < 0.2 || Math.hypot(x + dx * 0.5, z + dz * 0.5) > 1850) continue
      for (let j = 0; j <= Math.ceil(len / 3); j++) {
        const t = j / Math.ceil(len / 3)
        for (let n = -width; n <= width; n += 2)
          blocked.add(cell(x + dx * t - (dz * n) / len, z + dz * t + (dx * n) / len))
      }
    }
  }
  for (const [x, z, h, r] of street) {
    blocked.add(cell(x, z))
    // Trim the illustrated canopy around the elevated pedestrian corridor.
    const arcade = data.skywalk && x > 229 && x < 278 && z < -218 && z > -552
    if (arcade && (Math.abs(z + 344.5) < 11 || Math.abs(z + 524) < 7)) continue
    plant(x, z, arcade ? Math.min(r, 2.15) / 5 : r / 5, true, arcade ? Math.min(h, 9) : h)
  }
  // Scatter groups on the elevated southeastern slope. Positions are art direction,
  // not a survey of individual trees. Use the actual elevation field for every crown.
  for (let i = 0; i < 900 && count < capacity; i++) {
    const x = 460 + rand() * 1140,
      z = 230 + rand() * 1060
    if (level(x, z) < 8) continue
    for (let j = 0; j < 10; j++) {
      const u = x + rand() * 78 - 39,
        v = z + rand() * 78 - 39
      if (level(u, v) < 6 || blocked.has(cell(u, v))) continue
      blocked.add(cell(u, v))
      plant(u, v, 1.4 + rand() * 1.85, false)
    }
  }
  trees.count = count
  scene.add(trees)
  scene.add(trunks.mesh())
  if (!data.lanes) return traffic(scene, data, level, rand, mobile)
}
