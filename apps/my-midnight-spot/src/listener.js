import { waves, mixer, acoustics } from './sound.js'

export function listener($, en, mobile, cues, camera, river = false, tour = false) {
  const toggle = $('#sound'),
    volume = $('#volume'),
    readout = $('#delay')
  const path = waves(cues)
  let ctx, bus, last
  const tower = { x: 0, y: river ? 24 : 55, z: 0 }
  const failed = () => {
    toggle.checked = false
    readout.textContent = en ? 'Audio unavailable' : '音效無法啟用'
  }
  function reset() {
    path.clear()
    bus?.stop()
  }
  function level() {
    if (bus) bus.volume.setTargetAtTime(Number(volume.value) / 100, ctx.currentTime, 0.018)
  }
  function display() {
    const delay = acoustics(tower, camera.position).delay.toFixed(1)
    if (last !== delay) {
      last = delay
      readout.textContent =
        (tour ? (en ? 'Center ~' : '中心約 ') : river ? (en ? 'Bridge ~' : '主橋約 ') : en ? 'Tower ~' : '塔身約 ') + delay + ' s'
    }
  }
  toggle.onchange = async () => {
    reset()
    if (!toggle.checked) {
      await ctx?.suspend()
      return
    }
    try {
      ctx ??= new AudioContext()
      const ready = ctx.resume()
      bus ??= mixer(ctx, mobile)
      level()
      await ready
      last = null
      display()
    } catch {
      failed()
    }
  }
  volume.oninput = level
  function step(from, to, dt) {
    if (toggle.checked && bus && ctx.state === 'running')
      path.advance(from, to, dt, camera.position, bus.play)
  }
  return {
    display,
    reset,
    step,
    get pending() {
      return toggle.checked && ctx?.state === 'running' && path.pending
    },
    pause() {
      ctx?.suspend().catch(failed)
    },
    resume() {
      if (toggle.checked) ctx?.resume().catch(failed)
    },
    dispose() {
      reset()
      ctx?.close()
    },
  }
}
