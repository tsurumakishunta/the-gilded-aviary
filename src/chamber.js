import * as T from 'three'
import {Batch,TAU,V,PI,sin,cos,tint,rand,polar,rnd,abs} from './mesh.js'
// The miniature is built on a tray in a full-size vaulted library.
export function chamber(env){
  const b=new Batch(),r=rand(6363),candles=[]
  const stone=0x78655d,bronze=0xb57432,gold=0xe6a851,wood=0x4e2c20,ochre=0x946038
  const X=1580,D=1490
  const line=(a,c,w,col=gold)=>b.beam(a,c,w,col,3,8)
  function panel(z,w,h,color,id){
    let t=h-w*.72
    b.quad([-w*.5,-140,z],[w*.5,-140,z],[w*.5,t,z],[-w*.5,t,z],color,id)
    for(let s of [-1,1]){
      for(let j=0;j<16;j++){
        const p=i=>[s*w*(cos(PI*i/48)-.5),t+sin(PI*i/48)*w*.83,z]
        b.quad([0,t,z],p(j),p(j+1),null,color,id)
      }
    }
  }
  function cathedralWindow(w,h){
    panel(2,w+123,h+76,0x372b29,1)
    panel(7,w+87,h+53,0xb09c81,1)
    panel(11,w+45,h+23,0x332828,1)
    panel(16,w,h,0xffe4ab,4)
    let t=h-.72*w
    for(let i=-2;i<=2;i++){
      let len=i===0?t*.83:t*.8
      b.box(i*w/6,(len-140)/2,23,i===0?17:9,len+140,22,0x674f39,1)
    }
    for(let i=0;i<4;i++)b.box(0,t*i*.214,24,w,8,21,0x74563f,1)
    for(let j=0;j<3;j++){
      let x=(j-1)*w/3
      for(let s of [-1,1]){
        for(let i=0;i<8;i++){
          const p=k=>[x+s*w/3*(cos(PI*k/24)-.5),t*.8+sin(PI*k/24)*w*.35,32]
          line(p(i),p(i+1),6,0x614934)
        }
      }
    }
    let Y=t+w*.234
    b.ring(0,Y,29,w*.222,14,0x72503a,1)
    for(let i=0;i<7;i++){
      let [x,y]=polar(i*TAU/7,w*.137)
      b.ring(x,Y+y,31,w*.062,6,0x674632,1,16)
    }
    b.ring(0,Y,31,.062*w,9,0x674632,1)
    for(let s of [-1,1]){
      b.cyl(w*s*.58,-340,23,37,37,t+340,0x8f7761,1)
      for(let k of [-142,t-30,t+5])b.cyl(w*s*.58,k,23,51,51,25,0xb29570,1)
    }
    b.box(0,-133,44,w+163,39,106,stone,1)
  }
  function hanging(){
    b.box(0,393,86,229,684,15,0x841e21,8)
    b.quad([-114,52,94],[114,52,94],[0,-56,94],null,0x871c1e,8)
    for(let s of [-1,1]){
      b.box(s*99,393,99,7,688,5,gold,3)
      line([s*99,50,99],[0,-39,99],5)
      line([0,284,103],[s*68,400,103],10)
      line([0,337,103],[s*67,456,103],6)
      b.ball(61*s,432,103,19,25,8,gold,3)
    }
    b.ring(0,379,103,80,6,gold,3)
    b.quad([0,531,105],[20,390,105],[0,224,105],[-20,390,105],gold,3)
    line([-138,735,106],[138,735,106],12)
  }
  function shelf(w,h,rows){
    b.box(0,h*.5-330,0,w,h,110,0x2c1915,7)
    for(let i of [-1,1])b.box(w*.5*i,h*.5-330,52,40,h,90,wood,7)
    for(let j=0;j<rows;j++){
      let y=h*j/rows-326
      b.box(0,y,69,w,15,65,ochre,7)
      let p=-w*.49
      while(p<w*.49-22){
        let a=13+r()*27,H=(h/rows-17)*(.52+r()*.46),x=p+a*.5
        let c=rnd(r,[0x893a22,0x2d3c3f,0x4d5429,0x5b2531,0x9d6335,0x573527])
        b.box(x,y+H*.5+9,80,a-1,H,42,c,7)
        for(let k of [.18,.84])b.box(x,y+k*H+9,102,a-3,3.6,4,bronze,3)
        p+=a
      }
    }
    b.box(0,h-318,47,w+50,47,131,wood,7)
    b.box(0,h-283,47,w+103,24,158,ochre,7)
  }
  function candle(x,y,z,s){
    b.cyl(x,y,z,10*s,10*s,s*57,0xffdb93,0,10)
    b.cyl(x,y-6*s,z,s*16,s*17,s*7,bronze,3)
    b.ball(x,y+69*s,z,s*7,s*16,s*7,0xffbb46,9)
    candles.push(b.xyz(x,y+69*s,z))
  }
  function holder(x,y,z,s){
    b.at(x,y,z,r()*PI,()=>{
      b.cyl(0,0,0,56*s,19*s,27*s,bronze,3)
      b.cyl(0,25*s,0,15*s,9*s,137*s,bronze,3)
      for(let i of [39,111,148])b.ball(0,i*s,0,19*s,19*s,19*s,gold,3)
      candle(0,168*s,0,s)
      for(let i=0;i<4;i++){
        let [X,Z]=polar(i*PI*.5,s*51)
        line([0,79*s,0],[X,109*s,Z],5*s,bronze)
        b.cyl(X,109*s,Z,5*s,8*s,23*s,bronze,3)
        candle(X,132*s,Z,s*.84)
      }
    })
  }
  for(let i=0;i<4;i++){
    let a=i*PI*.5,L=i%2?X:D
    b.at(-sin(a)*L,0,-cos(a)*L,a,()=>{
      b.box(0,489,-35,3300,1810,65,stone,1)
      for(let s of [-1,1]){
        b.at(s*421,0,0,0,()=>cathedralWindow(464,1010))
        b.at(s*887,0,0,0,hanging)
        b.at(s*1261,0,77,0,()=>shelf(487,1055,9))
        b.cyl(s*747,-361,34,39,41,1240,0x76624d,1)
        for(let k of [-120,670,843])b.cyl(s*747,k,34,56,54,32,bronze,3)
        b.at(0,0,0,0,()=>{line([s*744,853,42],[0,1330,L],48,0x705544)})
      }
      b.cyl(0,-350,42,74,74,1490,0x796455,1)
      for(let k of [-120,533,601,957])b.cyl(0,k,42,87,92,37,0x927c61,1)
      if(i%2) b.at(0,0,90,0,()=>shelf(716,631,5))
      else b.at(0,0,0,0,hanging)
      b.box(0,-212,166,2900,46,205,wood,7)
      for(let k=0;k<9;k++)b.box(0,-155+k*30,42,3100,9,35,wood,7)
    })
  }
  b.box(0,1360,0,3380,70,3300,wood,7)
  b.box(0,-352,0,3750,50,3500,wood,7)
  b.box(0,-89,0,2310,80,2210,wood,7)
  b.box(0,-43,0,2170,15,2215,0x69272a,8)
  for(let [x,z,h] of [[-609,-676,1.56],[746,-674,1.13],[-744,96,1.34],[536,749,1.82],[726,335,1.2],[-205,754,.96]])holder(x,-35,z,h)
  for(let [x,z] of [[607,-779],[-844,-371],[-512,667],[872,85]]){
    const count=3+Math.floor(r()*4)
    for(let j=0;j<count;j++)b.at(x,j*36-35,z,r()*.44,()=>{
      b.box(0,18,0,274,29,173,0xd6b17a,0)
      const c=rnd(r,[0x663525,0x373944,0x68211c])
      for(let y of [1,34])b.box(0,y,0,282,5,187,c,7)
      b.box(0,18,93,282,36,8,c,7)
      for(let k of [-120,-104,104,120])b.box(k,18,98,7,34,5,gold,3)
    })
  }
  // Candle crowns and suspension chains above the player.
  for(let [x,y,z] of [[-821,416,-630],[773,504,-433],[314,431,809],[-739,328,596]]){
    b.at(x,y,z,0,()=>{
      for(let i=0;i<14;i++){
        let [X,Z]=polar(TAU*i/14,135),[U,W]=polar(TAU*(i+1)/14,135)
        line([X,0,Z],[U,0,W],12,bronze)
        line([X,-19,Z],[U,-19,W],4,gold)
        if(i%2===0)line([X,1,Z],[0,186,0],3,bronze)
        candle(X,10,Z,.72)
      }
      b.ball(0,0,0,38,58,38,bronze,3)
      b.cyl(0,0,0,11,11,987,bronze,3,8)
    })
  }
  b.mesh(env.outside,env.room)
  const glows=new T.BufferGeometry()
  glows.setAttribute('position',new T.Float32BufferAttribute(candles.flat(),3))
  let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:env.uniforms,vertexShader:`
  void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(85000./-v.z,8.,260.);gl_Position=projectionMatrix*v;}`,
   fragmentShader:`void main(){float f=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.55,.14,pow(max(0.,1.-2.*f),3.)*.85);}`})
  env.outside.add(new T.Points(glows,mat))
}
export function aviary(env){
  const b=new Batch(),R=505,N=28,Y=336
  const dark=0x593520,bronze=0x986630,gold=0xffbe55
  function hoop(y,r,thick,c,segments=144){
    for(let j=0;j<segments;j++){
      let a=j*TAU/segments,A=(j+1)*TAU/segments
      b.beam([sin(a)*r,y,cos(a)*r],[sin(A)*r,y,cos(A)*r],thick,c,3,8)
    }
  }
  for(let i=0;i<N;i++){
    let a=i*TAU/N+.209
    b.at(0,0,0,a,()=>{
      const heavy=i%4===0
      b.cyl(0,-9,R,heavy?8.1:5.4,heavy?8.1:5.4,Y+9,bronze,3,12,false)
      for(let y of [14,64,Y]){
        b.ball(0,y,R,heavy?10:7,heavy?16:10,heavy?10:7,dark,3,10,5)
        for(let s of [-1,1])b.cyl(0,y+s*9-1.7,R,7.4,7.4,3.4,gold,3,10)
      }
      function arc(t){return [0,Y+364*sin(t),R*cos(t)]}
      for(let j=0;j<24;j++)b.beam(arc(j*PI/48),arc((j+1)*PI/48),heavy?8:5.6,bronze,3,7)
    })
    b.at(0,0,0,a+PI/N,()=>{
      const point=(x,y)=>[x,y,R-1-x*x*.00099]
      for(let s of [-1,1]){
        for(let j=0;j<14;j++){
          let p=k=>point(s*(14.5+(13-k*.47)*cos(k*.43+1)),Y-23+(12-k*.37)*sin(k*.43+1))
          b.beam(p(j),p(j+1),1.26,bronze,3,5)
        }
        b.beam(point(0,Y-1),point(13*s,Y-22),1.65,gold,3,5)
        b.beam(point(13*s,Y-22),point(0,Y-43),1.65,gold,3,5)
        b.beam(point(53*s,Y-3),point(0,Y-42),1.18,bronze,3,5)
        b.beam(point(53*s,22),point(0,56),1.5,bronze,3,5)
      }
      b.ball(0,Y-23,R,5.4,8.1,5.4,gold,3,6,4)
      b.ball(0,46,R-1,6,9,4,bronze,3,6,4)
    })
  }
  for(let [y,t,c] of [[-19,25,dark],[5,9,bronze],[18,3,gold],[58,2,gold],[65,4,bronze],[Y,5.3,bronze],[Y+8,1.8,gold],[Y-43,2,bronze]])hoop(y,R,t,c)
  for(let a of [.64,1.17,1.39])hoop(Y+364*sin(a),R*cos(a),4.7,bronze)
  b.cyl(0,685,0,102,51,24,dark,3,40)
  b.cyl(0,678,0,39,102,7,gold,3,40)
  b.ball(0,708,0,41,55,41,bronze,3,20,12)
  b.cyl(0,726,0,12,12,716,bronze,3,14)
  b.cyl(0,-56,0,504,504,59,dark,3,128,false)
  b.mesh(env.scene,env.cage)
}
