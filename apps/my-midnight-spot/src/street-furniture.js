import * as T from 'three'

// The input is nearest-first. Thin dense rows by grid cell, never move a point.
export function spaced(rows, limit, cell) {
  const taken = new Set(),
    points = []
  for (const row of rows) {
    const [x, z] = row
    const d = Math.hypot(x, z)
    const size = cell * (d < 490 ? 0.52 : d < 950 ? 1 : 1.7)
    const key = Math.round(x / size) + ',' + Math.round(z / size) + ',' + size
    if (taken.has(key)) continue
    taken.add(key)
    points.push(row)
  }
  if (points.length <= limit) return points
  // Spend half the budget at full density near the tower. Sample the remainder
  // across the whole catchment, including streets visited in free flight.
  const near = Math.floor(limit * 0.5)
  const stride = (points.length - near) / (limit - near)
  return Array.from(
    { length: limit },
    (_, i) => points[i < near ? i : near + Math.floor((i - near) * stride)],
  )
}

// Warm pools on the road and a soft halo around each lamp head.
export function pools() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `varying vec2 p;
  void main(){
    p=position.xy*2.;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
  }`,
    fragmentShader: `varying vec2 p;
  void main(){
    float v=max(0.,1.-dot(p,p));
    gl_FragColor=vec4(.95,.54,.21,.24*v*v*v);
  }`,
  })
}

export function bulbs(tinted = false) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    defines: tinted ? { TINT: 1 } : {},
    vertexShader: `attribute float power;
  varying float fade;
  #ifdef TINT
  attribute vec3 tint;
  varying vec3 vTint;
  #endif
  void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    #ifdef TINT
    vTint=tint;
    #endif
    fade=(1.-smoothstep(120.,530.,-p.z))*.93;
    gl_PointSize=clamp(1250.*power/max(1.,-p.z),2.5,24.);
  }`,
    fragmentShader: `varying float fade;
  #ifdef TINT
  varying vec3 vTint;
  #else
  const vec3 vTint=vec3(1.,.78,.47);
  #endif
  void main(){
    vec2 p=gl_PointCoord-.5;
    float r=dot(p,p);
    gl_FragColor=vec4(vTint,fade*(exp(-180.*r)+.38*exp(-19.*r)));
  }`,
  })
}

export function lighting(scene, rows, level, batch, mobile, retail) {
  const locations = [],
    power = [],
    poles = batch()
  const floor = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    pools(),
    mobile ? 480 : 1150,
  )
  const transform = new T.Object3D()
  transform.rotation.x = -Math.PI / 2
  let i = 0
  for (const [x, z, h, w] of spaced(rows, mobile ? 2000 : 4100, mobile ? 22 : 13)) {
    const u = x / 5,
      v = z / 5,
      y = level(x, z),
      top = y + h / 5
    const energy = T.MathUtils.clamp(Math.sqrt(w / 100), 0.72, 1.28)
    locations.push(u, top, v)
    power.push(energy)
    const arcade = retail && x > 231 && x < 278 && z < -220 && z > -565
    if (i >= floor.instanceMatrix.count && !arcade) continue
    const r = 0.032
    poles.face([u - r, y, v], [u + r, y, v], [u + r, top, v], [u - r, top, v], 0x93949b)
    poles.face([u, y, v - r], [u, y, v + r], [u, top, v + r], [u, top, v - r], 0x565976)
    if (!mobile) poles.box(u, top - 0.09, v, 0.35, 0.09, 0.21, 0xffdfa3)
    if (i >= floor.instanceMatrix.count) continue
    const size = (2.5 + h * 0.25) * energy
    transform.position.set(u, y + 0.265, v)
    transform.scale.set(size, size, 1)
    transform.updateMatrix()
    floor.setMatrixAt(i++, transform.matrix)
  }
  floor.count = i
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(locations, 3))
  g.setAttribute('power', new T.Float32BufferAttribute(power, 1))
  const heads = new T.Points(
    g,
    bulbs(),
  )
  scene.add(poles.mesh(), floor, heads)
}
