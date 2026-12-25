// Clip boundaries on the original flight clock. The soundtrack stays at normal pitch.
export function editList(place, short, half, include = [true, true, true]) {
  const sections = short
    ? {
        penghu: [
          [0, 1.2],
          [3.15, 4.85],
          [5.9, 8],
        ],
        tamsui: [
          [0.35, 1.85],
          [3, 4.4],
          [5.9, 8],
        ],
        taipei: [
          [0.4, 2.1],
          [2.7, 4.4],
          [6.4, 8],
        ],
      }[place].filter((_, i) => include[i])
    : [[0, 8]]
  if (!sections.length) throw Error('Empty cut')
  const rate = half ? 0.5 : 1
  const duration = sections.reduce((total, [a, b]) => total + (b - a) / rate, 0)
  return {
    duration,
    at(elapsed) {
      let t = Math.max(0, elapsed) * rate
      for (const [i, [a, b]] of sections.entries()) {
        if (t < b - a || i === sections.length - 1) return { t: Math.min(b, a + t), i }
        t -= b - a
      }
    },
  }
}
function format() {
  if (!window.MediaRecorder?.isTypeSupported || !HTMLCanvasElement.prototype.captureStream || !window.AudioContext) return ''
  return (
    [
      'video/mp4;codecs=avc1.42E01F,mp4a.40.2',
      'video/webm;codecs=vp8,opus',
      'video/mp4',
      'video/webm',
    ].find((s) => MediaRecorder.isTypeSupported(s)) || ''
  )
}
export function record(canvas, audio, mobile, place) {
  const mimeType = format()
  if (!mimeType || !audio.getAudioTracks().some(track=>track.readyState==='live')) throw Error('No AV format')
  const surface = document.createElement('canvas')
  surface.width = mobile ? 540 : 720
  surface.height = mobile ? 960 : 1280
  const ctx = surface.getContext('2d', { alpha: false })
  const stream = surface.captureStream(mobile ? 24 : 30)
  const release = () => stream.getVideoTracks().forEach((t) => t.stop())
  const chunks = []
  let recorder
  try {
    stream.addTrack(audio.getAudioTracks()[0])
    recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: mobile ? 3300000 : 5500000,
      audioBitsPerSecond: 128000,
    })
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data)
    }
    recorder.start(1000)
  } catch (e) {
    release()
    throw e
  }
  let finish
  const result = new Promise((resolve) => {
    finish = resolve
  })
  recorder.onerror = () => {
    release()
    finish(null)
  }
  recorder.onstop = () => {
    release()
    const type = recorder.mimeType.split(';')[0] || mimeType.split(';')[0]
    finish(
      chunks.length
        ? new File(chunks, 'one-take-' + place + (type.includes('mp4') ? '.mp4' : '.webm'), {
            type,
          })
        : null,
    )
  }
  let nextFrame = 0
  const fps=mobile?24:30
  return {
    frame(t) {
      if (t + .001 < nextFrame) return
      nextFrame = (Math.floor((t + .001)*fps)+1)/fps
      const w = surface.width,
        h = surface.height
      ctx.drawImage(canvas, 0, 0, w, h)
      ctx.fillStyle = '#030916bf'
      ctx.fillRect(0, h - w * 0.089, w, w * 0.089)
      ctx.fillStyle = '#f3f7ff'
      ctx.font = w * 0.021 + 'px sans-serif'
      ctx.fillText(
        'EDM Detection Mode · Kevin MacLeod (incompetech.com) · excerpt / mix',
        w * 0.022,
        h - w * 0.055,
      )
      ctx.fillText(
        'creativecommons.org/licenses/by/4.0/ · © OpenStreetMap contributors · HYG v4.1',
        w * 0.022,
        h - w * 0.022,
      )
    },
    stop() {
      if (recorder.state !== 'inactive') recorder.stop()
      return result
    },
  }
}
export function studio({ en, place, onPlay }) {
  const tr = (zh, eng) => (en ? eng : zh)
  const hud = document.querySelector('#missionHUD'),
    sheet = hud.querySelector('.sheet')
  const el = document.createElement('div')
  el.className = 'cut25'
  const labels = {
    penghu: tr('進場 穿橋 主花', 'Approach Arch Finale'),
    tamsui: tr('追船 側拍 同框', 'Chase Profile Finale'),
    taipei: tr('直飛 轉出 塔冠', 'Glide Turn Crown'),
  }[place].split(' ')
  el.innerHTML = `<div class="cutline"><b>${tr('我的 MV', 'My MV')}</b><output></output></div>
 <div class="cutline"><button id="highlights" aria-pressed="false">${tr('精華剪輯', 'Highlights')}</button><button id="slow" aria-pressed="false">${tr('慢動作', 'Slow')} × 0.5</button></div>
 <div class="cutline" id="segments" hidden>${labels.map((s, i) => '<button aria-pressed="true">0' + (i + 1) + ' ' + s + '</button>').join('')}</div>
 <div class="cutline"><button id="exportFilm" class="primary">${tr('匯出有聲影片', 'Export with audio')}</button><a hidden id="saveFilm"></a><button hidden id="shareFilm">${tr('分享', 'Share')}</button></div>
 <small role="status"></small>`
  sheet.insertBefore(el, sheet.querySelector('.actions'))
  const css = document.createElement('style')
  css.textContent = `#missionHUD:not([data-phase=done]) .cut25,#missionHUD[data-phase=done] .levels,#missionHUD[data-phase=done] .levelHelp{display:none}
 #missionHUD .cut25{border-top:1px solid #456073;margin-top:10px;padding-top:8px}
 #missionHUD .cutline{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:5px 0}
 #missionHUD .cutline button,#missionHUD .cutline a{font-size:.9em;flex:1;text-align:center;min-height:39px;padding:7px 3px}
 #missionHUD .cutline a{color:#a4f4eb;border:1px solid #a4f4eb}
 #missionHUD .cutline [aria-pressed=true]{color:#a4f4eb;background:#15373e;border-color:#75ecd8}
 #missionHUD .cut25 small{color:#c0d4e7;display:block;line-height:1.4}
 #missionHUD .cut25 output{display:block!important;position:static;background:none;color:#ffdc8c;font:14px monospace}
 #missionHUD .render25{position:absolute;bottom:4%;left:5%;right:5%;background:#071829dc;padding:10px;display:flex;align-items:center;justify-content:space-between}
 #missionHUD[data-phase=done] .sheet{padding-top:9%;background:linear-gradient(transparent,#061022f7 12%,#061022)}
 #missionHUD[data-phase=done] .actions{margin-top:6px}`
  document.head.append(css)
  const status = document.createElement('div')
  status.className = 'render25'
  status.hidden = true
  status.innerHTML = '<span></span><button>' + tr('停止', 'Stop') + '</button>'
  hud.append(status)
  const $ = (s) => el.querySelector(s),
    msg = $('small'),
    save = $('#saveFilm'),
    share = $('#shareFilm'),
    encode = $('#exportFilm')
  const supported = format()
  const pressed = (b) => b.getAttribute('aria-pressed') === 'true'
  const parts = [...el.querySelectorAll('#segments button')]
  function plan() {
    return editList(place, pressed($('#highlights')), pressed($('#slow')), parts.map(pressed))
  }
  let revision=0
  function reset() {
    revision++
    share.onclick=null
    if (save.href) URL.revokeObjectURL(save.href)
    save.removeAttribute('href')
    save.hidden = share.hidden = true
    encode.hidden = !supported
    $('#segments').hidden = !pressed($('#highlights'))
    $('output').textContent = plan().duration.toFixed(1) + ' s'
    msg.textContent = supported
      ? tr('含配樂與煙火聲。匯出時請留在此頁。', 'Music + fireworks. Keep this tab open.')
      : tr(
          '此瀏覽器只支援回看，請試用新版 Chrome 或 Safari。',
          'Replay only. Try a recent Chrome or Safari.',
        )
  }
  for (const b of el.querySelectorAll('[aria-pressed]'))
    b.onclick = () => {
      if (parts.includes(b) && pressed(b) && parts.filter(pressed).length === 1) return
      b.setAttribute('aria-pressed', String(!pressed(b)))
      reset()
    }
  encode.onclick = () => onPlay(true)
  function done(file) {
    status.hidden = true
    if (!file?.size) {
      msg.textContent = tr(
        '未完成匯出，請重新嘗試或使用其他瀏覽器。',
        'Export failed. Retry or switch browsers.',
      )
      return
    }
    reset()
    save.href = URL.createObjectURL(file)
    save.download = file.name
    save.textContent = tr('下載 ', 'Save ') + file.name.split('.').pop().toUpperCase()
    save.hidden = false
    encode.hidden = true
    const data = { files: [file] }
    let can=false
    try {can=!!navigator.share && !!navigator.canShare?.(data)}catch{}
    share.hidden = !can
    msg.textContent =
      (file.size / 1e6).toFixed(1) +
      ' MB · ' +
      (can
        ? tr('選擇分享對象，或儲存影片。', 'Share or save the video.')
        : tr('請下載影片，再從社群 App 上傳。', 'Save the video and upload it in your social app.'))
    share.onclick = async () => {
      try {
        await navigator.share(data)
      } catch (e) {
        if (e.name !== 'AbortError')
          msg.textContent = tr('分享未完成，請下載後上傳。', 'Save and upload manually.')
      }
    }
  }
  reset()
  return {
    reset,
    get revision(){return revision},
    plan,
    done,
    close() {
      status.hidden = true
    },
    error() {
      msg.textContent = tr('音訊無法啟用，請重新試一次。', 'Audio unavailable. Please retry.')
    },
    progress(t, duration, exporting, cancel) {
      status.hidden = false
      status.firstChild.textContent =
        (exporting ? tr('正在匯出 ', 'Exporting ') : tr('回看 ', 'Replay ')) +
        t.toFixed(1) +
        ' / ' +
        duration.toFixed(1) +
        ' s'
      status.lastChild.onclick = cancel
    },
  }
}
