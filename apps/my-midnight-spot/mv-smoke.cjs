async page=>{
  const url='http://127.0.0.1:4178/'
  const assert=(x,msg)=>{if(!x)throw Error(msg)}
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.setViewportSize({width:390,height:844})
  await page.goto(url+'?en')
  await page.click('#demo')
  await page.waitForSelector('#style',{timeout:6000})
  const bpm=Number(await page.inputValue('#bpm'))
  assert(Math.abs(bpm-128)<.5,'tempo '+bpm)
  await page.waitForFunction(()=>Number(document.querySelector('#seek').value)>.3)
  await page.click('#hold')
  const seek=t=>page.locator('#seek').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input'))},t)
  const scenes=[]
  for(const t of [2,6,10]){
    await seek(t)
    scenes.push(await page.innerText('#shot'))
  }
  assert(scenes[0].includes('Panorama')&&scenes[1].includes('Flyby')&&scenes[2].includes('Beat cuts'),scenes.join())
  await page.selectOption('#style','orbit')
  assert((await page.innerText('#shot')).includes('Panorama'),'override')
  await page.fill('#offset','0.03')
  await page.locator('#offset').press('Tab')
  await page.fill('#bpm','128')
  await page.locator('#bpm').press('Tab')
  assert(await page.inputValue('#offset')==='0.03','phase')
  await page.click('#snap')
  await page.waitForSelector('dialog img')
  await page.click('#back')
  await page.click('#loop')
  await seek(44.8)
  await page.click('#hold')
  await page.waitForFunction(()=>Number(document.querySelector('#seek').value)<2,null,{timeout:4500})
  await page.click('#leave')
  await page.click('#fly')
  await page.click('#orbit')
  const requests=[]
  page.on('request',r=>{if(r.url().startsWith('http'))requests.push(r.url())})
  await page.setInputFiles('#file','src/demo.mp3')
  await page.waitForSelector('#style',{timeout:6000})
  assert(!requests.some(u=>u.endsWith('mp3')||!u.startsWith(url)),requests.join())
  assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),'overflow')
  await page.click('#leave')
  await page.setInputFiles('#file',{name:'bad.mp3',mimeType:'audio/mpeg',buffer:Buffer.from('bad')})
  await page.waitForFunction(()=>document.querySelector('#track').textContent.includes('Cannot'),null,{timeout:4500})
  await page.click('#play')
  return {scenes,bpm,requests}
}
