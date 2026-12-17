import { creditPNG } from './credits.js'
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
  for (const [index, [start, zh, english]] of chapters.entries()) {
    chapter.add(new Option(String(index + 1).padStart(2, '0') + '  ' + (en ? english : zh), start))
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
      chapters.findLastIndex(([start]) => start <= t),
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
  function tick(now) {
    if (!running) return
    if (mobile && now - previous < 30) {
      frame = requestAnimationFrame(tick)
      return
    }
    const elapsed = time + Math.max(0, now - previous) / 1000
    time = repeat ? elapsed % duration : Math.min(duration, elapsed)
    previous = now
    show(time)
    draw()
    if (time < duration) frame = requestAnimationFrame(tick)
    else pause()
  }
  function pause() {
    running = false
    cancelAnimationFrame(frame)
    $('#hold').disabled = time < 0 || time >= duration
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
