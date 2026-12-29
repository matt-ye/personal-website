import * as T from 'three'
import { random } from './taipei.js'
const gold = 0xffc37e,
  ivory = 0xffeed3,
  ice = 0x71ddff,
  indigo = 0x908aff,
  red = 0xff628a
const { PI, sin, cos } = Math
const v2 = (p) => p.map(([x, z]) => new T.Vector2(x, z))
const spline = (p) => new T.CatmullRomCurve3(p.map(([x, z]) => new T.Vector3(x, 0, z)))
function inside(x, z, p) {
  let result = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [u, v] = p[i],
      [a, b] = p[j]
    if (v > z != b > z && x < ((a - u) * (z - v)) / (b - v) + u) result = !result
  }
  return result
}
export async function prepare(data) {
  const url = new URL('./npm34.json', import.meta.url)
  const geo =
    url.protocol === 'file:'
      ? JSON.parse(await (await import('node:fs/promises')).readFile(url, 'utf8'))
      : await fetch(url).then((r) => r.json())
  data.south = geo
  const scale = (p) => p.map(([x, z]) => [x * 5, z * 5])
  data.parks.push(scale(geo.zhishan), scale(geo.zhide))
  data.roads = geo.paths.map(([w, p]) => [w, scale(p)])
  data.buildings = [[38, 0, scale(geo.museum)], ...geo.blocks.map(([h, p]) => [h * 3 || 8, 0, scale(p)])]
  data.ground = (x, z) => (inside(x, z, geo.zhishan) || inside(x, z, geo.zhide) ? 0 : 1.22)
}

function fill(b, ring, y, c, holes = []) {
  const points = [...ring, ...holes.flat()]
  const top = (i) => [points[i][0], y, points[i][1]]
  for (const [i, j, k] of T.ShapeUtils.triangulateShape(v2(ring), holes.map(v2)))
    b.tri(top(i), top(j), top(k), new T.Color(c))
}

function garden({ batch, scene, beam, mobile, lamps }, geo) {
  const b = batch(),
    rng = random(3401)
  const lakes = [geo.zhishan, geo.zhide]
  fill(
    b,
    [
      [-680, -680],
      [680, -680],
      [680, 680],
      [-680, 680],
    ],
    1.2,
    0x193531,
    lakes,
  )
  for (const p of [geo.isleA, geo.isleB]) fill(b, p, 1.2, 0x213e39)
  for (const p of [...lakes, geo.isleA, geo.isleB])
    p.forEach(([x, z], i) => {
      const [u, v] = p[(i + 1) % p.length]
      b.face([x, 0, z], [u, 0, v], [u, 1.08, v], [x, 1.08, z], 0x405259)
      if (i % 3 === 0) b.box(x, 1.2, z, 0.42, 0.32, 0.42, gold)
    })
  for (const [w, path] of geo.paths)
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i],
        len = Math.hypot(x - u, z - v)
      if (!len || Math.hypot(x, z) > (mobile ? 237 : 340)) continue
      const dx = ((v - z) * 0.5 * w) / len,
        dz = ((x - u) * 0.5 * w) / len
      const pt = (s, k) => [x + (u - x) * s + k * dx, 1.27, z + (v - z) * s + k * dz]
      b.face(pt(0, 1), pt(1, 1), pt(1, -1), pt(0, -1), w < 2 ? 0x645854 : 0x324050)
      if (len > 5)
        for (let j = 3; j < len; j += mobile ? 14 : 9) {
          const [a, , c] = pt(j / len, 1.3)
          b.box(a, 1.2, c, 0.105, 1.85, 0.105, 0x51646c)
          b.box(a, 3, c, 0.32, 0.24, 0.32, ivory)
          lamps?.push([a, 1.27, c, 1.85])
        }
    }
  for (const [floors, p] of geo.blocks) {
    const roof = 1.4 + (floors ? floors * 1.7 : 2 + rng() * 4.5)
    fill(b, p, roof, 0x465467)
    p.forEach(([x, z], i) => {
      const [u, v] = p[(i + 1) % p.length]
      b.face([x, 1, z], [u, 1, v], [u, roof, v], [x, roof, z], 0x354359)
      if (Math.hypot(u - x, v - z) > 5) beam(b, [x, roof - 0.6, z], [u, roof - 0.6, v], 0.22, 0x997355)
    })
  }
  for (let i = 0; i < (mobile ? 720 : 1500); i++) {
    const x = rng() * 520 - 240,
      z = rng() * 450 - 220
    if (
      lakes.some((p) => inside(x, z, p)) ||
      inside(x, z, geo.museum) ||
      (Math.abs(x) < 55 && z > 85 && z < 196) ||
      Math.hypot(x - 58, z - 109) < 14 ||
      Math.hypot(x - 8, z - 95) < 14
    )
      continue
    const s = 1.22 + rng() * 2.1
    b.box(x, 1.2, z, 0.32, 2, 0.32, 0x55392e)
    b.box(x, 2.3, z, s * 0.66, s * 0.39, s * 0.66, 0x132d2d, 1.46)
    b.box(x, 2.3 + s * 0.39, z, s, s * 0.73, s, rng() < 0.45 ? 0x254c40 : 0x1a4340, 0.22)
  }
  // Recessed step lighting on the water-facing promenade.
  const shore = geo.zhishan
  for (let i = 0; i < shore.length; i++) {
    const [x, z] = shore[i],
      [u, v] = shore[(i + 1) % shore.length]
    b.face([x, 1.08, z], [u, 1.08, v], [u, 1.24, v], [x, 1.24, z], 0xa59981)
    if (Math.hypot(u - x, v - z) > 3)
      beam(b, [x, 0.94, z], [(x + u) / 2, 0.94, (z + v) / 2], 0.105, 0xffbf79)
  }
  scene.add(b.mesh())
}

// Loft from the surveyed exterior and courtyard edges instead of extruding a flat footprint.
function pavilion({ mobile, beam }, b, outer, inner, glass = false) {
  const n = mobile ? 40 : 64
  const a = spline(outer).getSpacedPoints(n),
    c = spline(inner).getSpacedPoints(n)
  function point(i, t, v, out = 0) {
    const u = i / n,
      p = a[i],
      q = c[i],
      s = sin(PI * u)
    const w = Math.hypot(q.x - p.x, q.z - p.z) || 1
    const crown = glass
      ? 4.6 + 11.3 * sin(PI * u) ** 0.73
      : 9.4 + 11 * sin(PI * (u + 0.075)) + 3.2 * cos(u * PI * 2)
    const lift = crown + (glass ? 1.2 : 2.3) * sin(PI * t) * s - 2 * t * s
    const k = t + ((glass ? -1 : 1) * (1 - 2 * t) * v * 2.7 * s - out) / w
    return [p.x + (q.x - p.x) * k, 1.65 + lift * v, p.z + (q.z - p.z) * k]
  }
  for (let i = 0; i < n; i++) {
    const p = (v, out = 0) => point(i, 0, v, out),
      q = (v, out = 0) => point(i + 1, 0, v, out)
    for (let j = 0; j < 5; j++) {
      const s = j / 5,
        t = (j + 1) / 5
      b.face(
        point(i, s, 1),
        point(i + 1, s, 1),
        point(i + 1, t, 1),
        point(i, t, 1),
        glass
          ? [0x8496a3, 0x536a7e, 0x446278, 0x657989, 0x7f8c95][j]
          : [0x354555, 0x2f3f52, 0x293547, 0x232b41, 0x202739][j],
      )
    }
    b.face(
      point(i, 1, 0),
      point(i + 1, 1, 0),
      point(i + 1, 1, 1),
      point(i, 1, 1),
      glass ? 0x896846 : 0x242e43,
    )
    beam(b, p(1), q(1), 0.29, glass ? ivory : 0x82acc2)
    if (glass) {
      for (let j = 0; j < 6; j++) {
        const y = j / 6,
          z = (j + 1) / 6
        const color = new T.Color([0x74533b, 0xf2b971, 0xfcd095, 0xcb965c, 0xa27b53, 0x6b5c53][j])
        b.face(p(y), q(y), q(z), p(z), color.multiplyScalar(0.55 + 0.4 * sin(i * 0.23) ** 2))
        beam(b, p(y), q(y), 0.15, 0x41383b)
      }
      if (i % 6 === 0) {
        beam(b, p(0.05, 0.04), p(0.05, -1.4), 0.23, gold)
        beam(b, p(0.34, 0.17), p(0.34, -1.2), 0.16, ivory)
      }
      beam(b, p(0, 0.1), p(1, 0.1), 0.16, 0x272e36)
      if (i % 5 === 0) beam(b, p(0, 0.16), p(1, 0.16), 0.27, 0x9c856d)
    } else {
      b.face(p(0), q(0), q(1), p(1), 0x1d2835)
      beam(b, p(0.065, 0.13), q(0.065, 0.13), 0.18, gold)
      // Flush metal discs. The stagger and reflectivity vary across the ink wash.
      const rows = mobile ? 13 : 22
      for (let j = 1; j < rows; j++) {
        const v = j / rows,
          light = sin(i * 0.27 + v * 5) + cos(v * 13 - i * 0.135)
        const s = 0.15 + 0.036 * light,
          u = j % 2 ? 0.35 : 0.65
        const mix = (h, t) => p(h, 0.09).map((k, l) => k + (q(h, 0.09)[l] - k) * t)
        const d = 0.32 / rows
        b.face(
          mix(v - d, u),
          mix(v, u + s),
          mix(v + d, u),
          mix(v, u - s),
          light > 1.1 ? 0xa4cbe1 : light > 0 ? 0x597184 : 0x39475e,
        )
      }
    }
  }
  for (const i of [0, n])
    for (let k = 0; k < 5; k++) {
      const f = (j, v) => point(i, j / 5, v)
      b.face(f(k, 0), f(k + 1, 0), f(k + 1, 1), f(k, 1), glass ? 0x836344 : 0x26354b)
    }
}

function crossing({ beam, mobile }, b, path, main = false) {
  const line = spline(path),
    n = main ? (mobile ? 48 : 80) : 24
  const deck = (t, s = 0, h = 0) => {
    const p = line.getPointAt(t),
      d = line.getTangentAt(t)
    return [p.x + d.z * s, 1.42 + (main ? 3.25 : 1.1) * sin(PI * t) + h, p.z - d.x * s]
  }
  const arch = (t) => deck(t, 2.15 + 2.9 * sin(PI * t), 15.7 * Math.max(0, sin((PI * (t - 0.07)) / 0.76)))
  const w = main ? 2.1 : 1.4
  for (let i = 0; i < n; i++) {
    const t = i / n,
      u = (i + 1) / n
    b.face(deck(t, -w), deck(t, w), deck(u, w), deck(u, -w), 0xa39585)
    if (main) {
      for (const side of [-1, 1]) {
        const k = side * (w - 0.27)
        b.face(
          deck(t, k, 0.02),
          deck(t, k + side * 0.13, 0.02),
          deck(u, k + side * 0.13, 0.02),
          deck(u, k, 0.02),
          0xe7c082,
        )
      }
      if (i % 3 === 0) beam(b, deck(t, -w, 0.02), deck(t, w, 0.02), 0.047, 0x645866)
    }
    b.face(deck(t, -w, -0.49), deck(t, w, -0.49), deck(u, w, -0.49), deck(u, -w, -0.49), 0x485464)
    for (const sign of [-1, 1]) {
      const k = w * sign
      b.face(deck(t, k), deck(u, k), deck(u, k, -0.49), deck(t, k, -0.49), 0x889bb2)
      beam(b, deck(t, k, 0.59), deck(u, k, 0.59), 0.09, ivory)
      beam(b, deck(t, k), deck(t, k, 0.6), 0.08, 0x9cadbe)
      beam(
        b,
        deck(t, k, -0.28),
        deck(u, k, -0.28),
        0.19,
        main ? new T.Color().setHSL(0.54 + t * 0.25, 0.86, 0.7) : gold,
      )
    }
    if (main && t >= 0.065 && t < 0.83) {
      beam(b, arch(t), arch(u), 0.67, new T.Color().setHSL(0.59 + 0.13 * sin(t * 6.3), 0.82, 0.68))
      if (i % 2 === 0) beam(b, deck(t, w), arch(t), 0.087, 0xabc7ec)
    }
  }
}

// One GPU point cloud for the luminous water columns, crossing fans, and mist.
// Evaluate from cue time so seeks, pauses and replays never need a particle reset.
function fountain({ scene, mobile }) {
  const seeds = [],
    rng = random(3402)
  for (let i = -14; i <= 14; i++) {
    const count = (mobile ? 32 : 65) * (i % 7 === 0 ? 3 : 1)
    for (let j = 0; j < count; j++) seeds.push(i, j / count, rng())
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  const clock = { value: 0 }
  const spray = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { clock },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
  uniform float clock;
  varying vec3 tint;
  void main(){
   float i=position.x;
   float seed=position.z;
   float t=clock;
   float f=fract(position.y+t*.74);
   #ifdef STREAM
   seed=.5;f=position.y;
   #endif
   float arc=4.*f*(1.-f);
   float pulse=.5+.5*cos(t*3.141593-i*.48);
   float fan=.5+.5*sin(t*1.570796);
   float high=1.-step(.1,mod(abs(i),7.));
   float h=1.+pulse*5.+high*(4.+7.*fan);
   float show=smoothstep(.0,1.1,t)*(1.-smoothstep(30.,32.,t));
   float angle=i*.097;
   vec3 p=vec3(54.+i*1.63, .15, 73.+5.*cos(angle));
   float side=mod(i,2.)*2.-1.;
   p.x+=side*(1.4+5.5*fan)*f*(1.-high*.84)+(seed-.5)*f*f*2.;
   p.y+=arc*h*show*(.8+.2*seed);
   p.z+=f*(3.+sin(i+t))+(seed-.5)*arc*1.6;
   #ifdef STREAM
   p.x+=position.z*(.069+.075*f);
   #endif
   vec3 c=mix(vec3(.035,.44,1.),vec3(.74,.04,1.),.5+.5*sin(i*.21+t*.785398));
   c=mix(c,vec3(1.,.45,.09),smoothstep(26.,29.,t)*(.54+.42*cos(i*.44)));
   tint=c*(.4+.6*seed)*show*(.95-.55*f);
   vec4 eye=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*eye;
   gl_PointSize=clamp((150.+205.*seed)/max(-eye.z,1.),1.4,10.);
  }`,
      fragmentShader: `
   varying vec3 tint;
   void main(){
    vec2 d=gl_PointCoord-.5;
    float s=max(0.,1.-4.*dot(d,d));
    gl_FragColor=vec4(tint,s*s*.54);
    #include <colorspace_fragment>
   }`,
    }),
  )
  spray.frustumCulled = false
  scene.add(spray)
  // A translucent core follows the same trajectory as the individual droplets.
  const ribbons = [],
    indices = []
  const segments = mobile ? 16 : 26
  for (let i = -14; i <= 14; i++)
    for (let j = 0; j <= segments; j++) {
      const a = ribbons.length / 3
      for (const side of [-1, 1]) ribbons.push(i, j / segments, side)
      if (j) indices.push(a - 2, a - 1, a, a, a - 1, a + 1)
    }
  const stream = new T.BufferGeometry()
  stream.setAttribute('position', new T.Float32BufferAttribute(ribbons, 3))
  stream.setIndex(indices)
  const core = new T.Mesh(
    stream,
    new T.ShaderMaterial({
      uniforms: { clock },
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
      defines: { STREAM: 1 },
      vertexShader: spray.material.vertexShader,
      fragmentShader: `varying vec3 tint;void main(){gl_FragColor=vec4(tint,.78);
   #include <colorspace_fragment>
   }`,
    }),
  )
  core.material.forceSinglePass = true
  core.frustumCulled = false
  scene.add(core)
  const rays = new T.BufferGeometry()
  const positions = new T.Float32BufferAttribute(new Float32Array(9 * 9), 3)
  rays.setAttribute('position', positions)
  const fade = []
  for (let i = 0; i < 9; i++) fade.push(1, 0, 0)
  rays.setAttribute('fade', new T.Float32BufferAttribute(fade, 1))
  const flash = { value: 0 }
  const mesh = new T.Mesh(
    rays,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      uniforms: { flash },
      vertexShader: `attribute float fade;varying float f;void main(){f=fade;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float flash;varying float f;void main(){gl_FragColor=vec4(.23,.56,1.,f*flash);}`,
    }),
  )
  mesh.frustumCulled = false
  scene.add(mesh)
  return (_, cue) => {
    const t = Math.max(0, cue)
    clock.value = t
    flash.value = 0.46 * sin((t * PI) / 4) ** 4
    for (let i = 0; i < 9; i++) {
      const x = 13 + i * 0.52,
        a = (i - 4) * 0.135 + 0.28 * sin((t * PI) / 4)
      positions.setXYZ(i * 3, x, 2, 31)
      for (let j = 0; j < 2; j++)
        positions.setXYZ(
          i * 3 + 1 + j,
          x + 75 * sin(a + 0.56) + (j - 0.5) * 2,
          11 + 2 * i,
          31 + 60 * cos(a),
        )
    }
    positions.needsUpdate = true
  }
}

export function build(kit) {
  const { scene, batch, data, beam } = kit
  const geo = data.south,
    b = batch()
  garden(kit, geo)
  fill(b, geo.museum, 1.68, 0x80746e)
  fill(b, geo.court, 1.74, 0x486779)
  const tail = geo.tail
  fill(b, tail, 10, 0x374661)
  tail.forEach(([x, z], i) => {
    const [u, v] = tail[(i + 1) % tail.length]
    b.face([x, 1, z], [u, 1, v], [u, 10, v], [x, 10, z], 0x28354a)
    beam(b, [x, 10, z], [u, 10, v], 0.16, ice)
  })
  const { ink, glass } = geo
  pavilion(kit, b, ink.slice(1, 21), [ink[0], ...ink.slice(21).reverse()])
  pavilion(kit, b, glass.slice(2, 23), [glass[0], ...glass.slice(23).reverse()], true)
  crossing(kit, b, geo.bridge, true)
  crossing(kit, b, geo.north)
  crossing(kit, b, geo.east)
  const model = b.mesh()
  model.userData.contact = 'building'
  scene.add(model)
  return fountain(kit)
}

export const labels = [
  ['墨色初開', 'Opening'],
  ['逐波', 'Ripples'],
  ['水扇', 'Water fans'],
  ['空中花束', 'Bouquets'],
  ['雙月', 'Twin moons'],
  ['藍光水幕', 'Blue veil'],
  ['垂金', 'Willows'],
  ['霞光', 'Twilight'],
  ['湖光終章', 'Reflections'],
]
export function score(fx) {
  // Off-site display compressed toward the skyline. No surveyed launch coordinates.
  const row = Array.from({ length: 7 }, (_, i) => ({ at: [-92 + i * 30, 2, -250], yaw: i % 2 ? 0 : PI }))
  const palette = [gold, ice, red, indigo, ivory]
  function shell(t, i, y, c, speed = 40) {
    const p = row[i].at,
      q = [p[0], y, p[2]]
    fx.lift(t - 0.88, p, q, c)
    fx.burst(t, q, c, { speed, count: 115, glitter: c === gold || c === ivory })
  }
  for (const [j, t] of [0, 2.8, 6, 9, 12.5, 16, 20, 24, 27].entries()) {
    if (j === 5) continue
    fx.chase(t + 0.08, row, palette, 0.11, j % 2 ? 'alternate' : 'inward')
    if (j === 2 || j === 7)
      row.forEach((p, i) => fx.fan(t + 0.24 + i * 0.065, p, i % 2 ? ice : gold, i % 2 ? 1 : -1))
    if (j === 4 || j === 3) {
      for (const i of [1, 5]) {
        const q = [row[i].at[0], 94, -250]
        fx.lift(t + 0.11, row[i].at, q, gold)
        if (j === 4) fx.rings(t + 0.99, q, palette)
        else fx.split(t + 0.99, q, red, ivory)
      }
    } else if (j === 8) {
      for (let i = 0; i < 7; i++)
        shell(
          28.51 + 0.06 * Math.abs(i - 3),
          i,
          124 - 11 * Math.abs(i - 3),
          [gold, ice, red, ivory][i % 4],
          48,
        )
    } else {
      if (j === 6) fx.curtain(t + 0.5, [-82, 52, -250], [85, 52, -250], gold, 45)
      for (const i of [1, 3, 5]) shell(t + 1 + i * 0.12, i, i === 3 ? 110 : 78, palette[(i + j) % 5])
    }
  }
}
