import { Vector3, MathUtils } from 'three'

export const gates = [
  { x: 9, y: 1.42, z: -1.65, r: 1.32 },
  { x: 0, y: 1.32, z: -1.25, r: 1.12 },
  { x: -7, y: 1.58, z: 1.38, r: 1.36 },
]
export const hazards = [
  { x: 11.5, y: 1.38, z: 0.53, r: 1.15, start: 0.48, end: 1.72 },
  { x: -5, y: 1.36, z: -1.7, r: 1.23, start: 4.64, end: 5.87 },
]

// Test the swept segment, including the instant a signal switches on.
export function hits(a, b, h, from, to) {
  if (to < h.start || from > h.end || to <= from) return false
  const x = b.x - a.x,
    y = b.y - a.y,
    z = b.z - a.z
  const u = MathUtils.clamp(
    ((h.x - a.x) * x + (h.y - a.y) * y + (h.z - a.z) * z) / (x * x + y * y + z * z || 1),
    Math.max(0, (h.start - from) / (to - from)),
    Math.min(1, (h.end - from) / (to - from)),
  )
  return Math.hypot(a.x + u * x - h.x, a.y + u * y - h.y, a.z + u * z - h.z) <= h.r + 0.13
}
export function createRun(contact, level) {
  const a = new Vector3(),
    b = new Vector3()
  const run = {
    t: 0,
    x: 16,
    y: 1.38,
    z: 0,
    passed: 0,
    line: 0,
    framing: 0,
    failed: '',
    get score() {
      return Math.round(run.line) + Math.round(run.framing)
    },
    step(dt, horizontal, vertical, pitch) {
      if (run.failed || dt <= 0 || run.t >= 8) return
      const to = Math.min(8, run.t + dt)
      a.set(run.x, run.y, run.z)
      b.set(16 - 4 * to, run.y + vertical * 1.52 * dt, run.z - horizontal * 2.42 * dt)
      if (b.y <= 0.24) run.failed = 'sea'
      else if (hazards.some((h) => hits(a, b, h, run.t, to))) run.failed = 'flare'
      else if (contact.move(a, b.clone(), 0.15).distanceToSquared(b) > 1e-8) run.failed = 'bridge'
      const g = gates[run.passed]
      if (!run.failed && g && a.x > g.x && b.x <= g.x) {
        const u = (a.x - g.x) / (a.x - b.x)
        const d = Math.hypot(a.y + u * (b.y - a.y) - g.y, a.z + u * (b.z - a.z) - g.z)
        const radius = g.r * (level?.gate ?? 1)
        if (d > radius - 0.13) run.failed = 'gate'
        else {
          run.passed++
          run.line += 20 - (8 * d) / radius
        }
      }
      if (!run.failed) {
        const duration = Math.max(0, to - Math.max(6.7, run.t))
        const angle = Math.atan2(44 - b.y, b.x + 24)
        const error = Math.hypot(angle - pitch, Math.atan2(b.z, Math.hypot(b.x + 24, 44 - b.y)))
        run.framing += ((40 * duration) / 1.3) * Math.max(0, 1 - error / 0.65)
      }
      Object.assign(run, { t: to, x: b.x, y: b.y, z: b.z })
    },
  }
  return run
}
