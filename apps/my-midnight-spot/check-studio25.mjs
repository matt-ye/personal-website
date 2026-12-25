import assert from 'node:assert/strict'
import { editList } from './src/studio25.js'

for (const place of ['penghu', 'tamsui', 'taipei']) {
  for (const half of [false, true]) {
    const scale = half ? 2 : 1
    const full = editList(place, false, half)
    assert.equal(full.duration, 8 * scale)
    assert.equal(full.at(4 * scale).t, 4)
    assert.throws(() => editList(place, true, half, [false, false, false]), /Empty/)
    for (let mask = 1; mask <= 7; mask++) {
      const selected = [1, 2, 4].map(bit => !!(bit & mask))
      const cut = editList(place, true, half, selected)
      if (mask === 7) assert.ok(Math.abs(cut.duration - 5 * scale) < 1e-6)
      let prev = 0
      for (let step = 0; step <= 100; step++) {
        const { t } = cut.at(cut.duration * step / 100)
        assert.ok(t >= prev && t <= 8)
        prev = t
      }
      assert.equal(cut.at(20).i, selected.filter(Boolean).length - 1)
    }
  }
}
console.log('Three stages, both speeds, all clip selections OK')
