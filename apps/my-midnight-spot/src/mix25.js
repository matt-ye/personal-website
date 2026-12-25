import { mixer, waves } from './sound.js'

// Retain only one decoded copy of the bundled 45 s recording between takes.
// Every take gets a fresh clock, effect queue and output track.
let decoded
function soundtrack(ctx) {
  decoded ??= fetch('./demo.mp3')
    .then((response) => {
      if (!response.ok) throw Error('Demo track unavailable')
      return response.arrayBuffer()
    })
    .then((bytes) => ctx.decodeAudioData(bytes))
    .catch((error) => {
      decoded = undefined
      throw error
    })
  return decoded
}

export function makeMix(mobile, cues) {
  const ctx = new AudioContext()
  let output, source, fx
  let stopped = false
  const path = waves(cues)
  function stop() {
    if (stopped) return
    stopped = true
    path.clear()
    source?.disconnect()
    fx?.stop()
    for (const track of output?.stream.getTracks() ?? []) track.stop()
    ctx.close().catch(() => {})
  }
  try {
    output = ctx.createMediaStreamDestination()
    const master = ctx.createGain()
    master.connect(ctx.destination)
    master.connect(output)
    const music = ctx.createGain()
    music.gain.value = 0.38
    music.connect(master)
    // Unlock inside the click handler, before fetching or decoding.
    const ready = Promise.all([ctx.resume(), soundtrack(ctx)])
      .then(([, buffer]) => {
        if (stopped || ctx.state !== 'running') throw Error('Audio unavailable')
        fx = mixer(ctx, mobile, master)
        fx.volume.value = 0.72
        source = ctx.createBufferSource()
        source.buffer = buffer
        source.connect(music)
      })
      .catch((error) => {
        stop()
        throw error
      })
    function start(duration) {
      if (!source || stopped) throw Error('Mix not ready')
      const now = ctx.currentTime
      master.gain.setValueAtTime(0, now)
      master.gain.linearRampToValueAtTime(1, now + 0.025)
      master.gain.setValueAtTime(1, now + duration - Math.min(0.36, duration / 4))
      master.gain.linearRampToValueAtTime(0, now + duration)
      source.start(now, 2, duration)
    }
    function step(from, to, dt, position, cut) {
      if (!fx || stopped) return
      if (cut || to < from) {
        fx.stop()
        path.clear()
        // Never trigger all the discarded cues on the first frame of a cut.
        from = to - Math.min(dt, 0.1)
      }
      path.advance(from, to, dt, position, fx.play)
    }
    return { ready, stream: output.stream, start, step, stop }
  } catch (error) {
    stop()
    throw error
  }
}
