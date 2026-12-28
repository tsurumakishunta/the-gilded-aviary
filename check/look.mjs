import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
const game=process.argv.includes('--game')
const width=Number(process.env.W||1440),height=Number(process.env.H||850)
const file=game?'index.html':'check/debug.html'
if(!game){
const src=`
import {createRenderer} from './src/render.js'
import {terrain,forest} from './src/land.js'
import {chamber,aviary} from './src/chamber.js'
import {castle} from './src/castle.js'
const env=createRenderer(document.querySelector('canvas')),solid={box(){},cylinder(){},tree(){},rock(){}}
const t=performance.now()
terrain(env,solid);const flags=castle(env,solid);forest(env,solid);chamber(env);aviary(env);env.bake()
console.log('made scene',performance.now()-t)
env.camera.position.set(-52,82,275)
env.camera.lookAt(0,60,0)
env.camera.updateMatrixWorld()
flags(1)
env.draw(1)
console.log('submitted',performance.now()-t)
window.ready=true
window.redraw=(x,y,z,xx,yy,zz)=>{env.camera.position.set(x,y,z);env.camera.lookAt(xx,yy,zz);env.camera.updateMatrixWorld();env.draw(1);env.draw(1)}
`
const {outputFiles:[out]}=await build({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false,format:'iife'})
await writeFile(file,'<style>body{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas><script>'+out.text+'</script>')
}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-webgl','--disable-background-timer-throttling']})
try{
 const page=await browser.newPage({viewport:{width,height}})
 page.on('console',msg=>console.log(msg.text().slice(0,2400)))
 page.on('pageerror',e=>console.error(e))
 await page.goto(pathToFileURL(file).href)
 console.log(await page.evaluate(()=>{let gl=document.querySelector('canvas').getContext('webgl2');return gl&&gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
 await page.waitForFunction(()=>window.ready||document.body.classList.contains('ready'),null,{timeout:22000})
 const shot=async name=>page.screenshot({path:'check/'+name+'.jpg',quality:94,timeout:45000})
 if(game)await page.waitForTimeout(1300)
 await shot(game?'start':'look')
 if(!game&&process.argv.includes('--views')){
   for(let [name,...v] of [['side',113,75,61,-10,55,1],['top',-53,214,165,0,16,-30],['rim',210,105,252,335,171,423]]){
    await page.evaluate(v=>window.redraw(...v),v);await shot(name)
   }
 }
}finally{await browser.close()}
