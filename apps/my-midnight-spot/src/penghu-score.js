import { chapters as timing } from './taipei-score.js'

export const chapters = [
  ['潮汐初明', 'First tide'],
  ['浪尖追光', 'Whitecaps'],
  ['七色風帆', 'Seven sails'],
  ['珊瑚開花', 'Coral bloom'],
  ['雙月映海', 'Twin moons'],
  ['彩虹飛弧', 'Rainbow arc'],
  ['金色流星', 'Gold showers'],
  ['花束交錯', 'Crossing bouquets'],
  ['海上花冠', 'Sea crown'],
].map((label, i) => [timing[i][0], ...label])

// A shallow offshore arc, seen looking west from Guanyinting.
export const row = Array.from({ length: 7 }, (_, i) => ({
  at: [-24 + 2 * Math.abs(i - 3), 0.7, 9 * (i - 3)],
  yaw: Math.PI + (i - 3) * 0.31,
}))

export function penghuScore({ burst, split, fan, chase, lift, rings, salvo }) {
  const gold = 0xffb441,
    pearl = 0xfff3da,
    blue = 0x438aff,
    aqua = 0x47eaff,
    jade = 0x30ffac,
    coral = 0xff3658,
    pink = 0xff67cd,
    violet = 0xab77ff
  const rainbow = [coral, gold, jade, aqua, blue, violet, pink]
  function shell(t, i, y, tint, speed = 20, count = 90, z = row[i].at[2], glitter = false) {
    const at = row[i].at
    const tip = [at[0], y, z]
    lift(t, at, tip, gold)
    burst(t + 0.88, tip, tint, { speed, count, glitter })
    return tip
  }

  chase(0.05, row, [aqua, jade, pearl], 0.2, 'inward')
  shell(0.22, 3, 39, gold, 29, 156)
  shell(0.87, 1, 25, aqua)
  shell(1.17, 5, 25, jade)

  chase(2.84, row, [blue, jade], 0.16)
  chase(4.05, [...row].reverse(), [pearl, aqua], 0.15)
  row.forEach((_, i) => shell(3 + i * 0.27, i, i % 2 ? 28 : 21, i % 2 ? aqua : pearl, 14, 54))

  row.forEach((p, i) => fan(6.02 + Math.abs(i - 3) * 0.19, p, rainbow[i], i < 3 ? 1 : -1))
  shell(6.62, 3, 42, pink, 28, 140)
  shell(7.29, 3, 31, gold, 18, 88, 0, true)

  lift(9.04, row[3].at, [-24, 35, 0], pearl)
  split(9.92, [-24, 35, 0], coral, gold)
  chase(10.72, row, [coral, pink], 0.24, 'alternate')
  shell(10.86, 0, 23, violet)
  shell(11.1, 6, 23, violet)

  for (const i of [1, 5]) {
    const tip = [-20, 35, row[i].at[2]]
    lift(12.54, row[i].at, tip, pearl)
    rings(13.42, tip, i === 1 ? [blue, aqua, pearl] : [pink, violet, pearl])
  }
  shell(14.15, 3, 47, gold, 25, 130)
  salvo(14.86, row, aqua)

  row.forEach((_, i) => shell(16.02 + i * 0.24, i, 42 - 2.3 * (i - 3) ** 2, rainbow[i], 16, 82))
  chase(18.17, row, [pink, gold, jade], 0.15, 'inward')

  for (const i of [0, 6, 1, 5, 3]) {
    const d = Math.abs(i - 3)
    shell(
      20.07 + d * 0.25,
      i,
      46 - 7 * d,
      d === 2 ? pearl : gold,
      25 - 3 * d,
      116,
      row[i].at[2],
      true,
    )
  }
  salvo(21.68, row, gold)
  salvo(22.22, row, pearl)

  for (const sign of [-1, 1]) {
    const i = 3 + sign * 2
    shell(24.04, i, 30, sign < 0 ? pink : aqua, 19, 100, -sign * 14)
    shell(24.54, i, 41, sign < 0 ? coral : blue, 22, 112, -sign * 7)
    shell(25.24, 3, 24, gold, 16, 72, sign * 25)
  }

  chase(27.03, row, [jade, aqua, gold], 0.12, 'inward')
  for (const i of [0, 6]) shell(27.31, i, 22, aqua, 15, 88)
  const crown = shell(27.42, 3, 44, gold, 26, 164)
  for (const i of [1, 5]) shell(27.65, i, 31, coral, 19, 104)
  burst(28.54, crown, pearl, { ring: true, speed: 19, tilt: 0.82, count: 94 })
  salvo(28.56, row, gold)
  for (const i of [2, 4]) shell(27.91, i, 18, gold, 15, 64)
  burst(29.33, crown, pearl, { speed: 31, count: 158, glitter: true })
}
