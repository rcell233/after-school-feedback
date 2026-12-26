import test from 'node:test'
import assert from 'node:assert/strict'
import {stepsInto,footSpace} from '../src/world/feet.ts'
import {loadModules} from './modules.mjs'
const [{Passing},{passer}]=await loadModules('world/passing','scenes/extras')

function walker(route,limit=1.07,inside=()=>true){
  const a={ground:0,place(x,z){this.x=x;this.z=z},walk(d){this.moving=d>0}}
  const w={id:'living',actor(id,x,z,dir){a.place(x,z);a.dir=dir;return a},
    player:{x:0,z:0,ground:0},terrain:()=>0,inside,exits:[],streetYaw:0,frames:[]}
  passer(w,11,route,limit)
  return {w,a,step:w.frames[0]}
}
test('a standing shopper and a stopped walker stay planted through camera and player turns',()=>{
  for(const d of [.13,.34,.7,1.2,1.66]){
    const lane=new Passing()
    assert.deepEqual(lane.toward(0,d,0,d,0,0,()=>true),[0,d])
    const {w,a,step}=walker([[0,d,3,2],[0,3]])
    for(let i=0;i<172;i++){
      w.streetYaw=i*.075;w.player.x=.77*Math.sin(i*.15)
      step(1/60)
      assert.deepEqual([a.x,a.z,a.dir],[0,d,2])
    }
  }
})
test('a passer glances across the player in projection without leaving the pavement line',()=>{
  for(const yaw of [0,.51,1.5036,-1.379,Math.PI]){
    const {w,a,step}=walker([[-2,.61],[2,.61,5]])
    w.streetYaw=yaw
    for(let i=0;i<267;i++){
      step(1/60)
      assert.equal(a.z,.61)
    }
    assert.ok(a.x>1.96)
  }
})
test('an occupied footpath permits a small detour only on the walkable side, at ordinary pace',()=>{
  for(const hz of [20,60,144])for(const rail of [-1,1]){
    const fit=(x,z)=>x*rail<.09
    const {a,step}=walker([[0,-2.7],[0,2.7,6]],1.05,fit)
    let side=0
    for(let i=0;i<6.4*hz;i++){
      const {x,z}=a
      step(1/hz)
      assert.ok(!stepsInto(x,z,a.x,a.z,0,0,footSpace)&&fit(a.x,a.z))
      assert.ok(Math.hypot(x-a.x,z-a.z)*hz<=1.051)
      side=Math.max(side,Math.abs(a.x))
    }
    assert.ok(side>.41&&side<.59&&a.z>2.66,JSON.stringify({hz,rail,side,z:a.z}))
  }
})
test('wait for space in a narrow passage without accumulating catch-up speed',()=>{
  for(const hz of [30,60,120]){
    const {w,a,step}=walker([[0,-1.54],[0,1.69,2]],1.18,x=>Math.abs(x)<.013)
    for(let i=0;i<4*hz;i++)step(1/hz)
    assert.ok(a.z<-.4&&a.z>=-1.13&&!a.moving)
    w.player.x=1.19
    for(let i=0;i<3*hz;i++){
      const before=a.z
      step(1/hz)
      assert.ok((a.z-before)*hz<=1.181)
    }
    assert.ok(a.z>1.66)
  }
})
test('a different storey does not share foot contact',()=>{
  const {w,a,step}=walker([[0,-1.4],[0,1.4,3]])
  w.player.ground=3.2
  for(let i=0;i<210;i++){step(1/60);assert.equal(a.x,0)}
  assert.ok(a.z>1.37)
})
