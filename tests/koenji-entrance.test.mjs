import test from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {loadModules} from './modules.mjs'

const [{Kit},{campusExterior},{schoolSlide},{koenji}]=await loadModules(
  'engine/geometry','city/koenjiCampus','scenes/schoolTrim','world/layout')
const arch=koenji.joins.find(e=>e.id==='arch')

// Check the actual merged triangles. The collision tests already pass with a
// solid exterior model filling the entire lobby behind the moving leaves.
function assembly(){
  const light={signs:{label:()=>'ffffff'},material:(_,blend=false)=>
    new MeshBasicMaterial({side:DoubleSide,transparent:blend,depthWrite:!blend})}
  const scene=new Group()
  const w={light,kit:new Kit(light),frames:[],moving(draw){
    const group=new Group(),b=new Kit(light)
    draw(b);b.finish(group);scene.add(group)
    return group
  }}
  const through=(x,y,z,far)=>{
    scene.updateMatrixWorld()
    return new Raycaster(new Vector3(x+1,y,z),new Vector3(-1,0,0),0,far+1)
      .intersectObject(scene,true).filter(hit=>hit.object.material.depthWrite)
  }
  return {w,through}
}

test('the campus exterior leaves the whole arch open from the sill to the transom',()=>{
  const {w,through}=assembly()
  campusExterior(w)
  const {x,level,z}=arch
  for(const offset of [-1.1,-.6,0,.6,1.1])for(const h of [.11,.7,1.4,2.1,2.51]){
    assert.equal(through(x,level+h,z+offset,4).length,0,'exterior wall in arch at '+[offset,h])
  }
  assert.ok(through(x,level+5,z,4).length,'upper storey still present')
})

test('both entrance panes keep their depth as the foyer loads and slide clear when open',()=>{
  const {w,through}=assembly(),gate={angle:0}
  w.threshold=()=>gate
  schoolSlide(w,arch.id,0,0,Math.PI/2,arch.width,'','',true)
  const update=()=>w.frames.forEach(f=>f(1/60))
  update()
  for(const z of [-.61,.61]){
    const hits=through(0,2,z,1)
    assert.equal(hits.length,1,'one depth-writing pane per leaf')
    assert.ok(Math.abs(hits[0].point.x)<.055)
  }
  gate.angle=1
  update()
  for(const z of [-1,-.61,0,.61,1])assert.equal(through(0,2,z,1).length,0)
})
