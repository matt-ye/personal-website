import * as T from 'three'

// Drone by NateGazzard, CC BY 3.0. See drone-mesh.js for attribution.
// Every vertex stores signed XYZ in 1/50000 units followed by RGB8.
export function quadcopter(parts) {
  const craft = new T.Group()
  const material = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  parts.forEach(([count, encoded], part) => {
    const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))
    const view = new DataView(bytes.buffer)
    const xyz = new Float32Array(count * 3)
    const colors = new Uint8Array(count * 3)
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < 3; j++) {
        xyz[i * 3 + j] = view.getInt16(i * 9 + j * 2, true) / 50000
        // A cool rim tint keeps the carbon arms visible against the skyline.
        const c = bytes[i * 9 + 6 + j]
        colors[i * 3 + j] = Math.min(255, (c / 255) ** 1.75 * 310 + 4 + 3 * j)
      }
    }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.BufferAttribute(xyz, 3))
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3, true))
    geometry.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer, count * 9), 1))
    // Bake a soft key and edge light once, without adding lights to the city.
    geometry.computeVertexNormals()
    const normals = geometry.getAttribute('normal')
    for (let i = 0; i < count; i++) {
      const key = Math.max(
        0,
        normals.getY(i) * 0.7 - normals.getX(i) * 0.6 + normals.getZ(i) * 0.36,
      )
      const rim = Math.abs(normals.getX(i)) ** 4
      for (let j = 0; j < 3; j++) {
        const k = i * 3 + j
        colors[k] = Math.min(
          255,
          colors[k] * (0.72 + key * 0.64) + key * (6 + j * 2) + rim * (5 + j * 3),
        )
      }
    }
    const mesh = new T.Mesh(geometry, material)
    if (part > 0 && part < 5) {
      geometry.computeBoundingBox()
      geometry.boundingBox.getCenter(mesh.position)
      geometry.center()
    }
    craft.add(mesh)
  })
  craft.scale.setScalar(0.32)
  return craft
}

// Same ground triangle, hall roof cap and translation as district.js / taipei.js.
// The clear strip between the two central roof ribs is 2.4 units wide.
export function tradeRoof({ n, heights: h, step }) {
  const mid = (n - 1) / 2
  const u = mid - 134.7 / step,
    v = mid + 9.5 / step
  const a = u % 1,
    b = v % 1,
    k = Math.floor(v) * n + Math.floor(u)
  const base = h[k] * (1 - a) + h[k + 1] * (a - b) + h[k + n + 1] * b
  return new T.Vector3(-43 - 6.3, (base - h[mid * n + mid]) / 5 + 6.5 + 1.1 + 0.051, 1 - 6.4)
}
