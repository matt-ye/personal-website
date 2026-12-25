import { MathUtils, Vector3 } from 'three'
import { voyage } from './ferry18.js'

// The rendered ferry uses the same absolute clock, including its gentle bob.
export const startTime = 21.6
export const intro = [
  '側飛跟拍渡輪。往右輕推追船，船偏左就鬆手。三段都要穩住船身，最後讓煙火和渡輪同框。',
  'Track the ferry. Pulse right and release when it drifts left. Hold three steady shots and frame the fireworks above the boat.',
]
const yaw = Math.PI - 0.61
const fx = -Math.cos(yaw),
  fz = -Math.sin(yaw)
const origin = voyage(startTime)
const length = 8 / 3
const verticalFov = Math.tan(MathUtils.degToRad(38))
const clamp = MathUtils.clamp

export function createRun(contact, level) {
  const from = new Vector3(),
    to = new Vector3()
  let drift = 0,
    tracked = 0,
    error = 0,
    rise = 0,
    quality = 0,
    finale = 0
  const run = {
    t: 0,
    passed: 0,
    failed: '',
    yaw,
    pitch: -0.1,
    x: origin.x - 14 * fx,
    y: 4.25,
    z: origin.z - 14 * fz,
    target: [origin.x, 1 + 0.023 * Math.sin(2 * startTime), origin.z],
    get score() {
      return Math.round(quality) + Math.round(finale)
    },
    step(dt, horizontal, vertical, tilt) {
      if (run.failed || dt <= 0 || run.t >= 8) return
      // Split at edit boundaries so short dropped frames cannot double-count a shot.
      const end = Math.min(8, run.t + dt)
      while (end - run.t > 1e-10 && !run.failed) {
        const boundary = (run.passed + 1) * length
        const candidate = Math.min(run.t + 1 / 60, boundary, end)
        const next = boundary - candidate < 1e-9 ? boundary : candidate
        const delta = next - run.t
        drift += delta * (1.45 + horizontal * 2.7)
        from.set(run.x, run.y, run.z)
        to.set(
          origin.x - 14 * fx - fz * drift,
          run.y + vertical * 2 * delta,
          origin.z - 14 * fz + fx * drift,
        )
        if (to.y <= 0.25) run.failed = 'sea'
        else if (contact && contact.move(from, to.clone(), 0.15).distanceToSquared(to) > 1e-8)
          run.failed = 'bank'
        run.t = next
        run.x = to.x
        run.y = to.y
        run.z = to.z
        const boat = voyage(startTime + next)
        const cabin = 1 + 0.023 * Math.sin(2 * (startTime + next))
        run.target[0] = boat.x
        run.target[1] = cabin
        run.target[2] = boat.z
        const lift = MathUtils.smoothstep(next, 4.55, 6.3)
        run.pitch = -0.1 + lift * 0.28 + tilt * 0.44
        // Project the cabin into the same portrait frustum as the recorded camera.
        const dx = boat.x - run.x,
          dz = boat.z - run.z
        const forward = dx * fx + dz * fz
        const side = -dx * fz + dz * fx
        const dy = cabin - run.y
        const sin = Math.sin(run.pitch),
          cos = Math.cos(run.pitch)
        const depth = forward * cos + dy * sin
        error = side / ((depth * verticalFov * 9) / 16)
        const screenY = (dy * cos - forward * sin) / (depth * verticalFov)
        rise = screenY + 0.17 + lift * 0.36
        if (run.failed) break
        const miss = Math.hypot(error, rise)
        if (miss < 0.46 && Math.abs(screenY) < 0.86) tracked += delta
        quality += ((delta * 70) / 8) * clamp(1 - miss, 0, 1)
        if (run.passed === 2) {
          // The silver crown is at span(-6,67). Reward both subjects fitting.
          const tx = -6 * 0.243 - run.x,
            tz = 6 * 0.97 - run.z
          const high = Math.atan2(67 - run.y, tx * fx + tz * fz) - run.pitch
          if (Math.abs(high) < 0.66 && Math.abs(screenY) < 0.86)
            finale += ((delta * 30) / length) * clamp(1 - miss * 1.5, 0, 1)
        }
        if (next >= boundary - 1e-9) {
          if (tracked < (level?.track ?? 1.55)) run.failed = 'lost'
          else run.passed++
          tracked = 0
        }
      }
    },
    hint(en) {
      if (error > 0.09) return en ? '→ Catch up' : '→ 右推追船'
      if (error < -0.09) return en ? '← Ease off' : '← 放慢側移'
      if (rise > 0.2) return en ? '↑ Tilt up' : '↑ 抬高鏡頭'
      if (rise < -0.2) return en ? '↓ Tilt down' : '↓ 壓低鏡頭'
      return run.t < 5.3
        ? en
          ? 'Hold steady'
          : '穩住船身'
        : en
          ? 'Boat + fireworks'
          : '船與煙火同框'
    },
    message(en) {
      if (run.failed === 'sea')
        return en ? 'Too low. Stay above the water.' : '碰到水面，保持高度。'
      if (run.failed === 'bank') return en ? 'Keep clear of the shore.' : '碰到岸邊，保持距離。'
      if (run.failed)
        return en
          ? 'Ferry out of frame. Pulse right, then release.'
          : '失去跟拍。往右輕推約一秒，追上就鬆手。'
      return (
        (en ? 'Tracking ' : '跟拍 ') +
        Math.round(quality) +
        '/70 · ' +
        (en ? 'Finale ' : '同框 ') +
        Math.round(finale) +
        '/30'
      )
    },
  }
  return run
}
