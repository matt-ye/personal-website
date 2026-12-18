import * as T from 'three'

// The square faces are aligned with the launch positions used by the show.
export function tower(scene, batch, mobile) {
  const shell = batch()
  const lights = batch()
  let seed = 1901
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const sides = [
    (x, y, d) => [x, y, d],
    (x, y, d) => [d, y, -x],
    (x, y, d) => [-x, y, -d],
    (x, y, d) => [-d, y, x],
  ]
  const steel = 0x719199
  const nickel = 0xabbcb7
  const brass = 0xc0a571
  const teal = 0x164453
  const glass = 0x0b293a

  // Rings are in the local plane of a facade or the horizontal roof.
  function ring(point, radius, width, color, steps) {
    const p = (i, r) => {
      const angle = (i * 2 * Math.PI) / steps
      return point(Math.cos(angle) * r, Math.sin(angle) * r)
    }
    for (let i = 0; i < steps; i++) {
      shell.face(
        p(i, radius),
        p(i + 1, radius),
        p(i + 1, radius - width),
        p(i, radius - width),
        color,
      )
    }
  }

  function section(y, h, bottom, top, rows, podium = false) {
    const radius = (t) => bottom + (top - bottom) * t
    const cols = mobile ? 16 : 24
    const pitch = 1 / rows
    sides.forEach((side, sideIndex) => {
      const gain = [0.95, 0.58, 0.7, 1.13][sideIndex]
      const pt = (s, t, inset = 0) => side(s * radius(t), y + t * h, radius(t) + inset)
      const panel = (s, end, t, last, inset, color, target = shell) => {
        target.face(
          pt(s, t, inset),
          pt(end, t, inset),
          pt(end, last, inset),
          pt(s, last, inset),
          color,
        )
      }
      // Blue-green panes with darker mechanical bays and groups of lit offices.
      for (let row = 0; row < rows; row++) {
        const t = row * pitch
        const tone = new T.Color(row % 3 ? teal : 0x143845).multiplyScalar(gain * (0.68 + t * 0.34))
        panel(-1, 1, t, t + pitch, 0, tone)
        panel(-1, 1, t, t + 0.24 * pitch, 0.012, glass)
        panel(-1, 1, t + 0.22 * pitch, t + 0.3 * pitch, 0.025, 0x60808b)
        const occupancy = rand() < 0.28 ? 0.03 : 0.46
        const temp = rand() < 0.48 ? 0xf1ce94 : 0xb1dced
        for (let col = 0; col < cols; col++) {
          if (rand() > occupancy) continue
          const color = new T.Color(temp).multiplyScalar(0.24 + 0.61 * rand())
          panel(
            ((col + 0.1) * 2) / cols - 1,
            ((col + 0.9) * 2) / cols - 1,
            t + 0.4 * pitch,
            t + 0.87 * pitch,
            0.038,
            color,
            lights,
          )
        }
      }
      for (let col = 1; col < cols; col++) {
        const s = (col * 2) / cols - 1
        const main = col % (cols / 4) === 0
        panel(s - 0.005, s + 0.005, 0, 1, 0.046, main ? nickel : 0x446573)
      }
      for (const sign of [-1, 1]) {
        panel(0.92 * sign, sign, 0, 1, 0.06, 0x274755)
        panel(0.93 * sign, 0.954 * sign, 0, 1, 0.07, steel)
        panel(0.982 * sign, sign, 0, 1, 0.08, 0x98b4b3)
        // Small turned-up tips on the corners of each terrace.
        shell.face(
          pt(0.89 * sign, 0.973, 0.14),
          pt(sign, 0.945, 0.14),
          pt(sign * 1.035, 1 + 0.27 / h, 0.14),
          pt(0.98 * sign, 1 + 0.27 / h, 0.14),
          nickel,
        )
      }
      if (podium) {
        // Circular medallion at the transition into the bamboo sections.
        ring((x, z) => side(x, y + h - 1 + z, top + 0.62), 1.78, 0.32, brass, 24)
        ring((x, z) => side(x, y + h - 1 + z, top + 0.63), 1.42, 1.42, glass, 24)
        ring((x, z) => side(x, y + h - 1 + z, top + 0.64), 1.14, 0.1, nickel, 20)
      } else {
        for (const sign of [-1, 1]) {
          ring(
            (x, z) => side(x + sign * 0.3, y + h - 0.42 + z, top + 0.27),
            0.34,
            0.15,
            brass,
            mobile ? 6 : 10,
          )
        }
        shell.tri(
          side(-0.38, y + h - 0.48, top + 0.28),
          side(0.38, y + h - 0.48, top + 0.28),
          side(0, y + h - 1.06, top + 0.28),
          new T.Color(brass),
        )
      }
    })
    // Recessed dark band under a double-lipped metal ledge.
    const w = 2 * top
    shell.box(0, y + h - 0.43, 0, w + 0.12, 0.27, w + 0.12, 0x202d3c)
    shell.box(0, y + h - 0.29, 0, w + 0.3, 0.07, w + 0.3, steel)
    shell.box(0, y + h - 0.12, 0, w + 0.35, 0.12, w + 0.35, 0x55707b)
    lights.box(0, y + h - 0.14, 0, w + 0.41, 0.055, w + 0.41, 0x8dd8ca)
  }
  section(0, 23, 7.6, 5.62, 23, true)
  for (let i = 0; i < 8; i++) section(23 + 7.4 * i, 7.4, 5.06, 6.12, 8)

  // Slender crown, observation decks, circular roof and tapered aerial.
  shell.box(0, 82.2, 0, 7.1, 0.55, 7.1, glass)
  shell.box(0, 82.75, 0, 5.7, 5.45, 5.7, teal, 0.82)
  for (let i = 0; i < 6; i++) {
    const w = 5.83 - i * 0.17
    lights.box(0, 82.8 + i * 0.9, 0, w, 0.18, w, i % 2 ? 0xdabd83 : 0x97dad5)
  }
  shell.box(0, 88.2, 0, 4.7, 1.5, 4.7, steel, 0.8)
  ring((x, z) => [x, 89.73, z], 2.04, 1.5, nickel, 24)
  shell.box(0, 89.7, 0, 1.52, 5.1, 1.52, 0x537383, 0.5)
  shell.box(0, 94.8, 0, 0.76, 6.1, 0.76, nickel, 0.35)
  for (let i = 0; i < 9; i++) {
    const w = 1.62 - i * 0.156
    lights.box(0, 90 + i * 1.15, 0, w, 0.11, w, 0xffdd9d)
  }
  lights.box(0, 100.88, 0, 0.39, 0.38, 0.39, 0xff4440)
  const body = shell.mesh()
  const lighting = lights.mesh()
  scene.add(body, lighting)
  return (light, on) => {
    lighting.visible = on
    body.material.color
      .setRGB(1 + 3.2 * light, 1 + 1.3 * light, 1 + 0.62 * light)
      .multiplyScalar(on ? 1 : 0.36 + 0.3 * light)
  }
}
