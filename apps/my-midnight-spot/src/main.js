import { creditPNG } from './credits.js'
import { flightControls } from './flight.js'
import { createShuffle } from './playlist.js'
import * as T from 'three'
import { OrbitControls } from './vendor/OrbitControls.js'
import { random, taipei } from './taipei.js'

import { fireworks } from './show.js'
import { duration, chapters, taipeiScore } from './taipei-score.js'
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
  const mobile = matchMedia('(max-width: 720px), (pointer: coarse)').matches
  const update = taipei(scene, data, grid, mobile)
  const fireworksAt = fireworks(scene, mobile, taipeiScore)
  const chapter = $('#chapter')
  const nextOrder = createShuffle()
  let mixed = false,
    starts = []
  function arrange() {
    const order = mixed ? nextOrder() : chapters.map((_, i) => i)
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
  $('#shuffle').onclick = () => {
    mixed = !mixed
    $('#shuffle').setAttribute('aria-pressed', String(mixed))
    arrange()
    time = running ? 0 : -1
    previous = performance.now()
    if (!running) pause()
    show(time)
    draw()
  }
  const loop = $('#loop')
  let repeat = false
  loop.onclick = () => {
    repeat = !repeat
    loop.setAttribute('aria-pressed', String(repeat))
    if (repeat && time >= duration) $('#play').click()
  }
  chapter.onchange = () => {
    time = Number(chapter.value)
    show(time)
    draw()
    if (!running) play()
    else previous = performance.now()
  }
  const slider = $('#seek')
  slider.max = duration
  function show(t) {
    update(t, fireworksAt(t), duration)
    const section = Math.max(
      0,
      starts.findLastIndex((start) => start <= t),
    )
    if (chapter.selectedIndex !== section) chapter.selectedIndex = section
    slider.value = Math.max(0, t)
    $('#stamp').textContent = Math.max(0, t).toFixed(1) + ' / ' + duration + ' s'
  }
  slider.oninput = () => {
    time = Number(slider.value)
    $('#play').textContent = en ? 'Replay' : '重播'
    pause()
    show(time)
    draw()
  }
  const debug = location.search.includes('stats')
  $('output').hidden = !debug
  let time = -1,
    running = false,
    previous,
    frame,
    preset = 'hill'
  const presets = {
    hill: [-106, 86, -154],
    street: [117, 46, 126],
    air: [-92, 212, -174],
    closeup: [38, 64, 55],
  }
  function draw() {
    renderer.render(scene, camera)
    const info = renderer.info.render
    if (debug)
      $('output').textContent =
        info.triangles + ' tris · ' + info.calls + ' calls · ' + time.toFixed(2) + 's'
  }
  function view(id) {
    preset = id
    for (const key of Object.keys(presets)) $('#' + key).setAttribute('aria-pressed', String(key === id))
    orbit.minDistance = id === 'closeup' ? 48 : 148
    camera.position.set(...presets[id])
    orbit.update()
    draw()
  }
  function resize() {
    const w = Math.min(
      mobile ? 540 : 720,
      Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)),
    )
    renderer.setSize(w, Math.round((w * 16) / 9), false)
    draw()
  }
  let lastMove = 0
  function wake() {
    if (frame == null) frame = requestAnimationFrame(tick)
  }
  const flight = flightControls({ $, en, camera, orbit, canvas, data, grid, wake, scene })
  function tick(now) {
    frame = null
    if (mobile && now - lastMove < 30) return wake()
    const moving = flight.step(Math.min(0.065, (now - lastMove) / 1000))
    lastMove = now
    if (running) {
      const elapsed = time + Math.max(0, now - previous) / 1000
      if (mixed && repeat && elapsed >= duration) arrange()
      time = repeat ? elapsed % duration : Math.min(duration, elapsed)
      previous = now
      show(time)
      if (time >= duration) pause()
    }
    draw()
    if (running || moving) wake()
  }
  function pause() {
    running = false
    $('#hold').disabled = time < 0 || time >= duration
    $('#hold').textContent = en ? 'Resume' : '繼續'
  }
  function play() {
    running = true
    previous = performance.now()
    $('#hold').disabled = false
    $('#hold').textContent = en ? 'Freeze' : '定格'
    $('#play').textContent = en ? 'Replay' : '重播'
    wake()
  }
  $('#play').onclick = () => {
    pause()
    if (mixed && time >= 0) arrange()
    time = 0
    show(time)
    draw()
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
    flight.stop()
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
    flight.dispose()
    cancelAnimationFrame(frame)
    orbit.dispose()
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
  view('hill')
  resize()
  pause()
  $('#hold').textContent = en ? 'Freeze' : '定格'
  $('#fallback').hidden = true
  $('#controls').hidden = false
}
