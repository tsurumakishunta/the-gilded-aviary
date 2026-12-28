import * as T from 'three'
import {Batch,rand,tint,PI,TAU,sin,cos,abs,smooth,mix,clamp} from './mesh.js'
const ivory=0xfff8e4,cream=0xe1ccb0,blue=0x1a3147,navy=0x112238,gold=0xf7ad32
// The silhouette is built from overlapping, cambered flight feathers. +z is aft.
function feather(b,x,y,z,u,v,w,width,col,pattern,bend=0){
  const L=Math.hypot(u-x,w-z)
  const dx=(w-z)/L*width,dz=-(u-x)/L*width
  const edge=(t,i)=>{
    const size=(.36+.67*sin(t*PI*.82))*(1-smooth(.76,1.04,t))
    const f=i*size+bend*sin(t*PI)
    return [mix(x,u,t)+dx*f,mix(y,v,t)+width*(.28*sin(PI*t)-i*i*.29-i*.12),mix(z,w,t)+dz*f]
  }
  let prev=0
  for(let t of [.18,.49,.62,.67,.82,.95,1]){
    let base=pattern&&t>.67?(t<.95?blue:navy):pattern&&t===.67?gold:col
    for(let i=-1;i<1;i++)b.quad(edge(prev,i),edge(prev,i+1),edge(t,i+1),edge(t,i),i<0?base:tint(base,.93),10)
    prev=t
  }
}
function wingMesh(){
  let b=new Batch(),rnd=rand(12)
  // Broad secondaries merge into the mantle.
  for(let i=0;i<10;i++){
    let t=i/9,x=.073+t*.76
    feather(b,x,.048+t*.05,-.198-.176*t,x+.08*t,.008+.065*t,.51-t*.11+.064*sin(t*PI),.083,tint(ivory,.77+.15*rnd()),i<2)
  }
  // The longest primaries have split, upturned tips.
  for(let i=0;i<10;i++){
    let t=i/9
    feather(b,.74+.25*t,.095+t*.027,-.247-.083*t, .88+.895*sin(t*1.45),
       .06+.114*t*t,.42+.086*sin(PI*t)-.55*pow2(t),.081+.019*t,tint(ivory,.9+rnd()*.1),true,-.34)
  }
  for(let i=0;i<16;i++){
    let t=i/15
    feather(b,.072+.93*t,.135+t*.041,-.279-.123*t,.142+t*1.19,.096+.04*t,
      .265-.318*t*t,.101,tint(ivory,.86+rnd()*.085),false,.16)
  }
  for(let i=0;i<13;i++){
    let t=i/12
    feather(b,.072+.878*t,.125+t*.041,-.305-.138*t+.018*cos(t*TAU),
      .182+t*.98,.181+t*.018,.082-.251*t*t,.111,tint(ivory,.95+.046*rnd()),false,.04)
  }
  // Round leading edge, shaped from the shoulder out to the wrist.
  let p=t=>[.094+t*1.014,.123+t*.061+.033*sin(t*PI),-.235-.15*t-.033*sin(t*PI)]
  for(let j=0;j<12;j++){
    const a=j/12,c=(j+1)/12
    b.beam(p(a),p(c),.097-.06*a,ivory,10,9,.097-.06*c)
  }
  return b.geometry()
}
const pow2=t=>t*t
// [frame, humerus, wrist bend, sweep, twist]. Blocking at 30 fps,
// then periodic cubic interpolation. Root motion comes from the flight model.
export const AN_Wingbeat=[[0,.67,-.18,.07,.21],[3,.49,.22,.035,-.12],[7,-.18,.17,-.066,-.21],[10,-.44,-.12,-.017,-.055],[13,-.24,-.53,.25,.22],[17,.48,-.67,.23,.33],[20,.67,-.18,.07,.21]]
export function pose(phase){
  const t=(phase%1+1)%1*20
  let j=0
  while(AN_Wingbeat[j+1][0]<t)j++
  let [p,a,b,q]=[j+5,j,j+1,j+2].map(i=>AN_Wingbeat[i%6])
  let s=(t-a[0])/(AN_Wingbeat[j+1][0]-a[0]),u=1-s
  return [1,2,3,4].map(k=>u*u*(1+2*s)*a[k]+s*s*(3-2*s)*b[k]+.5*s*u*(u*(b[k]-p[k])-s*(q[k]-a[k])))
}
export function makeBird(env){
  let root=new T.Group()
  root.name='AN_Soar'
  env.scene.add(root)
  const body=new Batch()
  body.ball(0,0,0,.174,.178,.543,cream,10,18,11)
  body.ball(0,.051,.05,.171,.161,.46,ivory,10,18,10)
  body.ball(0,.168,-.404,.151,.167,.232,ivory,10,17,11)
  body.beam([0,.149,-.56],[0,.124,-.742],.076,gold,10,9,.007)
  for(let s of [-1,1]){
    body.ball(.135*s,.19,-.469,.029,.032,.046,navy,10,8,6)
    body.beam([.093*s,.196,-.307],[.059*s,.176,.097],.059,ivory,10,7,.032)
    body.beam([.064*s,.267,-.395],[.137*s,.242,-.147],.027,cream,10,5,.003)
  }
  for(let i=-5;i<=5;i++){
    let f=abs(i/5)
    feather(body,.014*i,.072-f*.021,.247,i*.055,-.129-f*.034,.78+pow2(f)*.335,.052,ivory,true)
    feather(body,.015*i,.185-f*.023,.051,i*.032,.024-f*.046,.58,.049,ivory,false)
  }
  // The small gold and lapis clasp sits above the base of the tail.
  for(let j=0;j<2;j++){
    let z=.03+j*.064,y=.229-j*.007
    body.quad([0,y,-.139+z],[.111,y-.021,z],[0,y-.015,z+.219],[-.111,y-.021,z],j?gold:blue,10)
  }
  body.ball(0,.237,.11,.054,.021,.081,0x27597b,10,9,5)
  body.mesh(root,env.wing)
  let wings=[1,-1].map(side=>{
    let geometry=wingMesh(),mesh=new T.Mesh(geometry,env.wing)
    mesh.scale.x=side;root.add(mesh)
    const pos=geometry.attributes.position,base=pos.array.slice()
    return (lift,flex,pull,twist)=>{
      let a=cos(lift),b=sin(lift),c=cos(lift+flex),d=sin(lift+flex)
      for(let i=0;i<base.length;i+=3){
        let x=base[i],y=base[i+1],z=base[i+2]
        let end=Math.max(0,x-.79),mid=x-end
        let t=smooth(.08,1.63,x)
        let Z=z+pull*t*t
        y+=twist*t*(z+.33)
        pos.array[i]=a*mid+c*end-y*(b+(d-b)*t)-pull*t*.31
        pos.array[i+1]=b*mid+d*end+y*(a+(c-a)*t)
        pos.array[i+2]=Z
      }
      pos.needsUpdate=true
      geometry.computeVertexNormals()
    }
  })
  let phase=0,strength=.14
  function fly(time,dt,speed,rise,roll){
    phase+=dt*(1.46+.38*clamp(rise*.055))
    const force=smooth(0,9,rise)
    let beat=phase%7.5
    strength=mix(strength,Math.max(force,.115+smooth(3.72,4.56,beat)*(1-smooth(5.64,6.51,beat))*(speed<2?.51:.68)),1-Math.exp(-6.8*dt))
    let [a,c,d,e]=pose(phase)
    let lift=mix(.16+.037*sin(time*2.2),a,strength)
    let flex=mix(-.165+.035*sin(time*1.8),c,strength)
    wings[0](lift+roll*.044,flex,d*strength,e*strength)
    wings[1](lift-roll*.044,flex,d*strength,e*strength)
  }
  return {root,fly}
}
