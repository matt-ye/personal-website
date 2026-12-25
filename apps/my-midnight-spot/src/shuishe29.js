import * as T from 'three'

export function town({ scene, batch, beam, mobile }, g, ground) {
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
  g.buildings.forEach(([height, r], i) => {
    const levels = r.map((p) => ground(...p))
    const h = height || 3 + ((i * 17) % 7)
    const base = Math.max(...levels),
      roof = base + h,
      bottom = Math.min(...levels) - 0.3
    const paint = [0x757483, 0x857669, 0x425365, 0x60737c][i % 4]
    cap(b, r, roof, 0x596578)
    const far = Math.hypot(...r[0]) > 210
    const dir = Math.sign(T.ShapeUtils.area(r.map((p) => new T.Vector2(...p))))
    r.forEach(([x, z], j) => {
      const [u, v] = r[(j + 1) % r.length],
        l = Math.hypot(u - x, v - z)
      if (l < 0.03) return
      const p = (a, y) => [x + (u - x) * a, y, z + (v - z) * a]
      b.face(
        p(0, bottom),
        p(1, bottom),
        p(1, roof),
        p(0, roof),
        new T.Color(height ? 0x978879 : paint).multiplyScalar(0.72 + (0.28 * dir * (u - x)) / l),
      )
      if (l < 1.25 || (far && mobile)) return
      const columns = Math.max(1, Math.floor(l / (mobile ? 2.6 : 1.95)))

      const window = (a, y) => {
        const q = p(a, y)
        q[0] += (dir * 0.04 * (v - z)) / l
        q[2] -= (dir * 0.04 * (u - x)) / l
        return q
      }
      for (let y = base + 0.52; y < roof - 0.84; y += far ? 3.4 : 1.7) {
        for (let k = 0; k < columns; k++) {
          const a = (k + 0.09) / columns,
            c = (k + 0.88) / columns
          const light = Math.floor(29 * y + 17 * i + k * 7 + j * 3 + y * k * 3.47) % 13
          b.face(
            window(a, y),
            window(c, y),
            window(c, y + 0.82),
            window(a, y + 0.82),
            light < 6 ? 0x203147 : light < 9 ? 0x80634e : light < 11 ? 0xffc07b : 0xffefc3,
          )
        }
        if (height && !far) beam(b, p(0, y - 0.12), p(1, y - 0.12), 0.17, 0x8f999c)
      }
      if (!far) beam(b, p(0, roof), p(1, roof), 0.14, height ? 0xffcd83 : 0x939596)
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
          beam(batch, lift(start, 1.48), lift(end, 1.48), 0.095, 0xffd189)
          beam(batch, lift(start, 1.7), lift(end, 1.7), 0.17, 0x389ec0)
        }
        const lift = ([x, y, z]) => [x, y + 1.72, z]
        batch.face(...[a, c, d, e].map(lift), k % 3 ? 0xd7e5e6 : 0x77c6d3)
      }
    }
  }
  for (const [w, r] of g.roads) strip(roads, w, r, null, false)
  for (const [w, r, ref] of g.walkways) strip(deck, w, r, ref, true)
  for (const r of g.piers) cap(deck, r, 0.5, 0xb09273)
  add(b, 'building')
  add(deck, 'bridge')
  add(roads)
}
