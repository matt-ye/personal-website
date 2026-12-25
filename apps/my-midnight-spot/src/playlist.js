// Differences modulo nine: 1, 3, 4, 6, 7, 8, 5, 8. The nine translations
// cover 63 distinct directed transitions, versus nine for a plain rotation.
const path = [0, 1, 4, 8, 5, 3, 2, 7, 6]
const steps = [1, 2, 4, 5, 7, 8]

export function createShuffle(random = Math.random) {
  let rows = []
  let first = 0
  let last = 8
  const pick = (list) => list[Math.floor(random() * list.length)]

  return function next() {
    if (!rows.length) {
      const ids = [...path]
      for (let i = 8; i > 0; i--) {
        const j = Math.floor(random() * (i + 1))
        ;[ids[i], ids[j]] = [ids[j], ids[i]]
      }
      const order = random() < 0.5 ? path : [...path].reverse()
      // Choose among valid starts directly, even for a constant test RNG.
      const start = pick(
        path.filter((i) => {
          const id = ids[(i + order[0]) % 9]
          return id !== first && id !== last
        }),
      )
      // All steps are coprime to nine. None equals the end-to-start
      // displacement (+6 or -6), so adjacent rows cannot repeat a chapter.
      const step = pick(steps)
      rows = Array.from({ length: 9 }, (_, row) =>
        order.map((offset) => ids[(start + row * step + offset) % 9]),
      )
    }
    const row = rows.shift()
    first = row[0]
    last = row[8]
    return row
  }
}
