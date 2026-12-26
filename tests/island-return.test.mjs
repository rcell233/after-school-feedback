import test from 'node:test'
import assert from 'node:assert/strict'
import {loadModules} from './modules.mjs'
import {Vector3} from 'three'
import {coastTown} from '../src/city/hakkei.ts'
import {bentenX,bentenZ,bentenSeat,bentenExit,shrineFrame} from '../src/city/hakkeiHarbour.ts'
import {beamAt,seasideZ} from '../src/city/seasideCourse.ts'
const [{World},{Ground},{islandTown,bridgeX,bentenWidth,bridgeZ,islandZ,wayLights,bronzeGate,frontage,gateGardens},{Frame},{railArrow},{seatingPitch,walkFrame}]=await loadModules(
  'world/world','city/surface','city/enoshimaSite','world/layout','world/traffic','engine/walkCamera'
)

test('a map arrow follows its exit when the local axis changes or the player orbits',()=>{
  assert.equal(railArrow(0,0,-1),'↑')
  assert.equal(railArrow(0,-1,0),'←')
  assert.equal(railArrow(-Math.PI/2,-1,0),'↓')  // KK50 stairs
  assert.equal(railArrow(Math.PI/2,0,-1),'→')
  assert.equal(railArrow(4*Math.PI,0,1),'↓')
})

test('walking through the Katase photo group does not tip the lens upwards or downwards',()=>{
  for(const z of [-10,-4,-2.716,-.2,1,3]){
    const w={id:'katase',player:{x:.411,z}}
    for(const angle of [Math.PI/2,0,-Math.PI/2])assert.equal(seatingPitch(w,angle),0)
  }
})

test('the Seaside Line stays above the gate view from the seat to the torii',()=>{
  const city=new Ground(coastTown),frame=new Frame(...shrineFrame)
  let prev
  for(const [x,z] of [[bentenX+bentenSeat[0],bentenZ+bentenSeat[1]],
    [bentenX+bentenExit[0],bentenZ+bentenExit[1]],[-54,-55.45],[-54,-47.94],[-50,-47.94]]){
    const [u,v]=frame.local(x,z),aim=new Vector3(),player={x:u,z:v,ground:city.height(x,z)}
    const lens=walkFrame({id:'shrine',frame,player,city},aim,0,0)
    assert.equal(lens.yaw+frame.yaw,0)
    if(prev)assert.deepEqual(lens,prev)
    prev=lens
    const [,az]=frame.global(aim.x,aim.z)
    const pitch=lens.pitch*Math.PI/180,half=lens.fov*Math.PI/360
    for(const aspect of [1.12,1477/918,1.9]){
      const d=lens.width/aspect/(2*Math.tan(half))
      const run=az+Math.cos(pitch)*d-(seasideZ+1.744)
      // The lower face of the deck must not cut into the upper fifth
      // of the composition, even at the portrait distance.
      const rayY=aim.y+d*Math.sin(pitch)-run*Math.tan(pitch-Math.atan(.6*Math.tan(half)))
      if(run>0)assert.ok(rayY<beamAt(x)-.31,JSON.stringify({x,z,aspect,rayY}))
    }
  }
})

const city=new Ground(islandTown)
test('the lamp shoes fit in the joint between the road and footbridge',()=>{
  for(const [x,z] of wayLights){
    assert.ok(x+.136<bridgeX(z)-bentenWidth/2)
    assert.ok(x-.136>bridgeX(z)-6.444+6.734/2)
  }
})

test('the copper crown and the planted approach fit between the actual inn plots',()=>{
  const {x,z,pier,lanternZ}=bronzeGate
  const inns=frontage.filter(([,kind])=>kind==='inn')
  assert.equal(inns.length,2)
  const coping=4.612+.034
  for(const [[l,r,n,s]] of inns){
    assert.ok(z>=n&&z<s)
    assert.ok(r<x-coping-.46||l>x+coping+.46,'clear of the projecting guest room windows')
  }
  for(const [l,r,n,s] of gateGardens){
    assert.ok(!city.walkable((l+r)/2,(n+s)/2))
  }
  for(const sign of [-1,1]){
    assert.ok(!city.walkable(x+sign*pier,z))
    assert.ok(!city.walkable(x+sign*pier,lanternZ))
    for(const offset of [0,1.85,3.949]){
      const a=x+sign*offset
      assert.ok(city.clear(a,lanternZ+1,a,z-4.719),'keep the two outer paths open')
    }
  }
  // A visitor can cross the new striped walk, approach the plaque,
  // then continue through the middle of the shopping street.
  assert.ok(city.clear(x,islandZ-.6,x,z))
  assert.ok(city.clear(x,z,x+bronzeGate.plaque[0],z+bronzeGate.plaque[1]))
  assert.ok(city.clear(x,z,x,-158))
})

for(const hz of [30,60,120,160])test('one unsteered key traverses both curved rails at '+hz+' Hz',()=>{
  const frame=new Frame()
  const w=Object.assign(Object.create(World.prototype),{frame,city,actors:[],animals:[],exits:[],neighbours:[],height:city.height})
  for(const direction of [-1,1])for(const speed of [2.43,4.17]){
    const start=direction<0?bridgeZ+1:islandZ-.5
    const target=direction<0?islandZ-.6:bridgeZ+.6
    const u=bridgeX(start)
    const actor={pos:{x:u,z:start},place(x,z){this.pos={x,z}},get x(){return this.pos.x},get z(){return this.pos.z}}
    for(let i=0;i<Math.ceil(91*hz/speed)&&direction*(target-actor.z)>0;i++){
      const z=actor.z
      w.move(actor,0,direction*speed/hz,true)
      assert.ok(direction*(actor.z-z)>0,'stopped at '+JSON.stringify(actor.pos))
      assert.ok(Math.abs(actor.x-bridgeX(actor.z))<bentenWidth/2,'outside the rail')
    }
    assert.ok(direction*(target-actor.z)<=0,JSON.stringify({direction,speed,at:actor.pos}))
  }
})
