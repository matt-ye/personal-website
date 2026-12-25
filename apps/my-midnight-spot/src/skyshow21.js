import * as T from 'three'

// Each outline has its own palette. Resample by arc length, then match nearby
// columns once so a seek never needs a simulation warm-up.
const ice = 0x63eaff,
  sun = 0xffaf45,
  white = 0xfff6da,
  pink = 0xff5396,
  blue = 0x547fff
const turn = 2 * Math.PI
function curve(color, fn, n = 64) {
  return [color, ...Array.from({ length: n + 1 }, (_, i) => fn((i / n) * turn))]
}
const circle = (x, y, r, c) => curve(c, (a) => [x + r * Math.cos(a), y + r * Math.sin(a)])
const wave = (y, c) => curve(c, (a) => [a * 6 - 19, y + Math.sin(a * 2) * 0.83])
function heart(x, y, r, c) {
  return curve(c, (a) => [
    x + r * Math.sin(a) ** 3,
    y + (r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))) / 16,
  ])
}
const star = (x, y, r, c) =>
  curve(c, (a) => [x + r * Math.cos(a) * Math.abs(Math.cos(a)) ** 2, y + r * Math.sin(a) ** 3])
const designs = [
  [
    [sun, [-16, -5], [14, -5], [10, -9], [-11, -9], [-16, -5]],
    [white, [-2, -3], [-2, 14], [-15, -3], [-2, -3]],
    [ice, [0, -3], [0, 10], [11, -3], [0, -3]],
    circle(12, 8, 3.5, sun),
    wave(-12, blue),
  ],
  [
    [
      ice,
      [-20, 7],
      [-15, 6],
      [-12, 3],
      [-9, 7],
      [-5, 8],
      [-8, 2],
      [-11, 0],
      [-8, -3],
      [-4, 0],
      [0, 3],
      [6, 4],
      [11, 3],
      [15, 1],
      [17, -3],
      [16, -6],
      [13, -8],
      [6, -10],
      [0, -10],
      [-6, -8],
      [-11, -5],
      [-14, 0],
      [-18, 2],
      [-20, 7],
    ],
    [white, [1, -6], [6, -7], [12, -6], [17, -3]],
    circle(10, -2, 1, white),
    [blue, [-4, -5], [1, -5], [-2, -9], [-6, -10], [-4, -5]],
    [ice, [5, 6], [4, 10], [1, 13], [-2, 12]],
    [ice, [6, 6], [7, 10], [10, 12], [13, 11]],
    star(17, 7, 2, sun),
  ],
  [
    heart(-6, 2, 11, pink),
    heart(7, -1, 10, sun),
    star(-18, 10, 2.6, ice),
    star(18, -8, 2.4, white),
  ],
  [
    [
      white,
      [-21, 6],
      [-16, 7],
      [-9, 6],
      [-3, 3],
      [0, 0],
      [5, 6],
      [12, 10],
      [20, 11],
      [13, 8],
      [9, 5],
      [5, 1],
      [3, -3],
      [0, -5],
      [-3, -3],
      [-8, 1],
      [-14, 4],
      [-21, 6],
    ],
    star(-4, 11, 3, sun),
    star(15, -2, 3.5, ice),
    wave(-10, ice),
    wave(-13, blue),
  ],
]
function sample(paths, n) {
  const segments = []
  let length = 0
  for (const [tint, ...p] of paths) {
    const c = new T.Color(tint)
    for (let i = 1; i < p.length; i++) {
      const [x, y] = p[i - 1],
        dx = p[i][0] - x,
        dy = p[i][1] - y
      const size = Math.hypot(dx, dy)
      if (size) segments.push({ x, y, dx, dy, size, c, start: length })
      length += size
    }
  }
  let j = 0
  const out = Array.from({ length: n }, (_, i) => {
    const d = ((i + 0.5) * length) / n
    while (j + 1 < segments.length && segments[j + 1].start <= d) j++
    const { x, y, dx, dy, start, size, c } = segments[j],
      t = (d - start) / size
    return [x + t * dx, y + t * dy, c.r, c.g, c.b]
  }).sort((a, b) => a[0] - b[0])
  const sorted = []
  for (let i = 0; i < n; i += 12) sorted.push(...out.slice(i, i + 12).sort((a, b) => a[1] - b[1]))
  return sorted
}
export function skyshow(scene, mobile) {
  const n = mobile ? 144 : 216,
    frames = designs.map((d) => sample(d, n))
  const g = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage)
  const rgb = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position', pos)
  g.setAttribute('color', rgb)
  const height = { value: 720 },
    viewport = new T.Vector4()
  const points = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { height },
      vertexColors: true,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float height; varying vec3 led;
 void main(){led=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 gl_PointSize=clamp(3.15*height/max(gl_Position.w,1.),4.,42.);}`,
      fragmentShader: `varying vec3 led;
 void main(){float r=length(gl_PointCoord-.5)*2.;
 float core=1.-smoothstep(.08,.34,r);
 float glow=exp(-5.*r*r);
 gl_FragColor=vec4(led*(.54*glow+core)+.29*core,1.-smoothstep(.77,1.,r));}`,
    }),
  )
  points.name = 'Penghu aerial lights'
  points.frustumCulled = false
  points.onBeforeRender = (r) => {
    height.value = r.getCurrentViewport(viewport).w
  }
  scene.add(points)
  return (time, on) => {
    points.visible = on
    if (!on) return
    const phase = (((time % 32) + 32) % 32) / 8
    const k = Math.floor(phase),
      p = T.MathUtils.smoothstep(phase - k, 0.63, 1)
    const a = frames[k],
      b = frames[(k + 1) % frames.length],
      spread = 4 * p * (1 - p)
    for (let i = 0; i < n; i++) {
      const u = a[i],
        v = b[i]
      const x = (u[0] + (v[0] - u[0]) * p) * 1.26
      pos.setXYZ(
        i,
        -88 + 0.16 * x + spread * 5 * Math.cos(i * 1.6),
        76 + (u[1] + (v[1] - u[1]) * p) * 1.26 + spread * 2 * Math.sin(i),
        13 + x,
      )
      const intensity = (1 - 0.44 * spread) * (0.94 + 0.06 * Math.sin(i + (turn * time) / 4))
      rgb.setXYZ(
        i,
        (u[2] + (v[2] - u[2]) * p) * intensity,
        (u[3] + (v[3] - u[3]) * p) * intensity,
        (u[4] + (v[4] - u[4]) * p) * intensity,
      )
    }
    pos.needsUpdate = rgb.needsUpdate = true
  }
}
