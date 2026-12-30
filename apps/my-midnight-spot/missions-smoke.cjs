async (page) => {
  const errors = [],
    out = []
  page.on('pageerror', (e) => errors.push(e.message))
  const mobile = true
  await page.setViewportSize(mobile ? { width: 390, height: 844 } : { width: 1280, height: 860 })
  const base = 'http://127.0.0.1:4178/'
  await page.goto(base + '?scene=penghu' + (mobile ? '' : '&en'))
  await page.click('[data-mission=penghu]')
  for (const id of ['penghu', 'tamsui', 'taipei']) {
    if (id !== 'penghu') await page.click('[data-stage="' + id + '"]')
    await page.waitForSelector('[data-stage="' + id + '"][aria-current=page]')
    await page.click('#missionStart')
    await page.waitForSelector('[data-phase=countdown]')
    const pad = await page.locator('#missionStick').boundingBox()
    const wait = (t) =>
      page.waitForFunction(
        (t) =>
          parseFloat(document.querySelector('.timer').textContent) >= t ||
          document.querySelector('[data-phase=failed]'),
        t,
      )
    const steer = async (a, b, d) => {
      if (a) await wait(a)
      const k = d > 0 ? 'd' : 'a'
      if (mobile) {
        await page.mouse.move(pad.x + pad.width * (0.5 + d * 0.38), pad.y + pad.height / 2)
        await page.mouse.down()
      } else await page.keyboard.down(k)
      await wait(b)
      if (mobile) await page.mouse.up()
      else await page.keyboard.up(k)
    }
    const snap = async (name) =>
      page
        .locator('figure')
        .screenshot({ path: 'dist/' + id + (mobile ? 'M' : 'D') + name + '.jpg', quality: 92 })
    if (id === 'penghu') {
      await steer(0, 0.6, 1)
      await snap('live')
      await steer(4, 5.2, -1)
    }
    if (id === 'tamsui') {
      await steer(0.7, 1.8, 1)
      await snap('live')
      await steer(3.4, 4.5, 1)
      await steer(6.1, 7.2, 1)
    }
    if (id === 'taipei') {
      await wait(1)
      await snap('live')
      await steer(2.8, 5.4, -1)
      await wait(7.2)
      await snap('tower')
    }
    await page.waitForSelector('.sheet')
    out.push(await page.innerText('.sheet'))
    if (!(await page.isVisible('#missionReplay'))) throw Error(out.at(-1))
    if (await page.isVisible('#missionReplay')) {
      await page.click('#missionReplay')
      await page.waitForSelector('[data-phase=replay]')
      await page.waitForTimeout(900)
      await snap('film')
      await page.waitForSelector('.sheet')
    }
  }
  await page.click('#missionExit')
  await page.waitForSelector('#controls')
  if (errors.length) throw Error(errors.join(' / '))
  return [out, errors, page.url()]
}
