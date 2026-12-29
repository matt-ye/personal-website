// Run in Chromium against the local preview. Uses only what a visitor can see and press.
async (page) => {
  const root = 'http://127.0.0.1:4178/'
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const check = (ok, why) => {
    if (!ok) throw Error(why)
  }
  const mode = () => page.evaluate(() => document.documentElement.dataset.mode)
  const time = () => page.locator('#seek').evaluate((el) => Number(el.value))
  // Nothing in the bar may overlap, leave the screen or shrink below a fingertip.
  const layout = (label) =>
    page
      .evaluate(() => {
        const boxes = [...document.querySelectorAll('#bar :is(button, a)')]
          .filter((el) => el.offsetParent)
          .map((el) => [el.id, el.getBoundingClientRect()])
        const bad = []
        for (const [id, a] of boxes) {
          const el = document.getElementById(id)
          if (id !== 'openPlace' && el.scrollWidth > el.clientWidth + 1) bad.push(id + ' text')
          if (a.left < 0 || a.right > innerWidth || a.height < 44 || a.width < 40) bad.push(id)
          for (const [other, b] of boxes)
            if (
              id < other &&
              a.left < b.right - 2 &&
              b.left < a.right - 2 &&
              a.top < b.bottom - 1 &&
              b.top < a.bottom - 1
            )
              bad.push(id + ' × ' + other)
        }
        return bad
      })
      .then((bad) => check(!bad.length, label + ': ' + bad))
  for (const [width, height, query] of [
    [360, 640, '?scene=dadaocheng'],
    [360, 640, '?scene=sunmoon&en'],
    [390, 844, '?scene=love'],
    [844, 390, '?'],
    [1440, 900, '?scene=tamsui'],
  ]) {
    const at = width + query
    await page.setViewportSize({ width, height })
    await page.goto(root + query)
    await page.waitForSelector('#controls')
    check((await page.getAttribute('#auto', 'aria-pressed')) === 'true', at + ' autoplay camera')
    check(!(await page.locator('#sound').isChecked()), at + ' starts muted')
    const t = await time()
    await page.waitForFunction((t) => Number(document.querySelector('#seek').value) > t + 0.2, t)
    await layout(at + ' watch')
    await page.click('#openViews')
    const spots = page.locator('#spots button:visible')
    check((await page.locator('#spots h3').count()) === 3, at + ' groups')
    check((await spots.count()) >= 8, at + ' spots')
    await spots.nth(1).click()
    check((await spots.nth(1).getAttribute('aria-pressed')) === 'true', at + ' spot')
    await page.click('#sheetDone')
    check((await page.getAttribute('#auto', 'aria-pressed')) === 'false', at + ' spot stops auto')
    await page.click('#auto')
    const [x, y] = [width / 2, height * 0.6]
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 40, y, { steps: 6 })
    await page.mouse.up()
    check((await page.getAttribute('#auto', 'aria-pressed')) === 'false', at + ' drag takes over')
    await page.click('#fly')
    check((await mode()) === 'fly', at + ' fly')
    await layout(at + ' fly')
    await page.click('#openFlight')
    await page.selectOption('#pov', 'chase')
    await page.click('#aim')
    check(!(await page.locator('#sheet').isVisible()), at + ' command closes sheet')
    await page.click('#home')
    await page.click('#watch')
    check((await mode()) === 'watch', at + ' watch')
    await page.click('#openSettings')
    await page.click('#lights')
    await page.click('#ratio')
    await page.click('#ratio')
    check(
      await page.locator('#sheet').evaluate((el) => el.scrollWidth <= el.clientWidth),
      at + ' sheet overflow',
    )
    await page.click('#sheetDone')
    await page.click('#credit')
    check(await page.locator('#about details').evaluate((el) => el.open), at + ' credits')
    await page.click('#sheetDone')
    await page.click('#hold')
    const still = await time()
    await page.waitForTimeout(200)
    check((await time()) === still, at + ' pause')
    await page.click('#openPlace')
    await page.click('#penghu')
    await page.waitForSelector('#controls')
    check(page.url().includes('scene=penghu') && page.url().includes('still'), at + ' place')
    check((await time()) === 29.05, at + ' stays paused')
    await page.click('#openMission')
    await page.click('[data-mission=tamsui]')
    await page.waitForSelector('#missionStart')
    check(!(await page.locator('#bar').isVisible()), at + ' mission bar')
    check(new URL(page.url()).searchParams.has('en') === query.endsWith('&en'), at + ' language')
  }
  check(!errors.length, errors.join(' / '))
  return 'Autoplay, spots, drag, flight, settings, places and missions OK on 5 layouts'
}
