import assert from 'node:assert/strict'
import { Scene } from 'three'
import { chapters, penghuScore, row } from './src/penghu-score.js'
import { fireworks } from './src/show.js'
import { chapters as baseline, duration } from './src/taipei-score.js'

assert.deepEqual(
  chapters.map(([t]) => t),
  baseline.map(([t]) => t),
)
assert.equal(duration, 32)
assert(row.every(({ at: [x, y, z] }) => x < 0 && y > 0 && Math.abs(z) <= 32.5))
const lengths = chapters.map(([t], i) => (chapters[i + 1]?.[0] ?? duration) - t)

for (const mobile of [false, true]) {
  const scene = new Scene()
  const render = fireworks(scene, mobile, penghuScore, 0)
  const [lines, points] = scene.children.map((o) => o.geometry)
  const capacity = points.attributes.position.count
  assert(capacity <= (mobile ? 400 : 1082))
  assert(render.cues.every((c) => c.time >= 0 && c.time + c.life <= duration))
  let peak = 0
  function check(t) {
    const light = render(t)
    assert(light >= 0 && light <= 1)
    const n = points.drawRange.count
    assert.equal(lines.drawRange.count, n * (mobile ? 6 : 10))
    assert(lines.drawRange.count <= lines.attributes.position.count)
    assert(n <= capacity)
    if (n === capacity) {
      let active = 0
      for (const c of render.cues) {
        const dt = t - c.time
        if (dt < 0 || dt > c.life) continue
        for (const ray of c.rays) {
          const age = dt - ray.delay
          if (age >= 0 && age < ray.life) active++
        }
      }
      assert.equal(n, active, `clipping at ${t}`)
    }
    peak = Math.max(peak, n)
    return n
  }
  for (let f = 0; f < duration * 60; f++) check(f / 60)
  assert.equal(check(duration), 0)
  const poster = check(29.05)
  assert(poster > capacity * 0.6)
  const originalPeak = peak
  peak = 0
  // All 72 directed cuts. No cue survives longer than the shortest chapter.
  assert(render.cues.every((c) => c.life < Math.min(...lengths)))
  for (const a of chapters.keys()) {
    for (const b of chapters.keys()) {
      if (a === b) continue
      const offsets = chapters.map(() => duration)
      offsets[a] = 0
      offsets[b] = lengths[a]
      render.arrange(chapters, offsets, duration)
      for (let f = 0; f < lengths[b] * 60; f++) check(lengths[a] + f / 60)
    }
  }
  console.log({ mobile, capacity, originalPeak, poster, shuffledPeak: peak })
}
