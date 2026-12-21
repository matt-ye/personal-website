// The rig and orchestration live here, separate from the reusable effects.
export const duration = 32
const gold = 0xffb343,
  silver = 0xfff2db,
  ice = 0x63dfff,
  ruby = 0xff3457,
  iris = 0xba87ff
const levels = Array.from({ length: 8 }, (_, i) =>
  Array.from({ length: 4 }, (_, s) => {
    const yaw = (s * Math.PI) / 2 + Math.PI / 4
    return { yaw, at: [9.2 * Math.cos(yaw), 30.4 + i * 7.4, 9.2 * Math.sin(yaw)] }
  }),
)
const sky = [0, 106, 0]
export const chapters = [
  [0, '層層點亮', 'Rise'],
  [2.8, '冰藍螺旋', 'Spiral'],
  [6, '扇面掃射', 'Fans'],
  [9, '二次綻放', 'Afterbloom'],
  [12.5, '雙向星環', 'Rings'],
  [16, '銀河閃爍', 'Stardust'],
  [20, '黃金流蘇', 'Willows'],
  [24, '交錯花束', 'Bouquets'],
  [27, '金色終章', 'Finale'],
]
export function taipeiScore({ jet, fan, rotate, salvo, burst, rings, split }) {
  levels.forEach((row, i) => salvo(0.08 + i * 0.153, row, i % 2 ? gold : silver))
  burst(1.02, sky, gold)
  burst(1.73, [8, 91, 10], ice, { ring: true, count: 86 })
  rotate(2.8, levels, [ice, silver, iris, ice], 0.087)
  for (let s = 0; s < 4; s++) {
    fan(6, levels[1][s], ice)
    fan(6.4, levels[3][s], iris, -1)
    fan(6.8, levels[5][s], gold)
    fan(7.2, levels[7][s], silver, -1)
  }
  split(9, [0, 99, 0], gold, ruby)
  split(10.42, [0, 107, 0], iris, ice)
  rings(12.55, [0, 101, 0], [ice, iris, silver])
  rings(13.75, [0, 91, 0], [ruby, gold])
  levels.forEach((row, i) => salvo(14.1 + (7 - i) * 0.13, row, i % 2 ? ruby : gold))
  // Hold the crown dark while the lower tiers sparkle, then lift the focal point.
  for (let i = 0; i < 8; i++) {
    const x = i % 2 ? 17 : -17
    burst(16 + 0.34 * i, [x, 36 + 9 * i, -x * 0.65], [iris, 0xff84c8, silver, ice][i % 4], {
      glitter: true,
      count: 78,
      speed: i < 4 ? 14 : 20,
    })
  }
  for (let i = 0; i < 4; i++) jet(18.66 + i * 0.13, levels[7][i], silver)
  levels.forEach((row, i) => salvo(20 + i * 0.145, row, gold, true))
  burst(21.4, sky, gold, { glitter: true })
  for (let s = 0; s < 4; s++) {
    const a = (s * Math.PI) / 2
    burst(24 + 0.53 * s, [18 * Math.cos(a), 88 + s * 5, 18 * Math.sin(a)], s % 2 ? ruby : iris)
    fan(24 + 0.53 * s, levels[4][s], gold, s % 2 ? 1 : -1)
  }
  levels.forEach((row, i) => salvo(27 + i * 0.13, row, i % 2 ? gold : silver))
  rings(27.9, sky, [silver, gold])
  for (let i = 0; i < 8; i += 2) salvo(28.35, levels[i], gold, true)
  split(28.48, [0, 101, 0], silver, gold)
  burst(29.06, sky, gold, { count: 150, speed: 34 })
}
