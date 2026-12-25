import { chapters as times } from './taipei-score.js'

// Artistic floating stages parallel to Pier 5, not surveyed barge positions.
export const line = [-68, -43, -19, 0, 19, 43, 68].map((x, i) => ({
  at: [x, 0.86, 49 + Math.abs(i - 3) * 1.4],
  yaw: i < 3 ? 0 : Math.PI,
}))
export const chapters = [
  ['百鳥開場', 'First volley'],
  ['水岸追光', 'Quay chase'],
  ['七色扇面', 'Fans'],
  ['雙層菊花', 'Double chrysanthemum'],
  ['星環相遇', 'Twin rings'],
  ['七彩流瀑', 'Spectrum falls'],
  ['河心星雨', 'Drifting stars'],
  ['雙倍綻放', 'Afterbloom'],
  ['金浪壓軸', 'Golden tide'],
].map((a, i) => [times[i][0], ...a])
export function score({ lift, burst, fan, chase, curtain, split, rings, jet, salvo }) {
  const gold = 0xffba52,
    white = 0xfff0cc,
    pink = 0xff456a,
    blue = 0x61caff
  const colors = [pink, 0xff8833, gold, 0x39ffb6, blue, 0xb480ff, pink]
  function shell(t, i, y, c, speed = 26, count = 80) {
    const p = line[i].at,
      tip = [p[0], y, p[2]]
    lift(t, p, tip, gold)
    burst(t + 0.88, tip, c, { speed, count })
    return tip
  }
  salvo(0.06, line, white)
  shell(0.19, 3, 54, pink, 40, 138)
  burst(1.26, [0, 54, 49], gold, { speed: 21, count: 88, glitter: true })
  for (const i of [1, 2, 4, 5]) shell(0.57 + 0.14 * Math.abs(i - 3), i, 36, white, 19, 52)
  chase(2.84, line, [blue, white], 0.14)
  chase(3.9, [...line].reverse(), [pink, gold], 0.14)
  for (const i of [2, 4]) shell(4.25, i, 42, blue)
  line.forEach((p, i) => fan(6.04 + 0.13 * Math.abs(i - 3), p, colors[i], i % 2 ? 1 : -1))
  shell(6.66, 3, 49, gold, 36)
  for (const i of [2, 4, 3]) {
    const t = i === 3 ? 10.05 : 9.04,
      p = shell(t, i, i === 3 ? 58 : 39, i === 3 ? pink : blue, 34, 110)
    burst(t + 1.07, p, i === 3 ? white : pink, { speed: 18, count: 62, glitter: true })
  }
  for (const i of [2, 4]) {
    const p = [line[i].at[0], 48, 50]
    lift(12.58, line[i].at, p, white)
    rings(13.46, p, i === 2 ? [pink, gold] : [blue, white])
  }
  chase(14.22, line, colors, 0.11, 'inward')
  line.forEach(({ at }, i) => {
    const p = [at[0], 32 + 6 * (i % 2), at[2]],
      t = 16.05 + i * 0.16
    lift(t, at, p, colors[i])
    curtain(t + 0.88, [p[0] - 11, p[1], p[2]], [p[0] + 11, p[1], p[2]], colors[i], 17)
  })
  for (const i of [1, 3, 5]) {
    const p = shell(20.04, i, i === 3 ? 57 : 42, white, 25, 56)
    for (let k = 0; k < 5; k++)
      jet(20.95, { at: p, yaw: k * 1.257 }, gold, { willow: true, count: 13 })
  }
  lift(24.02, line[3].at, [0, 45, 49], white)
  split(24.9, [0, 45, 49], pink, blue)
  chase(25.52, line, [pink, white], 0.11, 'inward')
  chase(27.02, line, [gold, white], 0.085, 'inward')
  line.forEach((p, i) => {
    const d = Math.abs(i - 3)
    shell(27.27 + 0.098 * d, i, 54 - d * 8, i % 2 ? gold : pink, 30 - 4 * d, i === 3 ? 145 : 76)
  })
  burst(28.5, [0, 54, 49], white, { count: 94, speed: 19, glitter: true })
  curtain(28.58, [-70, 18, 50], [70, 18, 50], gold, 55)
}
