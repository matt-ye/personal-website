import { tradeRoof } from './drone.js'
import { droneRig } from './rig15.js'
import { createContact } from './contact15.js'
import { miniMap } from './map15.js'
import * as T from 'three'
import { axis, levels } from './inertia24.js'
import { stickInput } from './stick34.js'
import { flightBounds } from './flight-bounds.js'

// World axes: east +X, south +Z, five metres per scene unit.
export function flightControls({ $, en, camera, orbit, canvas, data, grid, wake, scene }) {
  const craft = new T.Object3D()
  craft.rotation.order = 'YXZ'
  const position = craft.position
  const pov = $('#pov'),
    land = $('#land'),
    status = $('#flightStatus')
  const rig = droneRig({ scene, camera, wake, pov })
  const probe = new T.Vector3(),
    start = new T.Vector3(),
    before = new T.Vector3()
  let roof = data.river ? null : tradeRoof(grid),
    selected,
    contact,
    map,
    frozen = false,
    phase = 'manual',
    elapsed = 0,
    notice = ''
  const here = $('#here')
  const ensureContact = () => (contact ??= createContact(scene, data, grid))
  function initMap() {
    const { sites } = ensureContact()
    if (selected === undefined) selected = sites[0] ?? roof
    if (!map && typeof document !== 'undefined') {
      map = miniMap({
        $,
        en,
        data,
        sites,
        select(site) {
          if (phase !== 'manual') return
          selected = site
          notice = ''
          readout()
          wake()
        },
      })
    }
  }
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
    if(data.aimTarget) craft.lookAt(...data.aimTarget)
    else craft.lookAt(0, data.penghu ? 4 : data.river ? 21 : 55, 0)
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
  const checkedAt = new T.Vector3(Infinity, 0, 0)
  let belowRoof = null,
    nearest = Infinity
  function readout() {
    const { x, y, z } = position

    if (!checkedAt.equals(position)) {
      nearest = contact.distance(position)
      belowRoof = contact.roof(position)
      checkedAt.copy(position)
    }
    const clearance = nearest * (data.tour ? 2 : 5)
    const below = phase === 'manual' ? belowRoof : null
    here.disabled = !below || frozen

    land.disabled = frozen || (phase === 'manual' ? !selected : phase !== 'landed')
    map?.(position, yaw, flying, selected)
    const gap = Number.isFinite(clearance)
      ? (en ? ' · Surface ' : ' · 距表面 ') + clearance.toFixed(1) + ' m'
      : ''
    if (status.dataset && status.dataset.clearance !== String(clearance))
      status.dataset.clearance = String(clearance)
    if (status.style) status.style.color = clearance < 1.5 && phase === 'manual' ? '#ffbe80' : ''
    const hud = $('#proximity')
    hud.hidden = !Number.isFinite(clearance) || phase === 'landed'
    if (!hud.hidden) {
      const distanceText = '↔ ' + clearance.toFixed(1) + ' m'
      if (hud.textContent !== distanceText) hud.textContent = distanceText
      if (hud.dataset && hud.dataset.close !== String(clearance < 1.5))
        hud.dataset.close = String(clearance < 1.5)
    }
    const east = data.dadao ? -.414*x-.91*z : data.harbor ? x + 2*z : x
    const south = data.dadao ? .91*x-.414*z : data.harbor ? z - 2*x : z
    const sector = en
      ? (south > 0 ? 'S' : 'N') + (east > 0 ? 'E' : 'W') + (data.tour ? ' of landmark' : data.river ? ' of bridge' : ' of 101')
      : (data.tour ? '地標' : data.river ? '橋' : '塔') + (east > 0 ? '東' : '西') + (south > 0 ? '南' : '北') + '側'
    const text =
      phase === 'manual'
        ? sector +
          gap +
          (notice ? ' · ' + notice : below ? (en ? ' · Flat roof below' : ' · 下方可降落') : '')
        : phase === 'landed'
          ? en
            ? 'Landed'
            : '已降落'
          : phase === 'up'
            ? en
              ? 'Taking off'
              : '起飛中'
            : en
              ? 'Approach'
              : '降落中'
    if (status.textContent !== text) status.textContent = text
    const unit = data.tour ? 2 : 5,
      height = Math.round(y * unit),
      range = Math.round(Math.hypot(x, z) * unit)
    const bearing = ((Math.round((((data.northOffset ?? 0) - yaw) * 180) / Math.PI) % 360) + 360) % 360
    const telemetry =
      (en ? 'ALT ' : '高 ') +
      height +
      ' m  ·  ' +
      (data.tour ? (en ? 'Center ' : '距中心 ') : data.river ? (en ? 'BR ' : '距橋 ') : en ? '101 ' : '距塔 ') +
      range +
      ' m  ·  ' +
      String(bearing).padStart(3, '0') +
      '°'
    if ($('#telemetry').textContent !== telemetry) $('#telemetry').textContent = telemetry
  }
  function stick(id, axis, single = false) {
    const el = $(id),
      knob = el.firstElementChild,
      // Touch screens accept a thumb anywhere in the surrounding pad.
      pad = el.parentElement ?? el
    let origin
    const update = (e) => {
      if (e.pointerId !== axis.id) return
      const radius = el.clientWidth * 0.34
      const next = stickInput(e.clientX - origin.x, e.clientY - origin.y, radius, single, axis.lock)
      axis.x = next.x
      axis.y = next.y
      axis.lock = next.axis
      knob.style.transform = 'translate(' + axis.x * radius + 'px,' + axis.y * radius + 'px)'
      wake()
    }
    pad.onpointerdown = (e) => {
      if (!manual() || !flying || axis.id != null) return
      const rect = el.getBoundingClientRect()
      const rest = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      axis.id = e.pointerId
      axis.lock = ''
      origin = rest
      if (e.pointerType === 'touch') {
        origin = { x: e.clientX, y: e.clientY }
        el.style.translate = origin.x - rest.x + 'px ' + (origin.y - rest.y) + 'px'
      }
      pad.setPointerCapture(e.pointerId)
      update(e)
    }
    pad.onpointermove = update
    axis.stop = () => {
      axis.x = axis.y = 0
      axis.id = null
      axis.lock = ''
      knob.style.transform = ''
      if (el.style) el.style.translate = ''
    }
    pad.onpointerup =
      pad.onpointercancel =
      pad.onlostpointercapture =
        (e) => {
          if (axis.id === e.pointerId) axis.stop()
        }
  }
  stick('#move', move)
  stick('#lift', lift, true)
  const lag = levels.assist.lag
  const strafe = axis(lag, 0.001),
    travel = axis(lag, 0.001),
    climb = axis(lag, 0.001),
    pan = axis(lag * 0.55, 0.001),
    tiltView = axis(lag * 0.55, 0.001),
    boost = axis(0.12, 0.001)
  const axes = [strafe, travel, climb, pan, tiltView, boost]
  function stop() {
    for (const control of axes) control.reset()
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
      initMap()
      setPhase('manual')
      saved.copy(camera.position)
      orientation.copy(camera.quaternion)
      // Restore hysteresis as well as pose so the same windows remain lit.
      scene.traverse((obj) => {
        if (obj.isLOD)
          for (const level of obj.levels) detailState.set(level.object, level.object.visible)
      })
      contact.spawn(position.copy(camera.position))
      notice = ''
      if(data.extended||data.lake||data.dadao||data.eda||data.south) angles()
      else aim()
      hint.textContent = matchMedia('(pointer: coarse), (max-width:720px)').matches
        ? en
          ? 'Lower left moves, lower right lifts or turns. Drag above to look.'
          : '左下方移動，右下方升降或轉向。拖曳上方畫面看四周。'
        : en
          ? 'WASD move · Q/E down/up · Drag or arrows to aim · Shift to boost'
          : 'WASD 移動，Q 降 E 升，拖曳或方向鍵轉鏡，Shift 加速。'
    } else {
      map?.(position, yaw, false, selected)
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
    pan.reset()
    tiltView.reset()
    lock(!locked)
    wake()
  }
  $('#aim').onclick = () => {
    if (!manual()) return
    pan.reset()
    tiltView.reset()
    aim()
    wake()
  }
  $('#home').onclick = () => {
    if (frozen) return
    stop()
    setPhase('manual')
    contact.spawn(position.copy(saved))
    aim()
    wake()
  }
  function setPhase(next) {
    phase = next
    elapsed = 0
    start.copy(position)
    land.textContent = next === 'landed' ? (en ? 'Take off' : '起飛') : en ? 'Land' : '飛往屋頂'
    land.title =
      next === 'landed'
        ? land.textContent
        : en
          ? 'Fly to the roof selected on the map'
          : '飛往小地圖選定的屋頂'
    if (next === 'manual') notice = ''
  }
  function descend(target, local) {
    if (!flying || !manual() || !target) return
    stop()
    lock(false)
    roof = target
    pov.value = 'chase'
    setPhase(local ? 'down' : 'approach')
    wake()
  }
  land.onclick = () => {
    if (!flying || land.disabled || frozen) return
    if (phase === 'landed') {
      setPhase('up')
      wake()
    } else descend(selected, false)
  }
  here.onclick = () => {
    if (flying) descend(contact.roof(position), true)
  }
  pov.onchange = () => {
    stop()
    wake()
  }
  function autopilot(dt) {
    if (phase === 'landed') return
    before.copy(position)
    elapsed += dt
    const duration = phase === 'approach' ? 4 : phase === 'down' ? 3 : 1.5
    const u = elapsed / duration
    const smooth = (a, b) => T.MathUtils.smoothstep(u, a, b)
    const t = smooth(0, 1)
    const hoverHeight = Math.max(40, roof.y + 6)
    if (phase === 'approach') {
      // Vertical departure, transit above the skyline, then vertical descent.
      const cruise = Math.max(115, start.y, hoverHeight)
      position.lerpVectors(start, roof, smooth(0.22, 0.78))
      position.y =
        T.MathUtils.lerp(start.y, cruise, smooth(0, 0.22)) +
        (hoverHeight - cruise) * smooth(0.78, 1)
    } else if (phase === 'down') position.lerpVectors(start, roof, t)
    else position.y = T.MathUtils.lerp(roof.y, hoverHeight, t)
    probe.copy(position)
    // A checked landing pad needs room for the skids in the last metre.
    if (phase === 'approach' || Math.min(before.y, position.y) > roof.y + 0.2)
      contact.move(before, position)
    if (position.distanceToSquared(probe) > 1e-6) {
      setPhase('manual')
      notice = en ? 'Path blocked' : '前方受阻，請移至空曠處'
      return
    }
    if (t === 1) setPhase(phase === 'approach' ? 'down' : phase === 'down' ? 'landed' : 'manual')
    aim()
  }
  function compose() {
    camera.position.copy(position)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
  }
  function step(dt, paused = false) {
    if (!flying) return false
    if (paused && phase !== 'manual') {
      compose()
      readout()
      return false
    }
    if (frozen || phase !== 'manual') {
      if (!frozen) autopilot(dt)
      compose()
      readout()
      return !frozen && phase !== 'landed'
    }
    const key = (code) => Number(keys.has(code))
    const x = move.x + key('KeyD') - key('KeyA'),
      z = -move.y + key('KeyW') - key('KeyS')
    const scale = Math.max(1, Math.hypot(x, z))
    const dx = strafe(x / scale, dt),
      forward = travel(z / scale, dt),
      up = climb(limit(-lift.y + key('KeyE') - key('KeyQ'), -1, 1), dt)
    const turn = pan(key('ArrowLeft') - key('ArrowRight') - lift.x, dt)
    const tilt = tiltView(key('ArrowUp') - key('ArrowDown'), dt)
    if (turn || tilt) look(turn * dt * 1.3, tilt * dt * 0.95)
    if (dx || forward || up) {
      const thrust = boost(key('ShiftLeft') || key('ShiftRight'), dt)
      const gap = checkedAt.equals(position) ? nearest : contact.distance(position)
      const speed = Math.min(38 + 61 * thrust, Math.max(1.5, gap * 5)) * dt
      before.copy(position)
      const cos = Math.cos(yaw),
        sin = Math.sin(yaw)
      position.x += speed * (cos * dx - sin * forward)
      position.z -= speed * (sin * dx + cos * forward)
      position.y += speed * 0.6 * up
      notice = ''
      contact.move(before, position)
    } else boost.reset()
    if (locked) aim()
    compose()
    readout()
    const pending = !dt && (keys.size || move.id != null || lift.id != null)
    return Boolean(dx || forward || up || turn || tilt || pending)
  }
  return {
    toggle,
    render(dt = 0, mv = false) {
      const near = flying || mv ? 0.06 : 0.5
      if (camera.near !== near) {
        camera.near = near
        camera.updateProjectionMatrix()
      }
      return rig.render(
        dt,
        flying && phase === 'landed',
        flying && phase !== 'manual' ? 1 - T.MathUtils.smoothstep(position.y - roof.y, 0, 25) : 0,
        pov.value === 'fpv' ? null : ensureContact(),
      )
    },
    freeze(on) {
      frozen = on
      stop()
      for (const el of [here, $('#aim'), $('#lock'), $('#home')]) el.disabled = on
      land.disabled = on || (phase !== 'manual' && phase !== 'landed')
      wake()
    },
    constrain(position) {
      if (data.river) {
        position.y = Math.max(position.y, 32)
        return
      }
      constrain ??= flightBounds(data, grid)
      constrain(position)
    },
    takeOver() {
      stop()
      lock(false)
      setPhase('manual')
      contact.spawn(position.copy(camera.position))
      angles()
      readout()
    },
    step,
    stop,
    dispose() {
      rig.dispose()
      stop()
      flying = false
    },
  }
}
