import { chapters as timing } from './taipei-score.js'

// The 2021 National Day show covered 3 km. Compress the five groups and
// seven barges into the visible bay. These are local art coordinates.
// https://takao.kcg.gov.tw/article/667
export const mounts = [
  [-47, 54],
  [-29, 46],
  [-23, 46],
  [-6, 40],
  [11, 46],
  [17, 46],
  [35, 54],
].map(([x, z]) => ({ at: [x, 0.75, z], yaw: x < -6 ? 0 : Math.PI }))

export const chapters = [
  ['港灣序曲', 'Harbor lights'],
  ['五點呼應', 'Five echoes'],
  ['海風扇面', 'Sea breeze'],
  ['金柳垂港', 'Golden willows'],
  ['三朵紅菊', 'Crimson trio'],
  ['島嶼光影', 'Island colors'],
  ['潮汐星環', 'Tidal halos'],
  ['海上花束', 'Sea bouquets'],
  ['大港齊放', 'Grand harbor'],
].map((label, i) => [timing[i][0], ...label])

export function score({ jet, fan, lift, chase, salvo, burst, split, rings }) {
  const gold = 0xffbd55,
    white = 0xfff6d9,
    red = 0xff3558
  const blue = 0x5bdcff,
    jade = 0x34f0af,
    lilac = 0xb98aff
  const line = [0, 1, 3, 5, 6].map((i) => mounts[i])
  const trio = [2, 3, 4]
  function rise(t, i, height, color = gold) {
    const source = mounts[i].at
    const tip = [source[0], height, source[2]]
    lift(t, source, tip, color)
    return tip
  }
  function shell(t, i, height, color, speed = 24, count = 95, glitter = false) {
    burst(t + 0.88, rise(t, i, height), color, { count, speed, glitter })
  }

  // A single beacon, then pairs of answering shells across the bay.
  chase(0.04, line, [blue, white, gold], 0.21, 'inward')
  shell(0.28, 3, 56, gold, 34, 142)
  shell(1.11, 1, 36, blue)
  shell(1.11, 5, 36, blue)
  for (const [j, i] of [0, 1, 3, 5, 6].entries()) {
    shell(2.86 + 0.28 * j, i, 27 + 7 * Math.min(j, 4 - j), j % 2 ? lilac : blue, 20, 78)
  }
  chase(4.67, [...line].reverse(), [jade, white], 0.16)

  // Leave a little dark sky around the change of act.
  line.forEach((m, i) => fan(6.02 + 0.21 * Math.abs(i - 2), m, i % 2 ? gold : jade, i < 2 ? 1 : -1))
  shell(6.7, 3, 51, white, 31, 116, true)

  // Sept 23 test footage, 1:09 and 1:17. Three gold cascades under
  // white sparks, then a triangular red trio. Timing is illustrative.
  // https://www.youtube.com/watch?v=F3TdWVP8fEU&t=69s
  for (const i of trio) {
    const tip = rise(9.05, i, 35)
    for (const yaw of [0, Math.PI])
      jet(9.93, { at: tip, yaw }, gold, { willow: true, count: 30, width: 1.6 })
  }
  shell(9.47, 3, 54, white, 22, 54)
  for (const i of trio) {
    const y = i === 3 ? 52 : 37
    shell(12.56, i, y, red, 23, 105)
    burst(13.58, [mounts[i].at[0], y, mounts[i].at[2]], white, { speed: 12, count: 38 })
  }
  salvo(14.25, line, red)

  // Four colors moving through two alternating banks.
  const colors = [blue, red, white, jade]
  ;[1, 5, 2, 4, 3, 0, 6, 3].forEach((i, j) =>
    shell(16.04 + j * 0.3, i, 29 + 5 * (j % 5), colors[j % 4], 23, 70, j % 2 === 1),
  )
  for (const i of [1, 5]) rings(20.94, rise(20.06, i, 43, blue), [blue, lilac])
  split(22.12, rise(21.24, 3, 58), gold, white)
  chase(22.37, line, [gold, blue], 0.22, 'inward')
  chase(24.05, mounts, [red, white], 0.17, 'alternate')
  // 2024 Asia New Bay New Year show at Dream Mall. Use its low fans and
  // contrasting colored cores only, not its geography.
  // https://www.youtube.com/watch?v=wDHplPNMxSM&t=107s
  fan(24.63, mounts[3], white)
  for (const [t, i, y, core] of [
    [24.12, 2, 38, jade],
    [24.58, 4, 57, white],
  ]) {
    const p = rise(t, i, y)
    burst(t + 0.88, p, gold, { count: 66, speed: 33 })
    burst(t + 0.96, p, core, { count: 82, speed: 17, glitter: true })
  }

  // Re-enter from both ends, build a wide crown, then let the gold fall.
  chase(27.03, mounts, [white, gold], 0.12, 'inward')
  for (const i of [0, 6]) shell(27.24, i, 34, red, 21, 74)
  for (const i of [1, 5]) shell(27.62, i, 49, gold, 29, 122)
  shell(27.53, 3, 66, white, 34, 153)
  shell(27.86, 3, 66, gold, 29, 98)
  for (const i of [2, 4]) shell(28.34, i, 39, gold, 32, 96, true)
  salvo(28.52, line, white)
}
