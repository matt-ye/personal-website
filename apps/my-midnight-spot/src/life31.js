import * as T from 'three'

function instances(kit, b, n, name) {
  const source = b.mesh(),
    m = new T.InstancedMesh(source.geometry, source.material, n)
  m.frustumCulled = false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.name = name
  kit.scene.add(m)
  return m
}
export function traffic31(kit, paths) {
  const pose = new T.Object3D(),
    groups = []
  for (const bike of [false, true]) {
    const b = kit.batch(),
      n = bike ? (kit.mobile ? 24 : 48) : kit.mobile ? 38 : 72
    const box = (...args) => b.box(...args)
    if (bike) {
      box(0, 0.12, 0, 0.31, 0.28, 0.88, 0xa95637)
      box(0, 0.38, -0.09, 0.31, 0.34, 0.31, 0x36546b)
      box(0, 0.72, -0.05, 0.25, 0.23, 0.27, 0xe5e1ce)
      for (const s of [-1, 1]) box(0, 0.01, s * 0.34, 0.1, 0.26, 0.25, 0x151928)
      box(0, 0.3, 0.48, 0.21, 0.17, 0.04, 0xfff2bb)
      box(0, 0.22, -0.46, 0.21, 0.13, 0.04, 0xff3529)
    } else {
      box(0, 0.13, 0, 0.93, 0.33, 2.15, 0xc7d2dd)
      box(0, 0.46, -0.12, 0.83, 0.26, 1.3, 0x233747)
      box(0, 0.72, -0.15, 0.84, 0.06, 1.13, 0xbbc9d5)
      for (const s of [-1, 1]) {
        for (const f of [-1, 1]) box(0.43 * s, 0.01, 0.67 * f, 0.13, 0.3, 0.35, 0x171e26)
        box(s * 0.31, 0.26, 1.085, 0.24, 0.13, 0.04, 0xfff2c3)
        box(s * 0.31, 0.26, -1.085, 0.24, 0.13, 0.04, 0xff3025)
      }
    }
    const mesh = instances(kit, b, n, bike ? 'Scooters' : 'Bridge cars')
    for (let i = 0; i < n; i++)
      mesh.setColorAt(i, new T.Color([0xffffff, 0xffcf83, 0x88caff, 0xe8938a][i % 4]))
    groups.push({ mesh, bike })
  }
  return (t) => {
    for (const { mesh, bike } of groups) {
      for (let i = 0; i < mesh.count; i++) {
        const dir = i % 2 ? 1 : -1,
          other = !bike && i % 5 === 0
        const path = paths[other ? 1 : 0]
        const lane = bike ? 6.31 + (i % 3) * 0.89 : other ? 1 + (i % 2) * 2 : 0.89 + (i % 3) * 1.78
        const u = (((i * 0.61803399 + (dir * t) / 96) % 1) + 1) % 1
        const at = (s) => path.sample(s, dir * lane, 0.052)
        const p = at(u),
          q = at(Math.min(1, u + 0.001)),
          r = at(Math.max(0, u - 0.001))
        pose.position.set(...p)
        pose.lookAt(
          p[0] + dir * (q[0] - r[0]),
          p[1] + dir * (q[1] - r[1]),
          p[2] + dir * (q[2] - r[2]),
        )
        pose.updateMatrix()
        mesh.setMatrixAt(i, pose.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}

export function visitors(kit) {
  const b = kit.batch(),
    n = kit.mobile ? 42 : 80
  b.box(0, 0.32, 0, 0.21, 0.33, 0.145, 0xffffff)
  b.box(0, 0.656, 0, 0.16, 0.184, 0.16, 0xffc092)
  b.box(0, 0.802, -0.02, 0.175, 0.085, 0.19, 0x31283a)
  for (const s of [-1, 1]) {
    b.box(s * 0.06, 0, 0, 0.077, 0.34, 0.1, 0x2c354b)
    b.box(s * 0.13, 0.36, 0.02, 0.054, 0.24, 0.079, 0xe9aa76)
  }
  const people = instances(kit, b, n, 'Pier crowd'),
    pose = new T.Object3D()
  for (let i = 0; i < n; i++)
    people.setColorAt(
      i,
      new T.Color([0xffae86, 0x7bc1d1, 0x97a0db, 0xf6e0c2, 0xc66050, 0xfbd064][i % 6]),
    )
  // Counter queues, small groups and walkers on the river promenade.
  return (t) => {
    for (let i = 0; i < n; i++) {
      const walk = i % 4 === 0,
        a = (i * 0.618 + t / 32) * Math.PI * 2
      const x = walk ? Math.sin(a) * 13.5 : (((i * 0.618) % 1) - 0.5) * 27
      const scale = 0.84 + 0.22 * ((i * 0.419) % 1)
      pose.position.set(
        x,
        1.26 + (walk ? 0.026 * Math.sin(8 * a) : 0),
        walk ? 0.87 + 0.31 * Math.cos(a) : i % 3 === 0 ? -6.53 : i % 3 === 1 ? -0.93 : -0.17,
      )
      pose.scale.setScalar(scale)
      pose.rotation.set(
        0,
        walk
          ? Math.atan2(13.5 * Math.cos(a), -0.31 * Math.sin(a))
          : Math.PI + 0.36 * Math.sin(a * 2),
        0.035 * Math.cos(a * 4),
      )
      pose.updateMatrix()
      people.setMatrixAt(i, pose.matrix)
    }
    people.instanceMatrix.needsUpdate = true
  }
}
