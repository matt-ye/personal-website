async (page) => {
  const root = 'http://127.0.0.1:4178/?stats&'
  const snap = () =>
    page.evaluate(() => [
      document.querySelector('output').dataset.pose,
      Number(document.querySelector('#seek').value),
    ])
  for (const path of ['cinema', 'mv', 'drone']) {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(root + path)
    await page.waitForSelector(path === 'mv' ? '#style' : '#seek')
    if (path === 'drone') {
      await page.click('#land')
      await page.waitForTimeout(300)
    }
    if ((await page.innerText('#hold')) === '播放') await page.click('#hold')
    // The camera only starts to move once the show or the track is under way.
    await page.waitForFunction(() => Number(document.querySelector('#seek').value) > 0.4)
    await page.click('#hover')
    const a = await snap()
    await page.waitForTimeout(600)
    const b = await snap()
    if (a[0] !== b[0] || b[1] <= a[1]) throw Error(path + ' hover ' + JSON.stringify([a, b]))
    await page.selectOption('#sky', 'stars')
    await page.click('#hover')
    await page.waitForTimeout(370)
    const c = await snap()
    if (c[0] === b[0]) throw Error(path + ' release')
    await page.click('#hold')
    const d = await snap()
    await page.waitForTimeout(400)
    if (JSON.stringify(d) !== JSON.stringify(await snap())) throw Error(path + ' pause')
    if (path === 'drone') {
      await page.click('#hold')
      await page.waitForFunction(
        () => document.querySelector('#flightStatus').textContent.includes('已降落'),
        null,
        { timeout: 25000 },
      )
      await page.click('#land')
      await page.waitForFunction(
        () => document.querySelector('#flightStatus').textContent.includes('塔'),
        null,
        { timeout: 9000 },
      )
      for (const [width, height] of [
        [320, 640],
        [740, 360],
        [844, 390],
        [1280, 840],
      ]) {
        await page.setViewportSize({ width, height })
        if (
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth > innerWidth ||
              document.querySelector('#move').clientWidth < 44,
          )
        )
          throw Error('layout ' + width)
      }
    }
  }
  return 'Hover, pause, resume, roof, 4 layouts OK'
}
