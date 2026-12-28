import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {loadModules} from './modules.mjs'

const [{World},{Kit},{m03,umeone},{Passage,connect},{koenji},{survey},{trainDoors,trainAnchor,dockSide}]=await loadModules(
  'world/world','engine/geometry','scenes/ume','world/seam','world/layout','city/surface','world/network'
)

// Build actual station floors, barriers and reader transforms without a canvas.
function stationCell(id){
  const light={center:new Vector3(),lamp(){},signs:{label(){},make(){}}}
  const kit=new Kit(light)
  kit.geo=()=>{}
  return Object.assign(Object.create(World.prototype),{
    id,frame:koenji.frames[id],light,kit,scene:new Group(),moving:()=>new Group(),
    actors:[],animals:[],neighbours:[],exits:[],barriers:[],frames:[],spots:[],
    tune(){},actor(){},height:()=>0
  })
}
const station=stationCell('m03'),hall=stationCell('umeone'),street=stationCell('ome')
m03(station)
umeone(hall)
street.city=survey(koenji.town)
street.height=(x,z)=>street.city.height(...street.frame.global(x,z))
for(const [id,from,to] of [['umeticket',station,hall],['umeexit',hall,street]]){
  connect(new Passage(koenji.joins.find(j=>j.id===id)),from,to)
}

test('M03 admits the entire opening between the two piers, with the piers still solid',()=>{
  for(const side of [-1,1]){
    for(const offset of [0,.7,1.4,2.1,2.4,2.66,2.86]){
      const x=-5.638+side*offset
      for(let z=1.96;z<3.64;z+=.025)assert.ok((z<2.677?station:hall).inside(x,z))
    }
    assert.equal(station.inside(-5.638+side*2.97,2.54),false)
  }
  for(const {x,z,title} of hall.spots)assert.ok(hall.inside(x,z),title)
})

test('each M03 platform door leads to the tactile path only after the carriage opens',()=>{
  const side=dockSide('m03'),car=stationCell('train')
  car.frame=trainAnchor(station.frame,side)
  const doors=trainDoors('m03',station.frame,side)
  assert.equal(doors.length,4)
  for(const spec of doors){
    const passage=new Passage(spec)
    connect(passage,station,car)
    assert.equal(station.inside(spec.x,spec.z),false)
    passage.angle=1
    for(let z=Math.abs(spec.z);z>=0;z-=.05)assert.ok(station.inside(spec.x,z*side))
    const x0=Math.min(-5.638,spec.x),x1=Math.max(-5.638,spec.x)
    for(let x=x0;x<=x1;x+=.05)assert.ok(station.inside(x,0))
    passage.angle=0
    assert.equal(station.inside(spec.x,spec.z),false)
  }
})

test('all four IC readers guide short and long strides to an open lane in both directions',()=>{
  const actor={pos:{},get x(){return this.pos.x},get z(){return this.pos.z},place(x,z){this.pos={x,z}}}
  for(const hz of [30,60,120,144])for(const dir of [-1,1]){
    for(const offset of [-2.1,-1.401,-.7,0,.7,1.401,2.1]){
      const x=-5.638+offset
      actor.place(x,5.768-dir*1.66)
      for(let i=0;i<hz*2&&dir*(actor.z-5.768)<1.46;i++){
        hall.move(actor,0,dir*2.43/hz,true)
        assert.ok(hall.inside(actor.x,actor.z))
      }
      assert.ok(dir*(actor.z-5.768)>=1.46,JSON.stringify({hz,dir,offset,at:actor.pos}))
      if([0,1.401].includes(Math.abs(offset)))assert.equal(actor.x,x)
      else assert.equal(hall.inside(x,5.768),false)
    }
  }
})

test('both edges of the Umezato stairs reach street level across two flights and the landing',()=>{
  for(const side of [-1,0,1]){
    const z=9.472+side*1.052
    let last=4.628
    for(let x=-16.86;x< -6.5;x+=.033){
      const cell=x< -15.982?street:hall,[u,v]=cell.frame.local(x,z)
      assert.ok(cell.inside(u,v))
      const h=cell.terrain(u,v)+cell.frame.y-hall.frame.y
      assert.ok(h<=last+1e-6&&last-h<.18)
      last=h
    }
    assert.equal(last,0)
    assert.equal(hall.terrain(-11.5,z),2.314)
    if(side)assert.equal(hall.inside(-11.5,9.472+side*1.15),false)
  }
})
