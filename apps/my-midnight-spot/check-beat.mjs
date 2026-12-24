import assert from 'node:assert/strict'
import { analyze } from './src/beat.js'

const rate = 11025
function drumTrack(bpm, offset, seconds) {
  const pcm = new Float32Array(seconds * rate)
  for (let beat = 0; offset + (beat * 60) / bpm < seconds; beat++) {
    const start = Math.round((offset + (beat * 60) / bpm) * rate)
    const gain = beat % 4 ? 0.55 : 1
    for (let i = 0; i < 1450 && start + i < pcm.length; i++)
      pcm[start + i] += gain * Math.sin(0.056 * i) * Math.exp(-i / 360)
  }
  return pcm
}
for (const [bpm, offset, seconds] of [
  [72, 0, 25],
  [99, 1.3, 45],
  [120, 0.125, 12],
  [137.6, 0.36, 90],
  [180, 0, 18],
]) {
  const result = analyze(drumTrack(bpm, offset, seconds))
  console.log(result)
  assert(Math.abs(result.bpm - bpm) < 0.1)
  assert(Math.abs(result.offset - offset) < 0.035)
  assert(result.confidence > 0.5 && result.confidence <= 1)
}
for (const pcm of [new Float32Array(), new Float32Array(rate * 12), drumTrack(120, 0, 1)]) {
  assert.deepEqual(analyze(pcm), { bpm: 120, offset: 0, confidence: 0 })
}
