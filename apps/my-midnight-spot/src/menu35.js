// The stage is the page. Everything else lives one tap away in a single sheet.
import { spots } from './spots36.js'

export function menu($, en, scene) {
  const root = document.documentElement,
    sheet = $('#sheet'),
    title = $('#sheetTitle'),
    names = {
      place: en ? 'Places' : '換地點',
      view: en ? 'Camera spots' : '選鏡位',
      flight: en ? 'Flight options' : '飛行選項',
      mission: en ? 'One Take' : '一鏡穿城',
      settings: en ? 'Settings' : '設定',
    }
  let halt = () => {}
  function open(name) {
    halt()
    sheet.dataset.open = name
    title.textContent = names[name]
    if (!sheet.open) sheet.showModal()
    sheet.scrollTop = 0
  }
  for (const button of document.querySelectorAll('[data-sheet]'))
    button.onclick = () => open(button.dataset.sheet)
  $('#credit').onclick = () => {
    open('settings')
    $('#about details').open = true
    $('#about').scrollIntoView()
  }
  $('#sheetDone').onclick = () => sheet.close()
  sheet.addEventListener('close', () => halt())
  sheet.addEventListener('click', (e) => {
    // One-shot commands reveal the picture again; toggles and camera spots stay open.
    if (e.target === sheet || e.target.closest('#pilot button, #corridor, #demo')) sheet.close()
  })
  // Typing inside the sheet must never pilot the drone.
  sheet.addEventListener('keydown', (e) => e.stopPropagation())

  const modes = { orbit: $('#orbit'), fly: $('#fly'), auto: $('#auto') }
  const pressed = (id) => modes[id].getAttribute('aria-pressed') === 'true'
  const watch = $('#watch')
  let last = 'auto'
  watch.onclick = () => {
    if (pressed('fly')) modes[last].click()
  }
  function sync() {
    const flying = pressed('fly')
    if (!flying) last = pressed('auto') ? 'auto' : 'orbit'
    root.dataset.mode = $('#controls').classList.contains('directing')
      ? 'mv'
      : flying
        ? 'fly'
        : 'watch'
    watch.setAttribute('aria-pressed', String(!flying))
    $('#credit').textContent = $('summary').textContent.split(' · ')[0]
  }
  const watcher = new MutationObserver(sync)
  for (const el of Object.values(modes)) watcher.observe(el, { attributeFilter: ['aria-pressed'] })
  watcher.observe($('#controls'), { attributeFilter: ['class', 'hidden'] })
  sync()

  const hint = $('#hint')
  let timer
  function toast() {
    hint.classList.add('show')
    clearTimeout(timer)
    timer = setTimeout(() => hint.classList.remove('show'), 5000)
  }
  new MutationObserver(toast).observe(hint, { childList: true })

  return {
    // Called once the scene has named its camera spots.
    ready(stop) {
      halt = stop
      const names = en
        ? ['Wide', 'Landmarks', 'Streets and water']
        : ['全景', '地標', '街景與水岸']
      spots[scene].forEach((row, i) => {
        const box = document.createElement('div'),
          head = document.createElement('h3')
        head.textContent = names[i]
        box.className = 'choices'
        for (const [id] of row) box.append($('#' + id))
        $('#spots').append(head, box)
      })
      toast()
    },
  }
}
