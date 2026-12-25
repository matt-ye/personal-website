import { strict as assert } from 'node:assert'
import { Scene } from 'three'
import { fireworks } from './src/show.js'
import { duration, taipeiScore, chapters } from './src/taipei-score.js'

// Verify reuse with another footprint and a different number of levels.
const row = Array.from({ length: 6 }, (_, i) => ({ at: [Math.cos(i) * 4, 8, Math.sin(i) * 4], yaw: i }))
function alternate({ rotate, fan, salvo, split, rings }) {
  rotate(0, [row], [0xffcc66], 0.13, true)
  fan(1, row[0], 0xff8844)
  salvo(2, row, 0xffeedd)
  split(3, [0, 16, 0], 0xffcc00, 0x77ddff)
  rings(4, [0, 20, 0], [0x88ddff])
}
for (const mobile of [false, true])
  for (const score of [taipeiScore, alternate]) {
    const scene = new Scene()
    const render = fireworks(scene, mobile, score)
    const [lines, points] = scene.children.map((o) => o.geometry)
    let peak = 0,
      at = 0
    for (let i = 0; i <= duration * 60; i++) {
      const t = i / 60
      const light = render(t)
      assert(light >= 0 && light <= 1)
      for (const g of [lines, points]) assert(g.drawRange.count <= g.attributes.position.count)
      const count = points.drawRange.count
      assert.equal(lines.drawRange.count, count * (mobile ? 6 : 10))
      if (count > peak) {
        peak = count
        at = t
      }
    }
    assert(peak > 0)
    assert.equal(points.drawRange.count, 0)
    assert.equal(render(0), render(duration))
    if (score === taipeiScore)
      for (const [t] of chapters) {
        render(t + 0.88)
        assert(points.drawRange.count > 0)
        const sample = () => points.attributes.position.array.slice(0, points.drawRange.count * 3)
        const before = sample()
        assert(before.every(Number.isFinite))
        render(duration - 1)
        render(t + 0.88)
        assert.deepEqual(sample(), before)
      }
    console.log(score.name, { mobile, peak, at })
    if (score !== taipeiScore) continue
    // Every cue finishes by the end of the following act. Exercise every
    // possible adjacent pair, including tails that survive the cut.
    let shuffledPeak = 0
    for (let a = 0; a < 9; a++)
      for (let b = 0; b < 9; b++) {
        if (a === b) continue
        const offsets = Array(9).fill(100)
        const length = (id) => (chapters[id + 1]?.[0] ?? duration) - chapters[id][0]
        offsets[a] = 0
        offsets[b] = length(a)
        render.arrange(chapters, offsets, duration)
        for (let i = 0; i < 60 * length(b); i++) {
          render(length(a) + i / 60)
          shuffledPeak = Math.max(shuffledPeak, points.drawRange.count)
          for (const g of [lines, points]) assert(g.drawRange.count <= g.attributes.position.count)
        }
      }
    console.log({ mobile, shuffledPeak })
  }
