import { chapters as timing } from './taipei-score.js'

export const chapters = [
  ['兩岸相迎', 'First light'],
  ['越河追光', 'River chase'],
  ['波浪扇面', 'Tidal fans'],
  ['空中花束', 'Bouquets'],
  ['雙岸星環', 'Twin halos'],
  ['彩霞交響', 'Colour waves'],
  ['金色瀑布', 'Golden curtain'],
  ['六點齊放', 'Six voices'],
  ['河口終章', 'Estuary finale'],
].map((label, i) => [timing[i][0], ...label])
// Scene units along/across the main span. Six artistic mounts, not a survey.
export const span = (u, h, v = 0) => [0.243 * u + 0.97 * v, h, -0.97 * u + 0.243 * v]
export const row = [-49, -24, -6, 21, 37, 55].map((u, i) => ({
  at: span(u, 1, i % 2 ? 13 : -13),
  yaw: i % 2 ? 0.37 : Math.PI + 0.37,
}))
export function tamsuiScore(fx) {
  return waterfront(fx, row, span)
}
export function waterfront({ burst, split, fan, chase, lift, curtain, rings, salvo }, row, span, palette = [], finale) {
  const gold = palette[0] ?? 0xffb447,
    white = 0xfff4da,
    ice = palette[1] ?? 0x57ceff,
    red = palette[2] ?? 0xff3251,
    violet = 0xad78ff,
    green = 0x29ffad
  function shell(t, i, y, c, opts = {}) {
    const at = row[i].at
    const tip = [at[0], y, at[2]]
    lift(t, at, tip, gold)
    burst(t + 0.88, tip, c, { count: 102, speed: 23, ...opts })
  }
  chase(0.05, row, [ice, gold], 0.19, 'inward')
  shell(0.19, 2, 45, gold, { speed: 34, count: 150 })
  shell(0.61, 4, 34, red)
  shell(1.21, 1, 37, ice)
  chase(2.85, row, [ice, green], 0.14)
  chase(3.81, [...row].reverse(), [green, white], 0.13)
  for (let i = 0; i < 6; i++)
    shell(3.48 + 0.19 * i, i, 28 + 6 * (i % 2), [ice, green, white][i % 3], { count: 65 })
  row.forEach((p, i) => fan(6 + 0.14 * i, p, i % 2 ? green : ice, i % 2 ? 1 : -1))
  shell(6.37, 2, 55, red, { speed: 36, count: 150 })
  shell(6.68, 3, 39, gold)
  chase(8.1, row, [white, red], 0.18, 'alternate')
  lift(9, row[2].at, span(-10, 46), gold)
  split(9.88, span(-10, 46), red, gold)
  shell(9.86, 4, 55, violet, { glitter: true })
  shell(10.1, 0, 32, gold)
  chase(11.25, row, [violet, ice], 0.17)
  for (const i of [1, 4]) {
    const p = span(i === 1 ? -36 : 36, 42)
    lift(12.56, row[i].at, p, white)
    rings(13.44, p, [ice, violet, gold])
  }
  shell(13.68, 3, 59, white, { speed: 36 })
  chase(14.65, row, [red, gold], 0.14, 'inward')
  for (let i = 0; i < 8; i++)
    shell(16 + i * 0.29, [0, 2, 4, 5, 3, 1, 2, 3][i], 29 + i * 4, [gold, ice, green, red][i % 4], {
      glitter: true,
      count: 82,
    })
  curtain(20.04, span(-85, 5, 4), span(28, 5, 4), gold, 44)
  curtain(21.02, span(28, 5, -4), span(-85, 5, -4), white, 36)
  shell(20.12, 3, 52, gold, { glitter: true, count: 145, speed: 32 })
  shell(20.62, 1, 38, gold)
  shell(20.73, 5, 38, gold)
  salvo(22.3, row, white)
  for (let i = 0; i < 6; i++) shell(24 + 0.065 * i, i, i % 2 ? 45 : 32, i % 2 ? gold : red)
  chase(25.3, row, [ice, white], 0.13, 'inward')
  if (finale) return finale()
  chase(27.03, row, [gold, red], 0.12, 'inward')
  for (let i = 0; i < 6; i++)
    shell(27.38 + i * 0.1, i, 33 + Math.min(i, 5 - i) * 9, i % 2 ? red : gold, {
      speed: 29,
      count: 108,
    })
  curtain(28.52, span(-87, 5, 4), span(28, 5, 4), gold, 35)
  shell(28.26, 2, 67, white, { count: 180, speed: 37 })
}
