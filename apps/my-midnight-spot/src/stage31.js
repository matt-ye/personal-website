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
  const quick = ['play','hold','orbit','fly','auto','snap'].map(id=>{
    const source = $('#'+id)
    const el = button('',()=>source.click())
    return {id,source,el}
  })
  const expand = button('', async () => {
    if(root.classList.contains('immersive')) return exit()
    enter(true)
    try { await root.requestFullscreen?.({navigationUI:'hide'}) } catch { /* iOS uses viewport mode */ }
  })
  function sync(){
    const full = root.classList.contains('immersive')
    ratio.hidden = full
    ratio.textContent = root.classList.contains('vertical')?'↔ 16:9':'↕ 9:16'
    expand.textContent = full ? (en?'Exit':'退出') : (en?'⛶ Fullscreen':'⛶ 全螢幕')
    for(const {id,source,el} of quick){
      el.hidden = !full || (id==='play' ? !$('#hold').disabled : id==='hold'?source.disabled:
        id!=='snap' && !!document.querySelector('.directing'))
      if(el.textContent!==source.textContent) el.textContent = source.textContent
      if(el.disabled!==source.disabled) el.disabled = source.disabled
      if(source.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed',source.getAttribute('aria-pressed'))
    }
  }
  function enter(on){
    root.classList.toggle('immersive',on)
    $('section').inert=on
    stop()
    sync()
    expand.focus({preventScroll:true})
  }
  function exit(){
    if(document.fullscreenElement) document.exitFullscreen().catch(()=>enter(false))
    else enter(false)
  }
  document.addEventListener('fullscreenchange',()=>enter(!!document.fullscreenElement))
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !document.querySelector('dialog[open]') && root.classList.contains('immersive')) exit()
  })
  const controls = new MutationObserver(sync)
  for(const {source} of quick) controls.observe(source,{childList:true,attributes:true})
  controls.observe(document.body,{attributes:true,attributeFilter:['class']})
  const sizes = new ResizeObserver(()=>{stop();resize()})
  sizes.observe(frame)
  sync()
  return ()=>{sizes.disconnect();controls.disconnect();exit();bar.remove();root.classList.remove('viewer')}
}
