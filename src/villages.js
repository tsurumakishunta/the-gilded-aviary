import * as T from 'three'
import {Batch,sin,cos,PI,TAU,tint,rand} from './mesh.js'
import {height} from './land.js'
export function mill(env,solid){
  const b=new Batch(),sails=new Batch(),x=-143,z=56,y=height(x,z),a=1.01
  const timber=0x714427
  b.at(x,y,z,a,()=>{
    b.cyl(0,-9,0,6.9,4.1,34,0xf6ddb2,1,16)
    b.cyl(0,21.6,0,4.6,4.6,.82,timber,7,16)
    b.cyl(0,24.2,0,6,6,.9,timber,7,16)
    b.cyl(0,25,0,6,2.1,4.6,0x99432c,2,16)
    b.cyl(0,29.6,0,2.15,0,1.9,0x853c25,2,16)
    for(let i=0;i<8;i++)b.at(0,0,0,TAU*i/8,()=>{
      b.box(0,10.4,5.26,1.32,2.2,.32,0x271d15)
      b.box(0,9.21,5.41,1.73,.23,.37,timber)
      b.box(0,17.3,4.72,1.14,2.14,.37,0x372722)
      b.box(0,7.12,5.73,4.61,.77,.94,timber,7)
    })
    b.box(0,2,5.98,2.57,4.57,.46,timber,7)
    b.beam([0,20.5,0],[0,20.5,7.43],.85,timber,7,10)
  })
  b.mesh(env.scene,env.land)
  solid.cylinder(x,z,y-6,y+30,7.2,4.4)
  for(let i=0;i<4;i++){
    const blade=new Batch()
    blade.box(0,8.91,0,.39,17.82,.49,timber,7)
    blade.box(1.31,11.71,0,.12,11.5,.27,timber,7)
    blade.box(2.52,11.71,0,.22,11.5,.31,timber,7)
    blade.box(1.24,12.37,-.16,2.43,10.15,.06,0xf6dca9)
    for(let j=0;j<10;j++)blade.box(1.24,6.07+j*1.24,0,2.96,.132,.3,timber,7)
    for(let j=0;j<blade.p.length;j+=3){
      let X=blade.p[j],Y=blade.p[j+1],nx=blade.n[j],ny=blade.n[j+1],c=cos(i*PI*.5),s=sin(i*PI*.5)
      blade.p[j]=X*c-Y*s;blade.p[j+1]=X*s+Y*c
      blade.n[j]=nx*c-ny*s;blade.n[j+1]=nx*s+ny*c
    }
    let base=sails.p.length/3
    sails.p.push(...blade.p);sails.n.push(...blade.n);sails.c.push(...blade.c);sails.m.push(...blade.m)
    for(let j of blade.i)sails.i.push(j+base)
  }
  sails.ball(0,0,.13,1.11,1.11,1.11,timber,7,12,7)
  const blades=sails.mesh(env.scene,env.land)
  blades.position.set(x+7.43*sin(a),y+20.5,z+7.43*cos(a))
  blades.rotation.order='YXZ';blades.rotation.y=a
  return t=>{blades.rotation.z=.56-t*.32}
}
export function waterfall(env,solid){
  const b=new Batch(),r=rand(4612),a=-1.2
  const stones=new Batch()
  const point=(t,x)=>[x*(1+.13*t),29.86-30.26*t*t,53.1+19.4*t]
  b.at(0,0,0,a,()=>{
    for(let i=0;i<30;i++){
      let x=-5.4+.363*i
      let color=tint(r()>.69?0xcff6fb:0xa2e0e8,.84+r()*.12)
      for(let j=0;j<14;j++){
        let f=j/14,g=(j+1)/14
        b.quad(point(f,x),point(f,x+.375),point(g,x+.375),point(g,x),color,11)
      }
    }
    for(let j=0;j<90;j++){
      b.ball(r()*13-6.5,r()*.28,72.9+(r()-.5)*4.1,.34+r()*.73,.34+r()*.62,.5+r(),0xc4e9e8,11,6,3,r,.54)
    }
  })
  stones.at(0,0,0,a,()=>{
    for(let i of [-1,1])for(let k=0;k<5;k++){
      let z=56+3*k,x=(9.4+r()*2)*i,y=height(sin(a)*z+x*cos(a),cos(a)*z-x*sin(a))
      stones.ball(x,y-1,z,3.2,4.21,4.1,0x7a786b,6,8,6,r,.35)
      let [X,,Z]=stones.xyz(x,0,z)
      solid.rock(X,Z,y-1,4.1,4.5)
    }
    for(let i=0;i<3;i++){
      let z=55.5+2.41*i
      stones.ball(0,8,z,8.8,18-i*4.45,3.2,0x5d635d,6,8,5,r,.22)
    }
  })
  b.mesh(env.scene,env.land);stones.mesh(env.scene,env.land)
  const spray=new T.BufferGeometry()
  spray.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:324*3},()=>r()),3))
  let mist=new T.Points(spray,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:env.uniforms,
    vertexShader:`uniform float time;
    varying float opacity;
    void main(){
      float t=fract(position.y+time*(.68+position.z*.79));
      vec3 q=vec3((position.x-.5)*(12.+3.*t),t*(1.-t)*(5.+position.z*11.),72.+(position.z-.27)*t*8.);
      vec4 p=modelViewMatrix*vec4(q,1.);
      opacity=(1.-t)*.28;
      gl_PointSize=clamp(1250./-p.z,2.,70.);
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:`varying float opacity;
     void main(){float f=length(gl_PointCoord-.5);gl_FragColor=vec4(.8,.97,1.,opacity*(1.-smoothstep(.02,.51,f)));}`
  }))
  mist.frustumCulled=false;mist.rotation.y=a
  env.scene.add(mist)
}
