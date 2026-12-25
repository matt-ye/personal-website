async (page) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 400))
  })
  const root = 'http://127.0.0.1:4178/'
  const check = (ok, why) => {
    if (!ok) throw Error(why)
  }
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto(root + (width === 390 ? '?en' : ''))
    await page.waitForSelector('#controls')
    await page.click('#river')
    await page.waitForSelector('#controls')
    check(await page.isVisible('#river[aria-current=page]'), 'river')
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'overflow')
    for (const id of [
      'marina',
      'mangrove',
      'boulevard',
      'north',
      'south',
      'ferry',
      'hill',
      'bridge',
      'street',
      'avenue',
      'junction',
      'mirror',
      'air',
      'closeup',
    ])
      await page.click('#' + id)
    await page.click('#auto')
    await page.click('#hover')
    await page.locator('#seek').evaluate((s) => {
      s.value = 7
      s.dispatchEvent(new Event('input'))
    })
    await page.waitForFunction(() => Number(document.querySelector('#seek').value) > 7.1)
    await page.click('#hold')
    await page.click('#fly')
    await page.click('#corridor')
    check((await page.inputValue('#pov')) === 'chase', 'chase')
    await page.click('#mapToggle')
    check((await page.locator('#roofPicker option').count()) >= 8, 'roofs')
    await page.click('#mapToggle')
    await page.keyboard.down('w')
    await page.waitForTimeout(350)
    await page.keyboard.up('w')
    await page.click('#home')
    await page.click('#snap')
    await page.waitForSelector('dialog[open] img[src]')
    await page.click('#back')
    await page.click('#taipei')
    await page.waitForSelector('#controls')
    check(await page.isVisible('#taipei[aria-current=page]'), 'taipei')
    check(page.url().includes('?en') === (width === 390), 'language')
  }
  await page.goto(root + '?scene=tamsui&flyby&pov=chase')
  await page.waitForSelector('#style')
  check((await page.inputValue('#style')) === 'fly', 'MV')
  check(errors.length === 0, errors.join(' / '))
  return 'Tamsui desktop + narrow + MV OK'
}
