// Bake a conservative height field once. Navigation only needs four samples.
export function flightBounds(data, grid) {
  const radius = 360,
    step = 2,
    half = radius / step + 2,
    size = 2 * half + 1
  const floor = new Float32Array(size * size)
  const { n, heights, step: pitch } = grid
  const center = (n - 1) / 2
  const datum = heights[center * n + center]
  const altitude = (i, j) => (heights[j * n + i] - datum) / 5
  const xOffset = 6.3,
    zOffset = 6.4
  // Cover both interpolation endpoints even for narrow footprints.
  function stamp(x0, z0, x1, z1, y) {
    const left = Math.max(0, half + Math.floor(x0 / step))
    const right = Math.min(size - 1, half + Math.ceil(x1 / step))
    const back = Math.max(0, half + Math.floor(z0 / step))
    const front = Math.min(size - 1, half + Math.ceil(z1 / step))
    for (let j = back; j <= front; j++)
      for (let i = left; i <= right; i++) {
        const k = j * size + i
        floor[k] = Math.max(floor[k], y)
      }
  }
  // Extend each terrain cell to include the crowns of nearby trees.
  for (let j = 0; j < n - 1; j++)
    for (let i = 0; i < n - 1; i++) {
      const x = ((i - center) * pitch) / 5 - xOffset,
        z = ((j - center) * pitch) / 5 - zOffset
      const top = Math.max(
        altitude(i, j),
        altitude(i + 1, j),
        altitude(i, j + 1),
        altitude(i + 1, j + 1),
      )
      stamp(x - 4, z - 4, x + pitch / 5 + 4, z + pitch / 5 + 4, top + 10)
    }
  // Use the highest adjacent terrain node for buildings on slopes.
  for (const [height, , ring] of data.buildings) {
    let x0 = Infinity,
      z0 = Infinity,
      x1 = -Infinity,
      z1 = -Infinity,
      base = -Infinity
    for (const [east, south] of ring) {
      const i = Math.floor(center + east / pitch),
        j = Math.floor(center + south / pitch)
      base = Math.max(
        base,
        altitude(i, j),
        altitude(i + 1, j),
        altitude(i, j + 1),
        altitude(i + 1, j + 1),
      )
      const x = east / 5 - xOffset,
        z = south / 5 - zOffset
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      z0 = Math.min(z0, z)
      z1 = Math.max(z1, z)
    }
    // Extra allowance for the exhibition hall and rooftop structures.
    const hall = ring[0][0] === -134.7 && ring[0][1] === 9.5
    stamp(x0 - 1, z0 - 1, x1 + 1, z1 + 1, base + (hall ? 6.5 : height / 5) + 4)
  }
  // Bound the grade entering a rooftop, avoiding an instantaneous ascent.
  for (const stride of [1, size]) {
    for (let j = 0; j < size; j++) {
      const start = stride === 1 ? j * size : j
      for (let i = 1; i < size; i++) {
        const k = start + i * stride
        floor[k] = Math.max(floor[k], floor[k - stride] - step * 1.55)
      }
      for (let i = size - 2; i >= 0; i--) {
        const k = start + i * stride
        floor[k] = Math.max(floor[k], floor[k + stride] - step * 1.55)
      }
    }
  }
  return function constrain(position) {
    const distance = Math.hypot(position.x, position.z)
    if (distance > radius) {
      position.x *= radius / distance
      position.z *= radius / distance
    }
    const x = position.x / step + half,
      z = position.z / step + half
    const i = Math.floor(x),
      j = Math.floor(z),
      k = j * size + i
    const a = x - i,
      b = z - j
    const low = (1 - a) * floor[k] + a * floor[k + 1]
    const high = (1 - a) * floor[k + size] + a * floor[k + size + 1]
    // 101 is custom geometry, excluded from the OSM building layer.
    const tower = 105 - 2.2 * Math.max(0, Math.min(distance, radius) - 11)
    position.y = Math.min(230, Math.max(position.y, tower, (1 - b) * low + b * high))
    return position
  }
}
