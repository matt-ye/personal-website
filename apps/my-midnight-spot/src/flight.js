import * as T from 'three'
import { flightBounds } from './flight-bounds.js'

// World axes: east +X, south +Z, five metres per scene unit.
export function flightControls({ $, en, camera, orbit, canvas, data, grid, wake, scene }) {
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
    camera.lookAt(orbit.target)
    angles()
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
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
  }
  function readout() {
    const { x, y, z } = camera.position
    const height = Math.round(y * 5),
      range = Math.round(Math.hypot(x, z) * 5)
    const bearing = ((Math.round((-yaw * 180) / Math.PI) % 360) + 360) % 360
    $('#telemetry').textContent =
      (en ? 'ALT ' : '高 ') +
      height +
      ' m  ·  ' +
      (en ? '101 ' : '距塔 ') +
      range +
      ' m  ·  ' +
      String(bearing).padStart(3, '0') +
      '°'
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
      if (!flying || axis.id != null) return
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
    if (!flying || $('dialog').open || e.altKey || e.metaKey || e.ctrlKey || !commands.includes(e.code))
      return
    if (e.code.startsWith('Arrow') && e.target.matches?.('input,select')) return
    e.preventDefault()
    keys.add(e.code)
    wake()
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  canvas.addEventListener('pointerdown', (e) => {
    if (!flying || drag) return
    canvas.focus({ preventScroll: true })
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!flying || drag?.id !== e.pointerId) return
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
      saved.copy(camera.position)
      orientation.copy(camera.quaternion)
      // Restore hysteresis as well as pose so the same windows remain lit.
      scene.traverse((obj) => {
        if (obj.isLOD)
          for (const level of obj.levels) detailState.set(level.object, level.object.visible)
      })
      constrain(camera.position)
      aim()
      hint.textContent = matchMedia('(pointer: coarse), (max-width:720px)').matches
        ? en
          ? 'Left pad moves, right lifts and turns. Drag to aim.'
          : '左桿移動，右桿升降與轉向。拖曳畫面調視角。'
        : en
          ? 'WASD move · Q/E down/up · Drag or arrows to aim · Shift to boost'
          : 'WASD 移動，Q 降 E 升，拖曳或方向鍵轉鏡，Shift 加速。'
    } else {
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
    lock(!locked)
    wake()
  }
  $('#aim').onclick = () => {
    aim()
    wake()
  }
  $('#home').onclick = () => {
    stop()
    camera.position.copy(saved)
    constrain(camera.position)
    aim()
    wake()
  }
  function step(dt) {
    if (!flying) return false
    const key = (code) => Number(keys.has(code))
    const dx = move.x + key('KeyD') - key('KeyA'),
      forward = -move.y + key('KeyW') - key('KeyS')
    const up = -lift.y + key('KeyE') - key('KeyQ')
    const turn = key('ArrowLeft') - key('ArrowRight') - lift.x
    const tilt = key('ArrowUp') - key('ArrowDown')
    if (turn || tilt) look(turn * dt * 1.3, tilt * dt * 0.95)
    const speed = (key('ShiftLeft') || key('ShiftRight') ? 99 : 38) * dt
    const d = speed / Math.max(1, Math.hypot(dx, forward))
    camera.position.x += d * (Math.cos(yaw) * dx - Math.sin(yaw) * forward)
    camera.position.z -= d * (Math.sin(yaw) * dx + Math.cos(yaw) * forward)
    camera.position.y += speed * 0.6 * limit(up, -1, 1)
    constrain(camera.position)
    if (locked) aim()
    readout()
    return Boolean(dx || forward || up || turn || tilt)
  }
  return {
    toggle,
    constrain(position) {
      constrain ??= flightBounds(data, grid)
      constrain(position)
    },
    takeOver() {
      angles()
      readout()
    },
    step,
    stop,
    dispose() {
      stop()
      flying = false
    },
  }
}
