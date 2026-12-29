import { Color } from 'three'

// One night for every place. Each model keeps its own colours, then its large
// surfaces settle onto the tones the Taipei scene was painted with.
export const night = {
  wall: 0x2c3454,
  green: 0x1d3e3f,
  // Relative luminance, linear: where surfaces start to compress, and the limit.
  knee: 0.03,
  limit: 0.095,
}
const wall = new Color(night.wall),
  green = new Color(night.green),
  luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b
const wallLuma = luma(wall.r, wall.g, wall.b),
  greenLuma = luma(green.r, green.g, green.b)
const ramp = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// area: scene units squared. Lamps, windows and trim are small, walls are large.
export function settle(r, g, b, area) {
  const amount = ramp(0.6, 5, area)
  const y = luma(r, g, b)
  if (!amount || y < 1e-5) return [r, g, b]
  const top = Math.max(r, g, b),
    chroma = (top - Math.min(r, g, b)) / top
  // Bright saturated faces are lights or landmark glass, whatever their size.
  const glow = ramp(0.35, 0.65, top) * ramp(0.35, 0.6, chroma)
  const k = amount * (1 - 0.8 * glow)
  const { knee, limit } = night
  const dim = y > knee ? knee + (limit - knee) * (1 - Math.exp((knee - y) / (limit - knee))) : y
  const leafy = g >= r && g >= b * 0.92
  const tone = leafy ? green : wall,
    level = dim / (leafy ? greenLuma : wallLuma)
  // Greys take most of the night tone, coloured materials keep most of their hue.
  const tint = leafy ? 0.72 : 0.62 - 0.4 * ramp(0.3, 0.75, chroma)
  const mix = (v, n) => v + (((v * dim) / y) * (1 - tint) + n * level * tint - v) * k
  return [mix(r, tone.r), mix(g, tone.g), mix(b, tone.b)]
}

export function unify(root) {
  root.traverse((obj) => {
    const { geometry, material } = obj
    if (!obj.isMesh || obj.isInstancedMesh || !material.isMeshBasicMaterial) return
    // Window atlases already carry their own night, so only plain surfaces settle.
    if (!material.vertexColors || material.map || material.transparent || geometry.index) return
    const p = geometry.attributes.position.array,
      color = geometry.attributes.color,
      c = color.array
    for (let i = 0; i < p.length; i += 9) {
      const ax = p[i + 3] - p[i],
        ay = p[i + 4] - p[i + 1],
        az = p[i + 5] - p[i + 2]
      const bx = p[i + 6] - p[i],
        by = p[i + 7] - p[i + 1],
        bz = p[i + 8] - p[i + 2]
      const area = Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) / 2
      for (let j = i; j < i + 9; j += 3) {
        const next = settle(c[j], c[j + 1], c[j + 2], area)
        c[j] = next[0]
        c[j + 1] = next[1]
        c[j + 2] = next[2]
      }
    }
    color.needsUpdate = true
  })
}
