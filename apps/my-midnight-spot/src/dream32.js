import * as T from 'three'

const honey = 0xffcb84,
  aqua = 0x62d8ff,
  rose = 0xff547b,
  white = 0xfff7dc
export function plaza({ batch, scene, beam, mobile, dream, lamps }, b) {
  const { box } = b
  const trim = batch()
  const ring = dream.mall
  // OSM footprint and plinth. Upper-storey setbacks are an interpretation.
  for (const [i, j, k] of T.ShapeUtils.triangulateShape(
    ring.map((p) => new T.Vector2(...p)),
    [],
  )) {
    const top = (n) => [ring[n][0], 2, ring[n][1]]
    b.tri(top(i), top(j), top(k), new T.Color(0x526177))
  }
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    b.face([x, 0, z], [u, 0, v], [u, 2, v], [x, 2, z], 0x39546c)
    beam(b, [x, 2, z], [u, 2, v], 0.2, honey)
  })
  // Terrace steps and illuminated pedestrian approaches.
  box(0, 0.02, 0, 166, 0.11, 105, 0x43475b)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const x = side * (6 + i * 6.4)
      box(x, 0.14, 39, 5.9, 0.08, 15, 0x55596b)
      box(x, 0.23, 43, 4.8, 0.08, 2.3, 0x203f45)
      box(x, 0.31, 43, 0.24, 2.8, 0.24, 0x513f39)
      box(x, 2.7, 43, 2.3, 2, 2.3, 0x30826d, 0.42)
      box(x, 0.22, 32, 3.8, 0.09, 0.18, honey)
    }
    for (let i = 0; i < 8; i++) box(side * 42 + i - 4, 0.23, -61, 0.52, 0.06, 6, 0xc3bbad)
  }
  // Stone wings, ribbon windows, recessed shopping arcade and rooftop plant.
  for (const [x, z, w, d, h] of [
    [7, 1, 111, 36, 24],
    [-62, -7, 32, 31, 18],
    [65, -5, 16, 29, 17],
  ]) {
    box(x, 2, z, w, h - 2, d, 0x927b76)
    for (let y = 3; y < h; y += 3) {
      box(x, y, z, w + 0.4, 1.7, d + 0.4, 0x273846)
      box(x, y + 1.72, z, w + 0.7, 0.16, d + 0.7, y < 6 ? honey : 0xbd9982)
      for (let a = x - w / 2 + 2; a < x + w / 2 - 1; a += 3) {
        if (mobile && y > 6 && a < 27 && a > -27) continue
        box(a, y, z + d / 2 + 0.27, 2.45, 1.42, 0.18, Math.sin(a * 11 + y) > 0 ? 0xe3a974 : 0x54667c)
      }
    }
    for (let a = x - w / 2 + 1; a < x + w / 2; a += 6) {
      for (const s of [-1, 1]) {
        box(a, 2, z + s * (d / 2 + 0.5), 1.2, h - 2, 1.2, 0xba9281)
        trim.box(a, 4, z + s * (d / 2 + 1.13), 0.16, h - 5, 0.16, honey)
      }
      if (Math.abs(a) > 14) box(a, h, z - 5, 4, 1.5, 6, 0x455066)
    }
    box(x, h, z, w + 0.8, 0.45, d + 0.8, 0x52617b)
    box(x, 4.6, z + d / 2 + 1, w, 0.36, 3.3, honey)
  }
  // Curved Blue Whale pavilion along Times Boulevard, with a luminous keel.
  const n = mobile ? 24 : 40
  function skin(i, v, s) {
    const u = i / n,
      arc = Math.sin(u * Math.PI)
    return [-33 + 66 * u + v * 3, v * (12 + arc * 9 + u * 4) + 2, -36 + s * (4 + arc * 3 + v * 3.1)]
  }
  for (let i = 0; i < n; i++) {
    const p = (v, s) => skin(i, v, s),
      q = (v, s) => skin(i + 1, v, s)
    b.face(p(1, -1), p(1, 1), q(1, 1), q(1, -1), 0x426484)
    for (const s of [-1, 1]) {
      for (let k = 0; k < 7; k++) {
        const lo = k / 7,
          hi = (k + 1) / 7
        b.face(
          p(lo, s),
          q(lo, s),
          q(hi, s),
          p(hi, s),
          [0x28618a, 0x306e93, 0x225176, 0x264e6e][(i + k * 3) % 4],
        )
        beam(b, p(lo, s), q(lo, s), 0.11, k === 1 ? honey : 0x75b7d0)
      }
      beam(b, p(0, s), p(1, s), 0.16, 0x89c7df)
      beam(trim, p(1, s), q(1, s), 0.44, aqua)
    }
  }
  // Along the boulevard the end panels close the last glass bays.
  for (const i of [0, n]) {
    const f = (v, s) => skin(i, v, s)
    b.face(f(0, -1), f(0, 1), f(1, 1), f(1, -1), 0x244666)
  }
  for (let i = -9; i <= 9; i++) {
    const x = i * 3
    box(x, 2, -45, 2.5, 2, 0.8, i % 3 ? honey : 0x5175ab)
    box(x, 4, -45, 3, 0.25, 3.1, 0xb3dfee)
    if (i % 2 === 0) box(x, 0, -47, 0.18, 4, 0.18, white)
  }
  for (const x of [-21, 21])
    for (const y of [6, 13]) {
      box(x, y, -23, 5, 2.3, 13, 0x5398b9)
      box(x, y + 2.3, -23, 5.3, 0.28, 13, honey)
    }
  for (const s of [-1, 1]) {
    box(s * 10, 24.4, 0, 3, 1, 12, 0x8994a4)
    beam(b, [s * 9, 25, 5], [s * 9, 25, -5], 0.55, white)
  }
  // South entrance, canopy trusses, glazed hotel-style corner and rooftop queue.
  box(0, 24, 0, 10, 1.15, 8, 0x2c3c53)
  for (let i = -5; i <= 5; i++) box(i * 2, 25, 5, 1.6, 1.4, 1, 0x387697)
  box(0, 26.4, 5, 22, 0.33, 2.8, honey)
  for (let i = -14; i <= 14; i++) {
    const x = i * 2,
      y = 7 + 9 * Math.cos(i * 0.103)
    box(x, 2, 20.7, 2, y, 3, 0x29567a)
    box(x, 2, 22.3, 0.14, y, 0.21, 0x7fc7e9)
    trim.box(x, 2 + y, 21, 2.1, 0.28, 3.5, aqua)
  }
  for (let j = 1; j < 6; j++) box(0, 2 + j * 2.45, 22.3, 57 - j * 4, 0.12, 0.25, 0x72aec7)
  box(0, 5.3, 23, 42, 0.45, 6, honey)
  for (let i = -6; i <= 6; i++) {
    box(i * 3, 2, 22.6, 2.7, 3, 0.4, i % 3 ? 0xffd9aa : 0x5687a1)
    box(i * 3, 0, 25.4, 0.28, 5.4, 0.28, 0xb1bfc9)
  }
  for (let i = 0; i < 6; i++) box(0, 0, 25 + i, 25, 2 - i * 0.32, 1.2, 0x64748a)
  // A single batched marquee in block lettering, readable from the wheel approach.
  const points = [
    [0, 2],
    [0, 0],
    [1, 0],
    [1, 1],
    [1, 2],
    [1, 2],
    [0, 2],
    [0, 1],
    [0.5, 1],
  ]
  const letters = {
    D: [0, 1, 2, 4, 0],
    R: [0, 1, 2, 3, 7, 4],
    E: [2, 1, 7, 3, 7, 0, 4],
    A: [0, 1, 2, 3, 7, 3, 4],
    M: [0, 1, 8, 2, 4],
    L: [1, 0, 4],
  }
  box(0, 18.45, 20, 24, 3.7, 1.4, 0x182d46)
  ;[...'DREAM MALL'].forEach((c, i) => {
    const path = letters[c]
    if (!path) return
    const p = (k) => [-10.6 + i * 2.2 + points[k][0] * 1.4, 21.35 - points[k][1] * 1.12, 20.82]
    for (let j = 1; j < path.length; j++) beam(b, p(path[j - 1]), p(path[j]), 0.24, white)
  })
  // Calibrated center lines. Street trees and luminaires are illustrative.
  for (const rails of [false, true])
    for (const path of rails ? dream.rail : dream.road) {
      for (let i = 1; i < path.length; i++) {
        const [x, z] = path[i - 1],
          [u, v] = path[i],
          d = Math.hypot(u - x, v - z)
        if (!d || d > 300 || Math.min(Math.hypot(x, z), Math.hypot(u, v)) > (mobile ? 160 : 235)) continue
        const point = (a, y, o) => [
          x + ((u - x) * a + (v - z) * o) / d,
          y,
          z + ((v - z) * a - (u - x) * o) / d,
        ]
        function strip(o, w, y, c) {
          b.face(point(0, y, o - w), point(d, y, o - w), point(d, y, o + w), point(0, y, o + w), c)
        }
        strip(0, rails ? 0.75 : 2.55, 0.21, rails ? 0x405759 : 0x272d42)
        if (rails) {
          for (const s of [-1, 1]) strip(0.36 * s, 0.06, 0.24, 0x90a0aa)
          continue
        }
        strip(2.35, 0.065, 0.23, 0xe4ac45)
        for (let j = 0; j < d - 2; j += 5)
          b.face(
            point(j, 0.24, -0.07),
            point(j + 2, 0.24, -0.07),
            point(j + 2, 0.24, 0.07),
            point(j, 0.24, 0.07),
            0xbbbdc6,
          )
        for (let j = 6; j < d; j += mobile ? 16 : 10) {
          const [a, , c] = point(j, 0, -3.5)
          box(a, 0, c, 0.13, 4.6, 0.13, 0x74869b)
          box(a, 4.6, c, 0.53, 0.32, 0.53, honey)
          lamps?.push([a, 0.2, c, 4.6])
          const [l, , m] = point(j + 2, 0, -4.9)
          box(l, 0, m, 0.36, 3, 0.36, 0x483f40)
          box(l, 2.1, m, 2.9, 2.4, 2.9, 0x24615a, 0.46)
        }
      }
    }
  // Dream Mall stop on the circular light rail, under its two mapped canopies.
  for (const [x, side] of [
    [-96.5, 1],
    [-100.1, -1],
  ]) {
    const z = -31.5,
      edge = x + side * 0.65
    box(edge, 0, z, 1.45, 0.52, 9.6, 0x8d96a6)
    box(edge - side * 0.66, 0.52, z, 0.13, 0.04, 9.6, 0xffd34f)
    for (let i = -2; i <= 2; i++) box(edge + side * 0.4, 0.5, z + i * 1.9, 0.16, 2.6, 0.16, 0xaeb9c6)
    box(x, 3.1, z, 2.7, 0.2, 8.6, 0xd4dde2)
    box(x, 3, z, 2.2, 0.09, 7.9, 0xfff0c4)
    box(edge + side * 0.4, 1, z, 0.1, 1.1, 5, 0x3f8f86)
    lamps?.push([x, 0.5, z - 2.4, 2.5], [x, 0.5, z + 2.4, 2.5])
  }
  const ribbons = trim.mesh()
  scene.add(ribbons)
  return ribbons
}

// A condensed bay display. Coordinates and cue times are artistic.
export function dreamScore(fx) {
  const row = Array.from({ length: 8 }, (_, i) => ({
    at: [(i - 3.5) * 17, 1, -96],
    yaw: i % 2 ? 0 : Math.PI,
  }))
  const colors = [aqua, honey, rose, white]
  function bloom(t, x, y, c, speed = 29) {
    const tip = [x, y, -96]
    fx.lift(t - 0.88, [x, 1, -96], tip, honey)
    fx.burst(t, tip, c, { count: 112, speed, glitter: c === white })
  }
  for (const [k, t] of [0, 2.85, 6, 9, 12.5, 16, 20, 24, 27.05].entries()) {
    fx.chase(t, row, colors, 0.095, k % 2 ? 'alternate' : 'inward')
    if (k === 2 || k === 7 || k === 8)
      row.forEach((p, i) => fx.fan(t + 0.22 + i * 0.055, p, k === 2 ? aqua : rose, i % 2 ? 1 : -1))
    for (const side of [-1, 1]) {
      const target = [side * 39, 72, -96]
      if (k === 4 || k === 3) {
        fx.lift(t + 0.16, [target[0], 1, -96], target, honey)
        if (k === 4) fx.rings(t + 1.04, target, colors)
        else fx.split(t + 1.04, target, rose, honey)
      } else bloom(t + 1.05 + side * 0.08, side * 46, 68, colors[(k + 1) % 4])
    }
    if (k === 6) fx.curtain(t + 0.55, [-64, 28, -96], [64, 28, -96], honey, 44)
    if (k === 8) {
      for (let i = -2; i <= 2; i++)
        bloom(28.6 + Math.abs(i) * 0.085, i * 34, 99 - 11 * Math.abs(i), i % 2 ? honey : white, 37)
    } else bloom(t + 1.53, 0, 92, colors[k % 4], 38)
  }
}
