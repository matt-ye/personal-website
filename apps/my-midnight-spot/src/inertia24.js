import { Vector3, MathUtils } from 'three'
import { hazards } from './course22.js'

export const levels = {
  assist: { lag: 0.105, gain: 1, bank: 0, gate: 1, track: 1.55, turn: 0.5 },
  sport: { lag: 0.175, gain: 1.18, bank: 0.21, gate: 0.94, track: 1.7, turn: 0.62 },
  expert: { lag: 0.25, gain: 1.28, bank: 0.32, gate: 0.8, track: 1.95, turn: 0.82 },
}
const damp = (from, to, dt, tau) => (tau ? to + (from - to) * Math.exp(-dt / tau) : to)

// Exact critically damped response to a held input. The velocity command and
// its rate stay continuous on press, release and reversal. lag is the mean
// delay (two equal time constants); no allocations in the simulation loop.
export function axis(lag, rest = 0) {
  const omega = 2 / lag
  let value = 0,
    rate = 0
  const step = (target, dt) => {
    if (value === target && !rate) return value
    const offset = value - target
    const drift = rate + omega * offset
    const decay = Math.exp(-omega * dt)
    rate = (rate - omega * drift * dt) * decay
    value = target + (offset + drift * dt) * decay
    // Free flight can sleep only once both velocity and acceleration settle.
    if (rest && !target && Math.abs(value) < rest && Math.abs(rate) < omega * rest) step.reset()
    return value
  }
  step.reset = () => {
    value = rate = 0
  }
  return step
}

export function pilot(run, place, level, contact, reduced = false) {
  const position = new Vector3()
  let h = 0,
    v = 0,
    boost = 0,
    roll = 0,
    near = 0,
    speed = 0,
    gimbal = 0,
    pitch = run.pitch ?? 0.035,
    nextProbe = 0
  const assisted = level.gain === 1
  const sway = axis(level.lag),
    lift = axis(level.lag)
  const cameraTilt = axis(level.lag * 0.55),
    throttle = axis(0.12)
  function pose() {
    return {
      t: run.t,
      x: run.x,
      y: run.y,
      z: run.z,
      yaw: run.yaw ?? 0,
      pitch,
      roll: reduced ? 0 : roll,
      near: reduced ? 0 : near,
      speed,
      boost: boost > 0.25,
      fov: 76 + (reduced || assisted ? 0 : boost * 4 + near * 2),
    }
  }
  function step(dt, input) {
    if (dt <= 0 || run.failed || run.t >= 8) return
    const { horizontal, vertical, tilt } = input
    const thrust = !assisted && input.boost && Math.hypot(horizontal, vertical) > 0.25
    boost = throttle(thrust ? 1 : 0, dt)
    const scale =
      (1 + boost * (level.gain - 1)) /
      (assisted ? 1 : Math.max(1, Math.hypot(horizontal, vertical)))
    const previous = h
    h = sway(horizontal * scale, dt)
    v = lift(vertical * scale, dt)
    gimbal = cameraTilt(tilt, dt)
    const x = run.x,
      y = run.y,
      z = run.z,
      yaw = run.yaw ?? 0
    pitch = Math.min(
      Math.PI / 2 - 0.01,
      0.035 + MathUtils.smoothstep(run.t + dt, 5.65, 7.15) * 1.25 + gimbal * 0.49,
    )
    run.step(dt, h, v, place === 'penghu' ? pitch : gimbal)
    pitch = run.pitch ?? pitch
    speed = damp(speed, (5 * Math.hypot(run.x - x, run.y - y, run.z - z)) / dt, dt, 0.1)
    // Bank into a turn, then briefly counter-bank when braking.
    const turn = MathUtils.clamp(((run.yaw ?? 0) - yaw) / dt, -1, 1)
    const load = 0.53 * h + (0.49 * (h - previous) * level.lag) / dt + 0.64 * turn
    roll = damp(roll, -level.bank * MathUtils.clamp(load, -1, 1), dt, 0.087)
    near *= Math.exp(-dt / 0.21)
    if (!run.failed && run.t >= nextProbe) {
      nextProbe = run.t + 0.05
      position.set(run.x, run.y, run.z)
      const clearance = place === 'taipei' ? 0.31 : 0.72
      let gap = contact.distance(position, clearance) - 0.15
      if (place === 'penghu')
        for (const flare of hazards) {
          if (run.t >= flare.start && run.t <= flare.end)
            gap = Math.min(
              gap,
              Math.hypot(run.x - flare.x, run.y - flare.y, run.z - flare.z) - flare.r - 0.13,
            )
        }
      if (place !== 'taipei') gap = Math.min(gap, run.y - 0.24)
      if (speed > 2 && gap >= 0 && gap < clearance - 0.15)
        near = Math.max(near, 1 - gap / (clearance - 0.15))
    }
  }
  return { pose, step }
}
