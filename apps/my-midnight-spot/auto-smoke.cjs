// Run in Chromium via playwright-cli against the local app build.
async page=>{
  const url='http://127.0.0.1:4178/'
  await page.setViewportSize({width:390,height:844})
  await page.goto(url+'?cinema')
  const click=id=>page.click('#'+id)
  const assert=(ok,label)=>{if(!ok)throw Error(label)}
  const active=async id=>(await page.getAttribute('#'+id,'aria-pressed'))==='true'
  const time=async()=>Number(await page.locator('#seek').inputValue())
  const seek=t=>page.locator('#seek').evaluate((el,value)=>{
    el.value=value
    el.dispatchEvent(new Event('input'))
  },t)
  const advancing=async()=>{
    const t=await time()
    await page.waitForFunction(t=>Number(document.querySelector('#seek').value)>t+.09,t,{timeout:2500})
  }
  await page.waitForSelector('#pace')
  for(const id of ['auto','loop','shuffle'])assert(await active(id),id)
  await click('shuffle')
  await page.selectOption('#chapter','12.5')
  await advancing()
  const id=()=>page.locator('#chapter').evaluate(e=>e.selectedOptions[0].text.slice(0,2))
  assert(await id()==='05','Wrong shot after jump')
  await click('shuffle')
  await advancing()
  assert(await id()==='05','Shuffle lost active shot')
  await page.click('#pace button:last-child')
  for(const t of [4,7,18,29,1.5])await seek(t)
  await advancing()
  const order=await page.innerText('#sequence')
  await seek(31.8)
  await page.waitForFunction(old=>document.querySelector('#sequence').innerText!==old,order,{timeout:3000})
  await advancing()
  await click('hold')
  const frozen=await time()
  await page.waitForTimeout(200)
  assert(await time()===frozen,'Freeze failed')
  await click('snap')
  await page.waitForSelector('dialog img')
  await page.locator('dialog img').evaluate(el=>el.decode())
  await click('back')
  await click('fly')
  assert(await active('fly'),'Manual takeover')
  await click('hold')
  await advancing()
  await click('auto')
  await advancing()
  await click('orbit')
  assert(await active('orbit'),'Orbit not restored')
  await advancing()
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(url+'?cinema')
  await page.waitForSelector('#save')
  await page.emulateMedia({reducedMotion:'no-preference'})
  return {order,frozen}
}
