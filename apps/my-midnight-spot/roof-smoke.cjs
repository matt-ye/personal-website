// Run with Playwright CLI against the local preview.
async (page) => {
  const go = async (suffix) => page.goto('http://127.0.0.1:4178/?stats&' + suffix)
  const pose = async () => page.getAttribute('output', 'data-pose')
  const check = (valid, msg) => {
    if (!valid) throw Error(msg)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await go('walk')
  await page.waitForSelector('#mapToggle')
  await page.waitForTimeout(650)
  const gap = async () => Number(await page.getAttribute('#flightStatus', 'data-clearance'))
  check((await gap()) > 0.8 && (await gap()) < 2, 'skywalk entry')
  const start = await pose()
  await page.keyboard.down('w')
  await page.waitForTimeout(520)
  await page.keyboard.up('w')
  check(start !== (await pose()), 'forward')
  await page.keyboard.down('e')
  await page.waitForTimeout(800)
  await page.keyboard.up('e')
  check((await gap()) >= 0.799 && (await gap()) < 1.1, 'ceiling')
  check(await page.isDisabled('#here'), 'invalid landing')
  await go('drone')
  await page.click('#mapToggle')
  check((await page.locator('#roofPicker option').count()) === 9, '8 roofs and custom')
  await page.selectOption('#roofPicker', '3')
  const chosen = await page.innerText('#mapTarget')
  await page.click('#land')
  const landed = () =>
    page.waitForFunction(
      () => document.querySelector('#flightStatus').textContent.includes('已降落'),
      null,
      { timeout: 26000 },
    )
  await landed()
  const roof = await pose()
  await page.click('#land')
  await page.waitForFunction(() => !document.querySelector('#here').disabled, null, {
    timeout: 8000,
  })
  await page.click('#mapToggle')
  await page.selectOption('#roofPicker', '-1')
  await page.click('#here')
  await landed()
  check(roof === (await pose()), 'return to same roof')
  await page.click('#auto')
  await page.selectOption('#pov', 'front')
  await page.click('#hover')
  const hold = await pose()
  await page.waitForTimeout(350)
  check(hold === (await pose()), 'auto hover')
  await page.selectOption('#pov', 'fpv')
  check(hold === (await pose()), 'switching camera changed route')
  return { chosen, roof }
}
