import {createRenderer} from './render.js'
import {terrain,forest,height,route} from './land.js'
import {waterfall,mill} from './villages.js'
import {castle} from './castle.js'
import {chamber,aviary} from './chamber.js'
import {flight,obstacles} from './flight.js'
import {animateWorld,ambience} from './life.js'
import {hypot,TAU,PI,abs,min,max} from './mesh.js'
const $=id=>document.getElementById(id)
function nameAt(p){
  let d=hypot(p.x,p.z),[side,t]=route(p.x,p.z)
  if(p.y>370)return '天蓋の空'
  if(d>368)return '金の鳥籠'
  if(p.y>153)return '尖塔の上空'
  if(hypot(p.x+67,p.z-26)<24)return '白糸の滝'
  if(d<69)return p.y<51?'白石の城壁':'瑠璃の尖塔'
  if(t>0&&t<161&&abs(side)<23)return '七連の石橋'
  if(hypot(p.x+143,p.z-56)<56)return '風車の村'
  if(hypot(p.x-156,p.z+92)<48||hypot(p.x+168,p.z+174)<34)return '森の集落'
  if(height(p.x,p.z)<.8||p.z>95&&d<310&&abs(p.x)<53)return '鏡の湖'
  return p.x<0?'西の樹海':'東の樹海'
}
function controls(){
 const {body}=document,guide=$('guide')
 const audio=ambience($('sound'))
 const ui={view:$('view'),tour:$('tour'),pad:$('pad'),stick:$('stick'),raise:$('raise'),dive:$('dive'),reset:$('reset'),open:()=>!guide.hidden}
 ui.sound=$('sound').onclick=audio.switchSound
 ui.hide=()=>body.classList.toggle('hidden')
 ui.help=$('help').onclick=$('close').onclick=()=>{
   guide.hidden=!guide.hidden
   if(!guide.hidden)$('close').focus({preventScroll:true})
   else $('scene').focus({preventScroll:true})
 }
 guide.onclick=e=>{if(e.target===guide)ui.help()}
 document.addEventListener('keydown',e=>{
   if(e.code!=='Tab'||guide.hidden)return
   e.preventDefault()
   if(document.activeElement===$('close'))$('reset').focus()
   else $('close').focus()
 })
 document.addEventListener('click',e=>{if(e.target.closest('button')&&!ui.open())$('scene').focus({preventScroll:true})})
 ui.full=$('full').onclick=async()=>{
   if(!document.fullscreenEnabled)return
   try{if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()}catch(e){console.warn(e)}
 }
 if(!document.fullscreenEnabled)$('full').style.display='none'
 document.addEventListener('fullscreenchange',()=>$('full').setAttribute('aria-pressed',!!document.fullscreenElement))
 const media=matchMedia('(pointer:coarse),(max-width:700px)')
 const tips=$('tips').textContent
 const helpText=()=>$('tips').textContent=media.matches?'左下のスティックで前後に進み、左右に旋回します。右下の矢印で上昇・下降し、景色をドラッグすると飛ぶ方向が変わります。目のボタンで鳥の視点に切り替えられます。':tips
 media.addEventListener('change',helpText);helpText()
 let compass=$('dial')
 for(let i=-14;i<=86;i++){
  let g=document.createElement('i')
  g.style.cssText='left:'+i*12+'px;height:'+(i%9===0?10:i%3===0?7:3)+'px'
  compass.appendChild(g)
  if(i%9===0){
    let label=document.createElement('b');label.textContent=['N','NE','E','SE','S','SW','W','NW'][(i/9+8)%8]
    g.appendChild(label)
  }
 }
 let label='',alt=0
 ui.update=(p,yaw,speed,t,auto)=>{
   let zone=nameAt(p)
   if(zone!==label)$('place').textContent=label=zone
   if(Math.round(p.y)!==alt)$('alt').textContent=alt=Math.round(p.y)
   compass.style.transform='translateX('+(-((yaw/TAU%1+1)%1)*864)+'px)'
   audio.update(p,abs(speed),t)
 }
 return ui
}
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
   if(frames===1){document.body.classList.add('ready');$('scene').focus({preventScroll:true})}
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
