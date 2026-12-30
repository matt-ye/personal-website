// Keep the canvas sized to the page, with an optional 9:16 frame for vertical photos.
export function stage($, en, resize, stop, portrait) {
  const root = document.documentElement
  const ratio = $('#ratio'),
    full = $('#fullscreen')
  function frame(on) {
    root.classList.toggle('vertical', on)
    ratio.setAttribute('aria-pressed', String(on))
  }
  frame(portrait)
  ratio.onclick = () => frame(!root.classList.contains('vertical'))
  // iPhone has no page fullscreen; the stage already fills its viewport.
  full.hidden = !document.fullscreenEnabled
  full.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    else root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
  }
  const label = () => {
    const on = !!document.fullscreenElement
    full.setAttribute('aria-pressed', String(on))
    full.textContent = on ? (en ? 'Exit full screen' : '離開全螢幕') : en ? 'Full screen' : '全螢幕'
  }
  document.addEventListener('fullscreenchange', label)
  label()
  // A collapsing address bar must not drop a held stick; rotating the phone should.
  let wide = innerWidth > innerHeight
  const sizes = new ResizeObserver(() => {
    if (wide !== (wide = innerWidth > innerHeight)) stop()
    resize()
  })
  sizes.observe($('canvas'))
  return () => {
    sizes.disconnect()
    document.removeEventListener('fullscreenchange', label)
  }
}
