import * as T from 'three'
import {V,min,max,sqrt,hypot,sin,cos,atan2,abs,PI,TAU,mix,smooth,clamp,exp} from './mesh.js'
import {height} from './land.js'
import {makeBird} from './bird.js'
const start=V(-51,80,269),startYaw=.1875
export const angleDiff=(a,b)=>atan2(sin(b-a),cos(b-a))
const ease=(a,b,k,t)=>mix(a,b,1-exp(-k*t))
const maxRadius=y=>492*sqrt(1-clamp((y-302)/344)**2)
export function obstacles(){
  const things=[],grove=new Map()
  const key=(x,z)=>Math.floor(x/15)+Math.floor(z/15)*128
  function tree(x,y,z,h,round){
    const k=key(x,z)
    if(!grove.has(k))grove.set(k,[])
    grove.get(k).push({x,y,z,h,round})
  }
  function rock(x,z,y,w,h){
    const k=key(x,z)
    if(!grove.has(k))grove.set(k,[])
    grove.get(k).push({x,y,z,h,w})
  }
  function floorAt(x,z){
    let high=max(0,height(x,z))
    const k=key(x,z)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const trees=grove.get(k+i+j*128)
      if(!trees)continue
      for(let o of trees){
        const d=hypot(o.x-x,o.z-z)
        if(o.w){
          if(d<o.w)high=max(high,o.y+o.h*sqrt(1-(d/o.w)**2))
          continue
        }
        const rad=o.h*(o.round?.47:.31)+.7
        if(d<rad)high=max(high,o.y+o.h*(1.09-(o.round?.42:.69)*(d/rad)**2))
      }
    }
    return high
  }
  function box(x,z,y,top,w,d,a){things.push({x,z,y,top,w:w*.5,d:d*.5,c:cos(a),s:sin(a)})}
  function cylinder(x,z,y,top,r,R=r){things.push({x,z,y,top,r,R})}
  function resolve(p,margin=1.06,test=false){
    let hit=false
    for(let o of things){
      const dx=p.x-o.x,dz=p.z-o.z
      if(p.y>o.top+margin||p.y<o.y-margin||abs(dx)>100||abs(dz)>100)continue
      let X,Z,penetration
      if(o.r){
        let d=hypot(dx,dz)
        let rad=mix(o.r,o.R,clamp((p.y-o.y)/(o.top-o.y)))+margin
        if(d>=rad)continue
        penetration=rad-d;X=d?dx/d:1;Z=d?dz/d:0
      }else{
        let u=o.c*dx-o.s*dz,v=o.s*dx+o.c*dz
        let a=o.w+margin-abs(u),b=o.d+margin-abs(v)
        if(a<=0||b<=0)continue
        penetration=min(a,b)
        X=a<b?(u<0?-1:1)*o.c:(v<0?-1:1)*o.s
        Z=a<b?(u<0?1:-1)*o.s:(v<0?-1:1)*o.c
      }
      if(test)return true
      hit=true
      const up=o.top+margin-p.y,down=p.y-o.y+margin
      if(up<penetration+.1)p.y+=up+.005
      else if(down<penetration&&p.y>1+down&&o.y>0)p.y-=down+.005
      else {p.x+=X*(penetration+.003);p.z+=Z*(penetration+.003)}
    }
    return hit
  }
  return {box,cylinder,tree,rock,floorAt,resolve}
}
const path=[
  start,[-42,76,220],[-12,60,163],[39,47,127],[91,51,110],[108,67,52],[90,76,-22],[44,95,-86],[-45,112,-99],[-111,104,-41],
  [-149,83,46],[-142,74,130],[-96,87,205],[20,122,241],[127,168,149],[121,180,35],[54,160,-20],
  [-24,149,23],[-84,156,112],[-206,179,146],[-334,191,87],[-389,177,-49],[-331,156,-177],
  [-230,127,-222],[-132,119,-209],[-47,104,-194],[51,99,-156],[133,80,-71],[149,65,17],[111,48,58],[99,43,63],
  [76,21,73],[60,14,89],[35,16,115],[-15,28,126],[-75,49,107],[-108,63,70],[-150,68,89],
  [-182,84,181],[-156,92,267],[-100,85,313],[-58,82,301]
].map(v=>Array.isArray(v)?V(...v):v)
export const tourPath=new T.CatmullRomCurve3(path,true)
tourPath.arcLengthDivisions=2200
export function flight(env,solid,ui){
  const bird=makeBird(env),camera=env.camera,keys=new Set()
  let p=start.clone(),yaw=startYaw,pitch=-.079,speed=0,dy=0,bank=0,turn=0,auto=false,meters=0
  let drift=0,desiredDrift=0,drag=null,finger=null,joyX=0,joyY=0,used=false,offset=1,baseFov=50,lastHeading=yaw,time=0
  const now=V(),target=V(),cp=V(),delta=V()
  let intro=1
  const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)')
  function setAuto(value){
    if(value)reset()
    auto=value
    ui.mode(auto)
  }
  function toggleAuto(){setAuto(!auto)}
  function input(){
    if(auto)setAuto(false)
    used=true
  }
  function reset(){
    keys.clear();release()
    p.copy(start);desiredDrift=drift=speed=dy=turn=bank=meters=0;pitch=-.079;yaw=lastHeading=startYaw;offset=1
    used=false
  }
  function release(){
    drag=finger=null;joyX=joyY=0
    ui.stick.style.transform=''
    document.body.classList.remove('grabbing')
    ui.raise.classList.remove('active');ui.dive.classList.remove('active')
  }
  const actions={KeyR:reset,KeyV:ui.view,KeyT:toggleAuto,KeyH:ui.hide,KeyF:ui.full,KeyM:ui.sound,Slash:ui.help}
  const valid=['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','ShiftLeft','ShiftRight']
  addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return
    if(e.defaultPrevented||ui.open()||ui.title)return
    if(e.code==='Space'&&document.activeElement.matches('button:focus-visible'))return
    if(actions[e.code]){e.preventDefault();if(!e.repeat)actions[e.code]();return}
    if(valid.includes(e.code)){e.preventDefault();if(e.repeat&&!keys.has(e.code))return;input();keys.add(e.code)}
  })
  addEventListener('keyup',e=>keys.delete(e.code))
  addEventListener('blur',()=>{keys.clear();release()})
  const canvas=env.render.domElement
  canvas.addEventListener('pointerdown',e=>{
    if(ui.title||ui.open()||drag!==null||e.button!==0&&e.button!==2)return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
    document.body.classList.add('grabbing')
  })
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(!drag.moved&&hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
    drag.moved=true
    input()
    let gain=e.pointerType==='touch'?.0056:.004
    yaw+=(e.clientX-drag.x)*gain
    pitch=clamp(pitch-(e.clientY-drag.y)*gain,-1.33,1.29)
    drag.x=e.clientX;drag.y=e.clientY
  })
  canvas.addEventListener('pointerup',e=>{
    if(drag?.id===e.pointerId&&!drag.moved&&e.button===0)ui.toggleTools()
  })
  canvas.addEventListener('dblclick',()=>{if(!auto)pitch=-.079})
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();input()
    pitch=clamp(pitch-e.deltaY*.0009,-1.33,1.29)
  },{passive:false})
  function joystick(e){
    const rect=ui.pad.getBoundingClientRect()
    let x=(e.clientX-rect.x-rect.width*.5)/42,y=(e.clientY-rect.y-rect.height*.5)/42
    let d=max(1,hypot(x,y))
    joyX=x/d;joyY=-y/d
    ui.stick.style.transform='translate('+joyX*36+'px,'+(-joyY*36)+'px)'
  }
  ui.pad.onpointerdown=e=>{input();finger=e.pointerId;ui.pad.setPointerCapture(finger);joystick(e)}
  ui.pad.onpointermove=e=>{if(e.pointerId===finger)joystick(e)}
  for(const [btn,key] of [[ui.raise,'KeyE'],[ui.dive,'KeyQ']]){
    btn.onpointerdown=e=>{input();btn.setPointerCapture(e.pointerId);keys.add(key);btn.classList.add('active')}
    btn.onlostpointercapture=()=>{keys.delete(key);btn.classList.remove('active')}
  }
  ui.pad.onlostpointercapture=()=>{finger=null;joyX=joyY=0;ui.stick.style.transform=''}
  canvas.onlostpointercapture=()=>{drag=null;document.body.classList.remove('grabbing')}
  const held=(...codes)=>codes.some(k=>keys.has(k))?1:0
  function runTour(dt){
    const total=tourPath.getLength()
    speed=ease(speed,mix(16.5,26.5,smooth(35,144,p.y)),1.1,dt)
    meters=(meters+speed*dt)%total
    const s=meters/total
    tourPath.getPointAt(s,now)
    const ahead=tourPath.getPointAt((s+23/total)%1,target)
    const frame=tourPath.getUtoTmapping(s)*path.length
    const look=(a,b,c,d)=>smooth(a,b,frame)*(1-smooth(c,d,frame))
    const k=max(.78*look(0,2.8,7.6,9.1),.79*look(10.5,12.3,16,17.3),
       .72*look(22,24,26.4,28.6),.66*look(32.6,34,35.1,36.3))
    const toward=V(-now.x,62-now.y,-now.z).normalize()
    let dir=ahead.sub(now).normalize(),heading=atan2(dir.x,-dir.z)
    const y=heading+angleDiff(heading,atan2(toward.x,-toward.z))*k
    yaw+=clamp(angleDiff(yaw,y)*(1-exp(-dt*2.46)),-dt*.86,dt*.86)
    desiredDrift=clamp(angleDiff(yaw,heading)*.7,-.92,.92)
    let aim=mix(atan2(dir.y,hypot(dir.x,dir.z)),atan2(60-now.y,hypot(now.x,now.z)),k)
    aim-=look(7.9,9.2,10,11.4)*.11
    aim+=look(18.4,19.8,21.4,22.5)*.059
    pitch=ease(pitch,clamp(aim,-.91,.42),2.1,dt)
    dy=ease(dy,(now.y-p.y)/max(dt,.001),3,dt)
    p.copy(now);p.y=max(p.y,solid.floorAt(p.x,p.z)+3.2)
    solid.resolve(p)
  }
  function steer(dt){
    let throttle=clamp(held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+joyY,-1,1)
    let rise=held('Space','KeyE')-held('ShiftLeft','ShiftRight','KeyQ')
    let yawSpeed=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+joyX
    speed=ease(speed,throttle*(throttle>0?32:16),throttle?2.85:3.8,dt)
    if(abs(speed)<.01)speed=0
    dy=ease(dy,23*rise,4.35,dt)
    turn=ease(turn,yawSpeed*1.45,7.3,dt)
    yaw+=turn*dt
    const h=clamp(pitch+.079,-1.29,1.27)
    let step=dt*speed*cos(h),x=sin(yaw)*step,z=-cos(yaw)*step
    let sub=max(1,Math.ceil(dt*max(abs(speed),abs(dy))/.48))
    for(let j=0;j<sub;j++){
      p.x+=x/sub;p.z+=z/sub
      p.y=clamp(p.y+(dy+speed*sin(h))*dt/sub,1.76,615)
      let r=hypot(p.x,p.z),limit=maxRadius(p.y)
      if(r>limit){p.x*=limit/r;p.z*=limit/r}
      let floor=solid.floorAt(p.x,p.z)+1.72
      if(floor+24>p.y&&abs(speed)>2){
        for(let t of [.09,.18,.3])floor=max(floor,solid.floorAt(p.x+x*t/dt,p.z+z*t/dt)+1.72-abs(speed)*t*1.31)
      }
      p.y=max(floor,p.y)
      if(solid.resolve(p)&&throttle>0&&rise>=0&&h>-.25){
        p.y+=dt*10/sub;solid.resolve(p)
      }
    }
  }
  function tick(dt){
    if(ui.open()){keys.clear();release();dt=0}
    const first=ui.first&&!ui.title
    time+=dt
    if(!ui.title&&!ui.open()){if(auto)runTour(dt);else steer(dt)}
    let angular=angleDiff(lastHeading,yaw)/max(.01,dt)
    bank=ease(bank,clamp(-angular*.38,-.63,.63),5.1,dt)
    lastHeading=yaw
    const aspect=camera.aspect
    baseFov=50+clamp((1.17-aspect)*42,0,27)
    camera.fov=ease(camera.fov,baseFov+abs(speed)*.17,5,dt)
    if(!used&&speed===0)camera.fov=baseFov
    // Use the same live view behind the title, then ease the lens back to the bird.
    const portrait=aspect<=1
    intro=ui.title ? 1 : reducedMotion.matches ? 0 : max(0,intro-dt/1.45)
    const amount=smooth(0,1,intro)
    const sway=reducedMotion.matches?0:.008*sin(time*.29)
    camera.fov=mix(camera.fov,portrait?79:47.7,amount)
    if(amount>0){
      const dx=portrait?0:-.168+sway
      camera.setViewOffset(aspect,1,dx*aspect*amount,portrait ? .055*amount : 0,aspect,1)
    }else if(camera.view?.enabled)camera.clearViewOffset()
    camera.updateProjectionMatrix()
    camera.rotation.set(pitch+.0025*sin(time*1.3),-yaw,bank*.137,'YXZ')
    const length=(first?.38:6.9+abs(speed)*.018)*max(1,.96/aspect)
    const elev=(first?.022:.489*Math.tan(camera.fov*PI/360))*length
    delta.set(0,elev,length).applyQuaternion(camera.quaternion)
    let allowed=1
    if(!first)for(let i=1;i<=7;i++){
      cp.copy(p).addScaledVector(delta,i/7)
      if(cp.y<solid.floorAt(cp.x,cp.z)+.68||solid.resolve(cp,.41,true)){allowed=(i-1)/7;break}
    }
    offset=min(allowed,ease(offset,allowed,7.2,dt))
    camera.position.copy(p).addScaledVector(delta,first?0:offset)
    camera.position.y+=.052*sin(time*1.74)
    camera.updateMatrixWorld()
    bird.root.visible=!first&&offset>.33
    bird.root.scale.setScalar(.834*offset)
    bird.root.position.copy(p)
    bird.root.position.y+=.052*sin(time*1.74)+.028*cos(time*3.01)
    drift=ease(drift,auto?desiredDrift:0,3.5,dt)
    bird.root.rotation.set(pitch+.185+.005*dy+.021*sin(time*1.8),-yaw-drift,bank+.036*sin(time*1.41),'YXZ')
    bird.fly(time,dt,speed,dy,bank)
    ui.update(p,yaw,speed,time,auto)
    return time
  }
  return {tick,reset,setAuto,toggleAuto}
}
