import { MathUtils, Vector3 } from 'three'

// Chapter ID -> horizontal radius, altitude, target height, degrees/sec.
// Each pair describes the beginning and end of a shot, independent of playlist slot.
const shots = [
  [
    [176, 65, 50, 7],
    [159, 111, 63, 10],
  ], // follow the launch up the tower
  [
    [145, 119, 56, 12],
    [121, 155, 63, 15],
  ], // rise above the spiral
  [
    [174, 94, 53, 9],
    [187, 68, 61, 7],
  ], // separate the fans in profile
  [
    [166, 77, 73, 6],
    [147, 102, 76, 8],
  ], // room above the aerial
  [
    [126, 186, 70, 11],
    [120, 207, 72, 12],
  ], // look down into the rings
  [
    [154, 110, 47, 9],
    [159, 79, 65, 7],
  ], // tilt up through the glitter
  [
    [175, 67, 59, 7],
    [154, 84, 51, 6],
  ], // follow falling trails
  [
    [157, 105, 64, 10],
    [142, 142, 72, 12],
  ],
  [
    [164, 121, 65, 9],
    [194, 71, 57, 6],
  ], // pull back for the finale
]

// Critically damped response with retained velocity. A seek changes the
// destination only; the drone's position and heading never use the seek time.
function spring(value, rate) {
  let velocity = 0
  return (goal, dt) => {
    const error = value - goal
    const c = velocity + rate * error
    const decay = Math.exp(-rate * dt)
    velocity = (velocity - rate * c * dt) * decay
    value = goal + (error + c * dt) * decay
    return value
  }
}
// Taipei is the reference. Other stages scale the same nine shots: orbit is the
// circle's center, look is what the lens faces, both [x, z]. A stage with homes
// swings within arc of the nearest one instead of circling behind its landmark.
const taipei = { radius: 1, altitude: 1, focus: 1, from: 55 }
export function director(camera, constrain, stage = taipei) {
  const p = camera.position
  const [cx, cz] = stage.orbit ?? [0, 0],
    [lx, lz] = stage.look ?? [0, 0]
  const { homes, arc } = stage
  let yaw = Math.atan2(p.x - cx, p.z - cz),
    distance = Math.hypot(p.x - cx, p.z - cz),
    height = p.y,
    elapsed = 0,
    home = 0,
    phase = 0
  if (homes) {
    const off = (a) => Math.atan2(Math.sin(yaw - a), Math.cos(yaw - a))
    home = homes.reduce((a, b) => (Math.abs(off(b)) < Math.abs(off(a)) ? b : a))
    yaw = home + off(home)
    phase = Math.asin(MathUtils.clamp((yaw - home) / arc, -1, 1))
    // Too far to fly there in one breath: cut to the show, as an editor would.
    if (distance > 260 || Math.abs(yaw - home) > arc + 1) {
      yaw = home + arc * Math.sin(phase)
      distance = 170 * stage.radius
      height = 100 * stage.altitude
      elapsed = 2
    }
  }
  const radius = spring(distance, 2.3),
    altitude = spring(height, 2.1),
    turn = spring(yaw, 1.6)
  const focus = spring(stage.from, 2.7),
    speed = spring(0, 3.2)
  const orientation = camera.quaternion.clone(),
    target = new Vector3()
  return (id, progress, seconds, pace) => {
    const dt = Math.min(0.1, seconds)
    elapsed += dt
    const [a, b] = shots[id]
    const u = MathUtils.smoothstep(progress, 0, 0.87)
    const goal = (i) => MathUtils.lerp(a[i], b[i], u)
    const r = radius(goal(0) * stage.radius, dt)
    const step = MathUtils.degToRad(speed(goal(3) * pace, dt)) * dt
    if (homes) {
      phase += step / arc
      yaw = turn(home + arc * Math.sin(phase), dt)
    } else yaw += step
    p.set(
      cx + Math.sin(yaw) * r,
      altitude(goal(1) * stage.altitude, dt),
      cz + Math.cos(yaw) * r,
    )
    constrain(p)
    camera.lookAt(target.set(lx, focus(goal(2) * stage.focus, dt), lz))
    if (elapsed < 1.25)
      camera.quaternion.slerp(orientation, 1 - MathUtils.smoothstep(elapsed, 0, 1.25))
  }
}
