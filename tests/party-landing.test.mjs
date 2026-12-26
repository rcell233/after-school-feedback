import assert from 'node:assert/strict'
import {test} from 'node:test'
import {loadModules} from './modules.mjs'
const [{besideLeader}]=await loadModules('world/landingPoint')
const free={player:{x:0,z:0},terrain:()=>0,exits:[],inside:()=>true}

function place(w,yaw=0,others=[]){
  const pts=[[w.player.x,w.player.z],...others]
  for(let i=0;i<3;i++){
    const [x,z]=besideLeader(w,yaw,i,pts)
    assert.ok(w.inside(x,z))
    for(const [u,v] of pts)assert.ok(Math.hypot(u-x,v-z)>.55,JSON.stringify({x,z,pts}))
    pts.push([x,z])
  }
  return pts.slice(-3)
}
test('a departure on either axis does not walk into a bandmate on open ground',()=>{
  for(const yaw of [0,.7,Math.PI/2,Math.PI])for(const [x,z] of place(free,yaw)){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    assert.ok(Math.abs(x*c-z*s)>.5&&Math.abs(x*s+z*c)>.5)
  }
})
test('a map arrival at either boom starts on the approach pavement in trail order',()=>{
  for(const sign of [-1,1])for(const yaw of [0,.72,-1.6,Math.PI]){
    const z=sign*7.7
    const w={...free,player:{x:.247,z},crossing:(x,z)=>Math.abs(z)<4.84}
    const pts=place(w,yaw)
    for(const [x,v] of pts)assert.ok(Math.abs(x-.247)>.55&&sign*(v-z)>.5,JSON.stringify({sign,yaw,pts}))
    assert.ok((pts[1][0]-pts[0][0])*sign>1.7)
    assert.ok((pts[0][0]-pts[2][0])*sign>.62)
  }
})
test('a wall between the pin and a clear tile still blocks that tile',()=>{
  const wall={...free,inside:(x,z)=>x<.44||x>.55}
  for(const a of [0,1,Math.PI/2,Math.PI])assert.ok(place(wall,a).every(([x])=>x<.44))
})
test('a landing filters the back of a gate and a drop, and makes room for the host',()=>{
  const ledge={...free,terrain:x=>x<-.49?-1:0,exits:[{distance:(x,z)=>Math.abs(z+.84),depth:(x,z)=>-z-.84}],
    inside:(x,z)=>z>=-.85}
  assert.ok(place(ledge,0,[[1.27,-.74]]).every(([x,z])=>x>=-.49&&z>-.62))
})
test('a tight stair leaves the party in one file, with no body inside a side wall',()=>{
  const steps={...free,inside:x=>Math.abs(x)<.22,terrain:(x,z)=>Math.round(z/.29)*.16}
  for(const a of [0,Math.PI/4,Math.PI/2])place(steps,a)
})
test('street arrival checks the direction of the next step on the surveyed ground',()=>{
  const city={...free,city:{clear:(x,z,u,v)=>x<1.5&&u===2&&v===7},frame:{global:(x,z)=>[x+2,z+7]}}
  assert.ok(place(city).every(([x])=>x< -.5))
})
