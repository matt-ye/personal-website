async (page) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 240))
  })
  const root = 'http://127.0.0.1:4178/'
  const check = (ok, msg) => {
    if (!ok) throw Error(msg)
  }
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto(root + (width === 390 ? '?en' : ''))
    await page.waitForSelector('#controls')
    for (const id of ['shuffle', 'loop', 'auto']) await page.click('#' + id)
    for (const dest of ['river', 'penghu', 'taipei', 'penghu', 'river', 'taipei']) {
      await page.click('#' + dest)
      await page.waitForSelector('#controls')
      check(await page.isVisible('#' + dest + '[aria-current=page]'), dest)
      check(new URL(page.url()).searchParams.has('en') === (width === 390), 'language')
      check(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'overflow',
      )
      for (const id of ['auto', 'shuffle', 'loop'])
        check((await page.getAttribute('#' + id, 'aria-pressed')) === 'true', id + page.url())
      check((await page.innerText('#hold')) === (width === 390 ? 'Pause' : '暫停'), 'play')
    }
    await page.goto(root + '?scene=penghu')
    await page.waitForSelector('#controls')
    await page.uncheck('#swarm')
    await page.check('#swarm')
    for (const id of [
      'formation',
      'hill',
      'street',
      'avenue',
      'air',
      'closeup',
      'mirror',
      'bridge',
      'junction',
      'north',
      'south',
      'ferry',
    ])
      await page.click('#' + id)
    await page.click('#fly')
    await page.click('#corridor')
    check((await page.inputValue('#pov')) === 'chase', 'chase')
    await page.click('#mapToggle')
    check((await page.locator('#roofPicker option').count()) >= 6, 'roofs')
    await page.click('#mapToggle')
    await page.click('#home')
    await page.click('#snap')
    await page.waitForSelector('dialog[open] img[src]')
    check(
      await page.locator('dialog img').evaluate(async (img) => {
        await img.decode()
        const text = new TextDecoder().decode(await (await fetch(img.src)).arrayBuffer())
        return text.includes('magong20.json') && !text.includes('tamsui.json')
      }),
      'credits',
    )
    await page.click('#back')
  }
  await page.goto(root + '?scene=penghu&v20&view=formation')
  await page.waitForSelector('#controls')
  check(await page.isHidden('#swarmSwitch') && await page.isHidden('#formation'),'V20 controls')
  check(await page.getAttribute('#hill','aria-pressed')==='true','V20 camera')
  await page.goto(root + '?scene=penghu&flyby&pov=chase')
  await page.waitForSelector('#style')
  check((await page.inputValue('#style')) === 'fly', 'MV')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  try {
    await page.goto(root + '?scene=penghu')
    for (const id of ['penghu', 'river', 'taipei']) {
      if (id !== 'penghu') await page.click('#' + id)
      await page.waitForSelector('figure img')
      check(
        await page.locator('figure img').evaluate(async (img) => {
          await img.decode()
          return img.src === document.querySelector('#save').href
        }),
        'poster',
      )
    }
  } finally {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
  }
  check(!errors.length, errors.join(' / '))
  return 'All 6 switches, controls, PNG, MV, reduced motion OK'
}
