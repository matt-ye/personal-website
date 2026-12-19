import { quadcopter, tradeRoof } from './drone.js'
import * as T from 'three'
import { flightBounds } from './flight-bounds.js'

// World axes: east +X, south +Z, five metres per scene unit.
export function flightControls({ $, en, camera, orbit, canvas, data, grid, wake, scene }) {
  const craft = new T.Object3D()
  craft.rotation.order = 'YXZ'
  const position = craft.position
  const pov = $('#pov'),
    land = $('#land'),
    status = $('#flightStatus')
  const roof = tradeRoof(grid),
    probe = new T.Vector3(),
    start = new T.Vector3()
  let model,
    loading,
    frozen = false,
    phase = 'manual',
    elapsed = 0,
    disposed = false
  const manual = () => !frozen && phase === 'manual'
  const orientation = new T.Quaternion(),
    detailState = new Map()
  const saved = new T.Vector3(),
    euler = new T.Euler(0, 0, 0, 'YXZ')
  const keys = new Set(),
    move = { x: 0, y: 0 },
    lift = { x: 0, y: 0 }
  const hint = $('#hint'),
    original = hint.textContent
  const frame = $('#flightHud')
  let flying = false,
    locked = false,
    constrain,
    drag,
    yaw = 0,
    pitch = 0
  const limit = T.MathUtils.clamp
  function angles() {
    euler.setFromQuaternion(camera.quaternion, 'YXZ')
    pitch = euler.x
    yaw = euler.y
  }
  function aim() {
    craft.lookAt(0, 55, 0)
    // Object3D looks along +Z whereas the camera points along -Z.
    pitch = -craft.rotation.x
    yaw = craft.rotation.y + Math.PI
  }
  function lock(on) {
    locked = on
    $('#lock').setAttribute('aria-pressed', String(on))
    if (on) aim()
  }
  function look(dx, dy) {
    lock(false)
    yaw += dx
    pitch = limit(pitch + dy, -1.54, 1.54)
  }
  function readout() {
    const { x, y, z } = position
    const clearance = (y - constrain(probe.set(x, -100, z)).y) * 5
    const sector = en
      ? (z > 0 ? 'S' : 'N') + (x > 0 ? 'E' : 'W') + ' of 101'
      : '塔' + (x > 0 ? '東' : '西') + (z > 0 ? '南' : '北') + '側'
    const text =
      phase === 'manual'
        ? sector + (clearance < 12 ? (en ? ' · Low clearance' : ' · 接近安全下限') : '')
        : phase === 'landed'
          ? en
            ? 'TWTC · Landed'
            : '世貿一館 · 已降落'
          : phase === 'up'
            ? en
              ? 'Taking off'
              : '起飛中'
            : en
              ? 'TWTC · Approach'
              : '飛往世貿一館'
    if (status.textContent !== text) status.textContent = text
    const height = Math.round(y * 5),
      range = Math.round(Math.hypot(x, z) * 5)
    const bearing = ((Math.round((-yaw * 180) / Math.PI) % 360) + 360) % 360
    const telemetry =
      (en ? 'ALT ' : '高 ') +
      height +
      ' m  ·  ' +
      (en ? '101 ' : '距塔 ') +
      range +
      ' m  ·  ' +
      String(bearing).padStart(3, '0') +
      '°'
    if ($('#telemetry').textContent !== telemetry) $('#telemetry').textContent = telemetry
  }
  function stick(id, axis) {
    const el = $(id),
      knob = el.firstElementChild
    const update = (e) => {
      if (e.pointerId !== axis.id) return
      const rect = el.getBoundingClientRect(),
        radius = rect.width * 0.34
      const dx = e.clientX - rect.left - rect.width / 2,
        dy = e.clientY - rect.top - rect.height / 2
      const k = Math.max(radius, Math.hypot(dx, dy))
      axis.x = Math.abs(dx / k) < 0.15 ? 0 : dx / k
      axis.y = Math.abs(dy / k) < 0.15 ? 0 : dy / k
      knob.style.transform = 'translate(' + axis.x * radius + 'px,' + axis.y * radius + 'px)'
      wake()
    }
    el.onpointerdown = (e) => {
      if (!manual() || !flying || axis.id != null) return
      axis.id = e.pointerId
      el.setPointerCapture(e.pointerId)
      update(e)
    }
    el.onpointermove = update
    axis.stop = () => {
      axis.x = axis.y = 0
      axis.id = null
      knob.style.transform = ''
    }
    el.onpointerup =
      el.onpointercancel =
      el.onlostpointercapture =
        (e) => {
          if (axis.id === e.pointerId) axis.stop()
        }
  }
  stick('#move', move)
  stick('#lift', lift)
  function stop() {
    keys.clear()
    move.stop()
    lift.stop()
    drag = null
  }
  window.addEventListener('blur', stop)
  const commands = [
    'KeyW',
    'KeyS',
    'KeyA',
    'KeyD',
    'KeyE',
    'KeyQ',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ShiftLeft',
    'ShiftRight',
  ]
  window.addEventListener('keydown', (e) => {
    if (
      !manual() ||
      !flying ||
      $('dialog').open ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      !commands.includes(e.code)
    )
      return
    if (e.code.startsWith('Arrow') && e.target.matches?.('input,select')) return
    e.preventDefault()
    keys.add(e.code)
    wake()
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  canvas.addEventListener('pointerdown', (e) => {
    if (!manual() || !flying || drag) return
    canvas.focus({ preventScroll: true })
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!manual() || !flying || drag?.id !== e.pointerId) return
    const scale = 1.5 / canvas.clientWidth
    look((drag.x - e.clientX) * scale, (drag.y - e.clientY) * scale)
    drag.x = e.clientX
    drag.y = e.clientY
    wake()
  })
  canvas.addEventListener('lostpointercapture', (e) => {
    if (e.pointerId === drag?.id) drag = null
  })
  function toggle(on) {
    if (on === flying) return
    stop()
    flying = on
    orbit.enabled = !on
    $('#orbit').setAttribute('aria-pressed', String(!on))
    $('#fly').setAttribute('aria-pressed', String(on))
    frame.hidden = $('#pilot').hidden = !on
    $('#views').hidden = on
    if (on) {
      constrain ??= flightBounds(data, grid)
      setPhase('manual')
      saved.copy(camera.position)
      orientation.copy(camera.quaternion)
      // Restore hysteresis as well as pose so the same windows remain lit.
      scene.traverse((obj) => {
        if (obj.isLOD)
          for (const level of obj.levels) detailState.set(level.object, level.object.visible)
      })
      position.copy(camera.position)
      constrain(position)
      aim()
      hint.textContent = matchMedia('(pointer: coarse), (max-width:720px)').matches
        ? en
          ? 'Left pad moves, right lifts and turns. Drag to aim.'
          : '左桿移動，右桿升降與轉向。拖曳畫面調視角。'
        : en
          ? 'WASD move · Q/E down/up · Drag or arrows to aim · Shift to boost'
          : 'WASD 移動，Q 降 E 升，拖曳或方向鍵轉鏡，Shift 加速。'
    } else {
      if (model) model.visible = false
      setPhase('manual')
      hint.textContent = original
      camera.position.copy(saved)
      camera.quaternion.copy(orientation)
      for (const [object, visible] of detailState) object.visible = visible
      detailState.clear()
    }
    lock(false)
    wake()
  }
  $('#lock').onclick = () => {
    if (!manual()) return
    lock(!locked)
    wake()
  }
  $('#aim').onclick = () => {
    if (!manual()) return
    aim()
    wake()
  }
  $('#home').onclick = () => {
    if (frozen) return
    stop()
    setPhase('manual')
    position.copy(saved)
    constrain(position)
    aim()
    wake()
  }
  function setPhase(next) {
    phase = next
    elapsed = 0
    start.copy(position)
    land.textContent = next === 'landed' ? (en ? 'Take off' : '起飛') : en ? 'Land' : '降落'
    land.title =
      next === 'landed' ? land.textContent : en ? 'Land on TWTC Hall 1' : '自動降落至世貿一館屋頂'
    land.disabled = frozen || (next !== 'manual' && next !== 'landed')
  }
  land.onclick = () => {
    if (!flying || frozen || land.disabled) return
    stop()
    lock(false)
    pov.value = 'chase'
    setPhase(phase === 'manual' ? 'approach' : 'up')
    wake()
  }
  pov.onchange = wake
  function autopilot(dt) {
    elapsed += dt
    const duration = phase === 'approach' ? 4 : phase === 'down' ? 3 : 1.5
    const t = T.MathUtils.smoothstep(elapsed / duration, 0, 1)
    if (phase === 'approach') {
      position.lerpVectors(start, roof, t)
      position.y = T.MathUtils.lerp(start.y, 40, t) + 75 * Math.sin(Math.PI * t)
      constrain(position)
      if (t === 1) setPhase('down')
    } else if (phase === 'down') {
      position.lerpVectors(start, roof, t)
      if (t === 1) setPhase('landed')
    } else if (phase === 'up') {
      position.y = T.MathUtils.lerp(roof.y, 40, t)
      if (t === 1) setPhase('manual')
    }
    aim()
  }
  function compose(dt) {
    camera.position.copy(position)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    if (model) model.visible = pov.value !== 'fpv'
    if (pov.value === 'fpv') return
    loading ??= import('./drone-mesh.js')
      .then(({ default: parts }) => {
        if (disposed) return
        model = quadcopter(parts)
        model.visible = false
        scene.add(model)
        wake()
      })
      .catch(() => {
        pov.value = 'fpv'
        loading = null
        wake()
      })
    const rear = pov.value === 'chase'
    const approach = phase === 'manual' ? 0 : 1 - T.MathUtils.smoothstep(position.y - roof.y, 0, 25)
    const angle = T.MathUtils.lerp(limit(pitch, -0.8, 0.65), rear ? -0.22 : 0.22, approach)
    const dist = Math.max(0.88, 0.49 / camera.aspect)
    const offset = (rear ? 1 : -1) * dist * Math.cos(angle)
    const elevation = Math.max(
      phase === 'manual' ? 0 : roof.y + 0.24 - position.y,
      dist * (0.24 - (rear ? 1 : -1) * Math.sin(angle)),
    )
    camera.position.x += Math.sin(yaw) * offset
    camera.position.z += Math.cos(yaw) * offset
    camera.position.y += elevation
    camera.lookAt(position.x, position.y + dist * 0.13, position.z)
    if (!model) return
    model.position.copy(position)
    model.rotation.y = yaw
    if (phase !== 'landed' && !frozen)
      for (let i = 1; i <= 4; i++)
        model.children[i].rotation.y += dt * (i === 1 || i === 4 ? 41 : -41)
  }
  function step(dt, paused = false) {
    if (!flying) return false
    if (paused && phase !== 'manual') {
      compose(0)
      readout()
      return false
    }
    if (frozen || phase !== 'manual') {
      if (!frozen) autopilot(dt)
      compose(dt)
      readout()
      return !frozen && phase !== 'landed'
    }
    const key = (code) => Number(keys.has(code))
    const dx = move.x + key('KeyD') - key('KeyA'),
      forward = -move.y + key('KeyW') - key('KeyS')
    const up = -lift.y + key('KeyE') - key('KeyQ')
    const turn = key('ArrowLeft') - key('ArrowRight') - lift.x
    const tilt = key('ArrowUp') - key('ArrowDown')
    if (turn || tilt) look(turn * dt * 1.3, tilt * dt * 0.95)
    const speed = (key('ShiftLeft') || key('ShiftRight') ? 99 : 38) * dt
    const d = speed / Math.max(1, Math.hypot(dx, forward))
    position.x += d * (Math.cos(yaw) * dx - Math.sin(yaw) * forward)
    position.z -= d * (Math.sin(yaw) * dx + Math.cos(yaw) * forward)
    position.y += speed * 0.6 * limit(up, -1, 1)
    constrain(position)
    if (locked) aim()
    compose(dt)
    readout()
    return Boolean(dx || forward || up || turn || tilt)
  }
  return {
    toggle,
    freeze(on) {
      frozen = on
      stop()
      for (const el of [pov, $('#aim'), $('#lock'), $('#home')]) el.disabled = on
      land.disabled = on || (phase !== 'manual' && phase !== 'landed')
      wake()
    },
    constrain(position) {
      constrain ??= flightBounds(data, grid)
      constrain(position)
    },
    takeOver() {
      position.copy(camera.position)
      angles()
      readout()
    },
    step,
    stop,
    dispose() {
      disposed = true
      if (model) {
        scene.remove(model)
        model.children[0].material.dispose()
        for (const part of model.children) part.geometry.dispose()
      }
      stop()
      flying = false
    },
  }
}
