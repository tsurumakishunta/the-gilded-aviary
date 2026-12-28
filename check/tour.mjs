import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const {outputFiles:[out]}=await build({entryPoints:['src/main.js'],bundle:true,write:false,format:'iife',plugins:[{name:'views',setup(b){
 b.onLoad({filter:/main\.js$/},async ({path})=>{
 const src=await readFile(path,'utf8')
 return {contents:src.replace('let before=performance.now()',`let n=0
 window.lens=(pos,aim)=>{
   env.camera.position.set(...pos);env.camera.lookAt(...aim);env.camera.updateMatrixWorld()
   env.draw(1);env.draw(1)
 }
 window.step=(frames)=>{
   let t
   for(let i=0;i<frames;i++){t=player.tick(1/30);n++}
   flags(t);anim(t);env.draw(t);env.draw(t);document.body.classList.add('ready')
   return [n/30,...env.camera.position.toArray(),...env.camera.rotation.toArray().slice(0,3)].map(a=>a.toFixed(2))
 }
 return
 let before=performance.now()`)}
 })
}}]})
let file='check/tour.html'
let html=await readFile('index.html','utf8')
await writeFile(file,html.slice(0,html.indexOf('<script>')+8)+out.text+'</script></body>')
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1120,height:680}})
 page.on('pageerror',e=>console.error(e))
 await page.goto(pathToFileURL(file).href)
 await page.evaluate(()=>{window.step(1);document.querySelector('#tour').click()})
 await page.waitForTimeout(880)
 if(process.argv.includes('--inspect')){
  await page.keyboard.press('v');await page.keyboard.press('h')
  await page.evaluate(()=>window.step(2))
  await page.waitForTimeout(650)
  for(let [n,p,c] of [['fall',[-104,25,59],[-59,16,21]],['village',[-109,29,82],[-142,16,54]],['gate',[49,36,74],[27,36,45]],['rim',[304,245,304],[140,85,70]],['above',[28,543,25],[0,3,0]]]){
    await page.evaluate(([p,c])=>window.lens(p,c),[p,c])
    await page.screenshot({path:'check/'+n+'.jpg',quality:95})
  }
 }
 let last=0
 let seq=process.argv.includes('--inspect')?[]:process.argv.length>2?process.argv.slice(2).map(Number):[1,14,33,48,65,86,98,112,124,136,144,150,163]
 for(let cur of seq){
   let pose=await page.evaluate(n=>window.step(n),Math.round((cur-last)*30))
   console.log(pose.join(' '))
   await page.screenshot({path:'check/tour'+cur+'.jpg',quality:94})
   last=cur
 }
}finally{await browser.close()}
