import * as T from 'three'
import {V,rand,clamp} from './mesh.js'
const U=value=>({value})
// All shading and the two compositing passes use display-referred colours.
const vs=`
attribute vec3 tint;
attribute float kind;
varying vec3 p,N,C;
varying float K;
uniform float time;
void main(){
  vec4 P=vec4(position,1.);
  vec3 norm=normal;
  C=tint;
  #ifdef USE_INSTANCING
    P=instanceMatrix*P;
    norm=mat3(instanceMatrix)*normal;
  #endif
  #ifdef USE_INSTANCING_COLOR
    C*=instanceColor;
  #endif
  P=modelMatrix*P;
  p=P.xyz;
  K=kind;
  N=normalize(mat3(modelMatrix)*norm);
  gl_Position=projectionMatrix*viewMatrix*P;
}`
const common=`
uniform sampler2D noiseTex,sunMap;
uniform mat4 lightSpace;
uniform vec3 sun;
uniform float time;
float noise2(vec2 q){return texture2D(noiseTex,q/256.).r;}
float fractal(vec2 q){return noise2(q)*.56+noise2(q*2.71)*.28+noise2(q*7.81)*.16;}
float shadow(vec3 w,vec3 normal){
  vec3 q=(lightSpace*vec4(w+normal*.16,1.)).xyz*.5+.5;
  if(max(abs(q.x-.5),abs(q.y-.5))>.499)return 1.;
  vec2 o=vec2(.62,-.62)/4096.;
  float z=q.z-.00017;
  return .25*(step(z,texture2D(sunMap,q.xy+o.xx).r)+step(z,texture2D(sunMap,q.xy+o.yy).r)
       +step(z,texture2D(sunMap,q.xy+o.xy).r)+step(z,texture2D(sunMap,q.xy+o.yx).r));
}
vec3 haze(vec3 c,vec3 p,vec3 v,float d){
  float facing=max(0.,dot(-v,sun));
  float f=1.-exp(-pow(d* .00196,2.6)*mix(.94,.6,smoothstep(4.,115.,p.y)));
  vec3 cloud=mix(vec3(.71,.80,.816),vec3(1.,.84,.58),pow(facing,2.));
  c=mix(c,cloud,min(.9,f*.88));
  return c+vec3(1.,.79,.43)*(pow(facing,7.)*.30+pow(facing,34.)*.32)*smoothstep(0.,340.,d);
}
`
const fs=common+`
varying vec3 p,N,C;
varying float K;
uniform float reflected;
float masonry(vec2 uv, float rows, float width){
  vec2 a=uv/vec2(width,rows);
  a.x+=floor(a.y)*.5;
  float t=noise2(floor(a)+.5);
  vec2 b=abs(fract(a)-.5);
  vec2 pix=min(vec2(1.),fwidth(a));
  vec2 f=smoothstep(.455-pix,.5+pix,b);
  return 1.+(t-.5)*.175-.21*max(f.x,f.y)*max(0.,1.-length(pix));
}
void main(){
  vec3 v=normalize(cameraPosition-p);
  vec3 n=normalize(N);
  if(dot(n,v)<0.)n=-n;
  float d=length(cameraPosition-p);
  int k=int(K+.5);
  vec3 base=C;
  float day=dot(n,sun);
  float spec=0.;
  float rim=pow(1.-max(0.,dot(n,v)),3.);
  vec2 uv=abs(n.x)>.67?p.zy:p.xy;
  if(abs(n.y)>.72)uv=p.xz;
  vec3 H=normalize(sun+v);
  float shine=max(0.,dot(n,H));
  #ifdef ROOM
    vec3 c;
    float warm=.9+.1*sin(p.x*.004+p.z*.007);
    if(k==4){
      float t=clamp((p.y+90.)*.00089,0.,1.);
      vec2 pane=vec2(p.x+p.z,p.y)*.023;
      float diamond=max(abs(fract(pane.x+pane.y*.68)-.5),abs(fract(pane.x-pane.y*.68)-.5));
      c=mix(vec3(1.,.79,.45),vec3(1.,.985,.87),smoothstep(.0,.44,t));
      c=mix(c,vec3(.73,.865,.95),smoothstep(.5,1.,t));
      c*=1.11-.31*smoothstep(.42,.5,diamond);
    }else{
      if(k==1)base*=masonry(uv,49.,89.)*.85+.22*noise2(uv*.19);
      if(k==7)base*=.85+noise2(uv*vec2(.28,.028))*.35;
      c=base*(vec3(.38,.36,.4)+vec3(.92,.71,.45)*max(0.,dot(n,vec3(.44,.57,.66))));
      c+=base*vec3(1.,.46,.15)*(.16+.5*warm)*max(0.,1.-abs(p.y)*.002);
      if(k==3)c+=vec3(1.,.63,.24)*(pow(shine,14.)*.8+rim*.43);
      if(k==9)c=base*1.45;
      c=mix(c,vec3(.68,.56,.46),.12);
    }
    float light=smoothstep(.2,1.,dot(-v,normalize(vec3(-.39,.37,-.79))));
    c+=vec3(1.,.72,.4)*(.135*light+.04);
    c=mix(c,vec3(.95,.82,.675),.155);
    gl_FragColor=vec4(c,1.);
  #elif defined(CAGE)
    float s=sin(p.y*.025+p.x*.014+p.z*.018);
    vec3 c=base*(.23+.44*max(0.,day)+s*.07);
    c+=vec3(1.,.71,.35)*(pow(shine,17.)*.82+pow(shine,3.)*.35+rim*.38);
    c+=vec3(.067,.034,.023);
    gl_FragColor=vec4(mix(c,vec3(.97,.79,.55),smoothstep(55.,1050.,d)*.17),1.);
  #else
    if(reflected>.5 && p.y<-.1)discard;
    float sh=1.;
    #ifndef WING
      sh=shadow(p,n);
      sh*=.48+.52*smoothstep(.16,.61,fractal(p.xz*.014+p.y*.007));
    #endif
    if(k==1){
      float relief=masonry(uv,.62,1.34);
      base*=relief*(.86+.22*fractal(uv*.4)+.07*noise2(uv*5.));
      base*=.84+.16*smoothstep(0.,38.,p.y);
    }
    if(k==2){
      vec2 tile=vec2(uv.x,p.y);
      base*=masonry(tile,.54,.72)*(.85+.31*noise2(tile*.52));
      spec=.18*pow(shine,9.)+.06*rim;
    }
    if(k==3){
      spec=.64*pow(shine,24.)+.21*rim+.15*pow(shine,3.);
    }
    if(k==6){
      vec2 u=(abs(n.y)>.75?p.xz:vec2(p.x*.7+p.z,p.y));
      base*=.66+.37*fractal(u*.29)+.2*noise2(u*1.7)+.08*noise2(u*6.);
      base*=mix(vec3(.61,.73,.69),vec3(1.),smoothstep(.0,4.,p.y));
    }
    if(k==7)base*=.83+.32*noise2(uv*vec2(9.,.66));
    float diffuse=smoothstep(-.13,1.,day);
    vec3 indirect=vec3(.437,.519,.661)+vec3(.16,.17,.18)*n.y;
    vec3 direct=vec3(.86,.669,.421)*sh*(.09+diffuse*.91);
    if(k==5){
      float sunlit=sh*(.4+.6*diffuse);
      indirect=vec3(.346,.489,.618)+.12*n.y;
      direct=vec3(1.04,.815,.432)*sunlit;
      spec+=rim*.069*sh;
    }
    vec3 c=base*(indirect+direct)+spec*vec3(1.,.86,.53)*(.35+.65*sh);
    if(k==4)c=C*(.98+.1*sin(time*2.+p.x*.34));
    if(k==8)c+=base*.18;
    if(k==9)c=base;
    if(k==10)c=base*(vec3(.60,.66,.78)+vec3(.42,.34,.18)*diffuse)+vec3(1.,.77,.44)*rim*.09;
    if(k==11){
      float f=noise2(vec2((.36*p.x+.932*p.z)*1.75+.17*sin(time*2.+p.y),p.y*.39+time*4.8));
      c=mix(C,vec3(.80,.965,1.),smoothstep(.59,1.,f)*.68)*(.71+.32*f+.09*sh);
    }
    gl_FragColor=vec4(haze(c,p,v,d),1.);
  #endif
}`
const waterFS=common+`
varying vec3 p;
uniform sampler2D reflection;
uniform mat4 mirror;
float wave(vec2 q,float t){
  return (noise2(q*vec2(.39,1.2)+vec2(t*.07,-t*.65))-.5)*.62+
    (noise2(q*vec2(1.26,3.1)+vec2(t*.26,t*.44))-.5)*.31+
    (noise2(q*.093+vec2(t*.12,t*.06))-.5)*.56;
}
void main(){
 vec3 v=normalize(cameraPosition-p);
 float d=length(cameraPosition-p);
 float w=wave(p.xz,time),e=.11;
 vec3 normal=normalize(vec3((wave(p.xz+vec2(e,0.),time)-w)*.48,1.,(wave(p.xz+vec2(0.,e),time)-w)*.38));
 vec4 coord=mirror*vec4(p,1.);
 vec2 uv=(coord.xy/coord.w)*.5+.5;
 vec3 refl=texture2D(reflection,uv+vec2(normal.x,normal.z*.34+w*.03)*.22).rgb;
 float fre=pow(1.-clamp(dot(v,normal),0.,1.),3.);
 float sh=shadow(p,vec3(0.,1.,0.));
 float rip=fractal(p.xz*.094+w*.14);
 vec3 body=mix(vec3(.055,.32,.36),vec3(.24,.69,.65),rip)*(.56+.44*sh);
 vec3 c=mix(body,refl, .27+fre*.68);
 float sparkle=max(0.,dot(normal, normalize(v+sun)));
 c+=vec3(1.,.89,.61)*pow(sparkle,280.)*2.*sh;
 c+=smoothstep(.31,.48,w)*vec3(.39,.44,.4)*(.38+.62*sh);
 gl_FragColor=vec4(haze(c,p,v,d),1.);
}`
const flatVS=`varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`
const blurFS=`varying vec2 st;
uniform sampler2D src;
uniform vec2 stride;
uniform float bright;
void main(){
 vec3 c=vec3(0.);
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
   vec3 x=texture2D(src,st+stride*vec2(float(i),float(j))).rgb;
   if(bright>.5)x*=smoothstep(.64,1.,dot(x,vec3(.31,.56,.13)));
   c+=x;
 }
 gl_FragColor=vec4(c*.04,1.);
}`
const finishFS=`varying vec2 st;
uniform sampler2D sceneTex,bloom,depthTex;
uniform vec2 res;
uniform float nearP;
uniform mat4 cameraWorld;
uniform vec2 frustum;
float distanceAt(vec2 uv){return nearP/(1.-texture2D(depthTex,uv).r*(1.-nearP/4500.));}
float hash(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711,.005837))));}
void main(){
  vec3 color=texture2D(sceneTex,st).rgb;
  vec2 texel=.56/res;
  vec3 a=texture2D(sceneTex,st+texel).rgb;
  vec3 b0=texture2D(sceneTex,st-texel).rgb;
  vec3 c0=texture2D(sceneTex,st+vec2(texel.x,-texel.y)).rgb;
  vec3 d=texture2D(sceneTex,st+vec2(-texel.x,texel.y)).rgb;
  vec3 avg=(a+b0+c0+d)*.25;
  color=mix(color,avg,.47*smoothstep(.07,.35,length(abs(a-b0)+abs(c0-d))));
  float z=distanceAt(st);
  float grain=hash(gl_FragCoord.xy);
  float ao=0.;
  if(z<720.){
    float rad=clamp(res.y*.84/z,1.,10.);
    vec2 dir=vec2(cos(grain*6.28),sin(grain*6.28));
    for(int i=0;i<10;i++){
      float r=(.26+float(i)*.14)*rad;
      float dd=z-distanceAt(st+dir*r/res);
      float scale=z*r/res.y;
      ao+=smoothstep(.05*scale,1.7*scale,dd)*(1.-smoothstep(2.*scale,7.*scale,dd));
      dir=mat2(-.737,.676,-.676,-.737)*dir;
    }
  }
  color*=1.-ao*.041;
  // Sunbeams between the high windows, integrated only up to visible surfaces.
  if(z>19.){
    vec3 ray=mat3(cameraWorld)*vec3((st*2.-1.)*frustum,-1.);
    vec3 orig=cameraWorld[3].xyz;
    float far1=min(z,660.);
    float rayLight=0.;
    for(int i=0;i<12;i++){
      float l=(float(i)+grain)*far1/12.;
      vec3 q=orig+ray*l;
      vec2 proj=q.xz+q.y*vec2(.86,.22);
      float t=proj.x-.14*proj.y;
      float shafts=1.-smoothstep(0.,46.,abs(t+92.));
      shafts+=1.2*(1.-smoothstep(0.,14.,abs(t+48.)));
      shafts+=.68*(1.-smoothstep(0.,26.,abs(t-162.)));
      shafts+=.41*(1.-smoothstep(0.,7.,abs(t-197.)));
      rayLight+=shafts*(1.-smoothstep(110.,365.,abs(proj.y-40.)))*(1.-smoothstep(205.,425.,q.y));
    }
    color+=vec3(1.,.815,.49)*(rayLight*far1*.000059)*(1.-color*.57);
  }
  vec3 b=texture2D(bloom,st).rgb;
  color+=b*vec3(.32,.28,.21)*(1.-color*.70);
  color=(color-.47)*1.075+.476;
  color=mix(vec3(dot(color,vec3(.23,.67,.1))),color,1.108);
  vec2 v=st*2.-1.;
  color*=1.-.245*smoothstep(.35,1.86,dot(v,v));
  color+=vec3(.015,.025,.04)*(1.-color)+vec3(grain-.5)*.019;
  gl_FragColor=vec4(color,1.);
}`
function target(w,h,depth=false){
 const t=new T.WebGLRenderTarget(w,h,{depthBuffer:depth,stencilBuffer:false})
 if(depth)t.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
 return t
}
export function createRenderer(canvas){
 const render=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
 render.autoClear=false
 const scene=new T.Scene(),outside=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.18,4500),reflectCam=camera.clone()
 const rng=rand(152)
 let noise=new T.DataTexture(Uint8Array.from({length:65536},()=>rng()*256),256,256,T.RedFormat)
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter;noise.generateMipmaps=true;noise.needsUpdate=true
 const shadows=target(4096,4096,true),roomTex=target(1,1,true),ref=target(1,1,true),main=target(1,1,true),glow=target(1,1),blur=target(1,1)
 const sun=V(-.78,.96,.39).normalize()
 let light=new T.OrthographicCamera(-490,490,490,-490,.2,1650)
 light.position.copy(sun).multiplyScalar(800);light.lookAt(0,0,0);light.updateMatrixWorld()
 const uniforms={noiseTex:U(noise),sun:U(sun),sunMap:U(shadows.depthTexture),lightSpace:U(new T.Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)),time:U(0),reflected:U(0),mirror:U(new T.Matrix4()),reflection:U(ref.texture)}
 function mat(defines={},fragmentShader=fs){return new T.ShaderMaterial({vertexShader:vs,fragmentShader,uniforms,defines,side:T.DoubleSide})}
 const land=mat(),room=mat({ROOM:1}),cage=mat({CAGE:1}),wing=mat({WING:1}),water=mat({},waterFS)
 const lake=new T.Mesh(new T.CircleGeometry(503,144).rotateX(-Math.PI/2),water)
 lake.visible=false;scene.add(lake)
 let plane=new T.Mesh(new T.PlaneGeometry(2,2)),cam2=new T.OrthographicCamera(-1,1,1,-1,0,1)
 plane.frustumCulled=false
 const post=(shader,vars)=>new T.ShaderMaterial({vertexShader:flatVS,fragmentShader:shader,depthTest:false,depthWrite:false,uniforms:vars})
 const bkg=post(blurFS,{src:U(roomTex.texture),stride:U(new T.Vector2()),bright:U(0)})
 const step1=post(blurFS,{src:U(main.texture),stride:U(new T.Vector2()),bright:U(1)})
 const step2=post(blurFS,{src:U(glow.texture),stride:U(new T.Vector2()),bright:U(0)})
 const finish=post(finishFS,{sceneTex:U(main.texture),depthTex:U(main.depthTexture),bloom:U(blur.texture),res:U(new T.Vector2()),nearP:U(camera.near),cameraWorld:U(camera.matrixWorld),frustum:U(new T.Vector2())})
 function pass(m,t){
   render.setRenderTarget(t);plane.material=m;render.render(plane,cam2)
 }
 function resize(scale=1){
   let ratio=Math.min(devicePixelRatio,1.6,Math.sqrt(2680000/(innerWidth*innerHeight)))*scale
   let w=Math.ceil(innerWidth*ratio),h=Math.ceil(innerHeight*ratio)
   camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
   main.setSize(w,h)
   render.setSize(w,h,false)
   roomTex.setSize(Math.ceil(w*.56),Math.ceil(h*.56))
   ref.setSize(Math.ceil(w*.35),Math.ceil(h*.35))
   glow.setSize(Math.ceil(w*.25),Math.ceil(h*.25));blur.setSize(Math.ceil(w*.143),Math.ceil(h*.143))
   bkg.uniforms.stride.value.set(.0025/camera.aspect,.0025)
   step1.uniforms.stride.value.set(1.2/w,1.2/h)
   step2.uniforms.stride.value.set(.006/camera.aspect,.006)
   finish.uniforms.res.value.set(w,h)
 }
 function bake(){
   let depth=new T.MeshDepthMaterial({side:T.DoubleSide})
   scene.overrideMaterial=depth;render.setRenderTarget(shadows);render.clear();render.render(scene,light);scene.overrideMaterial=null
   render.setRenderTarget(null);depth.dispose()
 }
 let frame=0
 const dir=V(),to=V(),up=V()
 function draw(t){
   uniforms.time.value=t
   render.setClearColor(0x63452e)
   render.setRenderTarget(roomTex);render.clear();render.render(outside,camera)
   if(camera.position.y>0 && (frame++%2===0||camera.position.y<24)){
     camera.getWorldDirection(dir)
     reflectCam.position.copy(camera.position);reflectCam.position.y*=-1
     up.set(0,1,0).applyQuaternion(camera.quaternion);up.y*=-1
     reflectCam.up.copy(up);dir.y*=-1
     reflectCam.lookAt(to.copy(reflectCam.position).add(dir))
     reflectCam.fov=camera.fov+9;reflectCam.aspect=camera.aspect
     reflectCam.updateProjectionMatrix();reflectCam.updateMatrixWorld()
     uniforms.mirror.value.multiplyMatrices(reflectCam.projectionMatrix,reflectCam.matrixWorldInverse)
     uniforms.reflected.value=1
     lake.visible=false
     render.setRenderTarget(ref);render.setClearColor(0xe8d4af);render.clear()
     render.render(scene,reflectCam)
   }
   lake.visible=true;uniforms.reflected.value=0
   render.setRenderTarget(main);render.clear()
   pass(bkg,main)
   render.render(scene,camera)
   const tan=Math.tan(camera.fov*Math.PI/360);finish.uniforms.frustum.value.set(tan*camera.aspect,tan)
   pass(step1,glow);pass(step2,blur);pass(finish,null)
 }
 resize()
 return {scene,outside,camera,render,land,room,cage,wing,resize,draw,bake,uniforms}
}
