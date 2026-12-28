import {tourPath,obstacles} from '../src/flight.js'
import {castle} from '../src/castle.js'
import {waterfall,mill} from '../src/villages.js'
import {terrain,forest,route} from '../src/land.js'
import {pose} from '../src/bird.js'
import * as T from 'three'
import assert from 'node:assert/strict'
let solid=obstacles()
let env={scene:new T.Scene(),land:new T.MeshBasicMaterial(),uniforms:{time:{value:0}}}
terrain(env,solid);waterfall(env,solid);castle(env,solid);forest(env,solid);mill(env,solid)
let last=-1,min=10000,count=0
for (let i=0;i<5000;i++){
  let p=tourPath.getPointAt(i/5000)
  let floor=solid.floorAt(p.x,p.z),clearance=p.y-floor
  let hit=solid.resolve(p,1,true)
  min=Math.min(min,clearance)
  if(hit||clearance<3.2){
    if(last<0||i-last>25)console.log('issue',i/5000,p.toArray().map(Math.round),hit,clearance.toFixed(2),route(p.x,p.z))
    last=i;count++
  }
}
console.log('Path length',tourPath.getLength(),'min ground clearance',min,'#blocked',count)
let total=0
for(let m of env.scene.children)total+=(m.geometry.index?.count??0)/3*(m.count||1)
console.log('triangles',total)
for(let k=0;k<4;k++)assert(Math.abs(pose(.999999)[k]-pose(.000001)[k])<.0005)
if(process.argv.includes('--strict'))assert.equal(count,0)
