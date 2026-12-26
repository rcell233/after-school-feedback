import test from 'node:test'
import assert from 'node:assert/strict'
import {loadModules} from './modules.mjs'
const [{Company},{Frame}]=await loadModules('world/company','world/layout')

function group(id){
  function actor(x,z=0){
    return {x,z,phase:0,dir:0,root:{visible:true},contact:{visible:true},ground:0,
      place(x,z){this.x=x;this.z=z},walk(d){this.phase+=d},face(){},wear(){}}
  }
  const f=new Frame(-77.81,11.4,22.31,90)
  const partners=[1,2,3].map(role=>({role,actor:actor(-1-role*1.06)}))
  const w={id,frame:f,partners,player:actor(0),outing:true,guestSeats:new Map(),exits:[],
    inside:()=>true,terrain:()=>0,companySlot(role){return partners[role-1]}}
  const g=new Company({plan:{name:'enoshima'},current:w,cells:new Map([[id,w]]),mains:new Map(partners.map(o=>[o.role,id]))})
  return {g,w,partners}
}

for(const hz of [24,60,144]){
  test('a rotating view and a reversal on a fixed floor cannot accelerate a walk at '+hz+' Hz',()=>{
    const {g,w,partners}=group('eastin')
    let travelled=0
    for(let i=0;i<11*hz;i++){
      const prev=partners.map(o=>[o.actor.x,o.actor.z,o.actor.phase])
      const t=i/hz
      w.player.x=Math.min(t,4,Math.max(1,8.4-t))*2.429
      g.step(1/hz,{yaw:Math.sin(4*t)},true)
      for(const [j,{actor:a}] of partners.entries()){
        const [x,z,phase]=prev[j],d=Math.hypot(a.x-x,a.z-z)
        assert.ok(d*hz<2.71,'A route corner turned into a sprint')
        assert.ok(a.phase-phase<=d+.00001,'Walk cycle followed a virtual waypoint')
        travelled+=d
      }
    }
    assert.ok(travelled>30,'Stationary followers do not count as a walk')
  })
  test('calling the lift does not advance a passenger to their future waypoint at '+hz+' Hz',()=>{
    const {g,w,partners}=group('candle')
    // The floor and the lift share coordinates. The trail already reaches
    // the car, but the followers are still walking along the corridor.
    for(const m of g.team)m.route=w.frame.global(-.82,0)
    w.lift='up'
    for(let i=0;i<5*hz;i++){
      const prev=partners.map(o=>[o.actor.x,o.actor.z])
      g.step(1/hz,{yaw:0},true)
      for(const [j,{actor:a}] of partners.entries()){
        const [x,z]=prev[j]
        assert.ok(Math.hypot(a.x-x,a.z-z)*hz<2.71,'Jumped on boarding')
        if(!w.boardingLift)assert.ok(Math.abs(a.x)<1.06&&Math.abs(a.z)<.965,'Departed with someone still on the landing')
      }
    }
    assert.equal(w.boardingLift,false)
    assert.equal(new Set(partners.map(o=>o.actor.x)).size,3)
  })
}
