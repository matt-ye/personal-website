import { facades, lanterns } from './night29.js'
import * as T from 'three'

export function town({ scene, batch, beam, mobile }, g, ground) {
  const hotel = facades(scene, batch, mobile),
    lamps = lanterns(scene)
  const b = batch(),
    deck = batch(),
    roads = batch()
  const add = (b, kind) => {
    const m = b.mesh()
    if (kind) m.userData.contact = kind
    scene.add(m)
  }
  function cap(batch, r, y, c) {
    const pts = r.map((p) => new T.Vector2(...p))
    const v = r.map(([x, z]) => [x, y, z])
    for (const [i, j, k] of T.ShapeUtils.triangulateShape(pts, []))
      batch.tri(v[i], v[j], v[k], new T.Color(c))
  }
  g.buildings.forEach(([height, r, name], i) => {
    const lalu = name === '涵碧樓',
      mast = name === '漢來日月行館',
      tower = name === '台灣真美日月潭會館'
    const levels = r.map((p) => ground(...p))
    const h = height || (lalu ? 10.5 : 3 + ((i * 17) % 7))
    const base = Math.max(...levels),
      roof = base + h,
      bottom = Math.min(...levels) - 0.3
    const paint = [0x505262, 0x726257, 0x344055, 0x4b555c][i % 4]
    cap(b, r, roof, lalu ? 0x252124 : 0x343d4b)
    if (mast) {
      const tip = [-118, roof + 12, 14]
      beam(b, [-120, roof, 14], tip, 0.61, 0xf3b84b)
      beam(b, [-119.7, roof, 14], tip, 0.15, 0xffefb6)
      for (const foot of [
        [-145, roof, 27],
        [-112, roof, 14],
        [-132, roof, 12],
      ])
        beam(b, foot, tip, 0.09, 0xeab469)
      lamps.add(tip, 0xffac4c)
    }
    if (tower) {
      b.box(6, roof, -91, 6, 1.2, 5, 0x46505a)
      b.box(6, roof + 1.2, -91, 6.2, 0.12, 5.2, 0xd5ae78)
      b.box(6, roof + 1.3, -91, 0.09, 2.4, 0.09, 0xb6c4ca)
      lamps.add([6, roof + 3.7, -91], 0xff5545)
    }
    const far = !lalu && Math.hypot(...r[0]) > 210
    const dir = Math.sign(T.ShapeUtils.area(r.map((p) => new T.Vector2(...p))))
    r.forEach(([x, z], j) => {
      const [u, v] = r[(j + 1) % r.length],
        l = Math.hypot(u - x, v - z)
      if (l < 0.03) return
      const p = (a, y) => [x + (u - x) * a, y, z + (v - z) * a]
      const factor = 0.72 + (0.24 * dir * (u - x)) / l
      if (!lalu && base - bottom > 1.3 && l > 2 && !far)
        hotel.wall(p, bottom, base, l, new T.Color(0x9a8875))
      else
        b.face(
          p(0, bottom),
          p(1, bottom),
          p(1, base),
          p(0, base),
          new T.Color(lalu ? 0x403936 : paint).multiplyScalar(0.58 * factor),
        )
      const tint = [0xb3def9, 0xffdbbf, 0xbcd6ff, 0xfff3e9][i % 4]
      hotel.wall(
        p,
        base,
        roof,
        l,
        new T.Color(lalu ? 0xffbc81 : mast ? 0xffdaa0 : height ? 0xffebcd : tint).multiplyScalar(
          factor,
        ),
      )
      if (far || l < 1.25) return
      // Project balconies and fabric awnings along the actual facade normal.
      function edge(t, y, d) {
        const q = p(t, y)
        q[0] += (dir * d * (v - z)) / l
        q[2] -= (dir * d * (u - x)) / l
        return q
      }
      if (lalu && l > 4) {
        // Two recessed garden terraces screen the retaining wall on steep banks.
        for (const [drop, d] of [
          [0.3, 1.48],
          [3.4, 2.3],
          [6.3, 2.88],
        ]) {
          const y = base - drop
          if (y < Math.min(levels[j], levels[(j + 1) % r.length])) continue
          b.face(p(0, y), p(1, y), edge(1, y, d), edge(0, y, d), drop === 0.3 ? 0x508484 : 0x304232)
          b.face(edge(0, y, d), edge(1, y, d), edge(1, y - 0.56, d), edge(0, y - 0.56, d), 0x654f3c)
          beam(b, edge(0, y, d), edge(1, y, d), 0.074, drop === 0.3 ? 0xffc17b : 0xa58a60)
          const shrubs = Math.ceil(l / (mobile ? 4 : 2.35))
          for (let k = 0; k < shrubs; k++) {
            const start = edge(k / shrubs, y, d - 0.24),
              end = edge((k + 1) / shrubs, y, d - 0.24)
            const top = edge((k + 0.52) / shrubs, y + 0.62 + Math.sin(k) * 0.19, d - 0.47)
            b.tri(start, end, top, new T.Color(k % 2 ? 0x37604a : 0x285540))
            b.tri(end, edge((k + 0.5) / shrubs, y, d - 1), top, new T.Color(0x1a402e))
          }
        }
      }
      if (lalu || mast || tower) {
        const deep = lalu ? 0.93 : 0.52
        b.face(p(0, roof), p(1, roof), edge(1, roof, deep), edge(0, roof, deep), 0x484451)
        beam(
          b,
          edge(0, roof, deep),
          edge(1, roof, deep),
          lalu ? 0.26 : 0.14,
          lalu ? 0x9d6441 : 0xffce83,
        )
        const spans = Math.ceil(l / (lalu ? (mobile ? 4.8 : 2.6) : tower ? 3.9 : 5))
        for (let j = 0; j < spans; j++) {
          const u = j / spans
          const wall = lalu ? 0.62 : 0.24
          b.face(
            edge(u, base, wall),
            edge(u, roof, wall),
            p(u, roof),
            p(u, base),
            lalu ? 0x56311c : 0x798291,
          )
          beam(
            b,
            edge(u, base, wall),
            edge(u, roof, wall),
            lalu ? 0.19 : 0.13,
            lalu ? 0xb67b53 : 0xbabcb0,
          )
        }
      }
      const floors = Math.max(1, Math.round(h / 1.64))
      if (l > 3 && (height || lalu || Math.hypot(x, z) < 90)) {
        for (let f = 1; f <= floors; f++) {
          const y = base + (f * h) / floors
          const depth = lalu ? 0.74 : f === floors ? 0.44 : height ? 0.32 : 0.18
          b.face(p(0, y), p(1, y), edge(1, y, depth), edge(0, y, depth), 0x546173)
          b.face(
            edge(0, y, depth),
            edge(1, y, depth),
            edge(1, y - 0.115, depth),
            edge(0, y - 0.115, depth),
            lalu ? 0xa26d47 : f === floors ? 0xe8b173 : 0x778290,
          )
          if (height && f < floors)
            b.face(
              edge(0, y, depth),
              edge(1, y, depth),
              edge(1, y + 0.39, depth),
              edge(0, y + 0.39, depth),
              0x283d50,
            )
        }
        if (height) beam(b, p(0, base), p(0, roof + 0.28), 0.24, 0xc4b299)
        if (l > 4) {
          const y = base + 1.46
          b.face(
            p(0.04, y),
            p(0.96, y),
            edge(0.96, y - 0.32, 0.83),
            edge(0.04, y - 0.32, 0.83),
            [0x8e483e, 0x337278, 0x39567a][i % 3],
          )
          beam(b, edge(0.05, y - 0.37, 0.79), edge(0.95, y - 0.37, 0.79), 0.085, 0xffcb84)
          lamps.add(edge(0.48, y - 0.4, 0.91), 0xffb966)
        }
      }
    })
  })
  function strip(batch, w, r, ref, water) {
    for (let j = 1; j < r.length; j++) {
      const [x, z] = r[j - 1],
        [u, v] = r[j],
        l = Math.hypot(u - x, v - z)
      if (!l) continue
      const n = Math.ceil(l / (water && ref ? 4 : 2.2))
      function p(i, s) {
        const a = x + ((u - x) * i) / n + (s * (v - z)) / l,
          c = z + ((v - z) * i) / n - (s * (u - x)) / l
        return [a, Math.max(water ? 0.53 : 0, ground(a, c) + 0.14), c]
      }
      for (let k = 0; k < n; k++) {
        const a = p(k, -w / 2),
          c = p(k, w / 2),
          d = p(k + 1, w / 2),
          e = p(k + 1, -w / 2)
        batch.face(a, c, d, e, water ? 0xa48569 : 0x536076)
        if (!water) {
          if (k % 7 === 0 && w > 2.4 && Math.hypot(...a) < 220) {
            lamps.add([a[0], a[1] + 2.82, a[2]], 0xffb252)
            batch.box(a[0], a[1], a[2], 0.09, 2.5, 0.09, 0x677989)
            batch.box(a[0], a[1] + 2.5, a[2], 0.33, 0.24, 0.33, 0xffd084)
          }
          continue
        }
        if (!ref) continue
        for (const [start, end] of [
          [a, e],
          [c, d],
        ]) {
          const lift = ([x, y, z], h) => [x, y + h, z]
          batch.face(start, end, lift(end, -0.49), lift(start, -0.49), 0x37667b)
          beam(batch, start, lift(start, 1.67), 0.085, 0xc2d3d6)
          beam(batch, lift(start, 1.48), lift(end, 1.48), 0.065, 0xffc580)
          if (k % 2 === 0) lamps.add(lift(start, 1.39), 0xffbb6b)
          beam(batch, lift(start, 1.7), lift(end, 1.7), 0.17, 0x389ec0)
        }
        const lift = ([x, y, z]) => [x, y + 1.72, z]
        const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 1.99, (p[2] + q[2]) / 2]
        const r0 = mid(a, c),
          r1 = mid(e, d)
        batch.face(lift(a), r0, r1, lift(e), 0x879faf)
        batch.face(lift(c), r0, r1, lift(d), 0x546c85)
        if (Math.hypot(...a) < 100) {
          beam(batch, lift(a), r0, 0.066, 0x3d8695)
          beam(batch, lift(c), r0, 0.066, 0x3d8695)
          if (k === 0 || k === n - 1) {
            const [start, end] = k === 0 ? [a, c] : [e, d]
            const down = ([x, y, z]) => [x, y - 0.49, z]
            batch.face(start, end, down(end), down(start), 0x385064)
            for (const q of [start, end]) batch.box(q[0], q[1], q[2], 0.21, 0.58, 0.21, 0xffb34f)
          }
        }
      }
    }
  }
  for (const [w, r] of g.roads) strip(roads, w, r, null, false)
  for (const [w, r, ref] of g.walkways) strip(deck, w, r, ref, true)
  for (const r of g.piers) cap(deck, r, 0.5, 0xb09273)
  // Short rail sections follow the waterline. Leave access to gangways.
  for (let i = 1; i < g.lake.length; i++) {
    const [x, z] = g.lake[i - 1],
      [u, v] = g.lake[i]
    if (Math.hypot(x, z) > 98) continue
    const count = Math.ceil(Math.hypot(u - x, v - z) / 3.5)
    const p = (k, y) => [x + ((u - x) * k) / count, y, z + ((v - z) * k) / count]
    for (let k = 0; k < count; k++) {
      const [ax, , az] = p(k, 0.5)
      const [mx, , mz] = p(k + 0.5, 0.5)
      deck.face(p(k, 0.01), p(k + 1, 0.01), p(k + 1, 0.52), p(k, 0.52), 0x485361)
      if (g.walkways.some(([, path]) => path.some(([a, c]) => Math.hypot(a - mx, c - mz) < 3.6)))
        continue
      beam(deck, p(k, 1.01), p(k + 1, 1.01), 0.067, 0xabbaaf)
      deck.box(ax, 0.5, az, 0.1, 0.52, 0.1, 0x899799)
      if (k % 3 === 0) {
        deck.box(ax, 0.51, az, 0.14, 1.62, 0.14, 0x293645)
        deck.box(ax, 2.13, az, 0.32, 0.4, 0.32, 0xffdda4)
        deck.box(ax, 2.53, az, 0.48, 0.09, 0.48, 0x344452)
        lamps.add(p(k, 2.35), 0xffc476)
      }
    }
  }
  hotel.finish()
  lamps.finish()
  add(b, 'building')
  add(deck, 'bridge')
  add(roads)
}
