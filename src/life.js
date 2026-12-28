import * as T from 'three'
import {TAU,PI,sin,cos,V,rand,smooth,clamp,hypot} from './mesh.js'
export function animateWorld(env){
 const r=rand(1190)
 const dust=new T.BufferGeometry()
 const arr=Float32Array.from({length:2200*3},()=>r()*114-57)
 dust.setAttribute('position',new T.BufferAttribute(arr,3))
 const gold=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:env.uniforms,
   vertexShader:`
   uniform float time;
   varying float alpha;
   void main(){
    vec3 p=position+vec3(time*.83,.39*time+sin(time+position.z),cos(time+position.x));
    vec3 delta=mod(p-cameraPosition+57.,114.)-57.;
    float d=length(delta);
    alpha=(1.-smoothstep(19.,55.,d))*(.58+.38*sin(position.y*2.+time*1.83));
    gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+delta,1.);
    gl_PointSize=clamp(104./max(d,1.),2.,15.);
   }`,
   fragmentShader:`
   varying float alpha;
   void main(){
    float q=length(gl_PointCoord-.5);
    gl_FragColor=vec4(1.,.85,.48,alpha*(.69*exp(-q*q*14.)+.65*exp(-q*q*96.)));
   }`})
 const po=new T.Points(dust,gold)
 po.frustumCulled=false;env.scene.add(po)
 const flockGeom=new T.BufferGeometry()
 let pos=new T.Float32BufferAttribute(new Float32Array(24*18*3),3)
 flockGeom.setAttribute('position',pos)
 const flock=new T.Mesh(flockGeom,new T.MeshBasicMaterial({color:0x273133,side:T.DoubleSide}))
 flock.frustumCulled=false;env.scene.add(flock)
 const groups=Array.from({length:24},(_,i)=>[i<10?81:i<16?173:61,(r()-.5)*.51,(r()-.5)*15,.9+r()*.69,r()*100])
 return t=>{
   let k=0
   groups.forEach(([radius,delta,h,s,seed],i)=>{
     let a=(i<10?-1.46:i<16?1:2.5)+t*8/radius+delta
     let angle=a+.5*PI,X=sin(a)*(radius+h*.85),Z=cos(a)*(radius+h*.85),Y=(i<10?82:i<16?91:105)+h+4*sin(a*2.3)
     let flap=.14+.37*sin(t*7.12+seed)*smooth(.25,.8,sin(t*.87+seed))
     function p(x,y,z){pos.setXYZ(k++,X+s*(x*cos(angle)+z*sin(angle)),Y+y*s,Z+s*(z*cos(angle)-x*sin(angle)))}
     for(let sign of [-1,1]){
       p(0,0,.47);p(0,0,-.34);p(.62*sign,.17+flap,-.21)
       p(0,0,-.34);p(sign*.62,.17+flap,.17);p(sign*.62,.17+flap,-.21)
       p(sign*.62,.17+flap,.17);p(.62*sign,.17+flap,-.21);p(1.33*sign,flap*1.83,-.41)
     }
   })
   pos.needsUpdate=true
 }
}
// Quiet, non-musical soundscape. The noise source is only started by a user gesture.
export function ambience(el){
 let context,amp,wind,filter,enabled=false,next=0
 function setup(){
   context=new AudioContext()
   let c=context
   amp=c.createGain();amp.gain.value=0;amp.connect(c.destination)
   const buf=c.createBuffer(1,c.sampleRate*6,c.sampleRate),samples=buf.getChannelData(0)
   for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1
   let air=c.createBufferSource();air.buffer=buf;air.loop=true
   wind=c.createGain();wind.gain.value=.26
   filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=480;filter.Q.value=-3
   air.connect(filter);filter.connect(wind);wind.connect(amp);air.start()
 }
 function switchSound(){
   if(!context)setup()
   enabled=!enabled
   el.setAttribute('aria-pressed',enabled)
   if(enabled)context.resume()
   amp.gain.setTargetAtTime(enabled?.48:0,context.currentTime,.11)
 }
 function update(p,speed,t){
   if(!enabled||!context)return
   const c=context,k=c.currentTime
   filter.frequency.setTargetAtTime(410+speed*21+65*sin(t)+640*(1-smooth(1,18,p.y)),k,.4)
   wind.gain.setTargetAtTime(.16+.006*speed+.024*sin(t*.7),k,.3)
   if(k>next){
     next=k+3+Math.random()*6
     let seed=1740+Math.random()*900
     for(let j=0;j<2+Math.random()*3;j++){
       const at=k+j*.163
       let chirp=c.createOscillator(),g=c.createGain()
       chirp.frequency.setValueAtTime(seed*.7,at)
       chirp.frequency.exponentialRampToValueAtTime(seed*(1.14+.13*Math.random()),at+.058)
       chirp.frequency.exponentialRampToValueAtTime(seed*.82,at+.134)
       g.gain.setValueAtTime(.00001,at);g.gain.exponentialRampToValueAtTime(.011,at+.024);g.gain.exponentialRampToValueAtTime(.00001,at+.15)
       chirp.connect(g);g.connect(amp);chirp.start(at);chirp.stop(at+.168)
     }
   }
 }
 document.addEventListener('visibilitychange',()=>{if(context&&enabled){if(document.hidden)context.suspend();else context.resume()}})
 return {switchSound,update}
}
