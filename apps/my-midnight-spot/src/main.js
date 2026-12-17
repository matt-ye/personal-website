import { creditPNG } from './credits.js'
import * as T from 'three'
import { OrbitControls } from './vendor/OrbitControls.js'
import { random, taipei } from './taipei.js'

function fireworks(scene) {
  const rand = random(2027),
    sparks = []
  const cues = [
    [0, -14, 77, 8, 0xffaf48],
    [0.55, 17, 92, -2, 0x76efff],
    [1, 0, 107, 4, 0xffc252],
    [2, -25, 86, -5, 0xff6f95],
    [2.7, 13, 79, 12, 0xffbb55],
    [3.5, -18, 105, 6, 0x76efff],
    [4.1, 15, 101, -4, 0xff7891],
    [4.55, 0, 111, 0, 0xffcf75],
    [4.85, -20, 85, 9, 0xffad4f],
    [5, 22, 83, 7, 0xffd883],
  ]
  for (const [start, x, y, z, tint] of cues) {
    for (let i = 0; i < 175; i++) {
      const a = rand() * Math.PI * 2,
        b = 2 * rand() - 1,
        r = 15 + rand() * 11
      const k = r * Math.sqrt(1 - b * b)
      sparks.push({
        start: start + rand() * 0.06,
        x,
        y,
        z,
        dx: k * Math.cos(a),
        dy: r * b,
        dz: k * Math.sin(a),
        life: 1.25 + rand() * 0.85,
        c: new T.Color(rand() < 0.16 ? 0xfff3cf : tint),
      })
    }
  }
  const geometry = new T.BufferGeometry()
  const p = new T.BufferAttribute(new Float32Array(sparks.length * 36), 3)
  const c = new T.BufferAttribute(new Float32Array(p.array.length), 3)
  geometry.setAttribute('position', p)
  geometry.setAttribute('color', c)
  const opts = {
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    fog: false,
  }
  const tile = document.createElement('canvas')
  tile.width = tile.height = 32
  const ctx = tile.getContext('2d')
  const glow = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  glow.addColorStop(0, '#fff')
  glow.addColorStop(0.25, '#ffffff44')
  glow.addColorStop(1, '#ffffff00')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 32, 32)
  for (const o of [
    new T.LineSegments(geometry, new T.LineBasicMaterial(opts)),
    new T.Points(
      geometry,
      new T.PointsMaterial({ ...opts, size: 2.8, map: new T.CanvasTexture(tile), opacity: 0.48 }),
    ),
  ]) {
    o.frustumCulled = false
    scene.add(o)
  }
  return (t) => {
    let n = 0
    for (const s of sparks) {
      const age = t - s.start
      if (age < 0 || age > s.life) continue
      for (let j = 0; j < 6; j++)
        for (const q of [j, j + 1]) {
          const a = Math.max(0, age - q * 0.045),
            r = 1 - Math.exp(-1.9 * a)
          const f = (1 - q / 6) ** 3 * (1 - age / s.life) ** 1.5
          p.setXYZ(n, s.x + r * s.dx, s.y + r * s.dy - 6 * a * a, s.z + r * s.dz)
          c.setXYZ(n++, s.c.r * f, s.c.g * f, s.c.b * f)
        }
    }
    geometry.setDrawRange(0, n)
    p.needsUpdate = c.needsUpdate = true
  }
}

export async function start($, en, fallback) {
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
  const [data, grid] = await Promise.all(
    ['xinyi', 'terrain'].map(async (id) => {
      const res = await fetch('./' + id + '.json')
      if (!res.ok) throw Error(id)
      return res.json()
    }),
  )
  taipei(scene, data, grid)
  const show = fireworks(scene)
  const debug = location.search.includes('stats')
  $('output').hidden = !debug
  let time = -1,
    running = false,
    previous,
    frame,
    preset = 'hill'
  const presets = { hill: [-106, 86, -154], street: [117, 46, 126], air: [-92, 212, -174] }
  function draw() {
    renderer.render(scene, camera)
    const info = renderer.info.render
    if (debug)
      $('output').textContent =
        info.triangles + ' tris · ' + info.calls + ' calls · ' + time.toFixed(2) + 's'
  }
  function view(id) {
    preset = id
    camera.position.set(...presets[id])
    orbit.update()
    draw()
  }
  function resize() {
    const w = Math.min(720, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)))
    renderer.setSize(w, Math.round((w * 16) / 9), false)
    draw()
  }
  function tick(now) {
    if (!running) return
    time += Math.max(0, now - previous) / 1000
    previous = now
    show(time)
    draw()
    if (time < 7.2) frame = requestAnimationFrame(tick)
    else pause()
  }
  function pause() {
    running = false
    cancelAnimationFrame(frame)
    $('#hold').disabled = time < 0 || time >= 7.2
    $('#hold').textContent = en ? 'Resume' : '繼續'
  }
  function play() {
    running = true
    previous = performance.now()
    $('#hold').disabled = false
    $('#hold').textContent = en ? 'Freeze' : '定格'
    $('#play').textContent = en ? 'Replay' : '重播'
    frame = requestAnimationFrame(tick)
  }
  $('#play').onclick = () => {
    pause()
    time = 0
    play()
  }
  $('#hold').onclick = () => (running ? pause() : play())
  for (const id in presets) $('#' + id).onclick = () => view(id)
  $('#reset').onclick = () => view(preset)
  orbit.addEventListener('change', draw)
  const dialog = $('dialog')
  $('#back').onclick = () => dialog.close()
  dialog.onclose = () => URL.revokeObjectURL($('#download').href)
  $('#snap').onclick = () => {
    pause()
    const button = $('#snap')
    button.disabled = true
    const failed = () => {
      $('#hint').textContent = en ? 'Capture failed. Try again.' : '拍攝失敗，請再試一次。'
      button.disabled = false
    }
    try {
      renderer.setSize(1080, 1920, false)
      draw()
      canvas.toBlob((blob) => {
        button.disabled = false
        if (!blob || renderer.getContext().isContextLost()) return failed()
        $('#download').href = $('dialog img').src = URL.createObjectURL(creditPNG(blob))
        dialog.showModal()
      }, 'image/png')
    } catch {
      failed()
    } finally {
      resize()
    }
  }
  canvas.addEventListener('webglcontextlost', () => {
    pause()
    fallback()
  })
  addEventListener('resize', resize)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  show(time)
  view('hill')
  resize()
  pause()
  $('#hold').textContent = en ? 'Freeze' : '定格'
  $('#fallback').hidden = true
  $('#controls').hidden = false
}
