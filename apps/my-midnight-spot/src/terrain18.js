import { Color } from 'three'
import field from './terrain18.json' with { type: 'json' }
const { x, z, h, step } = field
export const floors = field.floors

// Each cell is two planar triangles. All scene geometry uses this same diagonal.
export function ground(east, south) {
  const i = (east - x) / step,
    j = (south - z) / step
  const a = Math.floor(i),
    b = Math.floor(j),
    u = i - a,
    v = j - b
  if (a < 0 || b < 0 || b + 1 >= h.length || a + 1 >= h[0].length) return 0.64
  const value =
    h[b][a] * (1 - Math.max(u, v)) +
    h[b + 1][a + 1] * Math.min(u, v) +
    (u > v ? h[b][a + 1] * (u - v) : h[b + 1][a] * (v - u))
  return 0.64 + value * 0.1
}

export function relief18(land) {
  const node = (i, j) => [x + step * i, 0.638 + 0.1 * h[j][i], z + step * j]
  for (let j = 0; j < h.length - 1; j++)
    for (let i = 0; i < h[j].length - 1; i++) {
      const a = node(i, j),
        b = node(i + 1, j),
        c = node(i + 1, j + 1),
        d = node(i, j + 1)
      if (Math.max(a[1], b[1], c[1], d[1]) < 0.64) continue
      const hillside = Math.max(a[1], b[1], c[1], d[1]) - Math.min(a[1], b[1], c[1], d[1]) > 1.4
      land.tri(a, b, c, new Color(hillside ? (a[1] > b[1] ? 0x1c343d : 0x18303b) : 0x172637))
      land.tri(a, c, d, new Color(hillside ? (c[1] > d[1] ? 0x243b44 : 0x1a323e) : 0x172637))
    }
}
