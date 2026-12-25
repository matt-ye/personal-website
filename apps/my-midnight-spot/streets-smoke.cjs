async page=>{
  const url='http://127.0.0.1:4178/'
  const errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const assert=(ok,m)=>{if(!ok)throw Error(m)}
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.setViewportSize({width:390,height:844})
  await page.goto(url+'?stats&dark&mirror')
  await page.waitForSelector('#lights')
  assert(!await page.isChecked('#lights'),'dark')
  const original=await page.inputValue('#seek')
  const toggle=()=>page.evaluate(()=>{
    document.querySelector('#lights').click()
    return document.querySelector('canvas').toDataURL()
  })
  const on=await toggle(),off=await toggle()
  assert(on!==off&&on===await toggle(),'blackout frame')
  assert(await page.inputValue('#seek')===original,'timer changed')
  await page.click('#hold')
  await page.uncheck('#lights')
  await page.waitForFunction(()=>Number(document.querySelector('#seek').value)>14.25)
  await page.click('#hold')
  const stats=[]
  for(const [id,t] of [['avenue',0],['hill',14.85],['air',7.35]]){
    await page.click('#'+id)
    await page.locator('#seek').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input'))},t)
    await page.check('#lights')
    stats.push(await page.innerText('output'))
  }
  assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),'mobile overflow')
  assert(errors.length===0,errors.join())
  return stats
}
