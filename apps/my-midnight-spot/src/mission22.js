import { makeMix } from './mix25.js'
import { studio, record } from './studio25.js'
import { levels, pilot } from './inertia24.js'
import * as T from 'three'
import { missionUI } from './mission-ui22.js'
import { createContact } from './contact15.js'
import { createRun, gates, hazards } from './course22.js'

function guidance(scene, level) {
  const marks = new T.Group()
  scene.add(marks)
  const ring = new T.RingGeometry(0.94, 1, 48)
  const hoop = (p, color) => {
    const mesh = new T.Mesh(
      ring,
      new T.MeshBasicMaterial({ color, transparent: true, side: T.DoubleSide, depthWrite: false }),
    )
    mesh.rotation.y = Math.PI / 2
    mesh.position.set(p.x, p.y, p.z)
    mesh.scale.setScalar(p.r)
    marks.add(mesh)
    return mesh
  }
  const route = gates.map((p) => hoop({ ...p, r: p.r * level.gate }, 0x42ffdc))
  const sparks = new T.BufferGeometry(),
    lines = []
  for (let i = 0; i < 38; i++) {
    const a = i * 2.4,
      y = i / 19 - 1,
      r = Math.sqrt(1 - y * y)
    for (const d of [0.22, 1]) lines.push(d * r * Math.cos(a), d * y, d * r * Math.sin(a))
  }
  sparks.setAttribute('position', new T.Float32BufferAttribute(lines, 3))
  const danger = hazards.map((p) => {
    const edge = hoop(p, 0xff303e)
    const burst = new T.LineSegments(
      sparks,
      new T.LineBasicMaterial({ color: 0xff6041, transparent: true }),
    )
    burst.position.copy(edge.position)
    scene.add(burst)
    return { edge, burst }
  })
  return (t, passed, replay) => {
    marks.visible = !replay
    route.forEach((m, i) => {
      m.visible = i >= passed
      m.material.opacity = i === passed ? 0.93 : 0.28
    })
    danger.forEach(({ edge, burst }, i) => {
      const p = hazards[i],
        active = t >= p.start && t <= p.end
      edge.visible = t >= p.start - 2.4 && t <= p.end
      edge.material.opacity = active ? 1 : 0.65 + 0.32 * Math.cos(15 * t)
      burst.visible = active
      burst.rotation.set(0.4 * t, t, 0.2 * t)
      burst.scale.setScalar(p.r * (0.86 + 0.14 * Math.sin(32 * t)))
    })
  }
}

export async function mission({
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
}) {
  const tr = (a, b) => (en ? b : a)
  const course =
    place === 'taipei'
      ? await import('./skywalk23.js')
      : place === 'tamsui'
        ? await import('./chase23.js')
        : null
  const contact = createContact(scene, data, grid)
  const requested = new URLSearchParams(location.search).get('difficulty')
  const difficulty = Object.hasOwn(levels, requested) ? requested : 'assist'
  const level = levels[difficulty]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let controls
  function newRun() {
    const next = (course?.createRun ?? createRun)(contact, level)
    controls = pilot(next, place, level, contact, reduced)
    return next
  }
  const guides = course ? null : guidance(scene, level)
  const point = new T.Vector3()
  const label = {
    penghu: tr('澎湖穿橋', 'Penghu · Bridge run'),
    tamsui: tr('淡水追船', 'Tamsui · Ferry chase'),
    taipei: tr('台北穿空橋', 'Taipei · Skywalk'),
  }[place]
  document.title = label + ' · ' + tr('一鏡穿城', 'One Take')
  camera.near = 0.045
  camera.fov = 76
  camera.updateProjectionMatrix()
  canvas.setAttribute('aria-label', document.title)
  const music = new Audio('./demo.mp3')
  music.volume = 0.38
  const exit = () => location.assign('?scene=' + place + (en ? '&en' : ''))
  let run = newRun(),
    phase = 'ready',
    frames = [],
    last = 0,
    elapsed = 0,
    raf = 0
  const ui = missionUI({
    difficulty,
    en,
    place,
    label,
    intro: course?.intro[en ? 1 : 0],
    start: () => begin(),
    replay: () => playFilm(false),
    exit,
  })
  const editor = studio({ en, place, onPlay: playFilm })
  let session
  function finishFilm(complete = false) {
    if (!session) return
    cancelAnimationFrame(raf)
    const { capture, mix } = session
    session = null
    const result = capture?.stop()
    mix?.stop()
    editor.close()
    stop('done')
    const end = frames.at(-1)
    draw(end, 0)
    info(end)
    if (result && complete) {
      const take = frames,revision=editor.revision
      result.then((file) => {
        if (frames === take && revision===editor.revision) editor.done(file)
      })
    }
  }
  async function playFilm(exporting) {
    if (document.hidden || phase !== 'done' || session) return
    const plan = editor.plan()
    const job = { plan, exporting, prev: null }
    session = job
    phase = 'replay'
    elapsed = 0
    info(sample(0))
    editor.progress(0, plan.duration, exporting, finishFilmCancel)
    try {
      try {
        job.mix = makeMix(mobile, fireworksAt.cues)
        await job.mix.ready
      } catch(error) {
        if(exporting)throw error
        if(session!==job)return
        job.mix=null
        editor.error()
      }
      if (session !== job) return
      if (exporting) job.capture = record(canvas, job.mix.stream, mobile, place)
      last = performance.now()
      job.mix?.start(plan.duration)
      tick(last)
    } catch (e) {
      if (session !== job) return
      finishFilm()
      if (exporting) editor.done(null)
      else editor.error()
    }
  }
  function finishFilmCancel() {
    finishFilm()
  }
  function begin() {
    if (document.hidden || session) return
    editor.reset()
    run = newRun()
    frames = []
    phase = 'countdown'
    elapsed = 0
    music.currentTime = 0
    music.play().catch(() => {})
    last = performance.now()
    cancelAnimationFrame(raf)
    tick(last)
  }
  function stop(next) {
    phase = next
    music.pause()
  }
  const pose = () => controls.pose()
  // Interpolate the recorded camera, never resimulate player input on replay.
  function sample(t) {
    let i = 1
    while (i < frames.length - 1 && frames[i].t < t) i++
    const a = frames[i - 1],
      b = frames[i],
      u = T.MathUtils.clamp((t - a.t) / (b.t - a.t || 1), 0, 1)
    const p = { t }
    for (const key of ['x', 'y', 'z', 'pitch', 'roll', 'near', 'speed', 'fov'])
      p[key] = T.MathUtils.lerp(a[key], b[key], u)
    const angle = b.yaw - a.yaw
    p.yaw = a.yaw + u * Math.atan2(Math.sin(angle), Math.cos(angle))
    return p
  }
  function draw(p, dt) {
    camera.position.set(p.x, p.y, p.z)
    camera.lookAt(
      p.x - Math.cos(p.yaw) * Math.cos(p.pitch),
      p.y + Math.sin(p.pitch),
      p.z - Math.sin(p.yaw) * Math.cos(p.pitch),
    )
    camera.rotateZ(p.roll)
    if (camera.fov !== p.fov) {
      camera.fov = p.fov
      camera.updateProjectionMatrix()
    }
    const time = (course?.startTime ?? 21.6) + p.t
    update(time, fireworksAt(time, dt), 32, time, true, time, true)
    guides?.(p.t, run.passed, phase === 'replay' || phase === 'done')
    update.focusDetail?.(camera)
    update.water?.reflect(renderer, camera, dt)
    renderer.render(scene, camera)
    if (course) {
      const track = run.target && (phase === 'live' || phase === 'countdown')
      if (track) point.fromArray(run.target).project(camera)
      ui.mark(track && Math.abs(point.z) < 1 ? point : null)
    }
  }
  function info(p) {
    const gate = gates[run.passed]
    let hint = tr('抬頭收進主花', 'Tilt up for the finale')
    if (gate) {
      const dz = p.z - gate.z,
        dy = gate.y - p.y
      hint =
        tr('光門 ', 'Gate ') +
        (run.passed + 1) +
        '  /  3   ' +
        (Math.abs(dz) > 0.35 ? (dz > 0 ? '→' : '←') : '') +
        (Math.abs(dy) > 0.34 ? (dy > 0 ? '↑' : '↓') : '')
    }
    const risk = hazards.find(
      (h) =>
        h.start - p.t < 1.8 &&
        p.t < h.end &&
        p.x > h.x &&
        Math.hypot(p.z - h.z, p.y - h.y) < h.r + 0.32,
    )
    if (risk) hint = tr('避開紅色煙火 ', 'Dodge flare ') + (risk.z >= (gate?.z ?? p.z) ? '→' : '←')
    ui.update({
      speed: p.speed,
      near: p.near,
      roll: p.roll,
      boost: p.boost,
      phase,
      t: p.t,
      passed: run.passed,
      score: run.score,
      reason: course ? run.message(en) : message(),
      count: Math.max(1, Math.ceil(2 - elapsed)),
      hint: course ? run.hint(en) : hint,
    })
  }
  function tick(now) {
    const dt = Math.max(0, (now - last) / 1000)
    if (mobile && dt > 0 && dt < 0.031) {
      raf = requestAnimationFrame(tick)
      return
    }
    last = now
    elapsed += dt
    if (phase === 'replay') {
      const { plan, mix, capture, prev, exporting } = session
      const cut = plan.at(elapsed)
      const p = sample(cut.t)
      draw(p, dt)
      const offset = course?.startTime ?? 21.6
      mix?.step(offset + (prev?.t ?? cut.t), offset + cut.t, dt, camera.position, prev?.i !== cut.i)
      session.prev = cut
      try{capture?.frame(elapsed)}catch{finishFilm();editor.done(null);return}
      editor.progress(Math.min(elapsed, plan.duration), plan.duration, exporting, finishFilmCancel)
      if (elapsed >= plan.duration) finishFilm(true)
      else raf = requestAnimationFrame(tick)
      return
    }
    if (phase === 'countdown' && elapsed >= 2) {
      phase = 'live'
      frames.push(pose())
    }
    if (phase === 'live') {
      const input = ui.input()
      const target = Math.min(8, elapsed - 2)
      while (run.t < target - 1e-7 && !run.failed) {
        const step = Math.min(1 / 60, target - run.t)
        controls.step(step, input)
        frames.push(pose())
      }
      if (run.failed) stop('failed')
      else if (run.t >= 8 - 1e-7) stop('done')
    }
    const p = frames.at(-1) ?? pose()
    draw(p, dt)
    info(p)
    if (['live', 'countdown', 'replay'].includes(phase)) raf = requestAnimationFrame(tick)
  }
  function resize() {
    const w = Math.min(
      mobile ? 540 : 720,
      Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)),
    )
    renderer.setSize(w, Math.round((w * 16) / 9), false)
    draw(phase === 'replay' ? sample(session.plan.at(elapsed).t) : (frames.at(-1) ?? pose()), 0)
  }
  addEventListener('resize', resize)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf)
      if (phase === 'replay') finishFilm()
      else if (phase === 'countdown' || phase === 'live') {
        frames = []
        run = newRun()
        stop('ready')
      }
      info(pose())
    } else resize()
  })
  resize()
  info(pose())
  function message() {
    if (phase === 'done')
      return (
        tr('穿門 ', 'Gates ') +
        Math.round(run.line) +
        '/60  ·  ' +
        tr('主花構圖 ', 'Framing ') +
        Math.round(run.framing) +
        '/40'
      )
    return (
      {
        sea: tr('碰到水面，稍微拉高。', 'Climb above the water.'),
        bridge: tr('碰到橋體，從拱洞中央飛過。', 'Keep below the arch.'),
        flare:
          run.passed < 2
            ? tr('撞到煙火。起步先往右移，再回中。', 'Dodge right at the start, then release.')
            : tr('撞到煙火。穿過第二門後向左移。', 'Steer left after gate two.'),
        gate:
          tr('錯過第', 'Missed gate ') +
          (run.passed + 1) +
          tr('門。讓準星留在青色圓圈內。', '. Keep the reticle inside the ring.'),
      }[run.failed] || ''
    )
  }
}
