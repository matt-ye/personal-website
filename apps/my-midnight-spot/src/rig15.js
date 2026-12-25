import * as T from 'three'
import { quadcopter } from './drone.js'

// All directors write to the same first-person camera. The offset camera never
// feeds back into their trajectories or into the next velocity sample.
export function droneRig({ scene, camera, wake, pov }) {
  const external = camera.clone()
  external.near = 0.045
  external.updateProjectionMatrix()
  const angles = new T.Euler(0, 0, 0, 'YXZ')
  const last = new T.Vector3()
  const target = new T.Vector3()
  let lastContact
  const focus = new T.Vector3()
  const velocity = new T.Vector3()
  let model,
    loading,
    disposed = false
  let sampled = false,
    pitch = 0,
    bank = 0

  function render(dt = 0, landed = false, approach = 0, contact = null) {
    if (disposed) return camera
    if (pov.value === 'fpv') {
      if (model) model.visible = false
      sampled = false
      return camera
    }
    if (!model) {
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
      return camera
    }

    const p = camera.position
    angles.setFromQuaternion(camera.quaternion)
    const sin = Math.sin(angles.y),
      cos = Math.cos(angles.y)
    velocity.subVectors(p, last)
    // Discontinuous cuts, chapter seeks and takeoff from rest reset the filter.
    if (!sampled || landed || dt > 0.2 || velocity.lengthSq() > (120 * dt + 0.01) ** 2) {
      pitch = bank = 0
    } else if (dt > 0) {
      const right = (velocity.x * cos - velocity.z * sin) / dt
      const backward = (velocity.x * sin + velocity.z * cos) / dt
      const gain = 0.29 * (1 - approach)
      pitch = T.MathUtils.damp(pitch, gain * Math.tanh(backward / 12), 8, dt)
      bank = T.MathUtils.damp(bank, -gain * Math.tanh(right / 12), 8, dt)
    }
    sampled = true
    last.copy(p)
    model.position.copy(p)
    model.rotation.set(pitch, angles.y, bank, 'YXZ')
    if (!landed) {
      for (let i = 1; i <= 4; i++)
        model.children[i].rotation.y += dt * (i === 1 || i === 4 ? 41 : -41)
      // Manual hover does not produce input events. Keep animating the rotors.
      wake()
    }

    const sign = pov.value === 'chase' ? 1 : -1
    const angle = T.MathUtils.lerp(T.MathUtils.clamp(angles.x, -0.8, 0.65), -sign * 0.22, approach)
    const distance = Math.max(0.88, 0.49 / camera.aspect)
    const offset = sign * distance * Math.cos(angle)
    if(external.aspect!==camera.aspect){
      external.aspect=camera.aspect
      external.updateProjectionMatrix()
    }
    const eye = external.position
    focus.set(
      p.x + sin * offset,
      p.y + distance * (0.24 - sign * Math.sin(angle)),
      p.z + cos * offset,
    )
    // Static city geometry: an idle rotor frame can reuse the swept boom.
    if (contact !== lastContact || !target.equals(focus) || velocity.lengthSq() > 0) {
      lastContact = contact
      target.copy(focus)
      eye.copy(focus)
      contact?.move(p, eye, 0.08)
    }
    // If a wall leaves no space for the boom, revert to the onboard image
    // until there is room again. Never render from inside the quadcopter.
    model.visible = eye.distanceToSquared(p) > 0.3 ** 2
    if (!model.visible) return camera
    external.lookAt(focus.copy(p).setY(p.y + distance * 0.13))
    return external
  }

  function dispose() {
    disposed = true
    if (!model) return
    scene.remove(model)
    model.children[0].material.dispose()
    for (const part of model.children) part.geometry.dispose()
    model = null
  }
  return { render, dispose }
}
