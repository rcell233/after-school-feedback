import test from 'node:test'
import assert from 'node:assert/strict'
import {shimoTown as plan,shimoPorts,shimoY} from '../src/city/shimo.ts'
import {Ground} from '../src/city/surface.ts'
import {westBed} from '../src/city/shimoSites.ts'
import {onCrossing,crossingStep,finishingCrossing,stopDepth} from '../src/city/levelCrossing.ts'
import {cycleBays,cycleZ} from '../src/city/theatreWalk.ts'
import {facade,southDoor} from '../src/city/shimoDining.ts'
import {spot} from '../src/city/shimoSurvey.ts'
import {bounds,shape} from '../src/city/blueprint.ts'
import {shimoStreets} from '../src/city/shimoSurvey.ts'
import {atPort,crossingX,platformX,platformZ,railAxis} from '../src/city/shimoPorts.ts'

const overlap=([x,y,z,k],[s,t,a,b],margin=.038)=>x<t-margin&&y>s+margin&&z<b-margin&&k>a+margin
function aligned(vertices,title){
  for(const [i,[x,z]] of vertices.entries()){
    const [u,v]=vertices[(i+1)%vertices.length]
    assert.ok(Math.abs(x-u)<1e-6||Math.abs(z-v)<1e-6,title+' has a diagonal edge')
  }
}

test('The theatre walk, crossing and side streets share the axes of the playable facades',()=>{
  for(const street of shimoStreets){
    aligned([street.a,street.b],street.key)
    assert.ok(street.length>0)
    for(const s of plan.solids){
      const [l,r,n,b]=bounds(s.area)
      assert.ok(!overlap([l-.295,r+.295,n-.295,b+.295],bounds([street.a,street.b]),-.001),s.kind+' obstructs '+street.key)
    }
  }
  for(const s of plan.solids)aligned(shape(s.area),s.kind)
  for(const [i,l] of plan.lots.entries()){
    const name=l.text??String(l.seed)
    for(const n of plan.lots.slice(0,i))assert.ok(!overlap(l.bounds,n.bounds),name+' overlaps '+n.seed)
    for(const s of plan.solids)assert.ok(!overlap(l.bounds,bounds(s.area)),name+' overlaps '+s.kind)
    for(const a of shimoStreets)assert.ok(!overlap(l.bounds,bounds(a.apron),.22),name+' extends into '+a.key)
  }
})
test('The public approaches to the west, central and club entrances stay level across their full width',()=>{
  for(const [id,p] of Object.entries(shimoPorts)){
    for(const side of [-1,0,1])for(const depth of [-1.12,-.78,-.39,0]){
      const [x,z]=atPort(p,depth,side*(p.width/2-.216))
      assert.ok(Math.abs(shimoY(x,z)-p.level)<.005,id+' has a step at the seam')
      for(const s of plan.solids){
        const [l,r,n,b]=bounds(s.area)
        assert.ok(x<=l||x>=r||z<=n||z>=b,id+' meets '+s.kind)
      }
    }
  }
})
test('Theatre Street has a clear approach and a single recessed entrance to the restaurant',()=>{
  const ground=new Ground(plan)
  const [cx,cz]=spot('T'),[x,,z]=southDoor
  const front=facade(southDoor).map
  for(const dx of [-.628,0,.628]){
    assert.ok(ground.clear(cx+dx,cz,cx+dx,z+2.65),'bench or planter blocks through foot traffic')
    assert.ok(ground.clear(x+.25+dx,z+2.65,x+.25+dx,z),'the open doorway must be usable')
    assert.equal(ground.reason(...front(.25+dx,-8.56)),'友和ビル')
  }
  assert.ok(ground.clear(cx,z+2.65,x+.25,z+2.65))
  for(const side of [-1,1])assert.equal(ground.reason(...front(.25+side*1.3,0)),'友和ビル')
  const [left,empty,right]=cycleBays
  assert.equal(ground.reason(left,cycleZ),'bike')
  assert.equal(ground.reason(right,cycleZ),'bike')
  assert.ok(ground.clear(empty,cycleZ-1,empty,cycleZ))
  assert.equal(ground.reason(empty,cycleZ+.375),'駐輪スタンド')
})
test('the town boundary does not draw a wall through the rails west of the public crossing',()=>{
  const [l,r,n,s]=westBed
  const ground=new Ground(plan)
  for(const sign of [-1,1]){
    const z=railAxis(platformX-crossingX,sign)
    assert.ok(z-1.367>=n&&z+1.367<=s)
    for(const w of plan.walls){
      assert.ok(!overlap([l,r,z-1.367,z+1.367],bounds([w.a,w.b]),-.004),JSON.stringify(w))
    }
    assert.ok(!ground.walkable(r+.075,z))
    assert.ok(ground.walkable(crossingX,z))
  }
})
test('stop at either gate with the rest of the band still crossing',()=>{
  for(const dir of [-1,1]){
    const exit=dir*stopDepth
    assert.ok(onCrossing(.6,exit-dir*.01))
    assert.ok(!onCrossing(.6,exit))
    assert.ok(!finishingCrossing(0,[1,2],[1,3]))
    assert.ok(finishingCrossing(exit,[1,dir*3.1],[1,dir*3.6]))
    const land=[0,1,2].map(i=>crossingStep([.25,exit],dir,i,.25))
    const back=[0,1,2].map(i=>crossingStep([.25,-exit],-dir,i,.25,-1))
    assert.deepEqual(back,land.map(([x,z])=>[x,-z]),'the return keeps each lane')
    for(const p of land){
      assert.ok(!onCrossing(...p))
      assert.ok(!finishingCrossing(exit,p,p))
    }
    const feet=[[.25,exit],...land]
    feet.forEach(([x,z],j)=>feet.slice(j+1).forEach(([u,v])=>assert.ok(Math.hypot(x-u,z-v)>.82)))
  }
})
test('Tracks line up with the crossing and stay behind the paid side on both approaches',()=>{
  for(const side of [-1,1]){
    assert.equal(railAxis(platformX-crossingX,side),side*1.831)
    for(const x of [-15.954,-9.624,-3.208,3.208,9.624,13.066]){
      const z=railAxis(-x,side)-platformZ
      assert.ok(z<=-4.34+.0001)
      if(side===1)assert.ok(Math.abs(z+4.34)<.0001)
    }
  }
})
