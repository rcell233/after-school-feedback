// Bearings are in district coordinates, including on rotated street cells.
// This catches spurious edits even if the animated camera never reaches them.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {loadModules} from './modules.mjs'
import {Vector3} from 'three'

const [{Framing},{walkFrame},{districtFor}]=await loadModules(
  'engine/framing','engine/walkCamera','world/layout'
)

function survey(id,x,z,city=true){
  const frame=districtFor(id).frames[id],[u,v]=frame.local(x,z)
  return {id,frame,player:{x:u,z:v,ground:0},city:city?{plan:{paving:[]},sites:new Set([id]),counters:[]}:undefined}
}
function walker(mode='guided',fps=60){
  const camera=new Framing(),cuts=[]
  camera.mode=mode
  let t=0
  return {cuts,at(point,seconds=.91){
    const w=survey(...point)
    for(let i=0;i<Math.round(fps*seconds);i++){
      t+=1/fps
      if(camera.step(w,t))cuts.push(camera.bearing(w))
    }
    return camera.bearing(w)
  }}
}

// Outside, just inside, a short retreat, the main subject, and a full exit.
for(const [name,main,angle,outside,entry,edge,subject,exit] of [
  ['Seto approach',0,90,['jinja',-72,-52],['jinja',-75.6,-52],['jinja',-75,-52],['jinja',-85,-52],['jinja',-73.2,-52]],
  ['school gates',0,90,['shuka',-35,61],['shuka',-39.16,61],['shuka',-38.5,61],['shuka',-44.26,61],['foyer',-52.3,61,false]],
  ['Katase arch',0,-90,['oe16',13,1,false],['katase',7.9,1],['katase',8.5,1],['katase',-1,1],['katase',-20,1]],
  ['Suruga lane',-90,0,['suruga',-24.3,35],['suruga',-28.4,35],['suruga',-27.8,35],['suruga',-39.23,14.49],['meidai',-22.9,35]],
  ['Nichidai lane',-90,0,['nichidai',36,25],['nichidai',36,28.6],['nichidai',36,27.9],['nichidai',28.2,57.07],['nichidai',36,25]]
]){
  test(name+' holds its axis on stops, reversals and a brief toe over the boundary',()=>{
    for(const fps of [24,60,144]){
      const {at,cuts}=walker('guided',fps)
      assert.equal(at(outside),main)
      assert.equal(at(entry,.14),main)
      assert.equal(at(edge),main)
      assert.equal(at(entry),angle)
      for(let k=0;k<3;k++){
        assert.equal(at(edge),angle)
        assert.equal(at(entry),angle)
      }
      assert.equal(at(subject),angle)
      assert.equal(at(exit),main)
      assert.deepEqual(cuts,[angle,main])
      assert.equal(walker().at(subject),angle)
      assert.equal(walker('fixed').at(subject),main)
    }
  })
}
test('the school sliding door holds whichever view the walker arrived with',()=>{
  const {at,cuts}=walker(),sill=['foyer',-50.4,61,false]
  assert.equal(at(['shuka',-44,61]),90)
  assert.equal(at(sill),90)
  assert.equal(at(['foyer',-54,61,false]),0)
  assert.equal(at(sill),0)
  assert.deepEqual(cuts,[0])
})
test('no direction change through STARRY, station transfers or a walk along Meidai-dori',()=>{
  for(const [angle,path] of [
    [0,[['shimoeast',0,0],['street',15,7],['bend',45,25],['steps',58,24,false],['bar',55,19,false],['stage',47,20,false]]],
    [0,[['rotary',-96,-28],['skywalk',-106,-25],['kk50',-122,-36,false]]],
    [0,[['ome',-19,10],['itsuka',-35,43],['shuka',-35.2,61.5],['matsu',-35,70]]],
    [-90,[['jc03',30.8,-10.8,false],['ochagate',17,-11,false],['ochano',8,-6],['meidai',8,38.5],['kurosawa',13,38.5,false]]]
  ]){
    const {at,cuts}=walker()
    for(const p of [...path,...path.toReversed()])assert.equal(at(p),angle,p[0])
    assert.deepEqual(cuts,[])
  }
})
test('an angled street camera does not snap its aim when passing due north at a shop',()=>{
  const w=survey('nichidai',31.3,57.07)
  const last=new Vector3()
  for(let angle=0;angle<78;angle+=.5){
    const now=new Vector3()
    walkFrame(w,now,angle,0)
    if(angle)assert.ok(now.distanceTo(last)<.083)
    last.copy(now)
  }
})
