import {createRenderer} from './render.js'
import {terrain,forest} from './land.js'
import {waterfall,mill} from './villages.js'
import {castle} from './castle.js'
import {chamber,aviary} from './chamber.js'
import {flight,obstacles} from './flight.js'
import {animateWorld} from './life.js'
import {min,max} from './mesh.js'
import {controls} from './interface.js'
const $=id=>document.getElementById(id)
async function init(){
 const env=createRenderer($('scene'))
 const solid=obstacles()
 const ui=controls()
 terrain(env,solid)
 waterfall(env,solid)
 const flags=castle(env,solid)
 forest(env,solid)
 chamber(env);aviary(env)
 env.bake()
 const sails=mill(env,solid)
 const anim=animateWorld(env)
 const player=flight(env,solid,ui)
 ui.bind(player)
 let before=performance.now(),frames=0,elapsed=0,scale=1
 addEventListener('resize',()=>env.resize(scale))
 document.addEventListener('visibilitychange',()=>{before=performance.now()})
 function frame(now){
   const gap=max(0,(now-before)*.001)
   before=now
   let dt=min(.075,gap)
   const time=player.tick(dt)
   flags(time);anim(time);sails(time)
   env.draw(time)
   if(frames===1){document.body.classList.add('ready')}
   if(frames>10&&frames<110)elapsed+=gap
   if(frames===110&&elapsed>3.9){scale=elapsed>5?.72:.84;env.resize(scale)}
   frames++
   requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
init().catch(e=>{
 $('message').textContent='3Dの表示を開始できませんでした。WebGL 2 を有効にした Chrome または Edge で開いてください。'
 console.error(e)
})
