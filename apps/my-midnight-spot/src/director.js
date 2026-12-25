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
export function director(camera, constrain, river = false, penghu = false) {
  const p = camera.position
  const distance = Math.hypot(p.x, p.z)
  const radius = spring(distance, 2.3),
    altitude = spring(p.y, 2.1)
  const focus = spring(river ? 22 : 55, 2.7),
    speed = spring(0, 3.2)
  let yaw = Math.atan2(p.x, p.z),
    elapsed = 0
  const orientation = camera.quaternion.clone(),
    target = new Vector3()
  return (id, progress, seconds, pace) => {
    const dt = Math.min(0.1, seconds)
    elapsed += dt
    const [a, b] = shots[id]
    const u = MathUtils.smoothstep(progress, 0, 0.87)
    const goal = (i) => MathUtils.lerp(a[i], b[i], u)
    const r = radius(goal(0) * (penghu ? 0.88 : river ? 1.34 : 1), dt)
    yaw += MathUtils.degToRad(speed(goal(3) * pace, dt)) * dt
    p.set(
      Math.sin(yaw) * r,
      altitude(goal(1) * (penghu ? 0.42 : river ? 0.61 : 1), dt),
      Math.cos(yaw) * r,
    )
    constrain(p)
    camera.lookAt(
      target.set(penghu ? -10 : 0, focus(goal(2) * (penghu ? 0.31 : river ? 0.41 : 1), dt), 0),
    )
    if (elapsed < 1.25)
      camera.quaternion.slerp(orientation, 1 - MathUtils.smoothstep(elapsed, 0, 1.25))
  }
}
