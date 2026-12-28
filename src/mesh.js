import * as T from 'three'
export const {sin,cos,PI,abs,hypot,pow,max,min,sqrt,atan2,floor,exp}=Math, TAU=PI*2
export const V=(...p)=>new T.Vector3(...p)
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function rand(seed=1){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
let rng=rand(70),noise=Float32Array.from({length:65536},()=>rng()*2-1)
export function n(x,y){
  const i=floor(x),j=floor(y), f=smooth(0,1,x-i),g=smooth(0,1,y-j),k=i+257*j
  return mix(mix(noise[k&65535],noise[(k+1)&65535],f),mix(noise[(k+257)&65535],noise[(k+258)&65535],f),g)
}
export function tint(col,k){
  return (min(255,(col>>16)*k)<<16)|(min(255,(col>>8&255)*k)<<8)|min(255,(col&255)*k)
}
export function blend(a,b,t){
  return (mix(a>>16,b>>16,t)<<16)|(mix(a>>8&255,b>>8&255,t)<<8)|mix(a&255,b&255,t)
}
// Material types packed into one draw: matte, limestone, slate, metal, lit glass, foliage, rock, wood, silk, light.
export class Batch{
  constructor(){this.p=[];this.c=[];this.i=[];this.n=[];this.m=[];this.root=[0,0,0,0]}
  at(x,y,z,a,fn){
    const old=this.root,[X,Y,Z,A]=old
    this.root=[X+x*cos(A)+z*sin(A),Y+y,Z+z*cos(A)-x*sin(A),A+a]
    fn();this.root=old
  }
  xyz(x,y,z){
    const [X,Y,Z,A]=this.root
    return [X+x*cos(A)+z*sin(A),Y+y,Z+z*cos(A)-x*sin(A)]
  }
  vertex(p,n,col,id=0){
    this.p.push(...p);this.n.push(...n)
    this.c.push((col>>16)/255,(col>>8&255)/255,(col&255)/255)
    this.m.push(id)
    return this.m.length-1
  }
  face(a,b,c,d,col,id=0){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
    let X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u,l=hypot(X,Y,Z)||1
    const N=[X/l,Y/l,Z/l]
    const k=this.vertex(a,N,col,id)
    this.vertex(b,N,col,id);this.vertex(c,N,col,id)
    this.i.push(k,k+1,k+2)
    if(d){this.vertex(d,N,col,id);this.i.push(k,k+2,k+3)}
  }
  quad(a,b,c,d,col,id=0){this.face(this.xyz(...a),this.xyz(...b),this.xyz(...c),d?this.xyz(...d):null,col,id)}
  box(x,y,z,w,h,d,col,id=0,angle=0){
    const s=sin(angle),c=cos(angle),X=w*.5,Y=h*.5,Z=d*.5
    const p=(a,b,l)=>this.xyz(x+a*c+l*s,y+b,z-a*s+l*c)
    const a=p(-X,-Y,Z),b=p(X,-Y,Z),e=p(-X,Y,Z),f=p(X,Y,Z),
      g=p(-X,-Y,-Z),i=p(X,-Y,-Z),j=p(-X,Y,-Z),k=p(X,Y,-Z)
    this.face(a,b,f,e,col,id);this.face(i,g,j,k,col,id);this.face(b,i,k,f,col,id);this.face(g,a,e,j,col,id)
    this.face(e,f,k,j,col,id);this.face(a,g,i,b,col,id)
  }
  // Radii are given from bottom to top.
  cyl(x,y,z,r,R,h,col,id=0,steps=12,closed=true,a=0){
    const pt=(i,d,b)=>this.xyz(x+sin(a+i*TAU/steps)*d,y+b,z+cos(a+i*TAU/steps)*d)
    const top=this.xyz(x,y+h,z),bot=this.xyz(x,y,z)
    for(let i=0;i<steps;i++){
      const u=pt(i,r,0),v=pt(i+1,r,0),w=pt(i+1,R,h),l=pt(i,R,h)
      if(!r)this.face(u,w,l,null,col,id)
      else this.face(u,v,w,R?l:null,col,id)
      if(closed&&R)this.face(l,w,top,null,col,id)
      if(closed&&r)this.face(v,u,bot,null,col,id)
    }
  }
  beam(a,b,r,col,id=0,steps=6,R=r){
    let v=V(...a),w=V(...b),u=w.clone().sub(v).normalize()
    let X=V(0,1,0)
    if(abs(u.y)>.99)X.set(1,0,0)
    let Y=X.clone().cross(u).normalize();X.crossVectors(Y,u)
    const pt=(i,p,d)=>this.xyz(...p.clone().addScaledVector(X,d*cos(i*TAU/steps)).addScaledVector(Y,d*sin(i*TAU/steps)).toArray())
    for(let i=0;i<steps;i++)this.face(pt(i,v,r),pt(i+1,v,r),pt(i+1,w,R),R?pt(i,w,R):null,col,id)
  }
  ball(x,y,z,w,h,d,col,id=0,steps=8,rows=5,random=null,jitter=.22){
    let prev
    for(let j=0;j<=rows;j++){
      let a=PI*(j/rows-.5),c=cos(a),s=sin(a),ring=[]
      for(let i=0;i<steps;i++){
        let b=(i+(j%2)*.5)*TAU/steps
        const r=1+((random&&j&&j<rows)?(random()-.5)*jitter:0)
        ring.push(this.xyz(x+w*c*sin(b)*r,y+h*s*r,z+d*c*cos(b)*r))
      }
      if(prev)for(let i=0;i<steps;i++){
        let k=(i+1)%steps
        if(j>1)this.face(prev[i],prev[k],ring[i],null,col,id)
        if(j<rows)this.face(prev[k],ring[k],ring[i],null,col,id)
      }
      prev=ring
    }
  }
  // Ring lying in the xy plane.
  ring(x,y,z,r,w,col,id=3,steps=32){
    const p=(a,R)=>[x+sin(a)*R,y+cos(a)*R,z]
    for(let j=0;j<steps;j++){
      const a=TAU*j/steps,b=TAU*(j+1)/steps
      this.quad(p(a,r),p(b,r),p(b,r+w),p(a,r+w),col,id)
    }
  }
  geometry(){
    let g=new T.BufferGeometry()
    for(let [key,data,size] of [['position',this.p,3],['normal',this.n,3],['tint',this.c,3],['kind',this.m,1]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,size))
    g.setIndex(this.i)
    this.p=[];this.c=[];this.i=[];this.n=[];this.m=[]
    return g
  }
  mesh(parent,mat){
    const m=new T.Mesh(this.geometry(),mat);parent.add(m);return m
  }
}
export const polar=(a,r)=>[sin(a)*r,cos(a)*r]
export const rnd=(r,list)=>list[floor(r()*list.length)]
