import { stage } from './stage31.js'
import { junctions } from './traffic13.js'
import { addRetail } from './skywalk.js'
import { music, shot as cityShot, scoreMV } from './mv.js'
import { listener } from './listener.js'
import { cloudMap } from './atmosphere.js'
import { smoke } from './smoke.js'
import { creditPNG } from './credits.js'
import { flightControls } from './flight.js'
import { createShuffle } from './playlist.js'
import { director } from './director.js'
import * as T from 'three'
import { OrbitControls } from './vendor/OrbitControls.js'
import { batch, taipei } from './taipei.js'

import { fireworks } from './show.js'
import { duration, chapters as cityChapters, taipeiScore } from './taipei-score.js'
export async function start($, en, fallback, place = 'taipei', ui) {
  const canvas = $('canvas'),
    scene = new T.Scene()
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  const camera = new T.PerspectiveCamera(48, 9 / 16, 0.5, 1600)
  const orbit = new OrbitControls(camera, canvas)
  orbit.enablePan = false
  orbit.minDistance = 148
  orbit.maxDistance = 280
  orbit.minPolarAngle = 0.72
  orbit.maxPolarAngle = 1.61
  orbit.target.set(0, 55, 0)
  const params = new URLSearchParams(location.search)
  const penghu = place === 'penghu'
  const tour = !['taipei','tamsui','penghu'].includes(place)
  const river = tour || penghu || place === 'tamsui'
  const coast = tour ? await (await import('./tour26.js')).destination(place,params.has('v26'),params.has('v27'),params.has('v28'),params.has('v29'),params.has('v30'),params.has('v31'),params.has('v32'),params.has('v33')) : penghu
    ? await import('./penghu20.js')
    : river
      ? await import('./tamsui17.js')
      : null
  const chapters = coast?.chapters ?? cityChapters
  const shot = coast?.shot ?? cityShot
  const [data, grid, trees, lamps, heights, podiums, skywalk, lanes] = tour ? [coast.data] : river
    ? [await fetch(penghu ? './magong20.json' : './tamsui.json').then((r) => r.json())]
    : await Promise.all(
        ['xinyi', 'terrain', 'trees10', 'lamps10', 'heights10', 'podiums', 'skywalk', 'lanes'].map(
          async (id) => {
            const res = await fetch('./' + id + '.json')
            if (!res.ok) throw Error(id)
            return res.json()
          },
        ),
      )
  if (!river) {
    data.trees = trees
    data.lamps = lamps
    // Apply before creating either the render meshes or the flight clearance grid.
    for (const [index, metres] of heights) data.buildings[index][0] = metres
  }
  data.v12 = ['v10', 'v11', 'v12'].some((id) => params.has(id))
  data.v13 = data.v12 || params.has('v13')
  if (params.has('v13')) $('section small').textContent = 'XINYI / 13'
  const sky = $('#sky')
  sky.value = data.v13
    ? 'dusk'
    : ['stars', 'dusk'].includes(params.get('sky'))
      ? params.get('sky')
      : 'midnight'
  data.sky = sky.value
  sky.onchange = () => {
    data.sky = sky.value
    show(time)
    draw()
  }
  if (!river) {
    if (params.has('v12')) $('section small').textContent = 'XINYI / 12'
    if (!params.has('v10')) addRetail(data, podiums, skywalk)
    else $('section small').textContent = 'XINYI / 10'
    if (params.has('v11')) $('section small').textContent = 'XINYI / 11'
    else if (!params.has('v10')) data.lanes = lanes
    if (en) $('#junction').textContent = 'Crossing'
  } else {
    canvas.setAttribute(
      'aria-label',
      penghu ? '西瀛虹橋 · Xiying Rainbow Bridge' : '淡江大橋 · Danjiang Bridge',
    )
    for (const id of ['north', 'south', 'ferry', 'marina', 'mangrove', 'boulevard'])
      $('#' + id).hidden = !Object.hasOwn(coast.views, id)
    for (const [id, view] of Object.entries(coast.views)) {
      $('#' + id).textContent = view[en ? 1 : 0]
      if (['arch34','dance34','ink34','lake34','lawn33','park33','troy33','mall33','whale32','cab32','night31','traffic31','dihua','skyline','harborView','tower85','terminal','gate85','pier28'].includes(id)) $('#' + id).hidden = false
    }
    $('#aim').textContent = en ? 'Face bridge' : penghu ? '看向虹橋' : '看向主塔'
    $('#lock').textContent = en ? 'Lock bridge' : penghu ? '鎖定虹橋' : '鎖定主塔'
    $('#corridor').textContent = en ? 'Below deck' : '橋下試飛'
    $('summary').textContent = penghu
      ? '© OpenStreetMap contributors · Magong'
      : '© OpenStreetMap contributors · 內政部 · 新北市'
    $('#hint').textContent = en
      ? 'Drag to orbit. Pinch or scroll to zoom.'
      : '拖曳環繞，雙指或滾輪縮放。切到「飛」穿過主跨。'
  }
  if (tour) {
    canvas.setAttribute('aria-label',document.title)
    $('#aim').textContent = en ? 'Face landmark' : '看向地標'
    $('#lock').textContent = en ? 'Lock landmark' : '鎖定地標'
    $('#corridor').textContent = en ? 'Fly past' : '掠景試飛'
    $('summary').textContent = en ? 'Illustrative miniature · Credits' : '微縮示意景觀 · 素材與授權'
    if(data.dadao){camera.far=4800;camera.updateProjectionMatrix();$('summary').textContent='© OpenStreetMap contributors · Dadaocheng'}
    if(data.lake){camera.far=14000;camera.updateProjectionMatrix();$('summary').textContent='© OpenStreetMap contributors · 內政部地政司 DTM'}
    if(data.extended){ camera.far=3400; camera.updateProjectionMatrix() }
    if(data.harbor){
      for(const id of ['pier28','gate85','terminal','tower85','skyline','harborView']){
        const el=$('#'+id)
        if(!el.hidden) $('#views').prepend(el)
      }
    }
    if(data.south) $('summary').textContent='© OpenStreetMap contributors · Southern NPM'
    if(data.eda) $('summary').textContent='© OpenStreetMap contributors · 內政部 DTM'
    if (data.harbor || place==='dream') $('summary').textContent='© OpenStreetMap contributors · Kaohsiung'
    $('#hint').textContent = en ? 'Drag to orbit. Pinch or scroll to zoom.' : '拖曳環繞，雙指或滾輪縮放。切到「飛」接手無人機。'
  }
  const mobile = matchMedia('(max-width: 720px), (pointer: coarse)').matches
  const map = cloudMap()
  const fireworksAt = fireworks(scene, mobile, coast?.score ?? taipeiScore, river ? 0 : -Infinity)
  const legacy = penghu && params.has('v20')
  if (penghu) {
    const toggle = $('#swarm')
    $('#swarmSwitch').hidden = legacy
    $('#formation').hidden = legacy
    if (en) $('#swarmSwitch span').textContent = 'Drone lights'
    if (legacy) $('section small').textContent = 'MAGONG / 20'
    toggle.checked = data.swarm = !params.has('solo')
    toggle.onchange = () => {
      data.swarm = toggle.checked
      show(time)
      draw()
    }
  }
  if(data.lake||data.dadao) data.lakeTrace=fireworksAt.trace
  const update = river
    ? coast.create(scene, data, mobile, map, batch, legacy)
    : taipei(scene, data, grid, mobile, map, fireworksAt.cues, fireworksAt.trace)
  if (!tour && !legacy && !data.v13 && params.has('mission')) {
    orbit.dispose()
    const { mission } = await import('./mission22.js')
    return mission({
      place,
      grid,
      scene,
      data,
      camera,
      renderer,
      canvas,
      update,
      fireworksAt,
      en,
      mobile,
    })
  }
  const lights = $('#lights')
  if (en) $('#lightSwitch span').textContent = 'Building lights'
  lights.onchange = () => {
    show(time)
    draw()
  }
  const plumes = smoke(scene, mobile, map, fireworksAt.cues)
  const sound = listener($, en, mobile, fireworksAt.cues, camera, river, tour)
  const clouds = $('#clouds')
  $('#weather').hidden = false
  if (en) $('#weather span').textContent = 'Clouds & smoke'
  clouds.onchange = () => {
    show(time)
    draw()
  }
  let wind = 0
  function bridge(keepSound = false) {
    if (!keepSound) sound.reset()
    fireworksAt.bridge(time)
    plumes.bridge()
  }
  function clearBridge() {
    sound.reset()
    fireworksAt.clearBridge()
    plumes.clearBridge()
  }
  const chapter = $('#chapter')
  const nextOrder = createShuffle()
  let order,
    trafficTime = 0,
    auto = null,
    pace = 1
  let mixed = false,
    starts = []
  function arrange() {
    order = mixed ? nextOrder() : chapters.map((_, i) => i)
    let cursor = 0
    const offsets = []
    chapter.replaceChildren()
    starts = order.map((id) => {
      const [start, zh, english] = chapters[id]
      offsets[id] = cursor
      chapter.add(new Option(String(id + 1).padStart(2, '0') + '  ' + (en ? english : zh), cursor))
      cursor = Math.round((cursor + (chapters[id + 1]?.[0] ?? duration) - start) * 100) / 100
      return offsets[id]
    })
    fireworksAt.arrange(chapters, offsets, mixed ? duration : Infinity)
    $('#sequence').hidden = !mixed
    $('#sequence').textContent = order.map((id) => id + 1).join(' › ')
  }
  arrange()
  const sectionAt = (t) =>
    Math.max(
      0,
      starts.findLastIndex((start) => start <= t),
    )
  $('#shuffle').onclick = () => {
    const slot = sectionAt(time),
      id = order[slot],
      offset = time - starts[slot]
    if (running) bridge(true)
    mixed = !mixed
    $('#shuffle').setAttribute('aria-pressed', String(mixed))
    arrange()
    if (time >= 0 && time < duration) time = starts[order.indexOf(id)] + offset
    else time = -1
    slider.value = Math.max(0, time)
    chapter.selectedIndex = sectionAt(time)
    if (!running) {
      clearBridge()
      pause()
      show(time)
      draw()
    }
  }
  const loop = $('#loop')
  let repeat = false
  loop.onclick = () => {
    repeat = !repeat
    loop.setAttribute('aria-pressed', String(repeat))
    if (repeat && (mv ? song.audio.ended : time >= duration)) $('#play').click()
  }
  function jump(to) {
    if (running) {
      bridge()
      time = to
      slider.value = time
      previous = performance.now()
    } else {
      time = to
      clearBridge()
      wind = trafficTime = Math.max(0, time) % duration
      pause()
      show(time)
      draw()
    }
  }
  chapter.onchange = () => {
    jump(Number(chapter.value))
    if (!running) play()
  }
  const slider = $('#seek')
  let mv = false,
    restoreMode
  const song = music(
    $,
    en,
    () => {
      if (!mv) {
        restoreMode = auto ? 'auto' : orbit.enabled ? 'orbit' : 'fly'
        mode('orbit')
        saved.copy(camera)
      }
      mv = true
      orbit.enabled = false
      $('#controls').classList.add('directing')
      $('#phase').hidden = $('#mvSettings').hidden = $('#shot').hidden = false
      $('#hint').textContent = en
        ? 'Music sets the tempo. Adjust BPM if needed.'
        : '跟著拍點運鏡，可手動修正 BPM。'
      scoreMV(fireworksAt.cues)
      slider.max = song.audio.duration
      if (document.hidden) {
        pause()
        frameMV(0, true)
        draw()
      } else $('#play').click()
    },
    () => {
      pause()
      $('#hint').textContent = en ? 'Tap play to start.' : '按播放開始。'
    },
  )
  function leave() {
    song.unload()
    $('#leave').hidden = true
    if (!mv) return
    mv = false
    $('#controls').classList.remove('directing')
    $('#phase').hidden = $('#mvSettings').hidden = $('#shot').hidden = true
    camera.copy(saved)
    orbit.enabled = true
    $('#hint').textContent = orbitHint
    slider.max = duration
    const offsets = []
    order.forEach((id, i) => (offsets[id] = starts[i]))
    fireworksAt.arrange(chapters, offsets, mixed ? duration : Infinity)
    pause()
    jump(0)
    mode(restoreMode)
  }
  $('#leave').onclick = leave
  function loadTrack(file) {
    leave()
    pause()
    $('#leave').hidden = false
    $('#by').hidden = !!file
    song.load(file)
  }
  $('#demo').onclick = () => loadTrack()
  $('#choose').onclick = () => $('#file').click()
  $('#file').onchange = (e) => {
    const file = e.target.files[0]
    if (file) loadTrack(file)
    e.target.value = ''
  }
  function frameMV(dt, seek = false) {
    const beat = song.beat
    const before = time
    time = beat < 0 ? -1 : (beat % 64) / 2
    if (seek) {
      clearBridge()
      wind = song.audio.currentTime
      trafficTime = wind % duration
      $('#hold').disabled = song.audio.ended
    } else if (time >= 0) {
      if (time < before) sound.step(before, duration, 0)
      sound.step(Math.max(0, time < before ? 0 : before), time, dt)
    }
    const kind = shot(hovering ? parked : camera, flight.constrain, beat, $('#style').value)
    const label =
      $('#style option[value="' + kind + '"]').textContent +
      ' · ' +
      ((Math.floor(Math.max(0, beat)) % 4) + 1) +
      '/4'
    if ($('#shot').textContent !== label) $('#shot').textContent = label
    show(time, dt)
    slider.value = song.audio.currentTime
    $('#stamp').textContent =
      song.audio.currentTime.toFixed(1) + ' / ' + song.audio.duration.toFixed(1) + ' s'
  }
  $('#style').onchange = () => {
    if (mv) {
      frameMV(0)
      draw()
    }
  }
  $('#offset').onchange = $('#bpm').onchange = (event) => {
    song.calibrate(event.target)
    if (mv) {
      frameMV(0, true)
      draw()
    }
  }
  slider.max = duration
  function show(t, dt = 0) {
    wind += dt
    const section = sectionAt(t)
    // Follow the original fountain cue when a shuffled chapter moves.
    const cue = data.south && mixed && !mv ? chapters[order[section]][0] + t - starts[section] : t
    update(trafficTime, fireworksAt(t, dt), duration, wind, clouds.checked, cue, lights.checked)
    plumes(t, clouds.checked, (penghu ? 0.34 : 1) * Math.min(1, (duration - t) / 1.2), dt)
    if (!hovering && auto && dt > 0) {
      const length = (starts[section + 1] ?? duration) - starts[section]
      auto(order[section], (t - starts[section]) / length, dt, pace)
    }
    if (mv) return
    if (chapter.selectedIndex !== section) chapter.selectedIndex = section
    slider.value = Math.max(0, t)
    $('#stamp').textContent = Math.max(0, t).toFixed(1) + ' / ' + duration + ' s'
  }
  slider.oninput = () => {
    $('#play').textContent = en ? 'Play from start' : '從頭播放'
    if (mv) {
      song.audio.currentTime = Number(slider.value)
      frameMV(0, true)
      draw()
    } else jump(Number(slider.value))
  }
  const debug = location.search.includes('stats')
  $('output').hidden = !debug
  let time = -1,
    running = false,
    previous,
    frame,
    preset = 'hill'
  const presets = {
    ...(river ? coast.views : {}),
    junction: [23, 14, 24],
    hill: [-106, 86, -154],
    street: [117, 46, 126],
    avenue: [67, 14, 19],
    mirror: [17, 13, -25],
    bridge: [42.7, 3.6, -86.35],
    air: [-92, 212, -174],
    closeup: [38, 64, 55],
  }
  function draw(dt = 0) {
    const aspect = canvas.clientWidth / (canvas.clientHeight || 1)
    if (aspect && camera.aspect !== aspect) {
      camera.aspect = aspect
      camera.updateProjectionMatrix()
    }
    sound.display()
    if (debug) $('output').dataset.pose = [...camera.position, ...camera.quaternion].join(',')
    const eye = flight.render(typeof dt === 'number' ? dt : 0, mv)
    update.focusDetail?.(eye)
    update.water?.reflect(renderer, eye, typeof dt === 'number' ? dt : 0)
    renderer.render(scene, eye)
    const info = renderer.info.render
    if (debug)
      $('output').textContent =
        info.triangles + ' tris · ' + info.calls + ' calls · ' + time.toFixed(2) + 's'
  }
  const selector = $('#crossing')
  const names = en
    ? [
        'Xinyi × Songzhi',
        'Songshou × Songzhi',
        'Songshou × Shifu',
        'Xinyi × Zhuangjing',
        'Songzhi crossing',
      ]
    : [
        '信義路五段 × 松智路',
        '松壽路 × 松智路',
        '松壽路 × 市府路',
        '信義路五段 × 莊敬路',
        '松智路行穿線',
      ]
  names.forEach((label, i) => selector.add(new Option(label, i)))
  selector.selectedIndex = Math.min(
    names.length - 1,
    Math.max(0, parseInt(params.get('junction')) || 0),
  )
  selector.onchange = () => view('junction')
  function view(id) {
    hover(false)
    selector.hidden = river || id !== 'junction'
    const index = selector.selectedIndex
    const spot = junctions[index]
    preset = id
    const compare=$('#compare27')
    if(compare){
      const url=new URL(compare.href)
      url.searchParams.set('view', (data.lake||data.dadao&&url.searchParams.has('v29'))&&['boulevard','north','marina','south','mangrove','ferry'].includes(id)?'hill':['pier28','terminal','tower85','gate85'].includes(id) ? 'harborView' : id)
      for(const flag of ['cinema','auto','play','drone','walk','mv','flyby','mix'])url.searchParams.delete(flag)
      compare.href=url.href
    }
    for (const key of Object.keys(presets))
      $('#' + key).setAttribute('aria-pressed', String(key === id))
    if (river) {
      const [, , pos, target] = coast.views[id]
      if(place==='npm'||place==='eda'||data.extended||data.lake||data.dadao) {
        data.aimTarget=target
        data.view=id
      }
      orbit.target.set(...target)
      camera.position.set(...pos)
      orbit.minPolarAngle = 0.14
      orbit.maxPolarAngle = tour ? Math.PI / 2 + 0.13 : Math.PI / 2 - 0.01
      orbit.minDistance = ['night31','dihua'].includes(id) ? 3 : 12
      orbit.maxDistance = data.dadao?720:data.lake&&id==='mangrove'?5500:data.extended ? 410 : 350
      orbit.update()
      draw()
      return
    }
    if (id === 'junction') orbit.target.set(spot.x / 5 - 6.3, 0, spot.z / 5 - 6.4)
    else if (id === 'bridge') orbit.target.set(42.6, 2.24, -74.5)
    else if (id === 'mirror') orbit.target.set(41, 40, -16)
    else orbit.target.set(0, id === 'avenue' ? 6 : 55, id === 'avenue' ? 13 : 0)
    orbit.maxPolarAngle = id === 'mirror' ? 2.78 : 1.61
    orbit.minDistance =
      id === 'junction' || id === 'bridge'
        ? 3
        : id === 'mirror'
          ? 24
          : id === 'closeup' || id === 'avenue'
            ? 48
            : 148
    if (id === 'junction' && index)
      camera.position.copy(orbit.target).add(
        new T.Vector3(
          ...[
            [0, 0, 0],
            [2, 18, 12],
            [-2, 18, 12],
            [13, 18, 1],
            [3, 13, 10],
          ][index],
        ),
      )
    else if (id === 'closeup' && params.has('skyline')) {
      camera.position.set(58, 38, 18)
      orbit.target.set(0, 30, 0)
    } else camera.position.set(...presets[id])
    orbit.update()
    draw()
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const scale = Math.min(devicePixelRatio, 2, Math.sqrt((mobile ? 540*960 : 720*1280)/(w*h)))
    renderer.setSize(Math.round(w*scale), Math.round(h*scale), false)
    draw()
  }
  let lastMove = 0
  function wake() {
    if (frame == null) frame = requestAnimationFrame(tick)
  }
  const flight = flightControls({ $, en, camera, orbit, canvas, data, grid, wake, scene })
  let pausedFlight = false,
    hovering = false
  const parked = camera.clone()
  function hover(on) {
    if (hovering === on) return
    hovering = on
    flight.freeze(on)
    orbit.enableRotate = orbit.enableZoom = !on
    $('#hover').setAttribute('aria-pressed', String(on))
    $('#hover').textContent = on ? (en ? 'Release camera' : '放開鏡頭') : en ? 'Hold camera' : '定住鏡頭'
    if (mv && !on) frameMV(0)
    wake()
  }
  $('#hover').onclick = () => hover(!hovering)
  $('#here').addEventListener('click', () => {
    pausedFlight = false
  })
  const land = $('#land')
  land.addEventListener('click', () => {
    pausedFlight = false
  })
  const orbitHint = $('#hint').textContent
  const saved = camera.clone()
  function mode(id) {
    hover(false)
    if (id === 'auto') {
      if (auto) return
      const start = camera.clone()
      flight.toggle(false)
      saved.copy(camera)
      camera.copy(start)
      orbit.enabled = false
      auto = tour ? coast.cruise(camera) : director(camera, flight.constrain, river, penghu)
      $('#hint').textContent = en
        ? 'The camera follows the fireworks. Drag to take over.'
        : '鏡頭正跟著煙火走，拖曳畫面就能自己轉。'
      if (!running) {
        if (time < 0 || time >= duration) {
          sound.reset()
          time = 0
        }
        play()
      }
    } else {
      const current = auto && camera.clone()
      if (auto) {
        auto = null
        camera.copy(saved)
        orbit.enabled = true
        $('#hint').textContent = orbitHint
      }
      flight.toggle(id === 'fly')
      if (current && id === 'fly') {
        camera.copy(current)
        flight.takeOver()
      }
    }
    $('#pace').hidden = !auto
    for (const name of ['orbit', 'fly', 'auto'])
      $('#' + name).setAttribute('aria-pressed', String(id === name))
    wake()
  }
  for (const id of ['orbit', 'fly']) $('#' + id).onclick = () => mode(id)
  $('#auto').onclick = () => (auto ? takeOver() : mode('auto'))
  // Hand the automatic camera to the viewer without moving the picture.
  function takeOver() {
    const pose = camera.clone()
    mode('orbit')
    camera.copy(pose)
    const reach = T.MathUtils.clamp(
      pose.position.distanceTo(orbit.target),
      orbit.minDistance,
      orbit.maxDistance,
    )
    orbit.target.copy(pose.position).addScaledVector(pose.getWorldDirection(new T.Vector3()), reach)
    orbit.update()
    draw()
  }
  let press = null
  canvas.addEventListener('pointerdown', (e) => {
    press = auto && !mv && e.isPrimary ? { x: e.clientX, y: e.clientY } : null
  })
  canvas.addEventListener('pointerup', () => (press = null))
  canvas.addEventListener('pointermove', (e) => {
    if (!press || !e.isPrimary || Math.hypot(e.clientX - press.x, e.clientY - press.y) < 8) return
    press = null
    takeOver()
    // Orbit controls missed the original press, so replay it at the current position.
    const { pointerId, pointerType, clientX, clientY } = e
    canvas.dispatchEvent(
      new PointerEvent('pointerdown', {
        pointerId,
        pointerType,
        clientX,
        clientY,
        button: 0,
        buttons: 1,
        isPrimary: true,
        bubbles: true,
      }),
    )
  })
  canvas.addEventListener('wheel', () => auto && !mv && takeOver(), { capture: true, passive: true })
  const speeds = $('#pace').querySelectorAll('button')
  for (const button of speeds)
    button.onclick = () => {
      pace = Number(button.dataset.speed)
      for (const opt of speeds) opt.setAttribute('aria-pressed', String(opt === button))
    }
  function tick(now) {
    frame = null
    if (mobile && now - lastMove < 30) return wake()
    const delta = Math.max(0, Math.min(0.1, (now - lastMove) / 1000))
    const moving = flight.step(Math.min(0.065, delta), pausedFlight)
    lastMove = now
    if (running && mv) {
      trafficTime = (trafficTime + delta) % duration
      frameMV(delta)
      if (song.audio.ended) {
        if (repeat) $('#play').click()
        else pause()
      }
    } else if (running) {
      const elapsed = time + Math.max(0, now - previous) / 1000
      const wrap = repeat && elapsed >= duration
      const from = time
      if (wrap) {
        sound.step(from, duration, duration - from)
        if (mixed) arrange()
      }
      time = repeat ? elapsed % duration : Math.min(duration, elapsed)
      previous = now
      trafficTime = (trafficTime + delta) % duration
      show(time, delta)
      const start = wrap ? 0 : from
      sound.step(start, time, time - start)
      if (time >= duration) pause(true)
    } else if (time >= duration && sound.pending) {
      sound.step(duration, duration, delta)
    }
    draw(delta)
    if (running || moving || (time >= duration && sound.pending)) wake()
  }
  function pause(ended = false) {
    if (!ended) {
      if (time >= duration) sound.reset()
      sound.pause()
    }
    running = false
    if (mv) song.audio.pause()
    $('#hold').disabled = mv ? song.audio.ended : time < 0 || time >= duration
    $('#hold').textContent = en ? 'Play' : '播放'
  }
  function play() {
    pausedFlight = false
    if (mv) song.play()
    sound.resume()
    running = true
    previous = performance.now()
    $('#hold').disabled = false
    $('#hold').textContent = en ? 'Pause' : '暫停'
    $('#play').textContent = en ? 'Play from start' : '從頭播放'
    wake()
  }
  $('#play').onclick = () => {
    if (mv) {
      $('#hint').textContent = en
        ? 'Music sets the tempo. Adjust BPM if needed.'
        : '跟著拍點運鏡，可手動修正 BPM。'
      song.audio.currentTime = 0
      frameMV(0, true)
      draw()
      play()
      return
    }
    if (running) bridge()
    else {
      wind = trafficTime = 0
      clearBridge()
    }
    if (mixed && time >= 0) arrange()
    time = 0
    show(time)
    draw()
    play()
  }
  $('#hold').onclick = () => {
    if (running) {
      pausedFlight = true
      pause()
    } else play()
  }
  $('#again').onclick = () => $('#play').click()
  function choose(id) {
    if (auto) mode('orbit')
    view(id)
  }
  for (const id in presets) $('#' + id).onclick = () => choose(id)
  $('#reset').onclick = () => choose(preset)
  orbit.addEventListener('change', () => {
    const floor = data.ground ? data.ground(camera.position.x,camera.position.z)+1.2 : 1.2
    if (tour && camera.position.y < floor) {
      camera.position.y = floor
      camera.lookAt(orbit.target)
    }
    draw()
  })
  const dialog = $('dialog')
  $('#back').onclick = () => dialog.close()
  let priorPause = false
  function restoreFlight() {
    pausedFlight = priorPause
    wake()
  }
  dialog.onclose = () => {
    URL.revokeObjectURL($('#download').href)
    restoreFlight()
  }
  $('#snap').onclick = () => {
    flight.stop()
    priorPause = pausedFlight
    pausedFlight = true
    pause()
    const button = $('#snap')
    button.disabled = true
    const failed = () => {
      restoreFlight()
      $('#hint').textContent = en ? 'Capture failed. Try again.' : '拍攝失敗，請再試一次。'
      button.disabled = false
    }
    try {
      const edge = 1920 / Math.max(1,camera.aspect)
      renderer.setSize(Math.round(edge*camera.aspect),Math.round(edge),false)
      draw()
      canvas.toBlob((blob) => {
        button.disabled = false
        if (!blob || renderer.getContext().isContextLost()) return failed()
        $('#download').href = $('dialog img').src = URL.createObjectURL(creditPNG(blob, data.south?'npm34':data.eda?'eda33':data.dadao?'dadao30':data.lake?'lake29':data.extended ? 'love28' : data.harbor ? 'love27' : place))
        dialog.showModal()
      }, 'image/png')
    } catch {
      failed()
    } finally {
      resize()
    }
  }
  ui?.ready(flight.stop)
  const disposeStage = stage($,en,resize,flight.stop,params.has('portrait'))
  canvas.addEventListener('webglcontextlost', () => {
    pause()
    song.unload()
    sound.dispose()
    update.water?.dispose()
    flight.dispose()
    cancelAnimationFrame(frame)
    orbit.dispose()
    disposeStage()
    removeEventListener('resize', resize)
    fallback()
  })
  addEventListener('resize', resize)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause()
      flight.stop()
    }
  })
  show(time)
  view(
    river
      ? Object.hasOwn(coast.views, params.get('view')) &&
        !(legacy && params.get('view') === 'formation')
        ? params.get('view')
        : data.south ? 'lake34' : data.extended ? 'skyline' : 'hill'
      : params.has('glass')
        ? 'closeup'
        : params.has('junction')
          ? 'junction'
          : params.has('bridge')
            ? 'bridge'
            : params.has('mirror')
              ? 'mirror'
              : params.has('avenue')
                ? 'avenue'
                : 'hill',
  )
  if (params.has('dark')) {
    lights.checked = false
    lights.onchange()
  }
  if (river) {
    jump(tour ? coast.poster : 29.05)
    $('#play').textContent = en ? 'Play from start' : '從頭播放'
  } else if (params.has('glass')) jump(7.35)
  else if (params.has('mirror')) jump(14.02)
  else if (params.has('junction')) jump(6.4)
  else if (time < 0) {
    jump(14.02)
    $('#play').textContent = en ? 'Play from start' : '從頭播放'
  }
  resize()
  pause()
  $('#fallback').hidden = true
  $('#controls').hidden = false
  function corridor() {
    mode('fly')
    $('#pov').value = 'chase'
    shot(camera, flight.constrain, 0.45, 'fly')
    flight.takeOver()
    pausedFlight = false
    wake()
  }
  $('#corridor').onclick = corridor
  if (['front', 'chase'].includes(params.get('pov'))) {
    $('#pov').value = params.get('pov')
    wake()
  }
  // Native links also work in still mode and support history and new tabs.
  // Carry playback preferences, never a local file, GPS position or stale preset.
  for (const link of document.querySelectorAll('#scenes a')) {
    link.addEventListener('click', (event) => {
      if (link.ariaCurrent === 'page') {
        event.preventDefault()
        return
      }
      const url = new URL(link.getAttribute('href'), location.href)
      const set = (key, on) => (on ? url.searchParams.set(key, '1') : url.searchParams.delete(key))
      set('play', running && !mv)
      set('still', !running)
      set('auto', !!auto && !mv)
      set('loop', repeat)
      set('mix', mixed)
      set('dark', !lights.checked)
      if (sky.value !== 'midnight') url.searchParams.set('sky', sky.value)
      else url.searchParams.delete('sky')
      link.href = url.href
    })
  }
  if (params.has('walk')) corridor()
  if (params.has('drone')) {
    $('#pov').value = 'chase'
    mode('fly')
    $('#loop').click()
    $('#play').click()
  }
  if (params.has('flyby')) $('#style').value = 'fly'
  if (params.has('mv') || params.has('flyby')) loadTrack()
  else if (!params.has('drone') && !params.has('walk')) {
    const cinema = params.has('cinema')
    if (cinema || params.has('mix')) $('#shuffle').click()
    if (cinema || params.has('loop')) $('#loop').click()
    if (cinema || params.has('play')) $('#play').click()
    if (cinema || params.has('auto')) {
      mode('auto')
      if (!cinema && !params.has('play')) pause()
    }
  }
  // A plain visit opens on the moving show, muted. Links that ask for a state keep it.
  const plain = [...params.keys()].every((key) =>
    ['scene', 'en', 'sky', 'dark', 'mix', 'stats', 'portrait'].includes(key),
  )
  if (plain) {
    const begin = () => {
      $('#loop').click()
      $('#play').click()
      mode('auto')
    }
    if (document.hidden) document.addEventListener('visibilitychange', begin, { once: true })
    else begin()
  }
}
