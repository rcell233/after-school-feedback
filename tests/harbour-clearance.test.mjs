import test from 'node:test'
import assert from 'node:assert/strict'
import {bounds,shape,rectShape} from '../src/city/blueprint.ts'
import {contains,Ground} from '../src/city/surface.ts'
import {coastTown} from '../src/city/hakkei.ts'
import {bentenX,bentenZ,bentenSeat,bentenExit,bentenLocal,shrineFrame,biwaShore,hakkeiBerths,harbourMarks,buoyEye} from '../src/city/hakkeiHarbour.ts'
import {floralMasts,floralRails,floralTrees} from '../src/city/flowerApproach.ts'
import {insulator,mastHeading,conductor,livePins} from '../src/city/serviceRun.ts'

const area=polygon=>({polygon,box:bounds(polygon),pad:0})
import {seasidePiers,routeBearings,seasideBed,throat,buffers,trackPitch,tyreOffset,parked,carPose,beamAt,railHead} from '../src/city/seasideCourse.ts'
const footings=seasidePiers.map(({x,z})=>[x-1.124,x+1.124,z-1.085,z+1.085])
const shores=[...coastTown.land,...biwaShore,...footings].map(f=>area(shape(f)))
const fleets=Object.entries(hakkeiBerths).map(([name,berth])=>({name,foot:envelope(berth)}))
test('the gate treads and both quay joins are supported underfoot in the town frame',()=>{
  const floor=new Ground(coastTown)
  const walk=(x,z,y)=>{
    assert(floor.walkable(x,z),[x,z,floor.reason(x,z)].join(' '))
    assert(Math.abs(floor.height(x,z)-y)<.001,[x,z,y].join(' '))
  }
  for(const [v,h] of [[.225,.436],[bentenSeat[1],.218],[.72,0],[bentenExit[1],0]]){
    const [u,d]=bentenLocal(bentenSeat[0],v)
    walk(shrineFrame[0]-d,shrineFrame[2]+u,h)
  }
  for(let x=-53.73;x<bentenX+bentenExit[0];x+=.031)walk(x,bentenZ+bentenExit[1],0)
  for(const z of [bentenZ+bentenExit[1],-47.93]){
    for(let x=-52;x<-49;x+=.013)
      assert(biwaShore.some(([l,r,n,s])=>x>=l&&x<=r&&z>=n&&z<=s),'gap in stone at '+[x,z])
  }
  for(const [x,z] of [[bentenX,bentenZ],[-49,-52.71],[-46.7,-54.52]])
    assert(!floor.walkable(x,z),'missing gate or rail at '+[x,z])
})
function transform([x,z,yaw,,s],u,v){
  const a=Math.sin(yaw),b=Math.cos(yaw)
  return [x+(u*b+v*a)*s,z+(-u*a+v*b)*s]
}
function envelope(berth){
  // Include the lower fender rings, outboard and rolling gunwale, not just
  // the centreline or the wake texture. The painter line has its own test.
  return area(rectShape([-1.225,1.225,-2.87,2.595]).map(([u,v])=>transform(berth,u,v)))
}
// Dense edges with a safety radius larger than half the spacing catch a
// corner even on the non-convex channel and the ends of the bridge.
function edges(a,b,pad){
  const path=a.polygon
  return path.some(([x,z],i)=>{
    const [u,v]=path[(i+1)%path.length]
    const n=Math.ceil(Math.hypot(u-x,v-z)/.05)
    for(let j=0;j<n;j++)if(contains(b,x+(u-x)*j/n,z+(v-z)*j/n,pad))return true
    return false
  })
}
const conflict=(a,b,pad=.19)=>edges(a,b,pad)||edges(b,a,pad)
const ashore=a=>shores.some(b=>conflict(a,b))
test('the photographed Seto launch and the old tip berth both crossed the stone edge',()=>{
  assert.ok(ashore(envelope([-45.821,-45.269,-.322,0,.87])))
  assert.ok(ashore(envelope([-42.421,-49.914,.717,5,.811])))
})
test('moving hulls clear the rendered masonry, quays and each other in town space',()=>{
  for(const [i,a] of fleets.entries()){
    assert.ok(!ashore(a.foot),a.name+' crosses the shoreline')
    for(const b of fleets.slice(0,i))
      assert.ok(!conflict(a.foot,b.foot,.31),a.name+' overlaps '+b.name)
  }
})
test('bow lines and floating marks remain in open water',()=>{
  for(const [x,z] of harbourMarks){
    assert.ok(!shores.some(q=>contains(q,x,z,.413)),[x,z]+' on the bank')
    for(const {name,foot} of fleets)assert.ok(!contains(foot,x,z,.438),[x,z]+' touches '+name)
  }
  for(const [key,berth] of Object.entries(hakkeiBerths)){
    const [u,,v]=buoyEye
    const [bx,bz]=transform(berth,u,v)
    assert.ok(!shores.some(q=>contains(q,bx,bz,.31)),key+' mooring float on the bank')
    for(const [x,z] of harbourMarks)assert.ok(Math.hypot(bx-x,bz-z)>.412,key+' float on channel marker')
    for(let k=0;k<=50;k++){
      const [x,z]=transform(berth,.104,2.058+k*.0481)
      assert.ok(!shores.some(q=>contains(q,x,z,.19)),key+' painter meets land')
      for(const {name,foot} of fleets)
        if(name!==key)assert.ok(!contains(foot,x,z,.21),key+' painter fouls '+name)
    }
  }
})
test('the elevated line clears the water and the three cars stay level beside the platform',()=>{
  for(const x of [parked-trackPitch,parked,parked+trackPitch]){
    const {tilt,y}=carPose(x)
    assert.equal(tilt,0)
    assert.equal(y,seasideBed+railHead+.012)
  }
  assert.ok(trackPitch+2.864+.183<buffers,'cab against the buffer')
  assert.ok(throat>parked+trackPitch+2.864,'front cab extends beyond the platform')
  const columns=coastTown.solids.filter(m=>m.kind==='シーサイドライン橋脚')
  assert.deepEqual(columns.map(c=>c.area),seasidePiers.filter(p=>p.signed||p.street).map(p=>p.obstacle))
  for(const p of seasidePiers.filter(p=>p.street))assert.ok(p.obstacle[2]>-40.45)
  for(let x=parked-trackPitch;x<routeBearings.at(-1)[0]-buffers+trackPitch;x+=.0625){
    const {y,tilt}=carPose(x),c=Math.cos(tilt),s=Math.sin(tilt)
    for(const sign of [-1,1]){
      const u=x+c*tyreOffset*sign+.012*s
      const contact=y+s*tyreOffset*sign-.012*c
      assert.ok(Math.abs(contact-beamAt(u)-railHead*c)<.006,'wheel left rail at '+x)
    }
    const next=carPose(x+trackPitch)
    for(const h of [.45,2.54]){
      const gap=trackPitch-2.784*(c+Math.cos(next.tilt))+h*(s-Math.sin(next.tilt))
      assert.ok(gap>.091&&gap<.68,'ends fouled or bellows pulled apart at '+x)
    }
  }
})
test('the approach from the residential alley opens onto the station plaza, with the planter rail still solid',()=>{
  const floor=new Ground(coastTown)
  for(let x=-91.42;x<=-90.21;x+=.04)for(let z=-22;z>=-29.99;z-=.041)
    assert(floor.walkable(x,z),[x,z,floor.reason(x,z)].join(' '))
  assert(!floor.walkable(-92.32,-26.53))
  assert(!floor.walkable(-87.35,-27.39))
})
test('both florist spans terminate on their porcelain pins and keep the central pavement clear',()=>{
  const yaw=mastHeading(floralMasts[0],floralMasts.at(-1))
  assert.equal(floralMasts.length,3)
  for(const [i,head] of floralMasts.entries()){
    const [u,,v]=head
    assert.ok(u+.196< -1.41)
    if(!i)continue
    for(const pin of livePins){
      const a=insulator(floralMasts[i-1],yaw,pin),b=insulator(head,yaw,pin)
      const points=conductor(a,b,.515)
      assert.deepEqual(points[0],a)
      assert.deepEqual(points.at(-1),b)
      assert.ok(Math.min(...points.map(p=>p[1]))>5.6)
      assert.ok(Math.abs(b[0]-u)<1&&Math.abs(b[2]-v)<.1)
    }
  }
  for(const [u,v] of floralTrees){
    assert.ok(u+.466< -1.41)
    for(const [x,a,b] of floralRails)
      if(a<v&&v<b)assert.ok(u-.466>x+.0515,'the rail crosses a well')
    for(const [x,,z] of floralMasts)assert.ok(Math.hypot(u-x,v-z)>.79)
  }
})
