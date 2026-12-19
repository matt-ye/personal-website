import { junctions, localSignal, signal } from './traffic13.js'
import { fleet, arrival } from './cars.js'
import * as T from 'three'

// TM2 east / south metres. Positive normal points to the driver's right.
export function section(tags, rank, typical) {
  const { oneway = 0, forward = 0, backward = 0 } = tags
  const n = Math.max(
    1,
    tags.lanes ||
      forward + backward ||
      typical ||
      (oneway ? [0, 1, 2, 3, 3] : [0, 2, 2, 4, 6])[rank],
  )
  const split =
    oneway === 1 || (!oneway && n === 1)
      ? 0
      : oneway === -1
        ? n
        : Math.max(1, Math.min(n - 1, backward || (forward ? n - forward : Math.floor(n / 2))))
  const width = tags.width || n * (rank === 1 ? 2.65 : 3.25) + 0.6
  const walk = (side) => {
    const s = tags['sidewalk:' + side] || tags.sidewalk
    if (s === 'no' || s === 'none' || ((s === 'left' || s === 'right') && side !== s)) return 0
    return rank === 1 ? (s ? 1.5 : 0) : rank === 2 ? 2.2 : 3
  }
  return { n, split, width, left: walk('left'), right: walk('right') }
}

export function roadNetwork(scene, data, level, batch, mobile) {
  const modern = !data.v12
  const { roads, crossings, signals } = data.lanes
  const typical = new Map(),
    key = (t) => t.name + '|' + Math.abs(t.oneway || 0)
  for (const t of roads) {
    const count = t.lanes || (t.forward || 0) + (t.backward || 0)
    if (t.name && count) {
      const k = key(t)
      if (!typical.has(k)) typical.set(k, [])
      typical.get(k).push(count)
    }
  }
  for (const [k, a] of typical) typical.set(k, a.sort((a, b) => a - b)[Math.floor(a.length / 2)])
  const base = batch(),
    paint = batch(),
    poles = batch(),
    grid = new Map()
  const bucket = (x, z) => Math.floor(x / 32) * 4096 + Math.floor(z / 32)
  const routes = []
  const positions = [],
    attrs = [],
    moves = [],
    indices = []
  const radius = mobile ? 750 : 1150
  const joins = new Map()
  for (const [, path] of data.roads)
    for (const p of [path[0], path.at(-1)]) joins.set(String(p), (joins.get(String(p)) || 0) + 1)
  data.roads.forEach(([rank, path], index) => {
    const tags = roads[index]
    const { n, split, width, left, right } = section(tags, rank, typical.get(key(tags)))
    const half = width / 2
    // Use the segment nearest the junction to set one phase for a curved way.
    let along = 0,
      total = 0,
      nearest = Infinity,
      east = false
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        dx = path[i][0] - x,
        dz = path[i][1] - z,
        L = Math.hypot(dx, dz)
      if (L < 0.2) continue
      const near = Math.min(
        Math.hypot(x - 93, z - 117),
        Math.hypot(path[i][0] - 93, path[i][1] - 117),
      )
      if (near < nearest) {
        nearest = near
        east = Math.abs(dx) > Math.abs(dz)
        along = (east ? (x - 93) / dx : (z - 117) / dz) * L - total
      }
      total += L
    }
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        dx = path[i][0] - x,
        dz = path[i][1] - z,
        L = Math.hypot(dx, dz)
      if (L < 0.2) continue
      const u = dx / L,
        v = dz / L,
        near = Math.hypot(x + dx * 0.5, z + dz * 0.5) < radius + L * 0.5
      function point(d, o, h) {
        const a = x + u * d - v * o,
          b = z + v * d + u * o
        return [a / 5, level(a, b) + h, b / 5]
      }
      const count = Math.ceil(L / 22)
      for (let j = 0; j < count; j++) {
        const a = (j * L) / count,
          b = ((j + 1) * L) / count
        const strip = (l, r, h, color) =>
          base.face(point(a, l, h), point(b, l, h), point(b, r, h), point(a, r, h), color)
        if (near && (left || right)) {
          strip(-half - left, half + right, 0.114, 0x837980)
          if (rank > 1 && Math.hypot(x + u * a, z + v * a) < 340) {
            for (let q = a; q < b; q += 2.5)
              for (const [l, r] of [
                [-half - left, -half],
                [half, half + right],
              ]) {
                if (r - l > 0.3)
                  base.face(
                    point(q, l, 0.128),
                    point(q + 0.055, l, 0.128),
                    point(q + 0.055, r, 0.128),
                    point(q, r, 0.128),
                    0x594e5c,
                  )
              }
          }
          strip(-half - 0.24, half + 0.24, 0.14, 0xb09d90)
        }
        strip(-half, half, 0.18, rank >= 2 ? 0x3c3949 : 0x373448)
      }
      if (!near || rank < 2 || width / n < 2.05) {
        along += L
        continue
      }
      const seg = { point, x, z, u, v, L, half, split, n }
      for (let d = 0; d <= L + 12; d += 12) {
        const id = bucket(x + u * Math.min(d, L), z + v * Math.min(d, L))
        if (!grid.has(id)) grid.set(id, new Set())
        grid.get(id).add(seg)
      }

      if (Math.hypot(x + dx * 0.5, z + dz * 0.5) < (mobile ? 225 : 365) + L * 0.5)
        routes.push({ ...seg, east, along })
      const cutA = i === 1 && joins.get(String(path[0])) > 2 ? 8 : 0
      const cutB = i === path.length - 1 && joins.get(String(path.at(-1))) > 2 ? 8 : 0
      for (let j = 0; j <= count; j++) {
        const d = (j * L) / count,
          k = positions.length / 3
        for (const edge of [-1, 1]) {
          positions.push(...point(d, edge * half, 0.232))
          attrs.push(((edge + 1) * n) / 2, n, split, width / n)
          moves.push(along + d, d - cutA, L - d - cutB, east ? 1 : 0)
        }
        if (j) indices.push(k - 2, k - 1, k, k, k - 1, k + 1)
      }
      along += L
    }
  })
  scene.add(base.mesh())
  function snap([x, z]) {
    const id = bucket(x, z)
    let best = 3,
      hit
    for (const a of [-4096, 0, 4096])
      for (const b of [-1, 0, 1]) {
        for (const s of grid.get(id + a + b) || []) {
          const d = Math.max(0, Math.min(s.L, (x - s.x) * s.u + (z - s.z) * s.v))
          const dist = Math.hypot(x - s.x - d * s.u, z - s.z - d * s.v)
          if (dist < best) {
            best = dist
            hit = { ...s, d }
          }
        }
      }
    return hit
  }
  // Suppress conflicting points rather than shifting surveyed locations.
  function onPavement([x, z]) {
    const id = bucket(x, z)
    for (const a of [-4096, 0, 4096])
      for (const b of [-1, 0, 1])
        for (const s of grid.get(id + a + b) || []) {
          const d = (x - s.x) * s.u + (z - s.z) * s.v
          if (d >= 0 && d <= s.L && Math.abs((z - s.z) * s.u - (x - s.x) * s.v) < s.half - 0.28)
            return true
        }
    return false
  }
  for (const points of ['trees', 'lamps'])
    if (data[points]) data[points] = data[points].filter((p) => !onPavement(p))
  const lamps = [[], []]
  for (const p of crossings) {
    if (Math.hypot(p[0], p[1]) > radius) continue
    const s = snap(p)
    if (!s) continue
    const { point, d, half } = s
    // At the central junction the four approaches have staggered crossings.
    const east = Math.abs(s.u) > Math.abs(s.v)
    const [cx, cz] = p
    if (Math.abs(cx - 93) < 22 && Math.abs(cz - 117) < 22) {
      const approach = east ? (cx > 93 && cz < 117) || (cx < 93 && cz > 117) : true
      if (approach) {
        const sign = east ? 1 : cz < 117 ? -1 : 1
        const l = east ? -half : sign < 0 ? -half : 0,
          r = east ? half : sign < 0 ? 0 : half
        const a = d - sign * 3,
          b = d - sign * 3.5
        paint.face(
          point(a, l, 0.22),
          point(b, l, 0.22),
          point(b, r, 0.22),
          point(a, r, 0.22),
          0xfff2dd,
        )
      }
    }
    const count = Math.max(2, Math.round(half * 1.8)),
      pitch = (2 * half) / count
    for (let j = 0; j < count; j++) {
      const l = -half + (j + 0.2) * pitch,
        r = l + pitch * 0.59
      paint.face(
        point(d - 1.8, l, 0.215),
        point(d + 1.8, l, 0.215),
        point(d + 1.8, r, 0.215),
        point(d - 1.8, r, 0.215),
        0xe5ded1,
      )
    }
  }
  for (const p of signals) {
    if (Math.hypot(p[0], p[1]) > (mobile ? 480 : 760)) continue
    if (modern && localSignal(...p)) continue
    const central = Math.abs(p[0] - 93) < 1 && Math.abs(p[1] - 117) < 8
    const s = snap(central ? (p[1] < 117 ? [106, 110.9] : [80, 122.7]) : p)
    if (!s) continue
    const { point, d, half, u, v, n, split } = s
    const axis = Math.abs(u) > Math.abs(v) ? 1 : 0
    for (const side of [-1, 1]) {
      if ((side === -1 && !split) || (side === 1 && split === n)) continue
      const o = side * (half + 0.68),
        stop = central ? d - 2 : d + side * 7
      const [x, y, z] = point(stop, o, 0.14)
      poles.box(x, y, z, 0.048, 1.1, 0.048, 0x96909a)
      const [a, , b] = point(stop, o - side * 1.95, 0)
      poles.box(a, y + 1.05, b, axis ? 0.05 : 0.83, 0.05, axis ? 0.83 : 0.05, 0xaaa6a3)
      const [c, , e] = point(stop, o - side * 3.55, 0)
      poles.box(c, y + 0.86, e, axis ? 0.105 : 0.45, 0.178, axis ? 0.45 : 0.105, 0x141725)
      for (let j = -1; j <= 1; j++) {
        const [f, , g] = point(stop - side * 0.31, o - side * (3.55 + j * 0.67), 0)
        lamps[axis].push([f, y + 0.95, g])
      }
    }
  }
  // Opposing north/south signal heads at the corners of Songzhi Road.
  if (!modern)
    for (const [x, z, sign] of [
      [104.7, 97, 1],
      [81, 136, -1],
    ]) {
      const a = x / 5,
        b = z / 5,
        y = level(x, z) + 0.14
      poles.box(a, y, b, 0.048, 1.1, 0.048, 0x96909a)
      poles.box(a - sign * 0.48, y + 1.05, b, 1, 0.05, 0.05, 0xaaa6a3)
      poles.box(a - sign * 0.9, y + 0.86, b, 0.45, 0.178, 0.105, 0x141725)
      for (let j = -1; j <= 1; j++)
        lamps[0].push([a - sign * (0.9 + j * 0.134), y + 0.95, b + sign * 0.063])
    }
  if (modern)
    for (const j of junctions)
      j.lanes.forEach((lanes, dir) => {
        if (!lanes.length) return
        const a = (dir * Math.PI) / 2 + j.angles[(dir + 2) % 4],
          u = Math.cos(a),
          v = Math.sin(a)
        const stop = j.stop[dir] - 2.6
        const verge = j === junctions[3] && dir % 2 ? 4.6 : Math.max(...lanes) + 2.1
        const x = j.x - stop * u - verge * v,
          z = j.z - stop * v + verge * u
        const h = level(x, z) + 0.16
        poles.box(x / 5, h, z / 5, 0.054, 1.12, 0.054, 0x96909a)
        poles.box(
          (x + 2 * v) / 5,
          h + 1.06,
          (z - 2 * u) / 5,
          dir % 2 ? 0.87 : 0.05,
          0.05,
          dir % 2 ? 0.05 : 0.87,
          0xaaa6a3,
        )
        const c = (x + 3.55 * v) / 5,
          e = (z - 3.55 * u) / 5
        poles.box(c, h + 0.84, e, dir % 2 ? 0.53 : 0.125, 0.21, dir % 2 ? 0.125 : 0.53, 0x141725)
        for (let k = -1; k <= 1; k++)
          lamps[1 - (dir % 2)].push([
            c + 0.16 * k * v - 0.075 * u,
            h + 0.945,
            e - 0.16 * k * u - 0.075 * v,
            j.offset,
          ])
        if (j !== junctions[0]) {
          const corner = (d, r) => {
            const b = x + v * r - u * d,
              m = z - u * r - v * d
            return [b / 5, level(b, m) + 0.22, m / 5]
          }
          const w = Math.min(verge, lanes.length === 1 ? 3.3 : 10.1)
          paint.face(corner(0, 0.65), corner(0.45, 0.65), corner(0.45, w), corner(0, w), 0xfff2dd)
        }
      })
  const move = fleet(scene, batch, level, routes, mobile, modern, data.v13)
  scene.add(paint.mesh(), poles.mesh())
  const bulbs = lamps.map((list) => {
    const m = new T.InstancedMesh(
      new T.SphereGeometry(0.055, 6, 4),
      new T.MeshBasicMaterial(),
      list.length,
    )
    list.forEach(([x, y, z], i) => m.setMatrixAt(i, new T.Matrix4().makeTranslation(x, y, z)))
    scene.add(m)
    return m
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('lanes', new T.Float32BufferAttribute(attrs, 4))
  geo.setAttribute('motion', new T.Float32BufferAttribute(moves, 4))
  geo.setIndex(indices)
  const clock = { value: 0 }
  const mat = new T.ShaderMaterial({
    uniforms: { clock },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec4 lanes,motion;
      varying vec4 road,travel; varying vec2 xy;
      void main(){xy=position.xz*5.;road=lanes;travel=motion;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float clock;
      varying vec4 road,travel; varying vec2 xy;
      void main(){
        float lane=floor(road.x), dir=lane<road.z?-1.:1.;
        float offset=(fract(road.x)-.5)*road.w;
        float d=travel.x;
        float edge=min(road.x,road.y-road.x)*road.w;
        float line=abs(fract(road.x+.5)-.5)*road.w;
        float aa=clamp(fwidth(road.x)*road.w,.025,.36);
        float mark=0.;
        vec3 ink=vec3(.82,.81,.78);
        if(edge<.42)mark=abs(edge-.24);
        else if(road.z>0.&&road.z<road.y&&abs(road.x-road.z)<.4){
          ink=vec3(1.,.68,.21); mark=abs(line-.18);
        }else mark=mod(d,9.)<4.?line:2.;
        float alpha=(1.-smoothstep(.075,.13+aa,mark))*smoothstep(0.,1.,min(travel.y,travel.z));
        float phase=fract(clock*2.+.5*(1.-travel.w));
        float car=mod(phase*154.-dir*d-${arrival}.-mod(lane*17.,24.)+7.,154.)-7.;
        // Keep the centre of the Xinyi / Songzhi junction clear of paint.
        vec2 delta=abs(xy-vec2(93.,117.));
        if(delta.x<11.&&delta.y<13.)alpha=0.;
        ${modern ? 'if((abs(xy.x-94.4)<12. && abs(xy.y+212.7)<14.) || (abs(xy.x+95.3)<16. && abs(xy.y+213.9)<15.) || (abs(xy.x+314.45)<12. && abs(xy.y-108.)<18.)) alpha=0.; if(abs(xy.x)<424.&&xy.y> -320.&&xy.y<218.){gl_FragColor=vec4(ink,alpha);return;}' : ''}
        float w=abs(offset);
        float trail=(1.-smoothstep(0.,26.,car))*step(0.,car)*(1.-smoothstep(.08,.81,w));
        vec3 glow=dir>0.?vec3(1.,.23,.12):vec3(.57,.84,1.);
        vec3 color=mix(ink*alpha,glow,trail*.79);
        alpha=max(alpha,trail*.8);
        if(length(xy)>${mobile ? 225 : 365}.&&abs(car)<2.2&&w<.88){
          color=vec3(.45,.53,.64)+.25*mod(lane,2.);
          if(abs(abs(car)-1.14)<.36)color=vec3(.12,.16,.24);
          if(abs(car)>1.76&&w>.32)color=car<0.?vec3(.95,1.,1.):vec3(1.,.12,.04);
          alpha=1.;
        }
        gl_FragColor=vec4(color,alpha);
      }`,
  })
  mat.forceSinglePass = true
  scene.add(new T.Mesh(geo, mat))
  const colors = [0xff3325, 0xffb323, 0x39ffc0, 0x353442].map((c) => new T.Color(c))
  let last = -1
  return (t, duration) => {
    clock.value = (Math.max(0, t) % duration) / duration
    move(clock.value)
    const phase = (clock.value * 2) % 1
    const state = phase < 0.43 ? 0 : phase < 0.5 ? 1 : phase < 0.93 ? 2 : 3
    const tick = modern
      ? Math.floor(clock.value * 32) * 2 + ((clock.value * 32) % 1 >= 0.88 ? 1 : 0)
      : state
    if (tick === last) return
    last = tick
    bulbs.forEach((m, i) => {
      const on = (i === 1) === state < 2 ? (state % 2 ? 1 : 2) : 0
      for (let j = 0; j < m.count; j++) {
        const light = modern ? signal(clock.value * 32, i, lamps[i][j][3] || 0) : on
        m.setColorAt(j, colors[j % 3 === light ? light : 3])
      }
      if (m.count) m.instanceColor.needsUpdate = true
    })
  }
}
