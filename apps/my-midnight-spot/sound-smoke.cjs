// playwright-cli run-code --filename=sound-smoke.cjs
async (page) => {
  const url = 'http://127.0.0.1:4178/'
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    window.log = []
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.audio = this.context
      window.log.push(performance.now())
      return start.apply(this, args)
    }
  })
  const assert = (x, msg) => {
    if (!x) throw Error(msg)
  }
  await page.goto(url)
  await page.click('#closeup')
  const delay = () => page.locator('#delay').textContent()
  const near = await delay()
  await page.click('#air')
  const far = await delay()
  assert(near !== far, 'delay readout')
  await page.click('#closeup')
  await page.check('#sound')
  const start = await page.evaluate(() => {
    document.querySelector('#play').click()
    return performance.now()
  })
  await page.waitForFunction(() => window.log.length > 0, null, { timeout: 5000 })
  const first = (await page.evaluate(() => window.log[0])) - start
  assert(first > 850 && first < 2000, 'near ' + first)
  await page.click('#hold')
  await page.waitForFunction(() => window.audio.state === 'suspended')
  await page.click('#hold')
  await page.waitForFunction(() => window.audio.state === 'running')
  await page.click('#shuffle')
  await page.click('#loop')
  await page.click('#auto')
  await page.uncheck('#sound')
  await page.waitForFunction(() => window.audio.state === 'suspended')
  await page.goto(url + '?en')
  await page.click('#air')
  await page.check('#sound')
  const begin = await page.evaluate(() => {
    document.querySelector('#play').click()
    return performance.now()
  })
  await page.waitForFunction(() => window.log.length > 0, null, { timeout: 7000 })
  const second = (await page.evaluate(() => window.log[0])) - begin
  assert(second > 3000 && second < 4600, 'far ' + second)
  assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth), 'mobile overflow')
  await page.uncheck('#sound')
  return { near, far, first, second }
}
