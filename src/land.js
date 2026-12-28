import * as T from 'three'
import {Batch,rand,n,tint,blend,sin,cos,atan2,sqrt,pow,PI,TAU,smooth,clamp,min,max,mix,abs,hypot,V,rnd} from './mesh.js'
export const gate=[27,45], span=154, angle=.645
export const route=(x,z)=>[(x-gate[0])*cos(angle)-(z-gate[1])*sin(angle),(z-gate[1])*cos(angle)+(x-gate[0])*sin(angle)]
export function height(x,z){
 let r=hypot(x,z), river=abs(x+52*sin(z*.022+2.39)+34)-50-19*n(x*.011,z*.012)
 let coast=r-103+n(x*.014,z*.014)*39+n(z*.032+8,x*.032)*12
 let d=min(coast,river+smooth(308,440,abs(z))*142)
 let g=n(x*.06,z*.06),h=n(x*.015+27,z*.015+7),m=n(x*.031,z*.031)
 let rise=smooth(82,454,r)
 let v=-12+smooth(-18,37,d)*(22+10*h)+rise*(34+30*h+13*m)*smooth(-24,88,d)
 v+=smooth(-21,11,d)*(6*m+g*2.3+n(x*.19,z*.19)*.8)
 v+=smooth(308,462,r)*(7+22*abs(n(z*.014,x*.014))+25*m+9*g)
 v*=1-smooth(457,496,r)
 v-=smooth(480,502,r)*14
 let island=hypot(x*.96,z*1.02)+smooth(46,67,r)*(5*m+2.1*g+7*n(z*.072,x*.087))
 if(r<99)v=max(v,30.5-smooth(50,73,island)*44+smooth(48,61,island)*(1.7*g+3.4*h+1.9*m))
 const [s,t]=route(x,z)
 if(t>110&&t<239){
   v=mix(v,29.9-.14*max(0,t-span)+min(0,t-span)*2.4,(1-smooth(5,27,abs(s)))*smooth(115,151,t)*(1-smooth(187,237,t)))
 }
 if(r<52)v+=8*(1-smooth(23,36,hypot(x+4,z+4)))
 if(x<0&&z>0&&r<94){
   const across=abs(x*.362+z*.932)
   const channel=30.4-42*smooth(54,74,r)
   v=mix(v,min(v,channel),(1-smooth(7,14,across))*(1-smooth(78,94,r)))
 }
 return v
}
const waterway=(x,z)=>x<0&&z>0&&abs(x*.362+z*.932)<12
export function terrain(env,solid){
 let field=new Batch(),random=rand(867),steps=440,dx=1008/steps
 for(let j=0;j<=steps;j++)for(let i=0;i<=steps;i++){
   let x=(i-steps*.5)*dx+random()*.8,z=(j-steps*.5)*dx+random()*.8
   let y=height(x,z),r=hypot(x,z)
   const X=height(x-1,z)-height(x+1,z),Z=height(x,z-1)-height(x,z+1)
   const L=hypot(X,2,Z)
   let c=blend(0x466846,0xabb155,clamp(.45+.39*n(x*.04,z*.04)+.33*n(x*.017,z*.017)))
   c=blend(c,0x777372,1-smooth(.95,.44,2/L))
   c=blend(c,0xb3a77f,1-smooth(.55,4.,y))
   if(r<51)c=0x918976
   let [s,t]=route(x,z)
   if(t>148&&t<271&&abs(s-3*sin(t*.07))<4)c=0xb5a375
   let k=field.vertex([x,y,z],[X/L,2/L,Z/L],tint(c,.93+.14*random()),6)
   if(i*j&&r<=502)field.i.push(k,k-steps-1,k-1,k-1,k-steps-1,k-steps-2)
 }
 field.mesh(env.scene,env.land)
 const rocks=new Batch()
 // Layered outcrops break up the edge of the island.
 for(let j=0;j<920;j++){
   const a=random()*TAU,r=j<390?55+random()*19:90+random()*383
   const x=sin(a)*r,z=cos(a)*r,y=height(x,z)
   if(y< -5||abs(route(x,z)[0])<8&&route(x,z)[1]>0||r>100&&y<3&&random()<.7)continue
   let w=1.5+random()*5.5,h=(.5+random()*1.6)*w
   if(r<80&&waterway(x,z))continue
   solid.rock(x,z,y-1,w*1.1,h*1.12)
   rocks.ball(x,y-1.2,z,w,h,w*(.6+random()*.47),tint(rnd(random,[0x847971,0x636364,0x827f73,0x64605b]),.88+random()*.25),6,6,4,random,.55)
   if(random()<.62)rocks.ball(x,y-1.1+h*.75,z,w*.73,h*.31,w*.68,tint(0x697a3b,.77+.5*random()),6,6,3,random,.45)
 }
 rocks.mesh(env.scene,env.land)
}
function spruce(r){
 let b=new Batch()
 b.cyl(0,0,0,.024,.008,.88,0x9b7660,7,5,false)
 let s=.17+r()*.085
 for(let i=0;i<6;i++){
   let y=.165+i*.121,h=.32*(1-i*.06),w=s*(1-i*.125)
   const sides=8,colors=[0xa8b5b5,0xcad5ce,0xe0e8d5,0xeaf0dd,0xf8ffe4,0xffffed]
   const low=[],mid=[]
   let offset=r()*TAU
   for(let j=0;j<sides;j++){
     let a=offset+j*TAU/sides,dist=w*(.65+r()*.42),drop=(j%2?.01:.045)*r()
     low.push([sin(a)*dist,y-drop,cos(a)*dist])
     mid.push([sin(a)*w*.48,y+h*(.3+r()*.24),cos(a)*w*.48])
   }
   for(let j=0;j<sides;j++){
     let k=(j+1)%sides,col=tint(colors[i],.82+r()*.23)
     b.face(low[j],low[k],mid[k],mid[j],col,5)
     b.face(mid[j],mid[k],[0,y+h,0],null,col,5)
     if(i<4&&j%2)b.face(low[j],low[k],[low[j][0]*.66,y-.06,low[k][2]*.78],null,col,5)
   }
 }
 return b.geometry()
}
function oak(r){
 const b=new Batch()
 b.cyl(0,0,0,.041,.023,.57,0x997059,7,6,false)
 for(let i=0;i<6;i++){
   let a=i*2.4,y=.52+.12*r()+i*.038,d=(i<5?.19:.02)
   let x=d*sin(a),z=d*cos(a)
   if(i<5)b.beam([0,.27,0],[x,y,z],.018,0xb08253,7,4,.01)
   let w=i===5?.255:.17+r()*.105
   b.ball(x,y,z,w,w*(.93+r()*.36),w,tint(0xffffe6,.76+i*.045),5,6,4,r,.47)
 }
 return b.geometry()
}
export function forest(env,collision){
 const r=rand(657),groups=Array.from({length:7},()=>[])
 function place(x,y,z,h,i,col){
   groups[i].push([x,y,z,h,col])
   if(h>5.5)collision.tree(x,y,z,h,i>3)
 }
 for(let i=0;i<17700;i++){
   let a=r()*TAU,dist=sqrt(r())*482
   let x=sin(a)*dist,z=cos(a)*dist,y=height(x,z)-.56
   if(y<.25 || dist<65)continue
   const [s,t]=route(x,z)
   if(t>0&&t<252&&abs(s)<8||hypot(x+143,z-56)<36||hypot(x-156,z+92)<33||hypot(x+168,z+174)<18)continue
   if(n(x*.027,z*.027)<-.59&&r()<.84)continue
   let spruce=r()<.65+dist*.00043+n(x*.031,z*.031)*.15
   const autumn=n(x*.019+22,z*.019)
   let c=spruce?rnd(r,[0x326257,0x436c56,0x315952,0x315452,0x587550,0x394e3d,0x356351,0x406b5f]):
     autumn>.18?rnd(r,[0xde7130,0xd89532,0xffb638,0xc0592b,0xc54324]):rnd(r,[0x838839,0x8b9f43,0x5d8239,0x789535,0xa29335,0xb1a646])
   let h=(spruce?8+pow(r(),1.3)*19:6+r()*12)*(.72+smooth(0,11,y)*.31)
   let k=(r()*(spruce?4:3)|0)+(spruce?0:4)
   place(x,y,z,h,k,tint(c,.81+r()*.33))
 }
 for(let i=0;i<365;i++){
   const a=r()*TAU,d=50+r()*21
   let x=sin(a)*d,z=cos(a)*d,y=height(x,z)
   if(waterway(x,z)||y<-.1||abs(route(x,z)[0])<18&&z>26||d<56)continue
   let sp=r()<.58
   place(x,y-1,z,3+r()*(sp?12:8),sp?1:5,rnd(r,sp?[0x305847,0x567346,0x426141]:[0x8b9d3f,0xe59124,0xb96127,0x879836]))
 }
 let obj=new T.Object3D(),color=new T.Color()
 groups.forEach((items,i)=>{
   let g=i<4?spruce(r):oak(r)
   // Small spatial batches let the camera cull trees behind it in both passes.
   const cells=new Map()
   for(let [x,y,z,h,c] of items){
     const id=Math.floor(x/168)+Math.floor(z/168)*12
     if(!cells.has(id))cells.set(id,[])
     obj.position.set(x,y,z)
     obj.scale.set(h,h*(.9+r()*.17),h)
     obj.rotation.set((r()-.5)*.13,r()*TAU,(r()-.5)*.14)
     obj.updateMatrix()
     cells.get(id).push([obj.matrix.clone(),c])
   }
   for(let cell of cells.values()){
     const mesh=new T.InstancedMesh(g,env.land,cell.length)
     cell.forEach(([matrix,c],j)=>{
       mesh.setMatrixAt(j,matrix)
       mesh.setColorAt(j,color.setHex(c,T.LinearSRGBColorSpace))
     })
     env.scene.add(mesh)
   }
 })
}
