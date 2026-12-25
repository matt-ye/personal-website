import { chapters } from './taipei-score.js'

// A 16-bar arrangement. Preserve the sequence inside each sweep and the
// parent/child flight interval of a split, snapping the phrase attacks.
const bars = [0, 6, 12, 18, 24, 32, 40, 48, 54, 64]
export function scoreMV(cues) {
  const accents = [
    0.08, 1.02, 1.73, 2.8, 6, 6.4, 6.8, 7.2, 9, 10.42, 12.55, 13.75, 14.1, 16, 18.66, 20, 21.4, 24,
    24.53, 25.06, 25.59, 27, 27.9, 28.35, 28.48, 29.06,
  ]
  for (const cue of cues) {
    const t = cue.original
    const id = chapters.findLastIndex(([s]) => t >= s)
    const anchor = accents.findLast((a) => a <= t) ?? t
    // Keep the fourth fan and final shell one beat clear of their neighbours.
    const beat =
      anchor === 7.2
        ? 15
        : anchor === 29.06
          ? 59
          : bars[id] + Math.round((anchor - chapters[id][0]) * 2)
    cue.time = beat * 0.5 + t - anchor
  }
}
const flyby = ['inside', 'songshou', 'a8', 'tower', 'a11', 'songgao', 'tower', 'a8']
export function shot(camera, constrain, beat, style) {
  const b = Math.max(0, beat)
  const phrase = Math.floor(b / 8)
  const type =
    style === 'mix'
      ? ['orbit', 'fly', 'cut', 'orbit', 'fly', 'cut', 'fly', 'cut'][phrase % 8]
      : style
  let angle, r, y, focus
  if (type === 'orbit') {
    angle = 3.74 + b * 0.096
    r = 178 + 21 * Math.sin(b * 0.19)
    y = 101 + 47 * Math.sin(b * 0.22)
    focus = 62
  } else if (type === 'fly') {
    // Alternate the two tracking shots with the original mall runs on later bars.
    let pass = flyby[phrase % flyby.length]
    if (style === 'mix') {
      if (phrase % 8 === 1) pass = 'inside'
      else if (phrase % 8 === 4) pass = phrase % 16 === 4 ? 'songshou' : 'a8'
      else pass = 'tower'
    }
    if (pass === 'inside') {
      // Inside covered way 1339401653, heading west towards 101. Stay between
      // the two junctions, clear of the tree canopy near the eastern landing.
      const u = (b % 8) / 8
      const x = 98 - 58 * u
      const t = (x - 33.2) / 87.2
      const sway = Math.sin(u * 2 * Math.PI)
      const z = -78.4 + 1.4 * t + 0.53 * sway
      // The deck interpolates terrain at its endpoints (metres above datum).
      const y = 6.5 + 0.788 - 0.0795 * t + 1.65 - 0.22 * Math.sin(Math.PI * u)
      camera.position.set(x / 5 - 6.3, y / 5, z / 5 - 6.4)
      camera.lookAt(
        camera.position.x - 2,
        camera.position.y - 0.06,
        camera.position.z - 0.032 + 0.22 * Math.cos(u * 2 * Math.PI) + 0.65 * u ** 8,
      )
      camera.rotateZ(0.085 * sway)
      return type
    }
    if (pass === 'songshou' || pass === 'a8') {
      // Southbound above Songshou Rd (257896676) and A8 (1339394552).
      // Fly slightly off-axis so the canopy enters below the tracked tower.
      const north = pass === 'a8'
      const u = (b % 8) / 8
      const rise = u * u * (3 - 2 * u)
      const x = north ? 251.5 - u : 261 - 8.5 * rise
      const z = north ? -468 + 46 * u : -226 + 45 * u
      const y = north ? 22 + 4 * rise : 15 + 5 * rise
      camera.position.set(x / 5 - 6.3, y / 5, z / 5 - 6.4)
      const distance = Math.hypot(camera.position.x, camera.position.z)
      const tilt = ((north ? 10 + 17 * rise : 4 + 38 * rise) * Math.PI) / 180
      camera.lookAt(0, camera.position.y + distance * Math.tan(tilt), 0)
      camera.rotateY((north ? 0.055 : 0.11) * (1 - rise))
      camera.rotateZ((north ? -0.035 : 0.06) * Math.sin(u * Math.PI))
      return type
    }
    // A fixed rail through the mall gap, validated separately against the
    // actual outlines. The free-flight safety field deliberately spans this gap.
    if (pass !== 'tower') {
      const u = (b % 8) / 8
      const north = pass === 'songgao'
      const x = north ? 262 - 1.8 * u : 245 - 1.6 * u
      const z = north ? -566 + 118 * u : -399 + 142 * u
      const y = 25 - 6 * Math.sin(Math.PI * u) + 7 * u ** 4
      camera.position.set(x / 5 - 6.3, y / 5, z / 5 - 6.4)
      camera.lookAt(north ? 45.8 : 42.55, 1.95 + u ** 4 * 5, (z + 44) / 5 - 6.4)
      return type
    }
    // Fly past the tower on a tangent, keeping the crown in the frame.
    const u = (b % 8) / 8
    const x = (u - 0.5) * 365
    r = Math.hypot(x, 92)
    angle = phrase * 1.71 + Math.atan2(x, 92)
    y = 51 + 98 * u
    focus = 68 + 18 * Math.sin(Math.PI * u)
  } else {
    const cut = Math.floor(b / 2),
      u = b % 2
    angle = cut * 2.39996 + u * 0.09
    r = [184, 129, 198, 150][cut % 4] - u * 6
    y = [74, 111, 189, 58][cut % 4] + u * 4
    focus = cut % 2 ? 76 : 59
  }
  camera.position.set(Math.sin(angle) * r, y, Math.cos(angle) * r)
  constrain(camera.position)
  camera.lookAt(0, focus, 0)
  return type
}

async function detect(blob) {
  // Bound decoded PCM on long tracks. Some containers need the complete index.
  const ctx = new OfflineAudioContext(1, 1, 11025)
  const decoded = await ctx.decodeAudioData(await blob.slice(0, 4 * 1024 * 1024).arrayBuffer())
  const pcm = decoded.getChannelData(0).slice(0, 90 * 11025)
  const worker = new Worker(new URL('./beat-worker.js', import.meta.url), {
    type: 'module',
  })
  try {
    return await new Promise((resolve, reject) => {
      worker.onmessage = (e) => resolve(e.data)
      worker.onerror = reject
      worker.postMessage(pcm, [pcm.buffer])
    })
  } finally {
    worker.terminate()
  }
}

export function music($, en, onReady, onPause) {
  const audio = new Audio()
  const status = $('#track')
  let url,
    serial = 0,
    tempo = 120,
    offset = 0
  function unload() {
    serial++
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    if (url) URL.revokeObjectURL(url)
    url = null
    status.textContent = ''
  }
  async function load(file) {
    unload()
    const key = serial
    status.textContent = en ? 'Finding beats…' : '正在分析節拍…'
    try {
      const blob = file ?? (await (await fetch('./demo.mp3')).blob())
      if (key !== serial) return
      url = URL.createObjectURL(blob)
      const meta = new Promise((ok, no) => {
        audio.onloadedmetadata = ok
        audio.onerror = no
      })
      audio.src = url
      const [result] = await Promise.all([detect(blob).catch(() => null), meta])
      if (key !== serial) return
      if (!Number.isFinite(audio.duration) || audio.duration < 1) throw Error()
      const good =
        result?.confidence > 0 &&
        Number.isFinite(result.bpm) &&
        result.bpm >= 40 &&
        result.bpm <= 240
      tempo = good ? result.bpm : 120
      $('#bpm').value = tempo
      offset = good ? result.offset : 0
      $('#offset').value = offset.toFixed(2)
      status.textContent =
        (good ? '' : en ? 'Set tempo · ' : '請校正拍速 · ') + (file?.name ?? $('#demo').title)
      audio.onerror = () => {
        if (key === serial) onPause()
      }
      onReady()
    } catch {
      if (key !== serial) return
      unload()
      status.textContent = en ? 'Cannot read audio. Try MP3.' : '無法讀取音樂，請試用 MP3。'
    }
  }
  audio.volume = 0.7
  $('#musicLevel').oninput = (e) => (audio.volume = e.target.value / 100)
  return {
    audio,
    load,
    unload,
    calibrate(field) {
      if (field.id === 'offset') {
        offset = Math.min(audio.duration, Math.max(0, Number(field.value) || 0))
        field.value = offset.toFixed(2)
      } else {
        tempo = Math.min(240, Math.max(40, Number(field.value) || tempo))
        field.value = tempo
      }
    },
    get beat() {
      return ((audio.currentTime - offset) * tempo) / 60
    },
    play() {
      audio.play().catch((e) => {
        if (e.name !== 'AbortError') onPause()
      })
    },
  }
}
