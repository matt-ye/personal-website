// Keep the game recorder independent of the viewer's aspect ratio.
export function stage($, en, resize, stop, portrait) {
  const root = document.documentElement
  const frame = $('figure')
  root.classList.add('viewer')
  root.classList.toggle('vertical', portrait)
  const bar = document.createElement('nav')
  bar.id = 'stageBar'
  frame.append(bar)
  function button(label, action) {
    const el = document.createElement('button')
    el.textContent = label
    el.onclick = action
    bar.append(el)
    return el
  }
  const ratio = button('', () => {
    root.classList.toggle('vertical')
    sync()
  })
  const quick = ['play', 'hold', 'orbit', 'fly', 'auto', 'snap'].map((id) => {
    const source = $('#' + id)
    const el = button('', () => source.click())
    return { id, source, el }
  })
  // Reuse live controls, including the timeline and music file picker.
  const panel = document.createElement('dialog')
  panel.id = 'stageSettings'
  panel.setAttribute('aria-labelledby', 'settingsTitle')
  const title = en ? 'Settings' : '調整參數'
  panel.innerHTML =
    '<div class="settingsTop"><strong id="settingsTitle"></strong><button type="button" autofocus></button></div>'
  document.body.append(panel)
  $('#settingsTitle').textContent = title
  const done = panel.querySelector('button')
  done.textContent = en ? 'Done' : '完成'
  const live = $('#controls')
  const marker = document.createComment('viewer controls')
  live.before(marker)
  const settings = button(title, () => {
    stop()
    panel.append(live)
    panel.showModal()
    panel.scrollTop = 0
    settings.setAttribute('aria-expanded', 'true')
  })
  settings.id = 'openSettings'
  settings.setAttribute('aria-haspopup', 'dialog')
  settings.setAttribute('aria-controls', panel.id)
  settings.setAttribute('aria-expanded', 'false')
  function restore() {
    if (panel.open) return
    marker.after(live)
    settings.setAttribute('aria-expanded', 'false')
    if (root.classList.contains('immersive')) settings.focus({ preventScroll: true })
    stop()
  }
  done.onclick = () => panel.close()
  panel.onclose = restore
  panel.onclick = (e) => {
    if (e.target !== panel) return
    const b = panel.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      panel.close()
  }
  // Keep key presses within form fields from piloting the drone.
  panel.onkeydown = (e) => e.stopPropagation()
  const expand = button('', async () => {
    if (root.classList.contains('immersive')) return exit()
    enter(true)
    try {
      await root.requestFullscreen?.({ navigationUI: 'hide' })
    } catch {
      /* iOS uses viewport mode */
    }
  })
  expand.id = 'stageToggle'
  function sync() {
    const full = root.classList.contains('immersive')
    // Leaving sits top left, well away from both thumbs.
    if (full && bar.firstChild !== expand) bar.prepend(expand)
    if (!full && bar.lastChild !== expand) bar.append(expand)
    settings.hidden = !full
    ratio.hidden = full
    ratio.textContent = root.classList.contains('vertical') ? '↔ 16:9' : '↕ 9:16'
    expand.textContent = full ? (en ? '← Exit' : '← 退出') : en ? '⛶ Fullscreen' : '⛶ 全螢幕'
    for (const { id, source, el } of quick) {
      el.hidden =
        !full ||
        (id === 'play'
          ? !$('#hold').disabled
          : id === 'hold'
            ? source.disabled
            : id !== 'snap' && !!document.querySelector('.directing'))
      if (el.textContent !== source.textContent) el.textContent = source.textContent
      if (el.disabled !== source.disabled) el.disabled = source.disabled
      if (source.hasAttribute('aria-pressed'))
        el.setAttribute('aria-pressed', source.getAttribute('aria-pressed'))
    }
  }
  function enter(on) {
    if (!on && panel.open) {
      panel.close()
      restore()
    }
    root.classList.toggle('immersive', on)
    $('section').inert = on
    stop()
    sync()
    expand.focus({ preventScroll: true })
  }
  function exit() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => enter(false))
    else enter(false)
  }
  document.addEventListener('fullscreenchange', () => enter(!!document.fullscreenElement))
  document.addEventListener('keydown', (e) => {
    if (
      e.key === 'Escape' &&
      !document.querySelector('dialog[open]') &&
      root.classList.contains('immersive')
    )
      exit()
  })
  const controls = new MutationObserver(sync)
  for (const { source } of quick) controls.observe(source, { childList: true, attributes: true })
  controls.observe(live, { attributes: true, attributeFilter: ['class'] })
  controls.observe(document.body, { attributes: true, attributeFilter: ['class'] })
  // A collapsing address bar must not drop a held stick; rotating the phone should.
  let wide = innerWidth > innerHeight
  const sizes = new ResizeObserver(() => {
    if (wide !== (wide = innerWidth > innerHeight)) stop()
    resize()
  })
  sizes.observe(frame)
  sync()
  return () => {
    sizes.disconnect()
    controls.disconnect()
    if (panel.open) {
      panel.close()
      restore()
    }
    panel.remove()
    exit()
    bar.remove()
    root.classList.remove('viewer')
  }
}
