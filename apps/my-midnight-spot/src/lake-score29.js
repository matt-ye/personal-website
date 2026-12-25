import { chapters as timing } from './taipei-score.js'

// Two floating launch points recall the 2025 concert. They are composed
// within the Shuishe camera frame, not archival positions or a firing plan.
// https://corp.taiwanmobile.com/press-release/news/press_20251001_302771.html
export const mounts = [
  { at: [-15, 0.7, 62], yaw: 0 },
  { at: [24, 0.7, 55], yaw: Math.PI },
]
export const chapters = [
  ['水社初星', 'First light'],
  ['雙台應答', 'Lake echoes'],
  ['交扇映波', 'Crossing fans'],
  ['金橘花束', 'Amber bouquet'],
  ['月輪倒影', 'Moon rings'],
  ['潭心碎銀', 'Silver spray'],
  ['垂柳歸靜', 'Fading willow'],
  ['紅霞轉銀', 'Red to silver'],
  ['三冠映潭', 'Three crowns'],
].map((label, i) => [timing[i][0], ...label])

export function score({ jet, fan, lift, burst, rings, split, salvo }) {
  const gold = 0xffb14a,
    silver = 0xfff1cf,
    ruby = 0xff3758,
    lilac = 0xc18cff,
    cyan = 0x65d6ff
  function rise(t, side, x, y, tint) {
    const origin = mounts[side].at
    const tip = [x, y, origin[2]]
    lift(t, origin, tip, tint)
    return tip
  }
  function bloom(t, side, x, y, tint, speed, count, glitter = false) {
    const tip = rise(t, side, x, y, silver)
    burst(t + 0.88, tip, tint, { speed, count, glitter })
    return tip
  }
  function willow(t, side, x, y, tint) {
    const tip = rise(t, side, x, y, gold)
    for (let k = 0; k < 6; k++) {
      jet(t + 0.88, { at: tip, yaw: (k * Math.PI) / 3 }, tint, {
        count: 16,
        width: 1.05,
        willow: true,
      })
    }
  }

  // The quiet gaps leave space for the reflected trails to decay.
  salvo(0.04, mounts, gold)
  bloom(0.22, 0, 3, 48, ruby, 31, 136, true)
  for (let i = 0; i < 4; i++) {
    const side = i % 2
    bloom(2.83 + 0.47 * i, side, side ? 21 : -11, 29 + i * 6, side ? gold : cyan, 20, 74)
  }
  fan(6.03, mounts[0], silver, 1)
  fan(6.28, mounts[1], gold, -1)
  bloom(6.65, 1, 4, 42, lilac, 25, 87)

  // Offset amber shells at two scales, Shuishe, 2025, 01:05.
  // https://www.youtube.com/watch?v=x_LscG4SucU&t=65s
  bloom(9.06, 0, -5, 38, gold, 31, 100)
  bloom(9.37, 1, 18, 48, gold, 20, 68)
  split(10.58, rise(9.7, 0, 4, 56, gold), ruby, gold)
  rings(13.43, rise(12.55, 1, 4, 50, cyan), [silver, cyan, lilac])
  salvo(13.61, mounts, silver)

  // 2026 medley, 01:40–01:50: low silver, then one long willow on
  // the right, then the dark interval before the next volley.
  // https://www.youtube.com/watch?v=gCEhnyOjy0A&t=100s
  for (let i = 0; i < 5; i++) {
    bloom(16.04 + i * 0.35, i % 2, [-12, 18, -5, 11, 3][i], 24 + i * 7, silver, 17, 65, true)
  }
  salvo(17.18, mounts, cyan)
  willow(20.04, 1, 15, 47, gold)
  bloom(20.22, 0, -10, 57, silver, 19, 50, true)

  // 2025 Shuishe, 04:03–04:14: red sparks, a silver shell and a
  // higher central crown between two cascades.
  // https://www.youtube.com/watch?v=i6MkFl9h8wU&t=243s
  const core = bloom(24.03, 1, 11, 43, gold, 26, 90)
  burst(24.96, core, ruby, { speed: 32, count: 78, glitter: true })
  bloom(25.19, 0, 4, 54, silver, 26, 96)
  salvo(27.03, mounts, ruby)
  for (const side of [0, 1]) {
    const x = side ? 21 : -12
    willow(27.31 + 0.14 * side, side, x, 36, gold)
    bloom(27.48 + 0.14 * side, side, x, 37, silver, 24, 100)
  }
  const center = bloom(27.47, 0, 4, 56, silver, 36, 155)
  burst(28.52, center, gold, { speed: 25, count: 91 })
  for (const side of [0, 1]) fan(28.51, mounts[side], gold, side ? -1 : 1)
}
