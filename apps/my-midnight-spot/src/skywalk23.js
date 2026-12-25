import { MathUtils, Vector3 } from 'three'

// Covered span on OSM way 1339401653. Leave through the open bay between
// two posts before the west elbow. Positions here are in five-metre scene units.
export const startTime = 22
export const intro = [
  '沿空橋直飛。看到左轉提示時，左推搖桿或按住 A 一秒，從欄杆上方轉出。出橋後上下拖曳，讓 101 塔冠留在畫面中央。',
  'Fly straight. On the turn cue, hold left or A for a second to clear the railing. Drag up or down to frame the crown of Taipei 101.',
]
const { smoothstep, clamp } = MathUtils
export function createRun(contact, level) {
  const from = new Vector3()
  const next = new Vector3()
  const endX = 40.2
  const centerZ = (x) => (-78.4 + (1.4 * (x - 33.2)) / 87.2) / 5 - 6.4
  let height = 0,
    offset = 0,
    turn = 0,
    framing = 0,
    steady = 0
  const run = {
    t: 0,
    x: 98 / 5 - 6.3,
    y: 1.75,
    z: centerZ(98),
    pitch: -0.025,
    yaw: 0.016,
    target: null,
    passed: 0,
    failed: '',
    get score() {
      return Math.round(steady) + (run.passed >= 2 ? 30 : 0) + Math.round(framing)
    },
    step(dt, horizontal, vertical, tilt) {
      if (run.failed || run.t >= 8 || dt <= 0) return
      const t = Math.min(8, run.t + dt)
      const segment = (start, end) => Math.max(0, Math.min(t, end) - Math.max(start, run.t))
      const steer = segment(0, 2.55)
      offset -= horizontal * steer * 0.44
      height += vertical * segment(0, 3.5) * 0.28
      turn = clamp(turn - horizontal * segment(2.55, 4.25), 0, 1)
      const exiting = smoothstep(t, 4.25, 5.85)
      const rise = smoothstep(t, 5.25, 7.8)
      const approach = clamp((t - 2.85) / 1.4, 0, 1)
      const x = endX + ((98 - endX) * (Math.max(0, 2.85 - t) + 0.7 * (1 - approach) ** 2)) / 3.55
      const bank = smoothstep(t, 3.15, 4.6)
      from.set(run.x, run.y, run.z)
      next.set(
        x / 5 - 6.3,
        1.75 + height + 0.13 * smoothstep(t, 2.6, 4.1) + rise * 7,
        centerZ(x) + offset + exiting * 1.45 + rise * 1.45,
      )
      if (t >= 4.25 && turn < (level?.turn ?? 0.5)) run.failed = 'turn'
      else if (contact.move(from, next.clone(), 0.14).distanceToSquared(next) > 1e-8)
        run.failed = 'bridge'
      if (!run.failed) {
        steady += segment(0, 3) * 10 * Math.max(0, 1 - Math.hypot(offset, height) * 2)
        if (t >= 2.55) run.passed = 1
        if (t >= 5.25) run.passed = 2
        if (t >= 8 - 1e-7) run.passed = 3
      }
      const aim = Math.atan2(93 - next.y, Math.hypot(next.x, next.z))
      const lift = smoothstep(t, 5.08, 6.83)
      const pitch = Math.min(
        Math.PI / 2 - 0.01,
        -0.025 + 0.17 * bank + (aim - 0.32) * lift + tilt * 0.54,
      )
      const yaw = 0.016 + (Math.atan2(next.z, next.x) - 0.016) * bank
      if (!run.failed)
        framing += segment(6.75, 8) * 32 * Math.max(0, 1 - Math.abs(aim - pitch) / 0.65)
      Object.assign(run, { t, x: next.x, y: next.y, z: next.z, yaw, pitch })
    },
    hint(en) {
      if (run.t < 2.55) return en ? 'Fly straight · prepare to turn left' : '穩住直飛 · 準備左轉'
      if (run.t < 4.25 && turn < (level?.turn ?? 0.5))
        return en ? '← Hold left now' : '← 現在按住左鍵或左推'
      if (run.t < 5.25) return en ? 'Release · clear the railing' : '鬆手 · 越過欄杆'
      return en ? 'Tilt up a touch · frame 101' : '稍微上滑或按 E · 對準塔冠'
    },
    message(en) {
      if (run.failed === 'turn')
        return en
          ? 'Missed the exit. Hold left on cue.'
          : '錯過出口。看到提示後按住左鍵或左推一秒。'
      if (run.failed)
        return en
          ? 'Contact with the skywalk. Keep the stick centered until the turn.'
          : '碰到空橋。轉彎提示前先保持搖桿回中。'
      return (
        (en ? 'Steady ' : '穩定 ') +
        Math.round(steady) +
        '/30 · ' +
        (en ? 'Exit 30/30 · Crown ' : '轉出 30/30 · 塔冠 ') +
        Math.round(framing) +
        '/40'
      )
    },
  }
  return run
}
