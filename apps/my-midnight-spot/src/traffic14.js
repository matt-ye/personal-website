import { junctions, sample, schedules } from './traffic13.js'

// Positive turns follow the outer curb. A negative turn crosses oncoming lanes.
function yieldLeft(r, runs, traffic) {
  const { path, distances } = r.route
  const a = path[1]
  const exit = runs.find((v) => v.j === r.j && v.dir === 3 && v.lane === 1).route.path
  const b = exit.at(-2)
  for (let i = 1; i <= 24; i++) {
    const f = i / 24,
      g = 1 - f
    path[i + 1] = [
      a[0] + (b[0] - a[0]) * (1 - g * g * (1 + 0.25 * f)),
      b[1] + (a[1] - b[1]) * (1 - f * f * (1 + 0.25 * g)),
    ]
  }
  path[26] = exit.at(-1)
  for (let i = 2; i < path.length; i++)
    distances[i] =
      distances[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])
  // Reserve the crossing until the last opposing car clears our exit lane.
  for (const v of traffic)
    if (v.j === r.j && v.dir === 2 && v.green === r.green && !v.turn) {
      const clear = v.start + 1.3 + (v.j.stop[2] + v.gap + 4) / 13
      r.start = Math.max(r.start, clear - 1.2)
    }
  r.left = r.turn = true
}

// Stitch the exit of one green wave to the next queue, even over the loop seam.
// Keep the endpoints on the constant-speed portions of both ramps.
function connect(src, dst, delta, change) {
  const end = src.route.distances.at(-2)
  const depart = src.start + 1.3 + (end + src.gap) / 13
  const approach = delta > 40 ? 36 : 25
  const arrive = dst.brake - 1.3 - (approach - dst.gap) / 13
  const a = {},
    b = {}
  sample(src, src.green + depart, a)
  sample(dst, dst.green + arrive, b)
  src.until = depart
  dst.from = arrive
  const dx = b.x - a.x,
    dz = b.z - a.z,
    length = Math.hypot(dx, dz)
  return {
    src,
    dst,
    epoch: src.green + depart,
    span: delta + arrive - depart,
    a,
    dx,
    dz,
    length,
    change,
  }
}

export function network(mobile = false) {
  const runs = schedules(false)
  // Hold the follower back where the short southbound block slows the lead car.
  for (const r of runs) if (r.j === junctions[4] && r.dir === 1 && r.index) r.start += 0.5
  const cars = runs.filter((r) => {
    if (r.index === 2 && (r.dir === 3 || r.dir === 2)) return false
    if (!mobile) return true
    if (r.turn || (r.j === junctions[0] && r.dir === 0 && r.lane === 1)) return true
    if (r.lane) return false
    return !r.index || (r.dir === 0 && (r.j === junctions[0] || r.j === junctions[3]))
  })
  for (const r of cars)
    if (r.j === junctions[0] && r.dir === 0 && r.lane === 1) yieldLeft(r, runs, cars)
  const links = []
  // Upstream, downstream, cardinal direction, seconds between green phases.
  for (const [i, j, dir, delta] of [
    [3, 0, 0, 36],
    [0, 3, 2, 44],
    [0, 4, 3, 22],
    [4, 1, 3, 30],
    [1, 4, 1, 34],
    [4, 0, 1, 26],
    [1, 2, 2, 21],
    [2, 1, 0, 27],
  ]) {
    for (const src of cars) {
      if (src.j !== junctions[i] || src.dir !== dir || src.lane || src.index > 1) continue
      const dst = cars.find(
        (v) =>
          v.j === junctions[j] &&
          v.dir === dir &&
          !v.lane &&
          v.index === src.index &&
          (src.green + delta - v.green) % 32 === 0,
      )
      if (!dst) continue
      src.paint = dst.paint = (dir + src.index * 3) % 7
      links.push(connect(src, dst, delta, (i === 3 || j === 3) && !src.index))
    }
  }
  return [...cars, ...links]
}

export function drive(r, time, p) {
  if (!r.src) {
    const phase = ((time - r.green + 79) % 32) - 15
    if (phase + 1e-7 < r.from || phase + 1e-7 >= r.until || !sample(r, time, p)) return false
    if (r.left && p.blink) p.blink = -1
    return true
  }
  const dt = (time - r.epoch + 96 + 1e-7) % 32
  if (dt >= r.span) return false
  // One-second speed ramps meet both junctions at 13 m/s.
  const cruise = (r.length - 13) / (r.span - 1)
  const remaining = r.span - dt
  const ramp = Math.min(dt, remaining, 1)
  const travel = ramp * (13 + 0.5 * (cruise - 13) * ramp)
  const f =
    (dt < 1 ? travel : remaining < 1 ? r.length - travel : travel + cruise * (dt - 1)) / r.length
  // Two smooth lateral transitions, confined to the middle of Xinyi Road.
  const u = r.change ? Math.min(1, Math.max(0, (Math.min(f, 1 - f) - 0.23) * 6)) : 0
  const side = 3.4 * u * u * (3 - 2 * u)
  const slope = (3.4 * 36 * u * (1 - u) * (f < 0.5 ? 1 : -1)) / r.length
  p.x = r.a.x + r.dx * f + (r.dz * side) / r.length
  p.z = r.a.z + r.dz * f - (r.dx * side) / r.length
  p.angle = Math.atan2(r.dx * slope - r.dz, r.dx + r.dz * slope)
  p.scale = 1
  p.braking = dt < 1 && cruise < 11
  p.blink =
    r.change && time % 0.64 < 0.32 && ((f > 0.16 && f < 0.4) || (f > 0.53 && f < 0.77))
      ? f < 0.5
        ? -1
        : 1
      : 0
  p.paint = r.src.paint
  p.speed = Math.min(1, 1 + (cruise / 13 - 1) * ramp)
  return true
}
