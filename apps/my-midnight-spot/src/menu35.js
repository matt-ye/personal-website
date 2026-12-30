// The stage is the page. Everything else lives one tap away in a single sheet.
const wide = 'hill street avenue air bridge junction'
const groups = {
  taipei: ['hill air', 'closeup mirror bridge'],
  tamsui: ['hill air', 'closeup bridge north south'],
  penghu: ['hill air ferry junction', 'closeup formation street bridge'],
  dadaocheng: [wide + ' mangrove', 'north'],
  sunmoon: [wide + ' mangrove', 'closeup north south'],
  dream: [wide, 'closeup cab32'],
  love: [wide + ' harborView skyline', 'closeup tower85 terminal gate85'],
  eda: [wide, 'closeup park33 troy33'],
  npm: [wide, 'closeup arch34 ink34'],
}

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
      const [panorama, landmark] = groups[scene].map((ids) => ids.split(' '))
      const boxes = [
        en ? 'Wide' : '全景',
        en ? 'Landmarks' : '地標',
        en ? 'Streets and water' : '街景與水岸',
      ].map((name) => {
        const box = document.createElement('div'),
          head = document.createElement('h3')
        head.textContent = name
        box.className = 'choices'
        $('#spots').append(head, box)
        return box
      })
      for (const button of [...$('#views').querySelectorAll('button:not(#reset)')]) {
        const slot = panorama.includes(button.id) ? 0 : landmark.includes(button.id) ? 1 : 2
        boxes[slot].append(button)
      }
      toast()
    },
  }
}
