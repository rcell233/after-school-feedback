import test from 'node:test'
import assert from 'node:assert/strict'
import {koenjiTown} from '../src/city/koenjiPlan.ts'
import {lanes,outerLanes,places} from '../src/city/koenjiSurvey.ts'
import {Ground} from '../src/city/surface.ts'
import {CityPaths} from '../src/city/path.ts'
import {loadModules} from './modules.mjs'

const ground=new Ground(koenjiTown)
test('Koenji blocks line up with the junctions and do not overlap',()=>{
  for(const q of [...lanes,...outerLanes]){
    assert.ok(q.length>0&&(!q.dx||!q.dz),q.start+'–'+q.end)
  }
  for(const [i,a] of koenjiTown.lots.entries())for(const b of koenjiTown.lots.slice(i+1)){
    const [l,r,n,s]=a.bounds,[u,v,y,z]=b.bounds
    assert.ok(r<=u||l>=v||n>=z||s<=y,'overlap between '+a.seed+' and '+b.seed)
  }
})
test('Side streets, the two cross streets and the full school gate are open to pedestrians',()=>{
  for(const q of lanes){
    // The avenue has a central guard rail. Cross it at the marked openings.
    if(q.road==='avenue')continue
    const stop=q.end==='WExit'?1.95:.65
    for(const offset of [-1.4,0,1.4]){
      const a=q.at(.65,offset),b=q.at(q.length-stop,offset)
      assert.ok(ground.clear(...a,...b),q.start+'–'+q.end+' at '+offset)
    }
  }
  for(const [x] of [places.WC,places.Junction,places.Stop,places.EA])assert.ok(ground.clear(x,-14,x,1))
  for(const z of [59.74,61.176,62.61])assert.ok(ground.clear(-34.908,z,-39.55,z))
  assert.equal(ground.walkable(-38.2,58.854),false,'gatepost remains solid')
})
test('Walking directions connect the subway, the arcade, the park, the temple and the school',()=>{
  const paths=new CityPaths(ground),exit=[-16.74,9.472]
  for(const target of [places.Mint,places.WestTurn,places.Garden,[-46.34,43.68],[-6.64,38.2],[-49,61.199],[-44.163,65.25]]){
    for(const [a,b] of [[exit,target],[target,exit]]){
      const steps=paths.find(a,b)
      assert.ok(paths.last.reached,a+' to '+b)
      let last=a
      for(const next of steps){assert.ok(ground.clear(...last,...next),last+' to '+next);last=next}
      assert.ok(Math.hypot(last[0]-b[0],last[1]-b[1])<.15)
    }
  }
})

test('A sideways step can leave either face of a recessed school door even before the latch opens',async()=>{
  const [{koenji},{Passage,connect},{World},{roomSurvey},{inRoom}]=await loadModules(
    'world/layout','world/seam','world/world','ui/cartographyFloors','ui/cartography')
  for(const spec of koenji.joins.filter(q=>['rear','front','sickbay','roofdoor'].includes(q.id))){
    const passage=new Passage(spec)
    const cell=id=>Object.assign(Object.create(World.prototype),{
      id,frame:koenji.frames[id],bounds:roomSurvey[id].b,restrict:(x,z)=>inRoom(id,x,z,false),
      exits:[],actors:[],animals:[],barriers:[],hot(){return {}}
    })
    connect(passage,cell(spec.from),cell(spec.to))
    for(const end of passage.ends)for(const dir of [-1,1])for(const open of [false,true]){
      passage.angle=Number(open)
      const w=end.world,[x,z]=end.at(open?.04:.321,dir*(end.span-.02))
      const actor=w.player={pos:{x,z},get x(){return this.pos.x},get z(){return this.pos.z},
        place(x,z){this.pos={x,z}},walk(){}}
      if(!open)assert.equal(w.inside(...end.at(.05)),false,'closed door stays solid')
      for(let i=0;i<26;i++)w.move(actor,dir*end.nz*.044,-dir*end.nx*.044)
      assert.ok(end.side(actor.x,actor.z)*dir>end.span+.015,end.id+' from '+w.id+' direction '+dir+' open '+open)
    }
  }
})
