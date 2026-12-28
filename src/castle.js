import * as T from 'three'
import {Batch,V,rand,sin,cos,PI,TAU,polar,hypot,atan2,tint,mix,max,min,rnd} from './mesh.js'
import {gate,span,angle,height} from './land.js'
const pale=0xffedc7,sand=0xddc9aa,shade=0x978473,trim=0xe8d8b9,edge=0x817164,deep=0x272535
const slate=0x285473,lead=0x1b3747,brass=0xedaf42,red=0xaf2233,rope=0x93522d
function gothic(b,x,y,z,w,h,col,id=0){
 const v=w*.5,t=y+h-w*.69
 b.quad([x-v,y,z],[x+v,y,z],[x+v,t,z],[x-v,t,z],col,id)
 for(let s of [-1,1]){
   let px=x+s*v,py=t
   for(let j=1;j<=4;j++){
     let a=j*PI/12,X=x+s*v*(cos(a)*2-1),Y=t+w*.69*sin(a)/sin(PI/3)
     b.quad([x,t,z],[px,py,z],[X,Y,z],null,col,id)
     px=X;py=Y
   }
 }
}
function lancet(b,x,y,z,w,h,lit,rich=false){
 if(rich)gothic(b,x,y-.11,z,w+.55,h+.6,trim)
 gothic(b,x,y,z+.035,w+.13,h+.17,deep)
 if(w>1.1){
   gothic(b,x,y+.11,z+.072,w*.73,h-.27,lit?0xffbb52:0x354052,lit?4:0)
   b.box(x,y+h*.4,z+.125,.09,h*.81,.13,edge)
   b.box(x,y+h*.57,z+.125,w*.83,.12,.13,edge)
 }
 b.box(x,y-.12,z+.12,w+.56,.23,.49,rich?pale:sand)
}
function banner(b,x,y,z,w,h){
 b.box(x,y,z,w*1.35,.22,.23,brass,3)
 b.quad([x-w*.5,y,z],[x+w*.5,y,z],[x+w*.5,y-h*.8,z],[x-w*.5,y-h*.8,z],red,8)
 b.quad([x-w*.5,y-h*.8,z],[x+w*.5,y-h*.8,z],[x,y-h,z],null,red,8)
 for(let s of [-1,1]){
   b.box(x+s*w*.42,y-h*.4,z+.045,.085,h*.8,.055,brass,3)
   b.beam([x,y-h*.42,z+.1],[x+w*.235*s,y-h*.3,z+.1],.13,brass,3,4,.05)
   b.beam([x,y-h*.55,z+.1],[x+w*.22*s,y-h*.43,z+.1],.1,brass,3,4,.04)
 }
 b.quad([x,y-h*.22,z+.08],[x+w*.12,y-h*.4,z+.08],[x,y-h*.66,z+.08],[x-w*.12,y-h*.4,z+.08],brass,3)
}
function rose(b,x,y,z,r){
 for(let i=0;i<24;i++){
   const a=i*TAU/24,A=(i+1)*TAU/24
   b.quad([x,y,z],[x+r*sin(a),y+r*cos(a),z],[x+r*sin(A),y+r*cos(A),z],null,0x223747)
 }
 b.ring(x,y,z+.14,r-.5,.75,pale,0)
 b.ring(x,y,z+.2,r-.64,.16,brass)
 for(let i=0;i<10;i++){
   let a=i*TAU/10
   let X=x+r*.625*sin(a),Y=y+r*.625*cos(a)
   b.ring(X,Y,z+.19,.12*r,.062*r,brass,3,10)
   b.beam([x,y,z+.085],[x+r*.91*sin(a+.314),y+r*.91*cos(a+.314),z+.085],.103,pale,0,5)
   b.beam([x,y,z+.12],[X,Y,z+.12],.105,0xffbf49,4,5)
 }
 b.ring(x,y,z+.24,r*.255,.24,brass)
 b.ball(x,y,z+.26,r*.15,r*.15,.32,0xffcc67,4)
}
export function castle(env,solid){
 const b=new Batch(),r=rand(752),flags=[]
 const pole=(x,y,z,h,w)=>{
   b.cyl(x,y,z,.12,.069,h,brass,3,7)
   b.ball(x,y+h,z,.24,.39,.24,brass,3)
   flags.push([...b.xyz(x,y+h-.3,z),w])
 }
 function pinnacle(x,y,z,size){
   b.cyl(x,y,z,.31*size,.29*size,1.68*size,brass,3,8)
   b.ball(x,y+size*.9,z,size*.6,size*.55,size*.6,brass,3)
   b.cyl(x,y+size*1.67,z,.3*size,0,2.6*size,brass,3,8)
 }
 function cap(x,y,z,R,H,roof,detail=1){
   let profile=[[1.05,0],[1.06,.033],[.84,.108],[.63,.262],[.34,.56],[.135,.838],[.105,.9],[.07,.948],[.027,1]]
   const count=detail?16:10
   for(let i=1;i<profile.length;i++){
     let [w,h]=profile[i-1],[W,L]=profile[i]
     b.cyl(x,y+h*H,z,R*w,R*W,(L-h)*H,i===1?lead:roof,2,count,false)
     if(detail&&[2,4,6].includes(i)){
       b.cyl(x,y+h*H,z,R*w+.11,R*w+.09,.17,i===2?brass:0x529099,i===2?3:2,count,false)
     }
   }
   if(detail){
     for(let j=0;j<8;j++){
       let a=TAU*j/8
       for(let k=2;k<profile.length-1;k++){
         let [w,h]=profile[k],[W,L]=profile[k+1]
         b.beam([x+sin(a)*R*w,y+h*H,z+cos(a)*R*w],[x+sin(a)*R*W,y+L*H,z+cos(a)*R*W],.073,0x60949a,3,4)
       }
     }
     for(let j=0;j<4&&R>5;j++){
       b.at(x,y,z,j*PI*.5+.31,()=>{
         b.box(0,H*.176,R*.738,1.74,2.1,1.69,sand,1)
         lancet(b,0,H*.176-.87,R*.738+.86,.82,1.6,true)
         b.cyl(0,H*.176+1.05,R*.738,1.69,0,2.65,roof,2,4,true,PI*.25)
       })
     }
   }
   pinnacle(x,y+H,z,R*.088+.33)
 }
 function tower(x,z,start,top,R,H=0,style=0,flag=0){
   const h=top-start,steps=R>7?24:16,wall=tint(sand,.92+r()*.16)
   const c=(a,w,W,d,col,id=0)=>b.cyl(x,a,z,w,W,d,col,id,steps,true)
   c(start,R*1.12,R,h*.26,wall,1);c(start+h*.26,R,R,h*.74,wall,1)
   c(start+h*.25,R+.26,R+.26,.58,trim)
   c(top-2.25,R,R+.73,1.12,shade,1)
   c(top-1.67,R+.66,R+.86,.35,trim)
   c(top-1.09,R+.72,R+.72,1.23,wall,1)
   c(top,R+.89,R+.9,.32,pale)
   solid.cylinder(x,z,start,top+(H?.4:2.16),R+.68)
   let levels=max(1,Math.round(h/10)),slots=R>=6?10:7
   for(let j=0;j<levels;j++){
     let y=top-(j+1)*(h/levels)+1.15
     if(j===levels-1&&h<17)continue
     if(j===1||j===levels-2&&style>0)c(y-.82,R+.16,R+.18,.35,trim)
     for(let k=0;k<slots;k++){
       if(j!==0&&(k+j)%2===0)continue
       let a=k*TAU/slots+.14
       b.at(x,0,z,a,()=>{
         const w=j===0?min(1.76,R*.31):.76
         const l=min(j===0?5.2:3.65,(h/levels)*.52)
         lancet(b,0,y,R+.009,w,l,(r()<.34||style===2&&j===0),j===0)
       })
     }
   }
   for(let i=0;i<steps;i++){
     b.at(x,0,z,(i+.5)*TAU/steps,()=>{
       b.box(0,top-2.22,R+.37,.61,1.6,.82,trim)
       if(!H){
         b.box(0,top+1.06,R+.1,R*PI/steps*1.04,1.52,1.31,wall,1)
         b.box(0,top+1.89,R+.1,R*PI/steps*1.13,.27,1.42,pale)
       }
       if(style&&i%6===0){
          b.box(0,start+h*.45,R+.04,.82,h*.86,.92,trim,1)
          b.cyl(0,top-4.6,R+.04,.62,0,2.42,trim,0,6)
       }
     })
   }
   if(H){
     cap(x,top+.29,z,R+1.15,H,rnd(r,[slate,0x254762,0x31647b,0x204664]))
     solid.cylinder(x,z,top,top+H,R+1.42,.09)
     if(style===2)for(let j=0;j<5;j++){
       let a=j*TAU/5
       let X=x+(R+.22)*sin(a),Z=z+(R+.22)*cos(a)
       b.cyl(X,top-11,Z,.22,1.86,3,edge,1,10)
       b.cyl(X,top-8,Z,1.8,1.8,12,trim,1,10)
       b.cyl(X,top+3,Z,1.8,2.18,1,pale,1,10)
       cap(X,top+4,Z,2.3,10,slate,0)
     }
   }
   if(flag)pole(x,top+H+1,z,flag*.65+2,flag)
 }
 function hall(x,z,y,w,d,h,H,rotation,cathedral=false){
   let roof=rnd(r,[slate,0x386076,0x2c5974])
   solid.box(x,z,y,y+h+H*.25,w,d,rotation)
   solid.box(x,z,y+h,y+h+H*.66,w*.74,d+1,rotation)
   solid.box(x,z,y+h,y+h+H+.31,w*.35,d+1,rotation)
   b.at(x,y,z,rotation,()=>{
     b.box(0,h*.5,0,w,h,d,tint(sand,r()*.11+.94),1)
     b.box(0,h-.6,0,w+.84,1.26,d+.84,trim,1)
     b.box(0,h+.1,0,w+1.42,.46,d+1.42,lead)
     for(let s of [1,-1]){
       const X=s*(w*.5+1),Z=d*.5+.76
       b.quad([X,h,-Z],[X,h,Z],[0,h+H,Z],[0,h+H,-Z],roof,2)
       b.quad([-w*.5,h,s*d*.5],[w*.5,h,s*d*.5],[0,h+H,s*d*.5],null,trim,1)
       b.beam([X,h,Z],[0,h+H,Z],.31,brass,3,6)
       b.beam([X,h,-Z],[0,h+H,-Z],.31,pale,1,6)
       b.at(0,0,0,s*PI*.5,()=>{
         const l=Math.floor(d/4.5)
         for(let i=0;i<l;i++){
           let a=((i+.5)/l-.5)*d
           b.box(a-d/l*.5,h*.46,w*.5+.24,.87,h*.94,1.04,trim,1)
           for(let j=0;j<Math.floor(h/9);j++){
             lancet(b,a,h-8.2-j*9,w*.5+.04,1.92,5.75,r()<.32,true)
           }
           if(i%2===0){
             b.box(a,h+H*.18,w*.42,2.25,2.4,w*.22,trim,1)
             b.cyl(a,h+H*.18+1.2,w*.42,2.1,0,3.45,roof,2,4,true,.7854)
             lancet(b,a,h+H*.18-.8,w*.53+.075,.93,1.67,false)
           }
         }
       })
       b.at(0,0,0,s===1?0:PI,()=>{
         b.box(0,h-1,d*.5+.48,w,.37,.42,pale)
         const count=cathedral?5:3
         for(let i=0;i<count;i++){
           let a=((i+.5)/count-.5)*w*.84
           lancet(b,a,h-12,d*.5+.055,w/count*.55,9.5,i%2===0,true)
           for(let j=1;j<h/11-1;j++)lancet(b,a,h-11-j*10,d*.5+.055,1.9,4,r()<.54)
         }
         rose(b,0,h+H*.265,d*.5+.09,min(w*.18,H*.22))
       })
     }
     b.beam([0,h+H,-d*.52],[0,h+H,d*.52],.32,brass,3,6)
     for(let end of [-1,1])pinnacle(0,h+H,end*d*.5,1.18)
   })
 }
 // Central keep, two wings and the stepped outer bailey.
 b.cyl(-4,29,-4,33,31.5,9,0x918073,1,32)
 b.cyl(-4,37.5,-4,31.95,31.95,.84,trim,1,32)
 hall(-6,-7,37,29,34,44,22,-.11,true)
 hall(-9,14,35,21,28,29,17,-.078,true)
 hall(23,-5,32,17,39,28,14,-.16)
 hall(-31,-12,30,17,36,24,16,.31)
 hall(-25,23,30,13,23,16,10,1.21)
 hall(15,-33,30,13,27,20,12,1.85)
 tower(-9,-15,37,104,10.5,39,2,13)
 tower(8,-21,36,88,6.7,29,1,7)
 tower(-25,-24,31,76,6,29,1)
 tower(29,-6,30,81,8.36,31,1,11)
 tower(-35,1,30,71,7.73,30,1,10)
 tower(-20,8,35,78,5.25,25,0,6)
 tower(7,9,35,70,6.48,21,1)
 tower(-19,24,33,60,3.6,17)
 tower(2.5,26,33,58,3.85,16)
 tower(36,-23,30,59,5.56,19)
 tower(14,16,32,50,4.2,15)
 tower(-16,-37,30,57,5.88,19,0,7)
 let nodes=[]
 const mid=atan2(...gate)
 for(let j=0;j<13;j++){
   let a=mix(mid+.23,mid+TAU-.23,j/12)
   let [x,z]=polar(a,49+r()*2)
   if(j===0||j===12){
     x=gate[0]+(j===0?1:-1)*11.3*cos(angle);z=gate[1]-(j===0?1:-1)*11.3*sin(angle)
   }
   nodes.push([x,z])
 }
 for(let j=0;j<nodes.length;j++){
   const [x,z]=nodes[j]
   const big=j===0||j===12
   tower(x,z,25,big?51:43+r()*6,big?5.6:4.4+r()*1.54,big?18:j%3===1?15:0,0,big?6:j%3===2?5:0)
   if(!j)continue
   let [X,Z]=nodes[j-1],w=hypot(X-x,Z-z),a=atan2(-(z-Z),x-X)
   solid.box((x+X)/2,(z+Z)/2,19,42,w,3,a)
   b.at((x+X)/2,0,(z+Z)/2,a,()=>{
     b.box(0,30,0,w,19.8,3.4,0xb8a38a,1)
     b.box(0,39,0,w,1,4.42,trim,1)
     b.box(0,40.25,0,w,1.1,4.12,sand,1)
     let count=Math.ceil(w/2.78)
     for(let i=0;i<count;i++){
       let t=w*((i+.5)/count-.5)
       for(let s of [-1,1]){
         b.box(t,41.53,1.4*s,1.49,1.57,1.22,sand,1)
         b.box(t,42.39,1.4*s,1.62,.19,1.33,pale)
         b.box(t,38.45,s*1.82,.78,1.78,.66,trim)
       }
       if(i%2===0)b.box(t,34.9,1.73,.41,2.39,.14,deep)
     }
     banner(b,0,38.5,1.97,3.1,7.6)
   })
 }
 // Gatehouse with an open passage, portcullis and the long arched viaduct.
 b.at(gate[0],0,gate[1],angle,()=>{
   b.box(0,45,0,19,7.6,8,trim,1)
   b.box(0,48.84,0,19,.51,8.6,pale)
   for(let i=-3;i<=3;i++)b.box(i*2.36,49.84,3.37,1.45,1.73,1.5,sand,1)
   for(let i=-5;i<=5;i++)b.cyl(i,40.68,3.1,.01,.18,2.3,lead,3,4)
   for(let i of [-1,1]){
     b.box(6.72*i,35.6,0,2.22,12,7,trim,1)
     banner(b,4.52*i,47.9,4.18,2.32,5.42)
     lancet(b,i*2.17,43,4.065,1.53,4.03,true)
   }
   rose(b,0,45.5,4.13,1.48)
   let p=(a,r,z)=>[cos(a)*r,36+sin(a)*r,z]
   for(let j=0;j<16;j++){
     let a=j*PI/16,c=(j+1)*PI/16
     for(let s of [1,-1]){
       b.quad(p(a,5.61,s*4),p(c,5.61,s*4),[cos(c)*5.61,41.8,s*4],[cos(a)*5.61,41.8,s*4],sand,1)
       b.quad(p(a,5.61,s*4.08),p(c,5.61,s*4.08),p(c,6.39,s*4.08),p(a,6.39,s*4.08),j%2?pale:trim)
     }
     b.quad(p(a,5.61,4),p(c,5.61,4),p(c,5.61,-4),p(a,5.61,-4),shade,1)
   }
   const count=7,l=span/count
   b.box(0,29.69,span/2,10,2.1,span+1,0xc6b295,1)
   for(let s of [-1,1]){
     b.box(s*4.76,31.26,span/2,.58,1.47,span,trim,1)
     b.box(s*4.76,32.09,span/2,.74,.28,span,pale)
     b.box(s*4.91,29.46,span/2,.7,.61,span,trim)
   }
   for(let i=0;i<=count;i++){
     const t=i*l
     b.box(0,8.4,t,8.9,41,3.8,0xb19c86,1)
     for(let s of [-1,1]){
       b.box(4.67*s,13.3,t,1.47,32,2.83,sand,1)
       b.box(4.67*s,18.6,t,1.77,1,3.04,pale)
       b.box(4.67*s,31.67,t,1.46,2.2,1.39,sand,1)
       b.cyl(4.67*s,32.7,t,.38,.19,1.59,lead,3,6)
       b.ball(4.67*s,34.3,t,.44,.61,.44,0xffac31,4)
       b.cyl(4.67*s,34.88,t,.56,0,.7,lead,3,6)
       if(i%2===0&&i>0)pole(4.67*s,34.66,t,6,4.4)
     }
     if(i===count)break
     const point=(x,j,R)=>[x,18+sin(PI*j/16)*R,t+l/2+cos(PI*j/16)*R]
     for(let j=0;j<16;j++){
       b.quad(point(-4.46,j,9.2),point(-4.46,j+1,9.2),point(4.46,j+1,9.2),point(4.46,j,9.2),shade,1)
       for(let s of [-1,1]){
         let X=4.46*s,L=point(X,j,9.2),R=point(X,j+1,9.2)
         b.quad(L,R,[X,29.2,R[2]],[X,29.2,L[2]],sand,1)
         b.quad(point(X*1.01,j,9.2),point(X*1.01,j+1,9.2),point(X*1.01,j+1,10.29),point(X*1.01,j,10.29),j%2?pale:trim)
       }
     }
   }
 })
 solid.box(gate[0],gate[1],40.55,50,19,8,angle)
 for(let s of [-1,1])solid.box(gate[0]+6.75*s*cos(angle),gate[1]-6.75*s*sin(angle),28,43,2.2,7,angle)
 solid.box(gate[0]+sin(angle)*span/2,gate[1]+cos(angle)*span/2,27.3,32,10,span,angle)
 for(let i=0;i<=7;i++)solid.box(gate[0]+sin(angle)*i*22,gate[1]+cos(angle)*i*22,-8,29,10,4.6,angle)
 b.mesh(env.scene,env.land)
 // Separate villages keep the far bank interesting even at treetop height.
 const v=new Batch()
 function cottage(x,z,a,s){
   let y=height(x,z)-.28
   if(y<.1)return
   let w=4*s,d=5.8*s,h=5*s
   solid.box(x,z,y-3,y+7.96*s,w,d,a)
   v.at(x,y,z,a,()=>{
     v.box(0,h*.5-2,0,w,h+4,d,0xf5d6a2,1)
     let timberColor=0x543326,roof=rnd(r,[0x963f22,0xb04e28,0x744338,0x38485c])
     for(let j of [-1,1]){
       let W=j*(w*.52+.4),D=d*.54
       v.quad([W,h-.2,D],[W,h-.2,-D],[0,h+s*3,-D],[0,h+s*3,D],roof,2)
       v.quad([-w*.5,h,d*.5*j],[w*.5,h,d*.5*j],[0,h+s*3,d*.5*j],null,trim,1)
       v.box(w*.49*j,h*.42,d*.5,.24,h*1.25,.28,0x4c2d22,7)
       v.box(w*.24*j,h*.77,d*.51,.85*s,1.3*s,.16,r()>.45?0xffbf68:deep,4)
       v.box(w*.5*j,h*.75,0,.15,1.32*s,1*s,deep)
       v.box(w*.51*j,h*.5,0,.18,.19,d,0x563629,7)
       v.box(0,h*.5,-d*.52,w,.24,.14,0x503126,7)
       v.box(w*.49*j,h*.43,-d*.5,.24,h*1.2,.28,0x503126,7)
       v.box(w*.24*j,h*.76,-d*.51,.86*s,1.24*s,.16,deep)
       v.box(w*.24*j,h*.76,-d*.54,.11,1.24*s,.08,0x925a32,7)
       v.box(w*.45*j,h,-d*.51,.18,.33,.22,timberColor)
       v.beam([w*.53*j,h-.18,-d*.514],[0,h+s*3,-d*.514],.163,timberColor,7,4)
       v.beam([w*.516*j,h*.48,-d*.512],[0,.14,-d*.512],.13,0x543326,7,4)
       v.box(.5*w*j,h*.72,d*.33,.21,1.25*s,s*.98,0x352728)
       v.box(.5*w*j,h*.72,-d*.33,.21,1.25*s,s*.98,0x352728)
     }
     v.box(0,h*.49,d*.52,w,.28,.19,0x4c2d22,7)
     v.box(0,h*.21,d*.516,1.1*s,h*.46,.15,0x472b20,7)
     v.box(w*.22,h+1,d*.23,.76*s,s*3,.76*s,edge,1)
     v.box(w*.22,h+1+s*1.5,d*.23,.96*s,.28*s,.96*s,0x7c4329,1)
     v.box(0,h,-d*.51,w,.27,.25,timberColor,7)
     v.box(0,h+s,-d*.516,.23,3.55*s,.23,timberColor,7)
   })
 }
 for(let [X,Z,size] of [[-143,56,34],[156,-92,31],[-168,-174,20]]){
   for(let i=0;i<22;i++){
     let a=i*2.4,d=8+Math.sqrt((i+.1)/22)*size
     cottage(X+sin(a)*d,Z+cos(a)*d,a+.4*r(),.82+r()*.69)
   }
 }
 v.mesh(env.scene,env.land)
 return pennants(flags,env)
}
function pennants(flags,env){
 const b=new Batch(),coords=[]
 flags.forEach(([x,y,z,w])=>{
   for(let j=0;j<16;j++){
     let u=j/16,v=(j+1)/16
     function at(t,f){return [x+w*t,y-w*f*(.42-.19*t)-w*.06*t,z]}
     for(let [a,c,col] of [[0,.06,brass],[.06,.94,red],[.94,1,brass]]){
       let k=b.p.length/3
       b.quad(at(u,a),at(v,a),at(v,c),at(u,c),col,8)
       coords.push([k,u,v,w,z,x])
     }
   }
 })
 const mesh=b.mesh(env.scene,env.land)
 return t=>{
   const pos=mesh.geometry.attributes.position
   for(let [k,u,v,w,z,x] of coords){
     const wave=s=>z+w*s*(sin(10*s-4.3*t+x)*.095+.14)
     pos.setZ(k,wave(u));pos.setZ(k+1,wave(v));pos.setZ(k+2,wave(v));pos.setZ(k+3,wave(u))
   }
   pos.needsUpdate=true;mesh.geometry.computeVertexNormals()
 }
}
