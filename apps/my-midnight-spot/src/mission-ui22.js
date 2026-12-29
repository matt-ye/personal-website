const styles = `
body.onRun{overflow:hidden;overscroll-behavior:none;background:#070b14}
.onRun main{display:flex;align-items:center;justify-content:center;padding:0;min-height:0;height:100svh;height:100dvh}
.onRun main>section,.onRun #flightHud,.onRun output{display:none!important}
.onRun main figure{margin:0;position:relative;top:auto;width:min(100vw,56.25svh);width:min(100vw,56.25dvh);aspect-ratio:9/16;container-type:inline-size}
#missionHUD{position:absolute;inset:0;touch-action:none;user-select:none;-webkit-user-select:none;color:#f7faff;font-size:clamp(13px,3.8cqw,17px);background:linear-gradient(#030916b8,transparent 23%,transparent 72%,#030916b3)}
#missionHUD button{color:inherit;font:inherit;font-weight:600;line-height:1.24;background:#101d30de;min-height:44px;padding:8px 12px;border:1px solid #9fb9c255;border-radius:8px;cursor:pointer}
#missionHUD button:hover{border-color:#fff}
#missionHUD .primary{background:#93c5fd;color:#0b1220}
#missionHUD .topline{position:absolute;top:3%;left:4%;right:4%;display:flex;align-items:center;gap:3%;font:600 .88em/1.3 system-ui,sans-serif;text-shadow:0 1px 4px black}
#missionHUD .meters{flex:1;display:flex;align-items:center;justify-content:space-between;gap:5px}
#missionHUD .gates{display:flex;gap:4px}
#missionHUD .gates i{width:2.8cqw;aspect-ratio:1;display:block;border:1.5px solid #88fff0;transform:rotate(45deg);margin:0 2px}
#missionHUD i.hit{background:#88fff0}
#missionHUD .timer{font-variant-numeric:tabular-nums}
#missionHUD .timer:before{content:"";display:inline-block;background:#ff596e;border-radius:50%;width:7px;height:7px;margin-right:6px}
#missionHUD .progress{position:absolute;top:0;width:100%;height:3px;background:#ffffff32}
#missionHUD .progress b{display:block;height:100%;transform-origin:left;background:#8dffec}
#missionHUD .stages{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:1em}
#missionHUD .stages a{display:grid;align-content:center;gap:4px;min-height:49px;min-width:0;color:#b5c5da;background:#0c1d32;border-bottom:2px solid #40526a;text-decoration:none;padding:5px 7px;font-size:.86em;font-weight:600}
#missionHUD .stages small{font:13px system-ui,sans-serif;color:#b5c5da;line-height:1}
#missionHUD .stages a[aria-current],#missionHUD .stages a:hover{color:#93c5fd;border-color:currentColor;background:#1a2a45}
#missionHUD .levels{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;margin:0 0 .45em}
#missionHUD .levels a{display:flex;align-items:center;justify-content:center;min-height:44px;text-decoration:none;font-weight:600;font-size:.9em;color:#bfcce0;border:1px solid #394c68;background:#0a192d}
#missionHUD .levels a[aria-current],#missionHUD .levels a:hover{color:#93c5fd;background:#1a2a45;border-color:#93c5fd}
#missionHUD .levelHelp{font-size:.84em;color:#d1dded;line-height:1.38;margin:0 0 1em}
#missionHUD .telemetry{position:absolute;bottom:8%;left:50%;transform:translateX(-50%);width:max-content;pointer-events:none;background:#071425bd;padding:6px 9px;line-height:1.1;text-align:center;font:600 .82em system-ui,sans-serif;font-variant-numeric:tabular-nums}
#missionHUD .telemetry strong{font-size:1.48em}
#missionHUD .telemetry em{font-style:normal;color:#ffda86}
#missionHUD .telemetry i{margin:4px auto 0;display:block;width:34px;border-top:2px solid #93c5fd}
#missionHUD .telemetry.hot{color:#ffda86}
#missionHUD .telemetry.hot i{border-color:currentColor}
#missionHUD .graze{position:absolute;top:20%;left:0;width:100%;text-align:center;pointer-events:none;font-weight:bold;font-size:.9em;color:#ffe1a6;text-shadow:0 1px 3px #000,0 1px 8px #000}
#missionHUD .graze:before,#missionHUD .graze:after{position:absolute;top:0;width:1.2%;height:52cqw;background:linear-gradient(transparent,#ffbb60,transparent);content:''}
#missionHUD .graze:before{left:0}
#missionHUD .graze:after{right:0}
#missionHUD .sheet .stages{margin-bottom:.45em}
#missionHUD .sheet{max-height:89%;overflow-y:auto;touch-action:pan-y}
#missionHUD .target{position:absolute;width:41px;height:27px;transform:translate(-50%,-50%);border:2px solid #ffda86;clip-path:polygon(0 0,31% 0,31% 33%,69% 33%,69% 0,100% 0,100% 100%,69% 100%,69% 67%,31% 67%,31% 100%,0 100%);pointer-events:none}
#missionHUD .sheet{position:absolute;bottom:0;width:100%;padding:17% 6% 5%;background:linear-gradient(transparent,#061022ed 28%,#061022 86%)}
#missionHUD .eyebrow{color:#93c5fd;font:600 .83em/1.4 system-ui,sans-serif;letter-spacing:.1em}
#missionHUD h2{font-size:1.85em;line-height:1.18;margin:.36em 0}
#missionHUD .note{line-height:1.56;color:#e3eaf8}
#missionHUD .actions{display:flex;gap:8px;margin-top:1em}
#missionHUD .actions button{flex:1}
#missionHUD .courseTip{position:absolute;top:13%;left:50%;transform:translateX(-50%);width:max-content;max-width:92%;text-align:center;background:#050d1fbd;padding:5px 10px;font-weight:600;pointer-events:none}
#missionHUD .count{position:absolute;top:39%;width:100%;text-align:center;font:700 4.7em/1 system-ui,sans-serif;text-shadow:0 2px 15px #000;pointer-events:none}
#missionHUD .pads{position:absolute;bottom:8%;left:6%;right:6%;display:flex;align-items:center;justify-content:space-between;pointer-events:none}
#missionHUD .pads>div{touch-action:none;pointer-events:auto;display:grid;place-items:center;position:relative;cursor:grab}
#missionHUD .pads span{position:absolute;top:104%;font-size:.83em;text-shadow:0 1px 5px black;white-space:nowrap}
#missionStick{width:31cqw;aspect-ratio:1;border:1px solid #eef8ff99;border-radius:50%;background:linear-gradient(transparent 49%,#fff5 50%,transparent 51%),linear-gradient(90deg,transparent 49%,#fff5 50%,transparent 51%),#05152780}
#missionStick b{border:2px solid #bffff7;background:#56ddd5cc;width:38%;aspect-ratio:1;border-radius:50%}
#missionTilt{height:32cqw;width:max(44px,13cqw);background:linear-gradient(90deg,transparent 47%,#ffffff80 47% 53%,transparent 53%),#05152780;border:1px solid #daeaff77;border-radius:8px}
#missionTilt b{height:8%;width:74%;border-radius:1px;background:#ffdfaf}
#missionHUD[data-phase=replay]{background:none}
#missionHUD[data-phase=live]::before{content:'';position:absolute;left:50%;top:50%;width:7px;height:7px;transform:translate(-50%,-50%);border-radius:50%;background:white;box-shadow:0 0 0 2px #092237aa,0 0 10px #fff}

#missionHUD[data-phase=replay] .topline{opacity:0;transition:opacity .2s}
#missionHUD[data-phase=replay] .topline:focus-within, #missionHUD[data-phase=replay] .topline:hover{opacity:.7}
@media(max-height:520px) and (orientation:landscape){
 .onRun main figure{position:static;container-type:normal}
 #missionHUD{font-size:13px}
 #missionHUD .sheet{right:0;width:calc(50% - 27dvh);padding:8px 10px;max-height:79%;overflow:auto;touch-action:pan-y;background:#061022}
 #missionHUD h2{font-size:1.45em}
 #missionHUD .note{line-height:1.35}
 #missionHUD .actions{margin-top:7px}
 #missionHUD .stages a{padding:4px 2px;font-size:13px}
 #missionHUD .pads{bottom:11%}
 #missionStick{width:27dvh}
 #missionTilt{height:27dvh;width:48px}
 #missionHUD .gates i{width:10px}
 #missionHUD .courseTip{top:19%}
 #missionHUD .topline{left:3%;right:3%}
 #missionHUD .meters{max-width:180px}
 #missionHUD .levels a{font-size:13px;min-height:44px}
 #missionHUD .levelHelp{margin-bottom:.5em}
 #missionHUD .graze{top:30%}
 #missionHUD .telemetry{left:18%;bottom:48%}
 #missionHUD .sheet{touch-action:pan-y}
 #missionHUD .sheet .actions{position:sticky;bottom:0;background:#061022}
}
`

export function missionUI({ en, place, label, intro, start, replay, exit, difficulty = 'assist' }) {
  const tr = (zh, english) => (en ? english : zh)
  const css = document.createElement('style')
  css.textContent = styles
  document.head.append(css)
  const hud = document.createElement('div')
  hud.id = 'missionHUD'
  hud.innerHTML = `
    <div class="progress"><b></b></div>
    <div class="topline">
      <button id="missionExit">${tr('← 觀景', '← Exit')}</button>
      <div class="meters">
        <div class="gates"><i></i><i></i><i></i></div>
        <div class="timer"></div>
      </div>
    </div>
    <div class="target" hidden></div><div class="courseTip"></div>
    <div class="count"></div>
    <div class="telemetry" hidden><em hidden>${tr('加速', 'BOOST')} </em><strong>0</strong> m/s<i></i></div>
    <div class="graze" hidden>${tr('擦身而過', 'CLOSE PASS')}</div>
    <div class="pads">
      <div id="missionStick"><b></b><span>${tr('左右・升降', 'Steer / lift')}</span></div>
      <div id="missionTilt"><b></b><span>${tr('雲台', 'Tilt')}</span></div>
    </div>
    <div class="sheet">
      <nav class="stages"></nav>
      <nav class="levels" aria-label="${tr('飛行難度', 'Difficulty')}"></nav>
      <p class="levelHelp"></p>
      <div class="eyebrow"></div>
      <h2 aria-live="polite"></h2>
      <p class="note"></p>
      <div class="actions">
        <button id="missionStart" class="primary"></button>
        <button id="missionReplay">${tr('回看 MV', 'Replay MV')}</button>
      </div>
    </div>`
  document.body.classList.add('onRun')
  document.querySelector('figure').append(hud)
  const $ = (selector) => hud.querySelector(selector)
  const target = $('.target')
  const stages = $('.stages')
  stages.setAttribute('aria-label', tr('選擇關卡', 'Choose mission'))
  const bestKey = (id) =>
    difficulty === 'assist' ? 'midnight.v23.' + id : 'midnight.v24.' + id + '.' + difficulty
  const missionHref = (id, mode) =>
    '?scene=' + id + '&mission=1&difficulty=' + mode + (en ? '&en' : '')
  for (const [mode, name] of [
    ['assist', tr('輔助', 'Assist')],
    ['sport', tr('運動', 'Sport')],
    ['expert', tr('挑戰', 'Expert')],
  ]) {
    const link = document.createElement('a')
    link.href = missionHref(place, mode)
    link.dataset.difficulty = mode
    link.textContent = name
    if (mode === difficulty) link.setAttribute('aria-current', 'page')
    $('.levels').append(link)
  }
  const assisted = difficulty === 'assist'
  $('.levelHelp').textContent = assisted
    ? tr('輔助飛行，放開就回穩。', 'Assisted flight. Release to steady the drone.')
    : (difficulty === 'expert'
        ? tr('慣性強，判定更嚴。', 'More drift, tighter targets. ')
        : tr('有慣性，記得提早收手。', 'Allow for drift. ')) +
      tr('搖桿推到底或按住 Shift 加速。', 'Full stick or Shift to boost.')
  for (const [i, [id, name]] of [
    ['penghu', tr('澎湖', 'Penghu')],
    ['tamsui', tr('淡水', 'Tamsui')],
    ['taipei', tr('台北', 'Taipei')],
  ].entries()) {
    const link = document.createElement('a')
    link.href = missionHref(id, difficulty)
    link.dataset.stage = id
    if (id === place) link.setAttribute('aria-current', 'page')
    const badge = document.createElement('small')
    badge.textContent = '0' + (i + 1)
    try {
      const best = localStorage.getItem(bestKey(id))
      if (best !== null) badge.textContent += ' · ★ ' + best
    } catch {}
    link.append(badge, name)
    stages.append(link)
  }
  const keys = new Set()
  const abort = new AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: abort.signal })
  const stick = $('#missionStick'),
    tiltPad = $('#missionTilt')
  const stickDot = $('#missionStick b'),
    tiltDot = $('#missionTilt b')
  let dx = 0,
    dy = 0,
    tilt = 0,
    stickID,
    tiltID,
    home,
    origin,
    phase
  const clamp = (n) => Math.min(1, Math.max(-1, n))
  const active = () => phase === 'live' || phase === 'countdown'
  function displayStick() {
    stickDot.style.transform = 'translate(' + dx * 77 + '%,' + -dy * 77 + '%)'
  }
  function setTilt(n) {
    tilt = clamp(n)
    tiltDot.style.transform = 'translateY(' + -tilt * 545 + '%)'
  }
  function clear() {
    keys.clear()
    dx = dy = 0
    stickID = tiltID = undefined
    stick.style.translate = ''
    displayStick()
  }
  function move(e) {
    if (e.pointerId === stickID) {
      const reach = stick.clientWidth * 0.3
      dx = (e.clientX - home.x) / reach
      dy = (home.y - e.clientY) / reach
      const scale = Math.max(1, Math.hypot(dx, dy))
      dx /= scale
      dy /= scale
      displayStick()
    }
    if (e.pointerId === tiltID) setTilt(origin.value + (origin.y - e.clientY) / origin.range)
  }
  listen(hud, 'pointerdown', (e) => {
    if (!active() || e.target.closest('button')) return
    // A thumb landing anywhere in the lower left steers, so a near miss never tilts the camera.
    const area = hud.getBoundingClientRect()
    const near =
      e.pointerType === 'touch' &&
      !tiltPad.contains(e.target) &&
      e.clientX < area.left + area.width / 2 &&
      e.clientY > area.top + area.height * 0.42
    if (near || stick.contains(e.target)) {
      if (stickID != null) return
      stickID = e.pointerId
      const r = stick.getBoundingClientRect()
      home = { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      if (e.pointerType === 'touch') {
        stick.style.translate = e.clientX - home.x + 'px ' + (e.clientY - home.y) + 'px'
        home = { x: e.clientX, y: e.clientY }
      }
    } else {
      if (tiltID != null) return
      tiltID = e.pointerId
      const r = tiltPad.getBoundingClientRect()
      origin = tiltPad.contains(e.target)
        ? { value: 0, y: r.top + r.height / 2, range: r.height * 0.44 }
        : { value: tilt, y: e.clientY, range: hud.clientHeight * 0.22 }
    }
    hud.setPointerCapture(e.pointerId)
    move(e)
  })
  listen(hud, 'pointermove', move)
  listen(hud, 'lostpointercapture', (e) => {
    if (stickID === e.pointerId) {
      stickID = undefined
      dx = dy = 0
      stick.style.translate = ''
      displayStick()
    }
    if (tiltID === e.pointerId) tiltID = undefined
  })
  const commands = [
    'KeyA',
    'KeyD',
    'KeyW',
    'KeyS',
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'KeyQ',
    'KeyE',
    'ShiftLeft',
    'ShiftRight',
  ]
  listen(window, 'keydown', (e) => {
    if (!active() || !commands.includes(e.code) || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    keys.add(e.code)
    if (e.code === 'KeyQ' || e.code === 'KeyE') setTilt(tilt + (e.code === 'KeyE' ? 0.12 : -0.12))
  })
  listen(window, 'keyup', (e) => keys.delete(e.code))
  listen(window, 'blur', clear)
  const held = (a, b) => Number(keys.has(a) || keys.has(b))
  const input = () => ({
    horizontal: clamp(dx + held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft')),
    vertical: clamp(dy + held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown')),
    tilt,
    boost:
      !assisted &&
      (keys.has('ShiftLeft') || keys.has('ShiftRight') || dx * dx + dy * dy >= 0.96 ** 2),
  })
  $('#missionStart').onclick = () => start()
  $('#missionReplay').onclick = () => replay()
  $('#missionExit').onclick = () => exit()
  const progress = $('.progress b'),
    timer = $('.timer'),
    tip = $('.courseTip'),
    counter = $('.count')
  const gates = [...hud.querySelectorAll('.gates i')]
  const telemetry = $('.telemetry')
  const meter = $('.telemetry strong')
  const indicator = $('.telemetry i')
  const boostLamp = $('.telemetry em')
  const graze = $('.graze')
  function update({
    phase: next,
    t = 0,
    passed = 0,
    score = 0,
    reason = '',
    count = 3,
    hint = '',
    speed = 0,
    roll = 0,
    near = 0,
    boost = false,
  }) {
    if (phase !== next) {
      phase = next
      hud.dataset.phase = phase
      const ready = phase === 'ready',
        done = phase === 'done'
      if (!active() || phase === 'countdown') clear()
      if (phase === 'countdown' || ready) setTilt(0)
      $('.sheet').hidden = active() || phase === 'replay'
      $('.progress').hidden = phase === 'replay' || ready
      $('.pads').hidden = !active()
      $('.meters').hidden = phase === 'replay' || ready
      counter.hidden = phase !== 'countdown'
      telemetry.hidden = phase !== 'live'
      graze.hidden = phase !== 'live'
      $('#missionStart').textContent = ready
        ? tr('開始試飛', 'Start flight')
        : tr('再拍一次', 'Retry')
      $('#missionReplay').hidden = !done
      if (done) {
        const activeLink = stages.querySelector('[aria-current] small')
        const points = Math.round(score)
        try {
          const best = Math.max(Number(localStorage.getItem(bestKey(place))) || 0, points)
          localStorage.setItem(bestKey(place), String(best))
          activeLink.textContent = activeLink.textContent.slice(0, 2) + ' · ★ ' + best
        } catch {}
      }
      $('.eyebrow').textContent = ready
        ? tr('一鏡穿城  /  8 秒', 'ONE TAKE  /  8 S')
        : tr('進度 ', 'STAGES ') + passed + ' / 3  ·  ' + t.toFixed(1) + ' s'
      $('h2').textContent = ready
        ? label
        : done
          ? tr('拍攝完成', 'Captured') + '  ' + Math.round(score) + ' / 100'
          : tr('拍攝中斷', 'Take interrupted')
      $('.note').textContent = ready
        ? (intro ??
          tr(
            '自動前進。起步向右，過第二門後向左，避開紅色煙火。用左搖桿或方向鍵穿過三道青色光門，上下拖曳調整鏡頭。',
            'Auto-forward. Steer right, then left after gate two. Use the stick or arrows to clear three cyan gates and dodge red flares. Drag to tilt.',
          ))
        : reason || (done ? tr('回看你的八秒穿橋鏡頭。', 'Watch your eight-second flight.') : hint)
    }
    if (phase === 'live') {
      const reading = String(Math.round(speed))
      if (meter.textContent !== reading) meter.textContent = reading
      indicator.style.transform = 'rotate(' + roll + 'rad)'
      boostLamp.hidden = !boost
      telemetry.classList.toggle('hot', boost)
      graze.style.opacity = String(Math.min(1, near * 1.6))
    }
    progress.style.transform = 'scaleX(' + clamp(t / 8) + ')'
    const stamp = t.toFixed(1) + ' / 8.0 s'
    if (timer.textContent !== stamp) timer.textContent = stamp
    for (let i = 0; i < 3; i++) gates[i].classList.toggle('hit', passed > i)
    if (counter.textContent !== String(count)) counter.textContent = String(count)
    tip.hidden = !active() || !hint
    if (tip.textContent !== hint) tip.textContent = hint
  }
  update({ phase: 'ready' })
  return {
    mark(p) {
      target.hidden = !p
      if (p) {
        target.style.left = 50 + 50 * p.x + '%'
        target.style.top = 50 - 50 * p.y + '%'
      }
    },
    input,
    update,
    destroy() {
      abort.abort()
      hud.remove()
      css.remove()
      document.body.classList.remove('onRun')
    },
  }
}
