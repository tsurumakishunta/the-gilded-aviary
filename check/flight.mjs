import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true})
let errors=[]
try{
 let page=await browser.newPage({viewport:{width:1536,height:864},offline:true})
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await page.goto(pathToFileURL('index.html').href)
 await page.waitForSelector('body.ready',{timeout:17000})
 const shot=name=>page.screenshot({path:'check/'+name+'.jpg',quality:95})
 const key=async code=>page.keyboard.press(code)
 const hold=async(code,n=750)=>{await page.keyboard.down(code);await page.waitForTimeout(n);await page.keyboard.up(code)}
 const read=k=>page.locator('#'+k).textContent()
 const press=k=>page.locator('#'+k).getAttribute('aria-pressed')
 const alt=async()=>Number(await read('alt'))
 const measure=async count=>{
  console.log('fps',await page.evaluate(count=>new Promise(resolve=>{
    let start,frames=0,worst=0,last=0
    function f(t){if(!start){start=t;last=t}
     worst=Math.max(t-last,worst); last=t
     if(++frames===count){resolve({fps:1000*(count-1)/(t-start),long:worst,size:document.querySelector('canvas').width});return}
     requestAnimationFrame(f)
    }
    requestAnimationFrame(f)
   }),count))
 }
 await measure(75)
 await shot('large')
 if(process.argv.includes('--fps')){await measure(110); process.exitCode=0}
 else{
  await hold('Space',1040)
  const high=await alt()
  console.log('height',high)
  assert(high>85)
  await hold('Shift',1050)
  assert((await alt())<high)
  await key('r');await hold('w',1750)
  await shot('forward')
  await key('v');assert.equal(await press('view'),'true')
  await hold('a',600)
  await shot('pov')
  await key('v');await key('h')
  assert(await page.locator('body.hidden').count())
  await key('h')
  await page.locator('#help').click()
  assert(await page.locator('#guide').isVisible())
  await shot('guide')
  await page.locator('#reset').click()
  assert.equal(await alt(),80)
  await page.locator('#tour').click()
  await page.waitForTimeout(1900)
  assert.equal(await press('tour'),'true')
  await hold('d',391)
  assert.equal(await press('tour'),'false')
  await page.locator('#sound').click()
  assert.equal(await press('sound'),'true')
  await key('m');assert.equal(await press('sound'),'false')
  await key('r')
  await page.mouse.move(480,580);await page.mouse.down();await page.mouse.move(872,400,{steps:11});await page.mouse.up()
  await page.waitForTimeout(450)
  await shot('lookaround')
  await key('r')
  await page.setViewportSize({width:390,height:844})
  await page.waitForTimeout(600);await shot('mobile')
  await page.locator('#raise').hover()
  await page.mouse.down();await page.waitForTimeout(720);await page.mouse.up()
  assert((await alt())>84)
  await page.locator('#help').click();await shot('phone-guide')
  await page.locator('#close').click()
  await page.setViewportSize({width:844,height:390})
  await page.waitForTimeout(340);await shot('landscape')
  assert.equal(errors.length,0)
  console.log('All controls pass')
 }
}finally{await browser.close()}
