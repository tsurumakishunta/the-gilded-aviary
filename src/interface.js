import {height,route} from './land.js'
import {ambience} from './life.js'
import {hypot,TAU,abs} from './mesh.js'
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
export function controls(){
  const {body}=document,main=document.querySelector('main'),tools=$('tools')
  const sound=ambience($('sound')),choices=[...$('choices').children]
  const info=['labels','compass','keys']
  const ui={title:true,first:false,pad:$('pad'),stick:$('stick'),raise:$('raise'),dive:$('dive'),
    open:()=>$('guide').open||$('preferences').open}
  let page,selected=0,timer,player,remember=info,keyboard=false
  function focus(el){el.focus({preventScroll:true})}
  function choose(index){
    selected=(index+choices.length)%choices.length
    choices.forEach((button,i)=>button.classList.toggle('selected',i===selected))
  }
  function sleep(){
    clearTimeout(timer)
    tools.inert=true
    body.classList.remove('awake')
    keyboard=false
  }
  function reveal(){
    if(ui.title||ui.open())return
    tools.inert=false
    body.classList.add('awake')
    clearTimeout(timer)
    if(!keyboard)timer=setTimeout(sleep,3000)
  }
  ui.toggleTools=()=>{
    if(tools.inert)reveal()
    else sleep()
  }
  $('scene').addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&!e.buttons&&(e.movementX||e.movementY)){
      keyboard=false
      reveal()
    }
  })
  tools.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')reveal()})
  tools.addEventListener('focusin',()=>{if(keyboard)clearTimeout(timer)})
  tools.addEventListener('click',e=>{
    if(e.target.closest('button')&&!ui.title&&!ui.open()&&!keyboard)focus($('scene'))
  })
  function title(active){
    ui.title=active
    sleep()
    main.inert=active
    $('scene').inert=active
    $('title').inert=!active
    body.classList.toggle('at-title',active)
    if(active){
      choose(0)
      player.reset()
      player.setAuto(false)
      focus($('start'))
    }else focus($('scene'))
  }
  const checked=id=>$(id).getAttribute('aria-checked')==='true'
  function setInfo(enabled){
    for(const id of info){
      const on=enabled.includes(id)
      $(id).setAttribute('aria-checked',on)
      body.classList.toggle('info-'+id,on)
    }
    const show=enabled.length>0,text=show?'文字を隠す':'文字を表示'
    $('display').setAttribute('aria-pressed',show)
    $('display').setAttribute('aria-label',text)
    $('display').title=text+' (H)'
    $('display').querySelector('span').textContent=text
  }
  ui.hide=$('display').onclick=()=>{
    const active=info.filter(checked)
    if(active.length){
      remember=active
      setInfo([])
      sleep()
      focus($('scene'))
    }else {
      setInfo(remember)
      reveal()
    }
  }
  for(const id of info)$(id).onclick=()=>{
    const enabled=info.filter(key=>key===id?!checked(key):checked(key))
    setInfo(enabled)
  }
  ui.sound=$('audio').onclick=$('sound').onclick=()=>{
    sound.switchSound()
    $('audio').setAttribute('aria-checked',$('sound').getAttribute('aria-pressed'))
  }
  ui.view=$('view').onclick=$('pov').onclick=()=>{
    ui.first=!ui.first
    $('view').setAttribute('aria-pressed',ui.first)
    $('pov').setAttribute('aria-checked',ui.first)
    $('view').title=ui.first?'鳥を表示する (V)':'鳥の目で見る (V)'
    $('view').setAttribute('aria-label',$('view').title)
  }
  $('off').onclick=()=>{
    remember=info
    setInfo([])
    if(ui.first)ui.view()
    if(checked('audio'))ui.sound()
  }
  ui.full=$('full').onclick=async()=>{
    if(!document.fullscreenEnabled)return
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch(e){console.warn(e)}
  }
  $('full').hidden=!document.fullscreenEnabled
  document.addEventListener('fullscreenchange',()=>$('full').setAttribute('aria-pressed',!!document.fullscreenElement))
  function show(dialog){
    if(ui.open())return
    sleep()
    page=dialog
    $('reset').hidden=ui.title
    dialog.showModal()
    dialog.scrollTop=0
    focus(dialog.querySelector('[role=switch]')||dialog.querySelector('.apply'))
  }
  for(const dialog of [$('guide'),$('preferences')]){
    for(const button of dialog.querySelectorAll('.close,.apply'))button.onclick=()=>dialog.close()
    dialog.addEventListener('close',()=>{
      page=null
      if(ui.title){choose(0);focus(choices[0])}
      else focus($('scene'))
    })
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return
      const {left,right,top,bottom}=dialog.getBoundingClientRect()
      if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)dialog.close()
    })
  }
  ui.help=$('how').onclick=$('help').onclick=()=>show($('guide'))
  $('options').onclick=$('settings').onclick=()=>show($('preferences'))
  $('reset').onclick=()=>{player.reset();$('guide').close()}
  $('home').onclick=()=>title(true)
  $('start').onclick=()=>{title(false);player.setAuto(true)}
  $('manual').onclick=()=>{title(false);player.setAuto(false)}
  ui.mode=auto=>{
    body.classList.toggle('is-auto',auto)
    $('tour').setAttribute('aria-pressed',auto)
    $('tour').querySelector('span').textContent=auto?'自由飛行へ':'自動飛行へ'
  }
  $('tour').onclick=()=>{player.toggleAuto();sleep();focus($('scene'))}
  choices.forEach((button,i)=>{
    button.addEventListener('pointermove',event=>{
      if(event.pointerType==='mouse'&&(event.movementX||event.movementY))choose(i)
    })
    button.addEventListener('focus',()=>choose(i))
  })
  addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return
    if(ui.open()){
      if(e.code==='Slash'&&page===$('guide')){e.preventDefault();page.close()}
      return
    }
    if(ui.title){
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
        e.preventDefault()
        choose(selected+(['ArrowUp','ArrowLeft'].includes(e.code)?-1:1))
        focus(choices[selected])
      }else if(['Enter','Space','NumpadEnter'].includes(e.code)){
        e.preventDefault()
        if(!e.repeat)choices[selected].click()
      }else if(e.code==='Slash'){e.preventDefault();ui.help()}
      return
    }
    if(e.code==='Escape'){
      e.preventDefault()
      ui.toggleTools()
    }
    if(e.code==='Tab'){
      keyboard=true
      reveal()
      const items=[...tools.querySelectorAll('button')].filter(el=>el.offsetWidth)
      const index=items.indexOf(document.activeElement)
      e.preventDefault()
      focus(items[(index<0?(e.shiftKey?items.length-1:0):(index+(e.shiftKey?-1:1)+items.length)%items.length)])
    }
  })
  ui.bind=controller=>{player=controller;title(true)}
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
  ui.update=(p,yaw,speed,t)=>{
    const zone=nameAt(p)
    if(zone!==label)$('place').textContent=label=zone
    if(Math.round(p.y)!==alt)$('alt').textContent=alt=Math.round(p.y)
    if(checked('compass'))compass.style.transform='translateX('+(-((yaw/TAU%1+1)%1)*864)+'px)'
    sound.update(p,abs(speed),t)
  }
  return ui
}
