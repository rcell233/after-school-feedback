import test from 'node:test'
import assert from 'node:assert/strict'
import {loadModules} from './modules.mjs'

const [{Ground,radius},{coastTown}]=await loadModules('city/surface','city/hakkei')
const coast=new Ground(coastTown)
function field(...areas){
  return new Ground({height:()=>0,marks:[],land:[[-4,4,-4,4]],solids:areas.map(area=>({area,kind:'wall'})),lots:[],walls:[],street:[]})
}

test('diagonal strides brush the post on the west rim of the pier without snagging',()=>{
  for(const hz of [25,30,60,90,144,240])for(const speed of [2.13,3.75]){
    let x=47.131,z=.906,touches=0
    const dx=Math.sin(.125)*speed/hz,dz=-Math.cos(.125)*speed/hz
    for(let i=0;i<7*hz/speed&&z>-4.818;i++){
      const u=x+dx,v=z+dz
      let step=[u,v]
      if(!coast.walkable(u,v)||coast.clipsCorner(x,z,u,v)){step=coast.slide(x,z,u,v);touches++}
      assert.ok(step,'stuck at '+[x,z,hz,speed])
      assert.ok(coast.clear(x,z,...step),'crossed a corner')
      assert.ok(Math.hypot(step[0]-x,step[1]-z)<=speed/hz+1e-9)
      ;[x,z]=step
    }
    assert.ok(touches&&z<=-4.818)
  }
})

test('a rotated lot preserves the tangential component and stops a head-on stride',()=>{
  for(const yaw of [0,.01,.73,-.73,1.57,2.34,3.04]){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const p=(x,z)=>[x*c-z*s,x*s+z*c]
    const a=field([p(-2,0),p(2,0),p(2,1),p(-2,1)])
    const start=p(.031,-radius-.023)
    assert.equal(a.slide(...start,...p(.031,-radius+.046)),undefined)
    const end=a.slide(...start,...p(.089,-radius+.046))
    assert.ok(end&&a.clear(...start,...end))
    assert.ok(Math.abs(end[0]*c+end[1]*s-.089)<1e-8)
    assert.ok(Math.abs(end[1]*c-end[0]*s+radius)<.001)
  }
})

test('a concave corner cannot eject the player into a second wall',()=>{
  const a=field([0,2,-3,2],[-3,2,0,2])
  assert.equal(a.slide(-.202,-.207,-.137,-.134),undefined)
  assert.equal(a.slide(-.202,-.207,-.137,-.207),undefined)
  assert.equal(a.slide(-.202,-.207,-.247,-.253),undefined)
})
