import * as T from 'three'
import { nightSky } from './atmosphere.js'
import { unify } from './palette36.js'
import { riverSurface } from './river17.js'
import { chain, lamplight, lane, lanesOf, traffic, trams } from './night37.js'
import { chapters, waterfront } from './tamsui-score.js'

// Local stage coordinates. Positive Z faces the viewer. They are not GPS bearings.
const profiles = {
  dadaocheng: ['河岸市集', 'Market', 10, 0xffb45b, 0x60eacf, 0xff5175],
  sunmoon: ['水社碼頭', 'Shuishe', 11, 0xffda83, 0x70daff, 0xb989ff],
  dream: ['高雄之眼', 'Sky wheel', 39, 0xffc36a, 0x69caff, 0xff6191],
  love: ['高流夜色', 'Music Center', 23, 0xffbc68, 0x61ffe0, 0x967aff],
  eda: ['山城之輪', 'Hilltop wheel', 43, 0xffda75, 0xa694ff, 0xff5375],
  npm: ['水墨曲面', 'Ink curves', 12, 0xffd785, 0x96ffff, 0xf85847],
}
// How the nine director shots fit each site, from where its fireworks burst.
const stages = {
  dadaocheng: { radius: 1.25, altitude: 0.5, focus: 0.6, from: 29, look: [0, 40], homes: [0], arc: 0.8 },
  sunmoon: { radius: 1.05, altitude: 0.5, focus: 0.62, from: 29, look: [3, 35], homes: [0], arc: 0.7 },
  npm: { radius: 1.1, altitude: 0.42, focus: 0.75, from: 29, orbit: [8, 0], look: [-10, -110], homes: [-0.08], arc: 0.6 },
  dream: { radius: 1.2, altitude: 0.6, focus: 0.85, from: 42, look: [0, -45], homes: [0], arc: 0.75 },
  love: { radius: 1.05, altitude: 0.5, focus: 0.55, from: 29, look: [-5, 35], homes: [0, 3.02], arc: 0.52 },
  eda: { radius: 1.32, altitude: 0.6, focus: 0.95, from: 42, look: [42, -45], homes: [0], arc: 0.6 },
}
// Mapped roads wide enough for cars, with the height of the surface each model draws.
function streets(id, data, mobile) {
  const pick = (roads, width) => roads.filter(([w]) => w >= width).map(([, p]) => p)
  if (id === 'dream' && data.dream) return [pick(data.area.roads, 5), () => 0.25, mobile ? 300 : 405]
  if (id === 'eda' && data.eda)
    return [pick(data.eda.roads, 3), (x, z) => data.ground(x, z) + 0.4, mobile ? 480 : 575]
  if (id === 'npm' && data.south) return [pick(data.south.paths, 3), () => 1.3, mobile ? 232 : 335]
  if (id === 'love' && data.harbor) return [pick(data.harbor.roads, 3.2), () => 1.1, 900, 0.8]
  return null
}
function beam(b, a, end, width, color) {
  const axis = new T.Vector3().fromArray(end).sub(new T.Vector3().fromArray(a)).normalize()
  const u = new T.Vector3()
    .set(...(Math.abs(axis.y) > 0.92 ? [1, 0, 0] : [0, 1, 0]))
    .cross(axis)
    .normalize()
    .multiplyScalar(width / 2)
  const v = axis.clone().cross(u)
  const ring = (p) =>
    [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].map(([i, j]) =>
      new T.Vector3().fromArray(p).addScaledVector(u, i).addScaledVector(v, j).toArray(),
    )
  const l = ring(a),
    r = ring(end)
  for (let i = 0; i < 4; i++) b.face(l[i], l[(i + 1) % 4], r[(i + 1) % 4], r[i], color)
}

function horizon(scene, batch, id, extended, flat) {
  const hills = batch()
  for (let layer = 0; layer < 3; layer++) {
    const radius = extended ? 1790 - layer * 100 : 690 - layer * 120
    function point(i) {
      const a = (i * Math.PI) / 110
      const y =
        (id === 'sunmoon' ? 105 : flat ? 19 : 48) *
        (1.4 - layer * 0.4) *
        (0.7 +
          0.35 * Math.sin(7 * a + layer) +
          0.2 * Math.cos(19 * a + layer) +
          0.08 * Math.sin(72 * a))
      return [radius * Math.sin(a), y, radius * Math.cos(a)]
    }
    for (let i = 0; i < 220; i++) {
      const a = point(i),
        b = point(i + 1)
      hills.face(a, b, [b[0], -6, b[2]], [a[0], -6, a[2]], [0x3c4462, 0x202c49, 0x122039][layer])
    }
  }
  scene.add(hills.mesh())
}

export async function destination(id, legacy = false, v27 = false,v28=false,v29=false,v30=false,v31=false,v32=false,v33=false) {
  const south=id==='npm'&&!legacy&&!v33?await import('./npm34.js'):null
  const eda=id==='eda'&&!legacy&&!v32?await import('./eda33.js'):null
  const dream=id==='dream'&&!legacy&&!v31?await import('./dream32.js'):null
  const quay=id==='dadaocheng'&&!legacy&&!v29?await import('./dadao30.js'):null
  const lake=id==='sunmoon'&&!legacy&&!v28?await import('./lake29.js'):null
  const love = id === 'love' && !legacy
  const harbor = love ? await import('./harbor27.js') : null
  const wheel = id === 'dream' || id === 'eda'
  const { build } = wheel
    ? await import('./wheels26.js')
    : id === 'sunmoon' || id === 'npm'
      ? await import('./lakes26.js')
      : await import('./ports26.js')
  const [zh, en, h, ...palette] = profiles[id]
  const aim = wheel ? 42 : 29
  const views = {
    hill: [
      '全景煙火',
      'Panorama',
      [
        id === 'love'
          ? -23
          : id === 'sunmoon'
            ? 14
            : id === 'eda'
              ? -34
              : id === 'dream'
                ? 24
                : id === 'npm'
                  ? 58
                  : 0,
        id === 'npm' ? 49 : aim + 4,
        wheel ? 215 : id === 'npm' ? 222 : 190,
      ],
      [id === 'npm' ? 12 : 0, aim, 0],
    ],
    street: ['左側', 'Left', [-100, 37, 148], [0, 26, 0]],
    avenue: ['右側', 'Right', [95, 38, 137], [0, 25, 0]],
    air: ['高空', 'Aerial', [49, 159, 146], [0, 8, 0]],
    closeup: [zh, en, [8, h + 6, wheel ? 73 : 91], [0, h, 0]],
    mirror: [
      wheel ? '街景' : '倒影',
      wheel ? 'Street' : 'Mirror',
      [0, wheel ? 12 : 5, 168],
      [0, wheel ? 29 : 16, 0],
    ],
    bridge: ['斜俯瞰', 'Overlook', [-83, 85, 98], [0, h, 0]],
    junction: ['遠眺', 'Distant', [32, 59, 275], [0, 30, 0]],
  }
  const data = {
    river: true,
    tour: true,
    origin: [0, 0],
    roads: [],
    buildings: [],
    parks: [],
    banks: [],
  }
  if(id==='npm'&&!legacy){
    views.arch34=['至美橋','Zhimei Bridge',[46,12,54],[3,9,51]]
    views.dance34=['湖心水舞','Fountains',[55,9,126],[42,11,56]]
    views.ink34=['墨韻樓','Ink gallery',[-75,15,35],[-33,10,-6]]
    views.lake34=['至善湖','Zhishan Lake',[50,14,127],[10,20,4]]
    views.north37=['至德湖','Zhide Lake',[92,24,-128],[-10,12,-28]]
    if(south)await south.prepare(data)
  }
  if(id==='eda'&&!legacy){
    views.lawn33=['大草坪','Great lawn',[62,56,188],[48,52,-39]]
    views.park33=['希臘山城','Greek village',[336,25,55],[297,0,-15]]
    views.troy33=['特洛依城堡','Troy',[376,32,44],[426,0,-38]]
    views.hotel37=['義大皇家酒店','E-DA Royal Hotel',[-118,44,128],[-20,14,38]]
    views.campus37=['義守大學','I-Shou University',[262,46,440],[120,12,90]]
    views.mall33=['購物廣場','Outlet',[149,63,142],[105,14,16]]
    if(eda)await eda.prepare(data)
  }
  if(quay)data.v30=v30
  const mapped=lake??quay
  if(mapped) await mapped.prepare(data,views)
  else if (harbor) {
    data.extended = !v27
    data.harbor = await harbor.load(data, views)
    data.region = await import('./region28.js')
    await data.region.prepare(data, views)
  } else if (id === 'dream') {
    data.dream32=!!dream
    if(!legacy) views.whale32=['時代大道','Times Boulevard',[-59,22,-119],[0,22,-15]]
    if(!legacy) views.sky37=['摩天輪與 85 大樓','Wheel and 85 Sky Tower',[52,46,92],[4,44,-200]]
    if(!legacy) views.rail37=['輕軌夢時代站','Dream Mall tram stop',[-110,6.5,-6],[-92,8,-70]]
    if(!legacy) views.cab32=['座艙','Gondolas',[20,41,22],[2,39,0]]
    data.region = await import('./region28.js')
    await data.region.prepare(data, views)
  }
  const spread = id === 'sunmoon' ? 0.68 : id === 'love' ? 0.92 : 0.78
  const span = (x, y, z = 0) => [x * spread, y + (wheel ? 26 : 0), z + (wheel ? -35 : 25)]
  function score(fx) {
    const mounts = [-49, -30, -11, 11, 30, 49].map((x, i) => ({
      at: span(x, 1, Math.cos(x / 30) * 7),
      yaw: i % 2 ? 0 : Math.PI,
    }))
    // Use the six launch positions for a different closing figure at each site.
    waterfront(fx, mounts, span, palette, () => {
      const [gold, ice, red] = palette
      fx.chase(27.03, mounts, palette, 0.1, 'inward')
      const bloom = (time, x, y, tint, speed = 26, glitter = false) => {
        const target = span(x, y)
        fx.lift(time - 0.88, span(x, 1), target, tint)
        fx.burst(time, target, tint, { speed, count: 105, glitter })
      }
      if (id === 'dream') {
        for (let i = -2; i <= 2; i++)
          bloom(28.54 + Math.abs(i) * 0.09, i * 21, 59 - 6 * Math.abs(i), palette[(i + 3) % 3], 32)
      } else if (id === 'eda') {
        fx.rings(28.45, span(0, 56), palette)
        for (const s of [-1, 1]) bloom(28.68, 43 * s, 44, red, 25)
      } else if (id === 'sunmoon') {
        bloom(28.31, -14, 55, gold, 43)
        bloom(28.69, 28, 39, ice, 28)
      } else if (id === 'npm') {
        for (const s of [-1, 1]) fx.rings(28.43, span(26 * s, 48), [gold, red, ice])
        bloom(28.8, 0, 67, gold, 25, true)
      } else if (id === 'love') {
        for (let i = 0; i < 5; i++)
          bloom(28.26 + i * 0.13, i * 19 - 38, 61 - i * 6, palette[i % 3], 31)
        fx.split(28.38, span(20, 60), red, ice)
      } else {
        for (let i = -2; i <= 2; i++)
          bloom(28.38 + i * 0.09, i * 21, 57 - 10 * Math.abs(i), i % 2 ? red : gold, 30)
        fx.curtain(28.6, span(-52, 16), span(52, 16), gold, 38)
      }
    })
  }
  function create(scene, data, mobile, map, batch) {
    const sky = nightSky(scene, map, lake?7000:quay?2950:data.extended ? 2100 : 1100)
    if(!lake&&!eda) horizon(scene, batch, id, data.extended||quay, !!south)
    const model = new T.Group()
    scene.add(model)
    const lamps = []
    const kit = { data, lamps, resort:eda?.resort, scene: model, batch, mobile, beam, dream:data.dream,plaza:dream?.plaza,mapped: !!data.region }
    const animate = south?south.build(kit):mapped?mapped.build(kit,data):harbor ? harbor.build(kit, data.harbor) : build(id, kit)
    const extra = data.region?.buildRegion(kit, data)
    if(!legacy) unify(model)
    const plan = legacy ? null : streets(id, data, mobile)
    const moving = []
    if (plan) {
      moving.push(traffic(kit, lanesOf(...plan)))
      if (data.dream)
        moving.push(trams(kit, chain(data.dream.rail).map((p) => lane(p, 0, () => 0.25)).filter((l) => l.length > 120)))
    }
    const glow = plan && lamplight(kit, lamps)
    const staticMesh = model.children.find((child) => child.userData.contact)
    data.outline = mapped?null:harbor ? data.harbor.outline : staticMesh?.geometry.attributes.position.array
    const materials = new Set()
    model.traverse((obj) => {
      if (!obj.userData.showTrim && obj.material?.color) materials.add(obj.material)
    })
    const tones = [...materials].map((m) => [m, m.color.clone()])
    const sea = wheel ? null : riverSurface(scene, mobile, true, data.extended ? 3700 : 1750,data.surface??data.lake,!!south)
    function update(time, light, duration, clock, on, t, lit) {
      sky(clock, on, data.sky)
      if(mapped) {
        data.baseFog=scene.fog.density
        data.illumination.update(data.lakeTrace)
      }
      else scene.fog.density *= data.extended ? 0.59 : 0.78
      if (!harbor) animate?.(clock,t,lit)
      for (const [m, tint] of tones)
        m.color.copy(tint).multiplyScalar((lit ? 1 : 0.23) + (mapped ? 0 : light * 0.55))
      if (harbor) animate(clock, light, lit)
      extra?.(clock, light, lit)
      sea?.update(clock)
      for (const move of moving) move(clock)
      glow?.(lit)
    }
    update.focusDetail = mapped ? eye => {
      if(data.detail31){
        const {x,z}=eye.position
        data.detail31.visible=Math.hypot(x+116,z+80)<110
        for(const m of data.near31)m.visible=m.name==='Pier crowd'?Math.hypot(x,z)<145:true
      }
      // Zoom and preset changes also redraw paused frames.
      scene.fog.density=(data.baseFog??.00118)*Math.min(quay?.72:.28, 150/Math.max(1,eye.position.y))
    } : extra?.focus
    update.water = sea
    return update
  }
  function shot(camera, constrain, beat, style) {
    const b = Math.max(0, beat),
      u = (b % 8) / 8
    const kind = style === 'mix' ? ['fly', 'cut', 'orbit'][Math.floor(b / 8) % 3] : style
    if (kind === 'cut') {
      const [, , pos, target] = views[['hill', 'street', 'air', 'closeup'][Math.floor(b / 2) % 4]]
      camera.position.set(...pos)
      camera.lookAt(...target)
    } else {
      const a = kind === 'fly' ? u * 1.5 - 0.75 : Math.sin(b * 0.09) * 0.89
      const r = kind === 'fly' ? 131 - u * 45 : 185
      camera.position.set(
        Math.sin(a) * r,
        kind === 'fly' ? 19 + u * 31 : 54 + 20 * Math.sin(b * 0.21),
        Math.cos(a) * r,
      )
      camera.lookAt(0, kind === 'fly' ? h : aim, 0)
    }
    return kind
  }
  const poster = {
    dadaocheng: 28.86,
    sunmoon: 28.88,
    dream: 29.25,
    eda: 29.18,
    love: 29.05,
    npm: 29.07,
  }[id]
  return {
    poster,
    views,
    score: south?.score??eda?.score??dream?.dreamScore??mapped?.score??harbor?.score ?? score,
    create,
    shot,
    stage: stages[id],
    data,
    chapters:
      mapped?.chapters??harbor?.chapters ??
      chapters.map(([time, a, b], i) => [
        time,
        ...(south?south.labels[i]:eda?eda.labels[i]:({
          0: [zh, en],
          1: ['逐光', 'Chase'],
          4: ['雙星環', 'Twin halos'],
          8: [zh + '終章', en + ' finale'],
        }[i] ?? [a, b])),
      ]),
  }
}
