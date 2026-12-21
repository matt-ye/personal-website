// Coordinates in metres east/south, fitted to OSM geometry in lanes.json.
// x,z, green offset, lane centre offsets, road headings, arm lengths in E,S,W,N order.
// These are staged movements, not measured signal timings or turn permissions.
export const junctions = [
  {
    x: 93,
    z: 117,
    offset: 0,
    lanes: [
      [6.2, 2.8, 9.6],
      [5, 1.7, 8.4],
      [6.4, 3, 9.8],
      [5, 1.7, 8.4],
    ],
    angles: [0.025, 0.006, 0.021, 0.006],
    reach: [116, 96, 100, 59],
    stop: [21, 25, 20, 23],
  },
  {
    x: 94.4,
    z: -212.7,
    offset: 4,
    lanes: [
      [5, 8.4],
      [5, 8.4],
      [5, 8.4],
      [5, 8.4],
    ],
    angles: [0.019, 0.004, 0.006, 0.029],
    reach: [94, 100, 91, 98],
    stop: [19, 20, 21, 20],
  },
  {
    x: -95.3,
    z: -213.9,
    offset: 9,
    lanes: [
      [5, 8.4],
      [5, 11.5],
      [5, 8.4],
      [3, 6.4],
    ],
    angles: [0.006, 0.016, 0.023, 0.004],
    reach: [91, 100, 86, 100],
    stop: [24, 30, 29, 22],
  },
  {
    x: -314.45,
    z: 108,
    offset: 12,
    lanes: [[6, 9.4], [1.8], [6, 9.4], [1.8]],
    angles: [0.022, 0.019, 0.022, -0.009],
    reach: [110, 86, 96, 70],
    stop: [19, 28, 23, 24],
  },
  {
    x: 93.7,
    z: -6.3,
    offset: 6,
    lanes: [[], [5, 1.7], [], [5, 1.7]],
    angles: [0, 0.006, 0, 0.004],
    reach: [0, 59, 0, 100],
    stop: [0, 14, 0, 13],
  },
]

export function localSignal(x, z) {
  return junctions.find((j) => Math.hypot(x - j.x, z - j.z) < 32)
}

// The same clock drives the lamp state and the vehicle schedules.
export function signal(t, axis, offset) {
  const phase = (t + 32 - offset - (axis ? 0 : 8)) % 16
  return phase < 6.88 ? 2 : phase < 8 ? 1 : 0
}

// Integral of a velocity ramp, avoiding a per-frame physics simulation.
function ramp(t) {
  return t <= 0 ? 0 : t < 2.6 ? 2.5 * t * t : 13 * (t - 1.3)
}

function lanePoint(j, arm, d, offset) {
  const a = (arm * Math.PI) / 2 + j.angles[arm],
    u = Math.cos(a),
    v = Math.sin(a)
  return [j.x + d * u - offset * v, j.z + d * v + offset * u]
}

function movement(j, dir, lane, turn) {
  const entry = (dir + 2) % 4,
    exit = (dir + Number(turn)) % 4
  const into = j.lanes[dir][lane]
  const out = turn ? j.lanes[exit].at(-1) : into
  const stop = j.stop[dir]
  const a = lanePoint(j, entry, stop, -into)
  const b = lanePoint(j, exit, turn ? 19 : stop, out)
  const start = lanePoint(j, entry, j.reach[entry], -into)
  const end = lanePoint(j, exit, j.reach[exit], out)
  // Cubic Bezier tangents parallel to incoming/outgoing lanes.
  const c = lanePoint(j, entry, turn ? stop - (stop - out) * 0.57 : stop * 0.33, -into)
  const e = lanePoint(j, exit, turn ? 19 - (19 - into) * 0.57 : stop * 0.33, out)
  const path = [start]
  for (let i = 0; i <= 24; i++) {
    const f = i / 24,
      g = 1 - f
    path.push(
      [0, 1].map(
        (k) => g ** 3 * a[k] + 3 * g * g * f * c[k] + 3 * g * f * f * e[k] + f ** 3 * b[k],
      ),
    )
  }
  path.push(end)
  const distances = [stop - j.reach[entry]]
  for (let i = 1; i < path.length; i++)
    distances.push(
      distances.at(-1) + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
    )
  return { path, distances }
}

// Build each route once. Two staggered waves cross the 32 s seam without resetting queues.
export function schedules(mobile = false) {
  const runs = []
  for (const j of junctions)
    j.lanes.forEach((lanes, dir) =>
      lanes.forEach((offset, lane) => {
        for (let wave = 0; wave < 2; wave++) {
          const turn =
            lane === lanes.length - 1 &&
            lanes.length > 1 &&
            j.lanes[(dir + 1) % 4].length > 1 &&
            (j === junctions[0]
              ? wave === 1
              : j === junctions[1] || (j === junctions[2] && dir === 0))
          // Thin whole trips, never the active queue. All turns stay visible.
          if (mobile && lane > 0 && !turn) continue
          const route = movement(j, dir, lane, turn)
          const count =
            lane === 0 ? (j === junctions[0] ? 3 : mobile && j === junctions[3] ? 1 : 2) : 1
          for (let index = 0; index < count; index++)
            runs.push({
              j,
              dir,
              lane,
              index,
              turn,
              route,
              paint: (index * 3 + dir * 2 + lane + wave * 4) % 7,
              green: j.offset + wave * 16 + (dir % 2) * 8,
              start: 0.16 + 0.17 * lane + 0.51 * index,
              brake: -4.25 + index * 1.07 + lane * 0.41,
              gap: index * 6.7,
            })
        }
      }),
    )
  return runs
}

export function sample(run, time, car) {
  const {
    route: { distances: d, path: p },
    green,
    start,
    brake,
    gap,
  } = run
  // Wrap only while this car is outside its route, including long approach arms.
  const t = ((time - green + 79) % 32) - 15
  const s = ramp(t - start) - ramp(brake - t) - gap
  if (s < d[0] || s >= d.at(-1)) return false
  let k = 1
  while (s > d[k]) k++
  const f = (s - d[k - 1]) / (d[k] - d[k - 1]),
    a = p[k - 1],
    b = p[k]
  car.x = a[0] + (b[0] - a[0]) * f
  car.z = a[1] + (b[1] - a[1]) * f
  car.angle = Math.atan2(a[1] - b[1], b[0] - a[0])
  car.braking = t > brake - 2.6 && t < start
  car.blink = run.turn && s > -42 && s < d.at(-2) && time % 0.64 < 0.32
  car.speed = Math.min(1, Math.max(0, t - start, brake - t) / 2.6)
  car.scale = Math.min(1, (s - d[0]) / 9, (d.at(-1) - s) / 9)
  car.paint = run.paint
  car.d = s
  return true
}
