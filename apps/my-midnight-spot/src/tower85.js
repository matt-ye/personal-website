import * as T from 'three'

// OSM way 34170948. 2 m per unit. Twin wings join above floor 35.
// Roof and aerial follow TYLin's 348/378 m figures. Intermediate setbacks,
// facade ribs and light distribution are estimates from aerial photography.
export const site85 = { x: -57.62, z: 677.64, angle: 0.791 }

export function build85({ scene, batch, mobile }, { x, z, angle } = site85) {
  const body = batch(),
    trim = batch(),
    lit = batch(),
    aviation = batch()
  const warm = 0xffcf85,
    cold = 0x8fdae2,
    bronze = 0x8e7776,
    rib = 0x487481
  let seed = 8535
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296

  function slab(cx, y, top, width, depth, count, shade, crown = false) {
    const floor = (top - y) / count
    body.box(cx, y, 0, width, top - y, depth, shade)
    // Enclose the soffit too, so a fly-through sees the underside of the transfer floor.
    const w = width / 2,
      d = depth / 2
    body.face([cx - w, y, -d], [cx + w, y, -d], [cx + w, y, d], [cx - w, y, d], 0x233042)
    for (const sign of [-1, 1])
      for (const side of [false, true]) {
        const span = side ? d : w
        const p = (u, v, q) => (side ? [cx + sign * (w + q), v, u] : [cx + u, v, sign * (d + q)])
        const pane = (target, u, v, a, h, offset, color) =>
          target.face(
            p(u, v, offset),
            p(u + a, v, offset),
            p(u + a, v + h, offset),
            p(u, v + h, offset),
            color,
          )
        const columns = Math.max(4, Math.round((2 * span - 3) / (mobile ? 3.2 : 1.85)))
        const bay = (2 * span - 3) / columns
        for (let i = 0; i < count; i++) {
          const fy = y + i * floor
          pane(trim, -span + 1, fy + 0.06, 2 * span - 2, 0.18, 0.055, crown ? bronze : 0x405568)
          for (let j = 0; j < columns; j++) {
            const r = rand()
            if (r > (crown ? 0.18 : 0.27)) continue
            pane(
              lit,
              -span + 1.65 + j * bay,
              fy + floor * 0.32,
              bay - 0.25,
              floor * 0.45,
              0.08,
              new T.Color(r < 0.09 ? warm : r < 0.15 ? cold : 0xb0bbcc).multiplyScalar(
                0.36 + rand() * 0.58,
              ),
            )
          }
        }
        for (let j = 0; j <= columns; j++)
          pane(trim, -span + 1.46 + j * bay, y, 0.08, top - y, 0.11, 0x526677)
        for (const s of [-1, 1]) {
          pane(trim, s < 0 ? -span : span - 1.4, y, 1.4, top - y, 0.15, rib)
          pane(trim, s < 0 ? -span + 0.98 : span - 1.19, y, 0.2, top - y, 0.18, bronze)
        }
        pane(trim, -span, y + 0.31, 2 * span, 0.69, 0.2, bronze)
        pane(trim, -span, top - 0.68, 2 * span, 0.62, 0.21, bronze)
      }
  }
  slab(0, 1, 26, 71.2, 33.75, 13, 0x233a4c)
  for (const sign of [-1, 1]) {
    const cx = 22.3 * sign
    slab(cx, 26, 71, 24.8, 28.4, 22, 0x123145)
    slab(cx, 71, 97, 24.8, 28.4, 13, 0x234051, true)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        trim.box(cx + i * 11.3, 26, j * 13.2, 2.5, 74, 2.3, 0x264357)
        aviation.box(cx + i * 11.3, 100, j * 13.2, 0.46, 0.41, 0.46, 0xff3438)
      }
    for (const j of [-1, 1]) {
      trim.box(cx, 97, j * 10, 19, 1, 1, 0x7b7179)
      for (let i = -2; i <= 2; i++) trim.box(cx + i * 3.15, 97, j * 6, 2.65, 1.2, 4.3, 0x36475a)
    }
    // Recessed glass entrance and the illuminated canopy on each broad face.
    body.box(0, 1, sign * 17, 19, 7, 0.5, 0x162d44)
    for (let i = -4; i <= 4; i++) lit.box(i * 2, 1, sign * 17.32, 1.62, 4.8, 0.1, warm)
    body.box(0, 6.2, sign * 18, 21, 0.6, 3.4, 0x46566d)
    lit.box(0, 6.2, sign * 19.74, 21, 0.21, 0.1, 0xffdeab)
    for (const y of [26, 71, 96]) lit.box(cx, y, sign * 14.48, 19, 0.24, 0.11, 0xb68963)
  }
  // The central volume projects beyond the two wings on the harbor elevation.
  slab(0, 71, 113, 29.4, 32, 21, 0x1b3949)
  slab(0, 113, 141, 29.4, 32, 14, 0x253d52)
  slab(0, 141, 158, 29.4, 32, 8, 0x293747, true)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      trim.box(13.15 * i, 71, 14.65 * j, 3.7, 91, 3.43, 0x305469)
      trim.box(13.15 * i, 162, 14.65 * j, 3.7, 1.75, 3.43, bronze, 0.56)
      aviation.box(13.15 * i, 163.8, 14.65 * j, 0.62, 0.38, 0.62, 0xff3537)
    }
  body.box(0, 158, 0, 22.8, 4, 22.8, 0x344c5e)
  lit.box(0, 161.3, 0, 23.1, 0.56, 23.1, 0xffcc75)
  // Truncated teal pyramid with recessed horizontal glazing.
  for (let j = 0; j < 8; j++) {
    const w = 22.8 - j * 2.05
    body.box(0, 162 + j * 1.5, 0, w, 1.5, w, 0x497689, (w - 2.05) / w)
    trim.box(0, 162 + j * 1.5, 0, w + 0.12, 0.14, w + 0.12, 0x203850)
  }
  body.box(0, 174, 0, 6.4, 1, 6.4, 0x8997a5)
  body.box(0, 175, 0, 1.39, 14.55, 1.39, 0xc8d4db, 0.23)
  for (const y of [176, 179, 182, 185]) {
    const w = 5.4 - (y - 176) * 0.3
    trim.box(0, y, 0, w, 0.39, w, 0x9b9ca7)
  }
  aviation.box(0, 189.55, 0, 0.62, 0.45, 0.62, 0xff3434)

  // Bake the transform once. Contact queries use unindexed world-space triangles.
  function insert(part, solid = false) {
    const mesh = part.mesh()
    mesh.geometry.rotateY(angle).translate(x, 0, z)
    if (solid) mesh.userData.contact = 'building'
    scene.add(mesh)
    return mesh.material
  }
  const glass = insert(body, true),
    structure = insert(trim),
    windows = insert(lit),
    beacons = insert(aviation)
  return (t = 0, light = 0, on = true) => {
    glass.color.setRGB(0.78 + light * 0.85, 0.9 + light * 0.51, 1 + light * 0.21)
    structure.color.setScalar(0.87 + light * 0.51)
    windows.color.setScalar(on ? 1 : 0.02)
    beacons.color.setScalar(0.55 + 2.4 * Math.max(0, Math.cos(3.8 * t)) ** 12)
  }
}
