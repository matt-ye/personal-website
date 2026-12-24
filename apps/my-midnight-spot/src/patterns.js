// All paths are in scene units and seconds. A mount is {at:[x,y,z], yaw}.
export const travel = (age) => (1 - Math.exp(-1.25 * age)) * 0.8
export const fall = (age) => 5.1 * age * age
const turn = Math.PI * 2
export function patterns(emit) {
  function jet(
    time,
    mount,
    tint,
    { willow = false, offset = 0, width = 0.62, count = 14, sound = 'jet' } = {},
  ) {
    emit(
      time,
      tint,
      count,
      willow ? 2.85 : 1.32,
      willow ? 0.86 : 0.34,
      willow ? 0.3 : 0.13,
      (r) => {
        const a = mount.yaw + offset + (r() - 0.5) * width
        const speed = (willow ? 10 : 19) + r() * 14
        return [...mount.at, Math.cos(a) * speed, (willow ? 3 : 14) + r() * 13, Math.sin(a) * speed]
      },
      willow,
      willow ? 'willow' : sound,
    )
  }
  function fan(time, mount, tint, direction = 1) {
    for (let i = 0; i < 9; i++)
      jet(time + i * 0.074, mount, tint, {
        offset: direction * (i - 4) * 0.28,
        width: 0.09,
        count: 7,
        sound: 'fan',
      })
  }
  function rotate(time, levels, palette, interval = 0.09, reverse = false) {
    let step = 0
    for (const row of levels)
      for (const mount of reverse ? [...row].reverse() : row) {
        jet(time + interval * step, mount, palette[step % palette.length])
        step++
      }
  }
  function salvo(time, row, tint, willow = false) {
    for (const mount of row) jet(time, mount, tint, { willow, count: willow ? 21 : 14 })
  }
  function burst(
    time,
    at,
    tint,
    { ring = false, tilt = 0.5, speed = 28, glitter = false, count = 145 } = {},
  ) {
    emit(
      time,
      tint,
      count,
      glitter ? 2.6 : 2.1,
      glitter ? 0.18 : 0.47,
      0.055,
      (r) => {
        const a = r() * turn,
          b = ring ? 0 : r() * 2 - 1
        const v = speed * (ring ? 0.97 + 0.06 * r() : 0.58 + 0.56 * r())
        const radius = v * Math.sqrt(1 - b * b)
        return [
          ...at,
          radius * Math.cos(a),
          ring ? 6 + v * tilt * Math.sin(a) : b * v + 5,
          radius * Math.sin(a),
        ]
      },
      glitter,
      ring ? 'ring' : glitter ? 'crackle' : 'shell',
    )
  }
  function rings(time, at, palette) {
    palette.forEach((tint, i) =>
      burst(time + 0.24 * i, at, tint, {
        ring: true,
        tilt: i % 2 ? -0.58 : 0.58,
        speed: 32 - i * 5,
        count: 96,
      }),
    )
  }
  // The second bloom starts at the computed tip of each parent comet.
  function split(time, at, tint, child) {
    for (let i = 0; i < 9; i++) {
      const a = (turn * i) / 9
      const v = [32 * Math.cos(a), 7 + 16 * Math.sin(2 * a), 32 * Math.sin(a)]
      const age = 0.69 + 0.04 * (i % 3)
      emit(
        time,
        tint,
        6,
        age + 0.25,
        0.58,
        0.018,
        (r) => [...at, ...v.map((s) => s + (r() - 0.5) * 2)],
        false,
        'rise',
      )
      const origin = at.map((x, j) => x + v[j] * travel(age) - (j === 1 ? fall(age) : 0))
      burst(time + age, origin, i % 3 === 0 ? tint : child, { speed: 11, count: 32, glitter: true })
    }
  }

  // A row of launchers can chase, answer across the river or meet at centre.
  function chase(time, mounts, colors, interval = 0.09, mode = 'forward') {
    mounts.forEach((mount, i) => {
      const beat =
        mode === 'inward' ? Math.min(i, mounts.length - 1 - i) : mode === 'alternate' ? i % 2 : i
      jet(time + beat * interval, mount, colors[beat % colors.length], { count: 18, width: 0.33 })
    })
  }
  // Match comet trajectory to the burst centre, including drag and gravity.
  function lift(time, at, tip, tint, delay = 0.88) {
    const v = tip.map((a, i) => (a - at[i] + (i === 1 ? fall(delay) : 0)) / travel(delay))
    emit(
      time,
      tint,
      9,
      delay * 1.21,
      0.42,
      0.035,
      (r) => [...at, ...v.map((u) => u + 2.2 * (r() - 0.5))],
      false,
      'rise',
    )
  }
  function curtain(time, from, to, tint, n = 24) {
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1)
      const p = from.map((a, j) => a + (to[j] - a) * u)
      emit(
        time + 0.5 * u,
        tint,
        7,
        1.34,
        0.55,
        0.32,
        (r) => [...p, (r() - 0.5) * 3, -1 - r() * 2, (r() - 0.5) * 3],
        true,
        'willow',
      )
    }
  }
  return { jet, fan, rotate, salvo, burst, rings, split, chase, lift, curtain }
}
