// Mono 11025 Hz. Estimate one stable 4/4 grid, not a tempo map.
const rate = 11025
const hop = 55
const fallback = () => ({ bpm: 120, offset: 0, confidence: 0 })

// Compare both bass energy and high-frequency attacks against recent levels.
// Keep local maxima only, so tempo fitting never scans the PCM itself.
function onsets(samples) {
  const frames = Math.floor(Math.min(samples.length, 90 * rate) / hop)
  const attacks = new Float32Array(frames)
  let low = 0,
    bass = 0,
    treble = 0,
    peak = 0
  for (let i = 0; i < frames; i++) {
    let b = 0,
      h = 0
    for (let j = i * hop; j < (i + 1) * hop; j++) {
      const s = samples[j]
      low += 0.09 * (s - low)
      b += Math.abs(low)
      h += Math.abs(s - low)
    }
    attacks[i] = Math.max(0, b - bass) + 0.65 * Math.max(0, h - treble)
    bass += (b - bass) * 0.35
    treble += (h - treble) * 0.35
    peak = Math.max(peak, attacks[i])
  }
  const points = []
  if (!(peak > 0.0001)) return points
  for (let i = 0; i < frames; i++) {
    if (attacks[i] < 0.045 * peak) continue
    let best = i
    for (let j = i + 1; j < Math.min(frames, i + 12); j++) if (attacks[j] > attacks[best]) best = j
    points.push({ time: (best * hop) / rate, weight: attacks[best] / peak })
    i = best + 11
  }
  return points
}

export function analyze(samples) {
  const points = onsets(samples)
  if (points.length < 4) return fallback()
  const span = points.at(-1).time - points[0].time
  if (span < 1.4) return fallback()
  const total = points.reduce((s, p) => s + p.weight, 0)
  const bins = new Float32Array(32)
  let bpm = 120,
    phase = 0,
    score = 0,
    mass = 0
  // Fold all attacks into one beat. Penalize both missing beats and offbeats.
  function fit(tempo) {
    bins.fill(0)
    for (const p of points) bins[Math.round((p.time * tempo * 32) / 60) & 31] += p.weight
    for (let i = 0; i < 32; i++) {
      const center = bins[i] + bins[(i + 31) & 31] + bins[(i + 1) & 31]
      const support = center + 0.5 * (bins[(i + 30) & 31] + bins[(i + 2) & 31])
      const value = support / Math.sqrt(1 + (span * tempo) / 60)
      if (value > score) {
        score = value
        bpm = tempo
        mass = support
        phase = i / 32
      }
    }
  }
  for (let i = 650; i <= 1900; i++) fit(i / 10)
  const rough = bpm
  for (let i = -9; i <= 9; i++) fit(rough + i / 100)
  // Refine the period by weighted regression to avoid long-track drift.
  let sw = 0,
    sx = 0,
    sy = 0,
    sxx = 0,
    sxy = 0
  const accents = [0, 0, 0, 0]
  for (const { time, weight } of points) {
    const beat = (time * bpm) / 60 - phase
    const x = Math.round(beat)
    if (Math.abs(beat - x) > 0.08) continue
    sw += weight
    sx += weight * x
    sy += weight * time
    sxx += weight * x * x
    sxy += weight * x * time
    accents[x & 3] += weight
  }
  if (sw * sxx - sx * sx < 0.001) return fallback()
  const period = (sw * sxy - sx * sy) / (sw * sxx - sx * sx)
  const bar = accents.indexOf(Math.max(...accents))
  const start = (sy - period * sx) / sw + bar * period
  const bars = Math.ceil((points[0].time - 0.08 - start) / (4 * period))
  const offset = Math.max(0, start + bars * 4 * period)
  const confidence = Math.min(1, Math.max(0, (mass / total - 0.2) / 0.6))
  return { bpm: Math.round(6000 / period) / 100, offset, confidence }
}
