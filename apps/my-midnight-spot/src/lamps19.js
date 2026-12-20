import * as T from 'three'
import sites from './lamps19.json' with { type: 'json' }
import { ground } from './terrain18.js'

// Shared radial falloff for lens glints and diffuse pavement light.
function falloff(core) {
  const bytes = new Uint8Array(64 * 64 * 4)
  for (let i = 0; i < bytes.length / 4; i++) {
    const r = Math.hypot((i % 64) - 31.5, (i >> 6) - 31.5) / 32
    const a = Math.max(0, 1 - r * r) ** 3
    bytes.set([255, 255, 255, 255 * a * (core ? 0.16 + 0.84 * Math.exp(-10 * r * r) : 1)], i * 4)
  }
  const map = new T.DataTexture(bytes, 64, 64)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export function lamps19(scene, data, batch, mobile) {
  const pole = batch()
  pole.box(0, 0, 0, 0.039, 1, 0.039, 0x87949b, 0.55)
  pole.box(0.12, 0.96, 0, 0.26, 0.018, 0.022, 0xa7a499)
  if (!mobile) {
    pole.box(0, 0, 0, 0.083, 0.13, 0.083, 0x464951, 0.69)
    pole.box(0.25, 0.955, 0, 0.16, 0.038, 0.082, 0x777774, 0.73)
  }
  pole.box(0.25, 0.941, 0, 0.133, 0.018, 0.07, 0xffe6b2)
  const model = pole.mesh()
  const limit = mobile ? 400 : 1000
  const posts = new T.InstancedMesh(model.geometry, model.material, limit)
  posts.frustumCulled = false
  posts.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const transforms = new Float32Array(sites.length * 16)
  const transform = new T.Object3D()
  const dots = [],
    colors = [],
    vertices = [],
    uv = [],
    indices = []
  const n = mobile ? 1 : 2
  sites.forEach(([east, south, height, watts, bearing, kind, clearance], i) => {
    const x = east / 5,
      z = south / 5,
      y = ground(x, z)
    const angle = (bearing * Math.PI) / 180
    const arm = Math.min(1, height / 6)
    transform.position.set(x, y, z)
    transform.rotation.y = -angle
    transform.scale.set(arm, height / 5 + 0.04, 1)
    transform.updateMatrix()
    transform.matrix.toArray(transforms, i * 16)
    const dx = Math.cos(angle),
      dz = Math.sin(angle)
    dots.push(x + dx * arm * 0.25, y + transform.scale.y * 0.94, z + dz * arm * 0.25)
    const tint = new T.Color(kind >= 2 ? 0xffd392 : 0xffb76a)
    tint.multiplyScalar(0.74 + Math.min(watts || 65, 150) / 260)
    colors.push(tint.r, tint.g, tint.b)

    // Keep the entire patch on land. Sample terrain again at every corner.
    const offset = Math.min(0.56, clearance / 15)
    const radius = Math.min(1.7, 0.55 + height * 0.115, (clearance / 5 - offset) / Math.SQRT2)
    if (radius < 0.16) return
    for (let v = 0; v <= n; v++) {
      for (let u = 0; u <= n; u++) {
        const a = x + dx * offset + radius * ((2 * u) / n - 1)
        const b = z + dz * offset + radius * ((2 * v) / n - 1)
        const k = vertices.length / 3
        vertices.push(a, ground(a, b) + 0.06 + kind * 0.009, b)
        uv.push(u / n, v / n)
        if (v && u) indices.push(k - n - 2, k - 1, k, k - n - 2, k, k - n - 1)
      }
    }
  })
  const glow = { transparent: true, depthWrite: false, blending: T.AdditiveBlending }
  const bulbs = new T.BufferGeometry()
  bulbs.setAttribute('position', new T.Float32BufferAttribute(dots, 3))
  bulbs.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const pools = new T.BufferGeometry()
  pools.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  pools.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  pools.setIndex(indices)
  const lampMaterial = new T.PointsMaterial({
    ...glow,
    map: falloff(true),
    vertexColors: true,
    size: mobile ? 7 : 12,
    sizeAttenuation: false,
  })
  // Bright glints close to the eye, sub-pixel lights across the river.
  lampMaterial.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      'gl_PointSize = size;',
      'gl_PointSize = mix( size, 1.55, smoothstep( 12., 160., -mvPosition.z ) );',
    )
  }
  scene.add(
    posts,
    new T.Points(bulbs, lampMaterial),
    new T.Mesh(
      pools,
      new T.MeshBasicMaterial({
        ...glow,
        map: falloff(false),
        color: 0xff9e45,
        opacity: 0.40,
      }),
    ),
  )
  // Bucket horizontal distances in 10 m bands. The river camera shares the same XZ.
  const heads = new Int32Array(1024)
  const next = new Int32Array(sites.length)
  const matrix = new T.Matrix4()
  let lastX = Infinity,
    lastZ = Infinity
  return (camera) => {
    const x = camera.position.x + data.origin[0]
    const z = camera.position.z + data.origin[1]
    if ((lastX - x) ** 2 + (lastZ - z) ** 2 < 16) return
    lastX = x
    lastZ = z
    heads.fill(-1)
    for (let i = 0; i < sites.length; i++) {
      const dx = transforms[i * 16 + 12] - x
      const dz = transforms[i * 16 + 14] - z
      const band = Math.min(heads.length - 1, Math.floor(Math.sqrt(dx * dx + dz * dz) / 2))
      next[i] = heads[band]
      heads[band] = i
    }
    let count = 0
    for (let b = 0; b < heads.length && count < limit; b++) {
      for (let i = heads[b]; i >= 0 && count < limit; i = next[i]) {
        posts.setMatrixAt(count++, matrix.fromArray(transforms, i * 16))
      }
    }
    posts.count = count
    posts.instanceMatrix.needsUpdate = true
  }
}
