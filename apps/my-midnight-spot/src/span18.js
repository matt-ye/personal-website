// Station increases toward Bali. Units are five metres, before the scene translation.
// OSM endpoints match tamsui.json rows 801 / 1027 and 1013 / 1014 respectively.
export const start = -84
export const end = 195
export const spread = (s) => 0.46 + 2.12 * Math.exp(-(s * s) / 525)
const axes = [
  [360.42, -361.82, -0.86, 4.4],
  [365.38, -352.1, -1.26, 2.36],
  [267.1, -107.48, -87.7, 75.16],
  [265.74, -102.18, -52.74, 44.84],
].map(([x, z, u, v], i) => {
  const len = Math.hypot(u, v)
  u /= len
  v /= len
  // Overlap the road slightly at the abutment.
  const overlap = i < 2 ? -0.7 : 0.7
  return [x + overlap * u, z + overlap * v, u, v]
})
const norm = Math.hypot(0.243, 0.97)
const dx = -0.243 / norm,
  dz = 0.97 / norm
const ease = (t) => t * t * (3 - 2 * t)
export function road(s, y = 0, w = 0) {
  if (s >= -36 && s <= 102) return [339.6 + s * dx + w * dz, 5.75 + y, -277.7 + s * dz - w * dx]
  if (Math.abs(w) < spread(s)) {
    const left = road(s, y, -spread(s)),
      right = road(s, y, spread(s))
    return left.map((v, i) => v + (right[i] - v) * (0.5 + (0.5 * w) / spread(s)))
  }
  const north = s < 0,
    side = w < 0 ? -1 : 1
  const base = north ? -36 : 102,
    length = north ? start - base : end - base
  const t = (s - base) / length,
    f = ease(t)
  const [x, z, u, v] = axes[(north ? 0 : 2) + (side > 0 ? 1 : 0)]
  // Hermite blend between the surveyed approach tangents and the main span.
  const a = t * (1 - t) * (1 - t) * length,
    b = t * t * (t - 1) * length
  const off = (w - side * (spread(s) + 2.35)) * (1.42 / 2.35)
  const altitude = 0.718 + 5.032 * (1 - f)
  return [
    (1 - f) * (339.6 + base * dx + w * dz) + f * (x + off * v) + a * dx + b * u,
    y + altitude,
    (1 - f) * (-277.7 + base * dz - w * dx) + f * (z - off * u) + a * dz + b * v,
  ]
}

// Tamsui and Bali, in the direction of increasing station.
export const feeders = [
  [801, 1013],
  [1027, 1014],
]
