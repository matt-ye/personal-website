// Run via playwright-cli run-code --filename=smoke.cjs on a local preview.
async (page) => {
  const url = 'http://127.0.0.1:4178/'
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(url + '?stats')
  await page.click('#street')
  await page.click('#play')
  await page.waitForTimeout(850)
  await page.click('#hold')
  const stamp = await page.locator('output').innerText()
  await page.click('#snap')
  const img = page.locator('dialog img')
  await img.waitFor()
  const photo = await img.evaluate(async (el) => {
    await el.decode()
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.drawImage(el, 0, 0, 100, 100)
    const pixels = ctx.getImageData(0, 0, 100, 100).data
    return [el.naturalWidth, el.naturalHeight, new Set(pixels).size]
  })
  const [file] = await Promise.all([page.waitForEvent('download'), page.click('#download')])
  if (
    file.suggestedFilename() !== 'midnight.png' ||
    (await file.failure()) ||
    photo[0] !== 1080 ||
    photo[1] !== 1920 ||
    photo[2] < 32 ||
    stamp !== (await page.locator('output').innerText())
  )
    throw Error('Capture failed')
  await page.click('#back')
  await page.click('#air')
  await page.click('#play')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(url + '?en')
  await page.waitForSelector('#save')
  await page.locator('figure img').evaluate((el) => el.decode())
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  return { stamp, photo, download: file.suggestedFilename() }
}
