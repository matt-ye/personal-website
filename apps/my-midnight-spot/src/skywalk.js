import * as T from 'three'

export function addRetail(data, podiums, skywalk) {
  // The footprint includes some outside arcades. Recess only the lower wall
  // where the elevated path follows it. Keep the source path coordinates intact.
  const limits = new Map([
    [239, [235, 233.8]],
    [1087, [256, 255.4]],
    [256, [250, 250.2]],
    [459, [274, 273.2]],
  ])
  for (const p of podiums) {
    if (!limits.has(p.index)) continue
    const [edge, wall] = limits.get(p.index)
    p.ring = p.ring.map(([x, z]) => [
      (p.index === 239 || p.index === 256 ? x >= edge : x <= edge) ? wall : x,
      z,
    ])
  }
  data.podiums = podiums
  data.skywalk = skywalk
  for (const p of podiums) {
    data.buildings[p.index] = [p.height, 3, p.ring]
    for (const part of p.parts) data.buildings.push([part.height, 4, part.ring, p.height])
  }
}

// Horizontal inputs and profile dimensions in metres. Only convert at the mesh boundary.
export function skywalks(scene, data, level, batch, glass, mobile) {
  const decks = batch(),
    trim = batch(),
    shops = batch(),
    windows = batch()
  function frame([x, z], [x1, z1], base, end = base) {
    const length = Math.hypot(x1 - x, z1 - z)
    if (length < 0.12) return
    const dx = (x1 - x) / length,
      dz = (z1 - z) / length
    const at = (s, b, h) => [
      (x + dx * s - dz * b) / 5,
      (base + ((end - base) * s) / length + h) / 5,
      (z + dz * s + dx * b) / 5,
    ]
    const side = (mesh, b, y, h, color, a = 0, c = length) =>
      mesh.face(at(a, b, y), at(c, b, y), at(c, b, y + h), at(a, b, y + h), color)
    const flat = (mesh, b, w, y, color, a = 0, c = length) =>
      mesh.face(at(a, b, y), at(c, b, y), at(c, b + w, y), at(a, b + w, y), color)
    return { length, at, side, flat }
  }

  for (const { id, path, height, width, covered } of data.skywalk) {
    const w = width / 2
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i]
      const f = frame(a, b, height + 5 * level(...a), height + 5 * level(...b))
      if (!f) continue
      const { flat, side, length, at } = f
      const start = -0.47,
        end = length + 0.47
      flat(decks, -w, width, 0, 0xb79c81, start, end)
      flat(decks, -w, width, -0.68, 0x343f52, start, end)
      // Cap unresolved landings instead of inferring an entrance or a stair.
      const capStart = id === 136814879 && i === 1
      const capEnd = (id === 1339401648 || id === 1339835152) && i === path.length - 1
      if (capStart || capEnd) {
        const s = capStart ? start : end
        decks.face(at(s, -w, -0.68), at(s, w, -0.68), at(s, w, 1.17), at(s, -w, 1.17), 0x557985)
      }
      const bays = Math.max(1, Math.round(length / (covered ? 4.6 : 3.3)))
      for (const sign of [-1, 1]) {
        const edge = w * sign
        side(decks, edge, -0.68, 0.69, 0x687389, start, end)
        side(decks, edge, -0.3, 0.16, 0xffc875, start, end)
        side(decks, edge, 0.04, 1.04, 0x346173, start, end)
        side(trim, edge + sign * 0.016, 0.14, 0.07, 0x608697, start, end)
        side(trim, edge + sign * 0.016, 0.87, 0.11, 0x719eae, start, end)
        side(trim, edge + sign * 0.016, 1.12, 0.045, 0xffedbc, start, end)
        side(decks, edge, 1.08, 0.13, 0xa9c7c9, start, end)
        for (let j = 0; j < bays; j++) {
          const s = (length * j) / bays
          if (!mobile) {
            const mid = s + (length / bays) * 0.5
            side(trim, edge + sign * 0.028, 0.03, 1.09, 0x97b0ac, mid, mid + 0.07)
          }
          side(trim, edge + sign * 0.045, 0, covered ? 3.45 : 1.23, 0xaab5ba, s, s + 0.145)
        }
        if (covered) {
          side(decks, edge, 3.23, 0.19, 0xffdf9d, start, end)
          side(decks, edge, 3.42, 0.24, 0x50627c, start, end)
        }
      }
      if (covered) {
        flat(decks, -w, width, 3.66, 0x52788b, start, end)
        flat(trim, -w * 0.48, w * 0.96, 3.68, 0x77a3ac, start, end)
        flat(trim, -w, width, 3.22, 0x404967, start, end)
        for (let j = 0; j < bays; j++) {
          const a = (length * j) / bays
          if (data.lanes && id === 1339401653) {
            const endBay = a + length / bays
            for (const sign of [-1, 1]) {
              const edge = sign * (w - 0.14)
              side(trim, edge, 0, 3.22, 0x95a8b5, a, a + 0.13)
              side(trim, edge, 0.94, 0.07, 0xffdc97, a, endBay)
              side(trim, edge, 0.05, 0.16, 0x293a53, a, endBay)
              flat(trim, sign * (w - 0.47), sign * 0.27, 0.018, 0x75656a, a, endBay)
              flat(trim, sign * (w - 0.52), sign * 0.06, 0.021, 0xffd69c, a, endBay)
              flat(trim, sign * (w - 0.42), sign * 0.36, 3.14, 0x283854, a, endBay)
            }
            flat(trim, -w, width, 3.12, 0x27334e, a, a + 0.14)
            for (let j = 0; j < 4; j++) {
              const p = a + (j * length) / bays / 4
              flat(trim, -w, width, 0.012, 0x87746b, p, p + 0.034)
            }
            for (let j = -1; j <= 1; j++) flat(trim, j * 1.14, 0.031, 0.013, 0x87746b, a, endBay)
          }
          flat(trim, -0.18, 0.36, 3.19, 0xffdea6, a + 0.16, a + length / bays - 0.16)
        }
        for (let j = 0; j < bays; j++)
          flat(trim, -w, width, 3.7, 0x96b0bd, (length * j) / bays, (length * j) / bays + 0.14)
      }
      // A support is added only for longer spans. Locations are illustrative.
      if (length > 21 && height < 9) {
        for (const s of [2, length - 2]) {
          const [x, y, z] = at(s, 0, -0.65)
          const bottom = level(x * 5, z * 5)
          decks.box(x, bottom, z, 0.24, y - bottom, 0.24, 0x67727c, 0.88)
          decks.box(x, y - 0.19, z, 0.43, 0.19, 0.43, 0x78899c)
        }
      }
    }
  }

  // Shallow retail bays project out from the existing footprint. A continuous
  // cornice and recessed shop windows articulate the transition to the upper floors.
  for (const { ring, height, index } of data.podiums) {
    const base = 5 * level(...ring[0])
    const h = Math.min(height, data.buildings[index][0] - 0.18)
    const palette = [0x536179, 0x765951, 0x716760, 0x465872]
    let area = 0
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i],
        [u, v] = ring[(i + 1) % ring.length]
      area += x * v - z * u
    }
    const sign = area > 0 ? -1 : 1
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length]
      const f = frame(a, b, base)
      if (!f) continue
      const { side, flat, length } = f
      const edge = 0.56 * sign
      side(shops, edge, -1.5, h + 1.5, palette[index % 4])
      flat(shops, 0, sign * 1.15, h, 0x8c909a)
      side(shops, sign * 1.15, h - 0.65, 0.65, 0x46536b)
      side(shops, sign * 1.15, h - 0.27, 0.14, 0xffcf8b)
      if (length < 2) continue
      const bays = Math.max(1, Math.round(length / (mobile ? 6 : 4.3)))
      const step = length / bays
      for (let floor = 0; floor < 3 && floor * 5 + 3.8 < h; floor++) {
        const y = 0.36 + floor * 5
        side(shops, edge * 1.04, y, 3.65, 0x163045)
        for (let j = 0; j < bays; j++) {
          const s = j * step
          const lit = (j * 17 + index + floor * 5) % 11
          if (lit > 2)
            side(
              windows,
              edge * 1.09,
              y + 0.18,
              3.16,
              lit < 7 ? 0xe1aa6a : 0x6995a4,
              s + 0.25,
              s + step - 0.25,
            )
          if (!mobile) side(trim, edge * 1.13, y, 3.68, 0xa19e96, s + step * 0.48, s + step * 0.52)
        }
        flat(shops, edge, sign * 1.05, y + 3.96, 0x63687a)
        side(shops, sign * 1.61, y + 3.7, 0.26, 0x9e8e71)
      }
    }
  }
  // Door surrounds at intersections of the mapped paths with the mall fronts.
  for (const [x, z, sign, upper] of [
    [233.8, -344.7, 1, true],
    [255.4, -344.4, -1, true],
    [250.2, -525.5, 1, false],
    [273.2, -523.3, -1, false],
    [250.2, -429.4, 1, false],
    [273.2, -434, -1, false],
  ]) {
    const y = level(x, z)
    for (const floor of upper ? [6.5, 11.5] : [6.5]) {
      const at = (u, v, h) => [(x + sign * u) / 5, y + (floor + h) / 5, (z + v) / 5]
      const panel = (u, a, b, l, r, c) =>
        shops.face(at(u, a, l), at(u, b, l), at(u, b, r), at(u, a, r), c)
      panel(0.86, -2.02, 2.02, 0, 3.2, 0x152937)
      for (let k = -2; k < 2; k++) panel(0.88, k + 0.045, k + 0.955, 0.2, 2.64, 0x698c9c)
      panel(0.92, -2, 2, 2.81, 3.04, 0xffdb93)
      decks.face(at(0, -2, 0), at(2.3, -2, 0), at(2.3, 2, 0), at(0, 2, 0), 0xb5a68c)
    }
  }
  // Wayfinding panels are illustrations; the labels identify each side of a crossing.
  const atlas = document.createElement('canvas')
  atlas.width = 1024
  atlas.height = 128
  const ctx = atlas.getContext('2d')
  const labels = ['A9', 'A11', 'A8', '松高']
  const pos = [],
    uv = []
  for (const [i, text] of labels.entries()) {
    const x = i * 256
    ctx.fillStyle = i % 2 ? '#115666' : '#943646'
    ctx.fillRect(x, 0, 256, 128)
    ctx.fillStyle = '#fff4cb'
    ctx.fillRect(x, 6, 256, 3)
    ctx.fillRect(x, 119, 256, 3)
    ctx.textAlign = 'center'
    ctx.font = 'bold 72px system-ui'
    ctx.fillText(text, x + 128, 90)
  }
  for (const [x, z, left, right, h] of [
    [245, -344.7, 1, 0, 11.5],
    [262.4, -524.4, 3, 2, 6.5],
  ]) {
    const y = level(x, z) * 5 + h
    for (const [sign, index] of [
      [1, left],
      [-1, right],
    ]) {
      const middle = x + sign * 5.7
      const p = (u, v) => [(middle + 1.5 - 3 * u) / 5, (y + 1.47 + 1.5 * v) / 5, (z - 2.55) / 5]
      for (const [u, v] of [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 1],
        [1, 0],
        [0, 0],
      ]) {
        pos.push(...p(u, v))
        uv.push((index + u * 0.98 + 0.01) / 4, v)
      }
      trim.box(middle / 5, (y + 2.92) / 5, (z - 2.22) / 5, 0.62, 0.04, 0.19, 0x596273)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const texture = new T.CanvasTexture(atlas)
  texture.colorSpace = T.SRGBColorSpace
  const signs = new T.Mesh(geometry, new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide }))
  // Inlaid paving and low planters along the two pedestrian streets.
  for (const [x, start, end] of [
    [244.6, -371, -235],
    [261.6, -535, -415],
  ]) {
    for (let z = start; z < end; z += 4) {
      const f = frame([x, z], [x, z + 4], level(x, z) * 5, level(x, z + 4) * 5)
      f.flat(trim, -9, 18, 0.56, 0x434357)
      f.flat(trim, -9, 18, 0.61, 0x797376, 0, 0.14)
      for (const sign of [-1, 1]) {
        f.flat(trim, sign * 5, 0.13, 0.64, 0xe0ae70)
        f.flat(trim, sign * 3, 0.24, 0.62, 0x777180)
        if ((z - start) % 12 === 0 && z >= -359) {
          const [u, y, v] = f.at(1, sign * 6.2, 0.61)
          trim.box(u, y, v, 0.32, 0.11, 0.74, 0x97806c)
          trim.box(u, y + 0.11, v, 0.28, 0.13, 0.68, 0x23684f, 0.83)
        }
      }
    }
  }

  const shell = shops.mesh(),
    detail = trim.mesh(),
    panes = windows.mesh()
  glass.coat(shell, true)
  glass.windows.push(panes.material)
  const bridge = decks.mesh()
  for (const part of [bridge, shell, detail]) part.userData.contact = 'bridge'
  scene.add(shell, bridge)
  const lod = new T.LOD()
  lod.position.set(50, 0, -65)
  const group = new T.Group()
  group.position.copy(lod.position).negate()
  group.add(detail, panes, signs)
  lod.addLevel(group, 0)
  lod.addLevel(new T.Group(), mobile ? 135 : 210, 0.1)
  scene.add(lod)
}
