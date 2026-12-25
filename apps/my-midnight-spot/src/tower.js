import * as T from 'three'

// Coordinates are in 5 m units. Keep the eight terrace heights shared with
// the launcher score. Dimensions of the fittings are estimates from photos.
export function tower(scene, batch, mobile, trace, buildings) {
  const tiers = []
  const blocks = skyline(buildings, mobile ? 6 : 12)
  const mirror = paneMirror(mobile, tiers)
  const shell = batch(),
    windows = batch(),
    lamps = batch()
  const coords = []
  const sides = [
    (x, y, d) => [x, y, d],
    (x, y, d) => [d, y, -x],
    (x, y, d) => [-x, y, -d],
    (x, y, d) => [-d, y, x],
  ]
  const metal = 0x86a5ac,
    edge = 0xcde2dd,
    bronze = 0xd7ba84,
    dark = 0x223848
  const shaded = (color, gain) => new T.Color(color).multiplyScalar(gain)

  // Turned metal profiles. The section runs from the rear lip to the face.
  function lathe(point, profile, steps) {
    const at = (i, r, d) => {
      const a = (i * Math.PI * 2) / steps
      return point(r * Math.cos(a), r * Math.sin(a), d)
    }
    for (let j = 1; j < profile.length; j++) {
      const [r, z] = profile[j - 1],
        [R, Z, c] = profile[j]
      for (let i = 0; i < steps; i++) {
        const gain = 0.78 + 0.37 * Math.sin(((i + 0.5) * Math.PI * 2) / steps + 0.4)
        shell.face(at(i, r, z), at(i + 1, r, z), at(i + 1, R, Z), at(i, R, Z), shaded(c, gain))
      }
    }
  }
  function ruyi(side, y, r, scale) {
    const at = (x, v, d) => side(x * scale, y + v * scale, r + d * scale)
    // Curled metal ribbons against a dark oval. The stem joins two bosses.
    const rim = mobile ? 12 : 20
    lathe(
      (x, v, d) => at(x, v * 0.45, d),
      [
        [0.68, 0.04],
        [0.68, 0.19, dark],
        [0.59, 0.22, bronze],
        [0, 0.22, 0x425061],
      ],
      rim,
    )
    for (const sign of [-1, 1]) {
      const n = mobile ? 9 : 15
      function spiral(i, w) {
        const t = i / n,
          theta = t * 7.5 - 0.9
        const radius = 0.26 - 0.19 * t + w
        return at(sign * (0.295 + radius * Math.cos(theta)), radius * Math.sin(theta) * 0.79, 0.235)
      }
      for (let k = 0; k < n; k++)
        shell.face(spiral(k, 0), spiral(k + 1, 0), spiral(k + 1, 0.049), spiral(k, 0.049), edge)
    }
    shell.face(
      at(-0.08, -0.07, 0.24),
      at(0.08, -0.07, 0.24),
      at(0.035, -0.64, 0.24),
      at(-0.035, -0.64, 0.24),
      bronze,
    )
    for (const v of [-0.1, -0.67])
      lathe(
        (x, z, d) => at(x, v + z, d),
        [
          [0.15, 0.24],
          [0.15, 0.29, dark],
          [0.12, 0.31, edge],
          [0, 0.32, bronze],
        ],
        mobile ? 7 : 10,
      )
  }

  // Two setbacks on every corner give three convex ridges. Share the same
  // outline between glass, spandrels and roof so the notches remain open.
  function section(y, h, bottom, top, rows, step, kind) {
    const slope = (top - bottom) / h
    tiers.push({ y, top: y + h, k: slope, b: bottom - y * slope })
    const podium = kind === 'base',
      crown = kind === 'crown'
    const outline = (r) =>
      step
        ? [
            [-r + 2 * step, r],
            [r - 2 * step, r],
            [r - 2 * step, r - step],
            [r - step, r - step],
            [r - step, r - 2 * step],
            [r, r - 2 * step],
            [r, -r + 2 * step],
          ]
        : [
            [-r, r],
            [r, r],
          ]
    const low = outline(bottom),
      high = outline(top)
    const ring = sides.flatMap((fn) => high.slice(0, step ? 5 : 1).map(([x, z]) => fn(x, y + h, z)))
    const contour = ring.map(([x, , z]) => new T.Vector2(x, z))
    for (const [a, b, c] of T.ShapeUtils.triangulateShape(contour, []))
      shell.tri(ring[a], ring[b], ring[c], new T.Color(0x55707d))
    for (const [index, side] of sides.entries()) {
      const gain = [1, 0.66, 0.82, 1.16][index]
      const Y = y + h
      for (let i = 0; i < (step ? 5 : 1); i++) {
        const at = (j, t) =>
          side(
            T.MathUtils.lerp(low[j][0], high[j][0], t),
            y + h * t,
            T.MathUtils.lerp(low[j][1], high[j][1], t),
          )
        const cols = i ? 2 : podium ? 36 : crown ? 16 : 32
        windows.face(
          at(i, 0),
          at(i + 1, 0),
          at(i + 1, 1),
          at(i, 1),
          shaded(0xffffff, i === 1 || i === 3 ? 0.65 : 1),
        )
        // Interpolate column distance divided by the local wall width. Linear
        // UVs across a trapezoid would kink each mullion along its diagonal.
        const a = i ? 1 : bottom - 2 * step,
          b = i ? 1 : top - 2 * step
        coords.push(
          0,
          0,
          a,
          cols * a,
          0,
          a,
          cols * b,
          rows,
          b,
          cols * b,
          rows,
          b,
          0,
          rows,
          b,
          0,
          0,
          a,
        )
        const ledge = (f, z, d) => {
          const x = T.MathUtils.lerp(high[i][0], high[i + 1][0], f)
          const v = T.MathUtils.lerp(high[i][1], high[i + 1][1], f)
          const dip = i || podium || crown ? 0 : 0.22 * (1 - Math.abs(2 * f - 1)) ** 2
          return side(x * (1 + d / top), Y + z - dip, v * (1 + d / top))
        }
        const n = i || podium || crown ? 1 : 6
        for (let j = 0; j < n; j++) {
          const band = (lo, d0, hi, d1, color, target = shell) =>
            target.face(
              ledge(j / n, lo, d0),
              ledge((j + 1) / n, lo, d0),
              ledge((j + 1) / n, hi, d1),
              ledge(j / n, hi, d1),
              shaded(color, gain),
            )
          band(-0.28, 0.002, -0.23, 0.115, dark)
          band(-0.23, 0.115, -0.18, 0.115, metal)
          band(-0.18, 0.115, -0.075, 0.122, 0x203345)
          band(-0.075, 0.122, 0, 0.16, edge)
          band(0, 0.16, 0, -0.012, metal)
          band(-0.155, 0.132, -0.115, 0.132, 0x8fe0e6, lamps)
        }
      }
      if (podium) {
        lathe(
          (x, z, d) => side(x, Y - 0.95 + z, top + d),
          [
            [1.7, -0.06],
            [1.7, 0.69, dark],
            [1.67, 0.74, edge],
            [1.49, 0.74, bronze],
            [1.45, 0.76, edge],
            [0, 0.76, 0x265264],
          ],
          mobile ? 24 : 40,
        )
        for (let j = -4; j <= 4; j++) {
          const x = 0.31 * j,
            len = Math.sqrt(1.42 ** 2 - x * x)
          for (const sign of [-1, 1]) {
            const p = (a, b) =>
              side(sign === 1 ? a : b, Y - 0.95 + (sign === 1 ? b : a), top + 0.77)
            shell.face(p(x, -len), p(x + 0.013, -len), p(x + 0.013, len), p(x, len), metal)
          }
        }
        for (let j = 0; j < 6; j++) {
          const t = Y - 3.2 - j * 0.95,
            r = top + ((bottom - top) * (Y - t)) / h + 0.05
          shell.face(
            side(-2, t, r),
            side(2, t, r),
            side(2, t + 0.085, r),
            side(-2, t + 0.085, r),
            edge,
          )
        }
      } else {
        ruyi(side, Y - (crown ? 1.65 : 0.23), top + 0.15, crown ? 0.77 : 1)
        // Sculpted bracket at the outer end of each ledge.
        for (const sign of [-1, 1]) {
          const p = (a, b, c) => side(sign * (top - 2 * step + a), Y + b, top + c)
          const path = [
            [-0.18, -0.62],
            [0.17, -0.46],
            [0.32, 0.12],
            [0.16, 0.27],
            [-0.08, 0.03],
          ]
          for (let j = 0; j < path.length; j++) {
            const [a, b] = path[j],
              [u, v] = path[(j + 1) % path.length]
            shell.face(
              p(a, b, -0.28),
              p(u, v, -0.28),
              p(u, v, 0.17),
              p(a, b, 0.17),
              j === 2 ? edge : metal,
            )
            shell.tri(
              p(a, b, 0.17),
              p(u, v, 0.17),
              p(0.08, -0.1, 0.22),
              shaded(j % 2 ? bronze : edge, gain),
            )
          }
          lamps.face(
            p(0.11, 0.12, 0.22),
            p(0.24, 0.12, 0.22),
            p(0.24, 0.2, 0.22),
            p(0.11, 0.2, 0.22),
            0xff4134,
          )
        }
      }
    }
  }
  section(0, 23, 7.6, 5.62, 23, 0, 'base')
  for (let i = 0; i < 8; i++) section(23 + 7.4 * i, 7.4, 5.06, 6.12, 8, 0.49, 'office')

  // Narrow ninth module, projecting brows and a louvred plant room.
  section(82.2, 6.48, 2.51, 3.13, 9, 0, 'crown')
  for (let j = 0; j <= 9; j++) {
    const w = 5.1 + j * 0.138 + (j > 6 ? 0.32 : 0.08)
    shell.box(0, 82.2 + j * 0.72, 0, w, 0.085, w, j > 6 ? edge : metal)
    if (j > 6) shell.box(0, 82.2 + j * 0.72 - 0.08, 0, w, 0.08, w, dark)
  }
  // Service rail and the paired antenna racks on the shoulders of the crown.
  for (const side of sides) {
    const bar = (x0, y0, x1, y1, z, w, c) => {
      const angle = Math.atan2(y1 - y0, x1 - x0),
        a = (Math.sin(angle) * w) / 2,
        b = (Math.cos(angle) * w) / 2
      shell.face(
        side(x0 + a, y0 - b, z),
        side(x1 + a, y1 - b, z),
        side(x1 - a, y1 + b, z),
        side(x0 - a, y0 + b, z),
        c,
      )
    }
    for (const sign of [-1, 1]) {
      const x = sign * 3.9
      for (let i = 0; i < 4; i++)
        bar(x + i * 0.225 * sign, 82.2, x + i * 0.225 * sign, 83.05, 4.55, 0.038, metal)
      for (const y of [82.38, 82.78, 83]) bar(x, y, x + 0.71 * sign, y, 4.55, 0.049, dark)
      bar(sign * 3.6, 82.22, sign * 2.38, 83.55, 2.65, 0.18, metal)
    }
    bar(-2.92, 89.08, 2.92, 89.08, 2.92, 0.036, metal)
    for (let j = -5; j <= 5; j++) bar(j * 0.584, 88.77, j * 0.584, 89.08, 2.92, 0.028, dark)
  }
  const roof = (x, z, d) => [x, d, z]
  shell.box(0, 88.76, 0, 3.12, 1.9, 3.12, dark)
  for (let j = 0; j < 13; j++) shell.box(0, 88.79 + j * 0.143, 0, 3.3, 0.055, 3.3, metal)
  for (let j = 0; j < 5; j++) {
    const r = 1.82 + j * 0.115,
      y = 90.65 + j * 0.146
    lathe(
      roof,
      [
        [r - 0.23, y - 0.08],
        [r, y, dark],
        [r, y + 0.045, edge],
        [0, y + 0.045, metal],
      ],
      mobile ? 16 : 28,
    )
  }
  // An uninterrupted square shaft below the ring galleries. No taper to a needle.
  shell.box(0, 91.22, 0, 1.1, 9.48, 1.1, metal)
  for (const side of sides) {
    for (const x of [-0.53, 0, 0.52]) {
      shell.face(
        side(x, 91.22, 0.554),
        side(x + 0.026, 91.22, 0.554),
        side(x + 0.026, 100.7, 0.554),
        side(x, 100.7, 0.554),
        dark,
      )
    }
    for (let j = 0; j < 23; j++) {
      const y = 91.45 + j * 0.408
      shell.face(
        side(-0.55, y, 0.555),
        side(0.55, y, 0.555),
        side(0.55, y + 0.033, 0.555),
        side(-0.55, y + 0.033, 0.555),
        dark,
      )
      if (j >= 13) {
        for (const x of [-0.45, 0.055])
          shell.face(
            side(x, y + 0.06, 0.566),
            side(x + 0.395, y + 0.06, 0.566),
            side(x + 0.395, y + 0.27, 0.566),
            side(x, y + 0.27, 0.566),
            0x243743,
          )
      }
    }
  }
  for (let j = 0; j < 9; j++) {
    const y = 96.43 + j * 0.456
    lathe(
      roof,
      [
        [0.42, y - 0.06],
        [0.88, y - 0.06, dark],
        [0.88, y + 0.025, metal],
        [0.88, y + 0.064, edge],
        [0.42, y + 0.064, 0x425b60],
      ],
      mobile ? 16 : 24,
    )
    lamps.box(0, y + 0.095, 0, 1.15, 0.065, 1.15, 0xffc379)
  }
  shell.box(0, 100.7, 0, 1.21, 0.25, 1.21, metal, 0.61)
  lathe(
    roof,
    [
      [0.34, 100.95],
      [0.39, 101.06, metal],
      [0.39, 101.13, edge],
      [0.34, 101.32, metal],
      [0.22, 101.45, edge],
      [0, 101.5, metal],
    ],
    mobile ? 14 : 24,
  )
  lamps.box(0, 101.46, 0, 0.13, 0.14, 0.13, 0xff4830)

  const body = shell.mesh(),
    lighting = lamps.mesh(),
    panes = windows.mesh()
  panes.geometry.setAttribute('gridCell', new T.Float32BufferAttribute(coords, 3))
  const day = { value: 0 },
    power = { value: 1 },
    flash = { value: 0 }
  // Procedural curtain wall keeps the mullions and interior lights in one draw.
  // Anti-alias window seams by pixel footprint to avoid distant crawling.
  panes.onBeforeRender = (_renderer, _scene, camera) =>
    mirror.project(camera.position, day.value ? null : trace)
  panes.material.addEventListener('dispose', () => mirror.texture.dispose())
  panes.material.customProgramCacheKey = () => 'tower16-' + blocks.length
  panes.material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      day,
      power,
      flash,
      mirrorMap: { value: mirror.texture },
      blocks: { value: blocks.map((b) => b.center) },
      halfSize: { value: blocks.map((b) => b.size) },
    })
    shader.vertexShader =
      'attribute vec3 gridCell; varying vec3 coord; varying vec3 wall;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      coord=gridCell;
      wall=position;
    `,
      )
    shader.fragmentShader =
      `
      uniform float day, power, flash;
      uniform sampler2D mirrorMap;
      #if ${blocks.length} > 0
      uniform vec3 blocks[${blocks.length}];
      uniform vec2 halfSize[${blocks.length}];
      #endif
      varying vec3 coord;
      varying vec3 wall;
      float hashPane(vec2 p){
        vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
    ` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 normalFace=normalize(cross(dFdx(wall),dFdy(wall)));
      vec3 viewRay=normalize(cameraPosition-wall);
      vec3 reflected=reflect(-viewRay,normalFace);
      float sunlight=clamp(.53+.48*dot(normalFace,vec3(-.72,.25,.66)),0.,1.);
      vec2 cell=vec2(coord.x/coord.z,coord.y);
      vec2 local=fract(cell);
      vec2 blur=min(vec2(.37),fwidth(cell)*.48+.001);
      vec2 edgeDist=min(local,1.-local);
      vec2 trim=1.-smoothstep(vec2(.035,.018)-blur,vec2(.035,.018)+blur,edgeDist);
      float spandrel=1.-smoothstep(.21-blur.y,.21+blur.y,local.y);
      float haze=smoothstep(-.35,.46,reflected.y+.15*reflected.x);
      float shine=pow(max(dot(reflected,vec3(-.65,.14,.745)),0.),18.);
      float seed=floor(wall.y*.127 - cell.y*.1175+.4)*61.+sign(normalFace.x+normalFace.z)*8.;
      float pane=hashPane(floor(cell)+seed);
      float room=hashPane(vec2(floor(cell.x/3.),floor(cell.y))+seed);
      vec3 glass=mix(vec3(.004,.028,.057),vec3(.035,.18,.216),day);
      glass+=mix(vec3(.021,.068,.087),vec3(.29,.42,.45),day)*haze;
      glass*= (.46+.72*sunlight)*(.88+.19*pane)*(1.-.57*spandrel);
      glass+=vec3(.72,.74,.64)*shine*(.17+.58*day);
      float office=step(.74,room)*step(.17,pane)*power*(1.-day)*(1.-spandrel);
      vec3 lit=mix(vec3(.31,.65,.83),vec3(1.,.68,.29),step(.9,room));
      glass=mix(glass,lit*(.34+.43*pane),office);
      vec2 resolve=1.-smoothstep(vec2(.28),vec2(.85),fwidth(cell));
      trim=mix(vec2(.07,.036),trim,resolve);
      float seam=max(trim.x,trim.y);
      vec3 silver=mix(vec3(.157,.284,.30),vec3(.49,.65,.67),day)*(.43+.72*sunlight);
      glass=mix(glass,silver,seam);
      if(wall.y>23. && wall.y<82.2){
        float lift=mod(wall.y-23.,7.4);
        float lateral=min(abs(wall.x),abs(wall.z));
        float cone=1.-smoothstep(.03,.13+lift*.38,abs(lateral-3.8));
        glass+=vec3(.56,.78,.95)*power*(1.-day)*cone*exp(-lift*1.65);
      }
      float reflectedFlare=pow(max(0.,dot(reflected,normalize(vec3(.72,.19,.68)))),9.);
      float blaze=flash*(.012+.032*sunlight+.27*reflectedFlare);
      glass+=vec3(1.,.55,.27)*blaze*(.55+.55*pane)*(1.-spandrel*.78);
      float nearestBlock=10000.;
       vec3 cityInk=vec3(0.);
      #if ${blocks.length} > 0
       for(int i=0;i<${blocks.length};i++){
         vec3 centre=blocks[i];
         vec2 inv=mix(vec2(-1.),vec2(1.),step(vec2(0.),reflected.xz))/max(abs(reflected.xz),vec2(.00001));
         vec2 mid=(centre.xz-wall.xz)*inv;
         vec2 extent=halfSize[i]*abs(inv);
         vec2 lo=mid-extent,hi=mid+extent;
         float d=max(lo.x,lo.y);
         float alt=wall.y+reflected.y*d;
         if(d>0. && d<nearestBlock && d<min(hi.x,hi.y) && alt>0. && alt<centre.y){
           nearestBlock=d;
           vec2 hit=wall.xz+reflected.xz*d-centre.xz;
           vec2 unit=vec2(lo.x>lo.y?hit.y:hit.x,alt)*vec2(1.6,1.12);
           float roomLight=step(.64,hashPane(floor(unit)+float(i)));
           float aperture=step(.21,fract(unit.x))*step(.35,fract(unit.y));
           cityInk=vec3(.007,.017,.035)+vec3(.12,.104,.068)*power*roomLight*aperture;
         }
       }
      #endif
       float silvering=(1.-seam)*(.86+.14*pane)*(1.-spandrel*.8)*(1.-office*.73);
       if(nearestBlock<9999.)glass=mix(glass,cityInk,silvering*.68);
       float side=step(abs(normalFace.z),abs(normalFace.x));
       float lateralPos=mix(wall.x,wall.z,side);
       vec2 st=vec2((side+.5+lateralPos/16.)*.5,wall.y/96.);
       vec3 glint=texture2D(mirrorMap,st).rgb;
       glass+=glint*silvering*(1.-day)*1.35;
      diffuseColor.rgb*=glass;
    `,
      )
  }
  for (const part of [body, panes]) part.userData.contact = 'tower'
  scene.add(body, panes, lighting)
  return (light, on, daytime = false) => {
    day.value = daytime ? 1 : 0
    power.value = on ? 1 : 0
    flash.value = light
    lighting.visible = on && !daytime
    body.material.color
      .setRGB(1 + 2.4 * light, 1 + 1.16 * light, 1 + 0.5 * light)
      .multiplyScalar(daytime ? 1.12 : on ? 0.56 : 0.23)
  }
}

// Reflect live sparks across each sloping terrace, then intersect the
// eye-to-virtual-spark line with that terrace. Two visible axes share one atlas.
export function paneMirror(mobile, tiers) {
  const w = mobile ? 64 : 128,
    h = w * 6
  const pixels = new Uint8Array(2 * w * h * 4)
  const texture = new T.DataTexture(pixels, 2 * w, h)
  texture.magFilter = texture.minFilter = T.LinearFilter
  texture.needsUpdate = true
  let dirty = false,
    version = -1
  const lastEye = new T.Vector3()
  function splat(x, y, i, colors, strength) {
    const X = Math.floor(x),
      Y = Math.floor(y),
      r = mobile ? 2 : 3
    for (let v = Y - r; v <= Y + r; v++) {
      if (v < 0 || v >= h) continue
      for (let u = X - r; u <= X + r; u++) {
        const d = (u - x) ** 2 + (v - y) ** 2
        if (d > r * r) continue
        if (u < 0 || u >= 2 * w) continue
        const k = (v * 2 * w + u) * 4
        const gain = strength / (1 + d * (mobile ? 0.94 : 0.54))
        for (let c = 0; c < 3; c++)
          pixels[k + c] = Math.min(255, pixels[k + c] + colors[i + c] * gain)
      }
    }
  }
  function project(eye, trace) {
    if (!trace?.count && !dirty) return
    if (
      trace?.count &&
      trace.version !== undefined &&
      trace.version === version &&
      lastEye.equals(eye)
    )
      return
    version = trace?.version ?? -1
    lastEye.copy(eye)
    pixels.fill(0)
    dirty = !!trace?.count
    texture.needsUpdate = true
    if (!dirty) return
    const { pos, rgb, count, steps } = trace
    for (let axis = 0; axis < 2; axis++) {
      const depth = axis ? eye.x : eye.z,
        lateral = axis ? eye.z : eye.x
      const sign = Math.sign(depth)
      for (const { y, top, k, b } of tiers) {
        const cam = Math.abs(depth) - b - k * eye.y
        if (cam <= 0) continue
        for (let id = 0; id < count; id++) {
          for (let j = 0; j < steps; j += mobile ? 2 : 1) {
            const i = 6 * (id * steps + j)
            const behind = sign * pos[i + (axis ? 0 : 2)] - b - k * pos[i + 1]
            if (behind <= 0) continue
            const t = cam / (cam + behind)
            const px = lateral + (pos[i + (axis ? 2 : 0)] - lateral) * t
            if (Math.abs(px) > 7.5) continue
            const py = eye.y + (pos[i + 1] + (2 * k * behind) / (1 + k * k) - eye.y) * t
            if (py < y || py > top) continue
            splat((axis + 0.5 + px / 16) * w - 0.5, (py * h) / 96 - 0.5, i, rgb, j ? 110 : 260)
          }
        }
      }
    }
  }
  return { texture, project }
}

// Compact bounding volumes for the nearby skyline. We only need silhouette,
// height and window rhythm, not a second set of city meshes.
function skyline(buildings, limit) {
  const blocks = []
  for (const [height, , ring] of buildings ?? []) {
    if (height < 30) continue
    let x = Infinity,
      z = Infinity,
      X = -Infinity,
      Z = -Infinity
    for (const [a, b] of ring) {
      x = Math.min(x, a)
      z = Math.min(z, b)
      X = Math.max(X, a)
      Z = Math.max(Z, b)
    }
    const cx = (x + X) / 10 - 6.3,
      cz = (z + Z) / 10 - 6.4
    const d = Math.hypot(cx, cz)
    if (d < 12 || d > 185) continue
    blocks.push({
      score: height / d,
      center: new T.Vector3(cx, height / 5, cz),
      size: new T.Vector2((X - x) / 10, (Z - z) / 10),
    })
  }
  return blocks.sort((a, b) => b.score - a.score).slice(0, limit)
}
