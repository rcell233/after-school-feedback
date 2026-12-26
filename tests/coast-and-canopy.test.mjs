import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Group,MeshBasicMaterial} from 'three'
import {from} from '../scripts/structure-load.mjs'
const {bayLevel,islandLevel}=await from('world/shore')
const {Sight}=await from('engine/sight')
const {SightFaces}=await from('engine/sightFaces')
const {Kit}=await from('engine/geometry')
const {record,replay,recording}=await from('engine/packet')

test('the alley, district caption and water rail share one audible shoreline',()=>{
  const at=z=>bayLevel(-18.94,z)
  assert.equal(at(0),0)
  assert(at(-15)>.1&&at(-15)<at(-19.244))
  assert(at(-19.244)<at(-25)&&at(-25)<at(-31))
  assert(at(-35)>.95)
  for(let z=0;z>-36;z-=.05){
    const slope=at(z-.05)-at(z)
    assert(slope>=0&&slope<.004)
  }
  // Moving along the wall crosses the Seto, Bay and Ocean label boundaries.
  for(let x=-48;x<=19;x+=.25)assert(bayLevel(x,-34.1)>.97)
  assert(bayLevel(42,3)>0&&bayLevel(42,3)<.5)
})
test('the exposed walkway and the submerged R134 crossing have different acoustics',()=>{
  assert(islandLevel(-34.32,0,-13)>islandLevel(-34.32,-2.72,-13))
  assert(islandLevel(-66,-1.16,-43)>.97)
  for(let z=-31.24;z>-117.82;z-=.4)assert(islandLevel(-38,1,z)>.94)
  assert(islandLevel(-42,.3,-126)>islandLevel(-42,9,-170))
})
test('transparent leaf gutters and a narrow trunk do not open a whole tree',()=>{
  const mask=(alpha,bark=false)=>{
    const s=new SightFaces(),index=[0,1,2,2,1,3]
    // Plane faces the walker. The visible centre only samples the middle
    // two columns. Flip atlas alpha without changing the shape at all.
    const add=(radius,z,texture)=>{
      const p=[-radius,0,z,radius,0,z,-radius,2,z,radius,2,z]
      s.add(p,index,0,texture);s.add(p,index,3,texture)
    }
    add(1,2,{width:4,height:1,alpha:Uint8Array.from(alpha),uv:[0,0,1,0,0,1,1,1]})
    if(bark)add(.068,1)
    return s.obscures(0,0,0,0,1,1,12,false)
  }
  assert.equal(mask([255,0,0,255]),false)
  assert.equal(mask([255,122,122,255],true),false)
  assert.equal(mask([0,123,123,0]),true)
  assert.equal(mask([0,255,255,0]),true)
})
test('a raised planter shadow and translucent pane never remove the object behind them',()=>{
  const camera=new PerspectiveCamera(27,1.6,.1,100)
  camera.position.set(0,10,20);camera.lookAt(0,1,0);camera.updateMatrixWorld()
  const build=()=>{
    const scene=new Group(),mat=new MeshBasicMaterial(),kit=new Kit({material:()=>mat})
    const tree=kit.section('ginkgo',()=>{
      kit.ao(1.1,.9,0,5,4,.62)
      kit.face(0,1.94,2,4,3,{c:'f1eeee',blend:true,glow:.11})
      kit.box(1.1,3,0,.23,6,.23,'493921')
    },{minOpacity:.32})
    const wall=kit.section('solid',()=>kit.box(0,2.1,2,3,3,.2,'efdfed'))
    kit.finish(scene)
    const sight=kit.sight
    if(!recording())sight.solve(camera,0,0,0,1)
    assert.ok(sight.slots[tree].definition.boxes[0][2]<.25)
    assert.ok(scene.getObjectByName('set/ao')?.geometry.attributes.footing)
    assert.equal(sight.visibility(tree),1)
    if(!recording())assert.equal(sight.visibility(wall),0)
    for(const o of scene.children)o.geometry.dispose()
    mat.dispose();sight.dispose()
  }
  build()
  const packet=record(build)
  replay(packet,build)
})

function panel(y,z=4){
  const p=[-1,y,z,1,y,z,-1,y,z+1.5,1,y,z+1.5],index=[0,1,2,1,2,3]
  const shape=new SightFaces()
  shape.add(p,index,0);shape.add(p,index,3)
  return shape
}
test('a thin roof may mask the body or its pavement, but a gap does neither',()=>{
  const face=panel(3),feet=panel(2),behind=panel(3,-6)
  assert.equal(face.canopy,true)
  const hit=(piece,x=0,floor=true,held=false)=>piece.crosses(x,0,0,0,1,10,20,floor,held)
  assert(hit(face));assert(!hit(behind))
  assert(!hit(face,1.25));assert(hit(feet,0,true));assert(!hit(feet,0,false))
  assert(!hit(face,1.19));assert(hit(face,1.19,true,true))
})
test('a projecting attachment yields locally while a cut parent carries its sign',()=>{
  const eye=new Sight(),camera=new PerspectiveCamera(27,1.6,.1,100)
  const a=eye.register({label:'shell',boxes:[[3,4,2,2,0,6]]})
  const b=eye.register({label:'blade',boxes:[[0,4,1,1,2.4,3.7]],attachedTo:a})
  const look=(x,t)=>{
    camera.position.set(x,10,20);camera.lookAt(x,1,0);camera.updateMatrixWorld()
    eye.solve(camera,x,0,0,t)
  }
  look(0,1)
  assert.equal(eye.visibility(a),1);assert.equal(eye.visibility(b),0)
  look(3,2)
  assert.equal(eye.visibility(a),0);assert.equal(eye.visibility(b),0)
  look(-3,3)
  assert.equal(eye.visibility(a),1);assert.equal(eye.visibility(b),1)
  eye.dispose()
})
