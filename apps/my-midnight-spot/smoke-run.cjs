// node smoke-run.cjs flight-smoke.cjs [...]   (needs playwright-core and `node preview.mjs`)
// The older smoke tests address controls by id. Most now sit inside a closed sheet, so press
// them directly. menu-smoke.cjs covers reaching them with real clicks.
const { chromium } = require('playwright-core')
const { readFileSync } = require('node:fs')

function reachSheets(page) {
  const { click, goto, check, uncheck, selectOption, fill, isVisible } = page
  const hidden = (id) =>
    page
      .locator(id)
      .first()
      .evaluate((el) => !!el.closest('#sheet') || !el.checkVisibility())
  page.click = async (id, options) =>
    /^(#|\[data-mission)/.test(id) && !options && (await hidden(id))
      ? page
          .locator(id)
          .first()
          .evaluate((el) => el.click())
      : click.call(page, id, options)
  const tick = (on, original) => async (id) =>
    (await hidden(id))
      ? page.locator(id).evaluate((el, on) => el.checked !== on && el.click(), on)
      : original.call(page, id)
  page.check = tick(true, check)
  page.uncheck = tick(false, uncheck)
  // "Shown" for a control in the closed sheet means that no ancestor is marked hidden.
  const wait = page.waitForSelector
  page.waitForSelector = (id, options) =>
    /^#[\w]+$/.test(id) && !options?.state
      ? page.waitForFunction((id) => {
          const el = document.querySelector(id)
          return el && !el.closest('[hidden]')
        }, id)
      : wait.call(page, id, options)
  page.selectOption = (id, value) => selectOption.call(page, id, value, { force: true })
  page.fill = (id, value) => fill.call(page, id, value, { force: true })
  page.isVisible = async (id) =>
    id.includes('aria-current') ? (await page.locator(id).count()) > 0 : isVisible.call(page, id)
  // A plain visit now plays by itself; these tests start from the paused frame.
  page.goto = async (address, options) => {
    const url = new URL(address)
    const states = ['play', 'auto', 'cinema', 'mv', 'flyby', 'drone', 'walk', 'mission', 'v20']
    if (!states.some((key) => url.searchParams.has(key))) url.searchParams.set('still', '')
    await goto.call(page, url.href, options)
    // Buttons exist before the scene loads, but only work once it is ready.
    await page.waitForSelector('#controls:not([hidden]), #fallback:not([hidden]), #missionHUD', {
      state: 'attached',
    })
  }
}

async function run(file) {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist'] })
  try {
    const page = await (await browser.newContext()).newPage()
    page.setDefaultTimeout(20000)
    if (!file.includes('menu-smoke')) reachSheets(page)
    const test = eval('(' + readFileSync(file, 'utf8').trim().replace(/;$/, '') + ')')
    console.log('ok  ', file, JSON.stringify(await test(page))?.slice(0, 160))
  } catch (error) {
    process.exitCode = 1
    console.log('FAIL', file, String(error.stack).slice(0, 500))
  } finally {
    await browser.close()
  }
}
Promise.all(process.argv.slice(2).map(run))
