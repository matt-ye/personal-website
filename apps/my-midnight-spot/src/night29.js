import * as T from 'three'
import { random } from './taipei.js'

// One repeatable atlas. Each 24 px cell holds a room, including its recessed
// sill, curtain and frame. Hardware mipmaps keep distant windows stable.
export function facades(scene, batch, mobile) {
  const walls = batch(),
    uv = [],
    n = mobile ? 16 : 32,
    tile = 24,
    side = n * tile
  const pixels = new Uint8Array(side * side * 4),
    rng = random(803)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const warm = rng(),
        open = rng(),
        shade = 0.52 + 0.48 * rng()
      const room =
        warm < 0.51
          ? [21, 37, 54]
          : warm < 0.62
            ? [133, 183, 192]
            : warm < 0.83
              ? [255, 180, 94]
              : [255, 227, 171]
      for (let y = 0; y < tile; y++)
        for (let x = 0; x < tile; x++) {
          const k = ((j * tile + y) * side + i * tile + x) * 4
          const pane = y >= 6 && y <= 20 && x > 1 && x < 22
          const trim = x === 11 || y === 16
          const curtain = x < open * 10 || x > 22 - open * 5
          const light =
            (trim ? 0.23 : curtain ? 0.54 + 0.14 * Math.sin(x * 2) : 1) * shade * (0.61 + 0.029 * y)
          const concrete = y < 2 ? 43 : y === 21 ? 53 : y === 5 ? 177 : 121
          for (let c = 0; c < 3; c++)
            pixels[k + c] = pane ? Math.min(255, room[c] * light) : concrete
          pixels[k + 3] = 255
        }
    }
  const map = new T.DataTexture(pixels, side, side)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return {
    wall(p, base, roof, l, tint) {
      const u = Math.floor(rng() * n) / n,
        v = Math.floor(rng() * n) / n
      const w = Math.max(1, Math.round(l / 1.92)) / n,
        h = Math.max(1, Math.round((roof - base) / 1.64)) / n
      walls.face(p(0, base), p(1, base), p(1, roof), p(0, roof), tint)
      uv.push(u, v, u + w, v, u + w, v + h, u + w, v + h, u, v + h, u, v)
    },
    finish() {
      const m = walls.mesh()
      m.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      m.name = 'Shuishe windows'
      m.material.map = map
      m.userData.contact = 'building'
      scene.add(m)
    },
  }
}

// Bake a radial falloff into a single point sprite shared by all lamps.
export function lanterns(scene) {
  const pos = [],
    rgb = []
  return {
    add([x, y, z], color) {
      pos.push(x, y, z)
      new T.Color(color).toArray(rgb, rgb.length)
    },
    finish() {
      const pixels = new Uint8Array(32 * 32 * 4)
      for (let i = 0; i < 1024; i++) {
        const r = Math.hypot((i % 32) - 15.5, Math.floor(i / 32) - 15.5) / 16
        pixels.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - r) ** 3)], 4 * i)
      }
      const map = new T.DataTexture(pixels, 32, 32)
      map.magFilter = T.LinearFilter
      map.needsUpdate = true
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
      const mat = new T.PointsMaterial({
        map,
        size: 6.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.76,
        blending: T.AdditiveBlending,
        depthWrite: false,
      })
      scene.add(new T.Points(g, mat))
    },
  }
}
