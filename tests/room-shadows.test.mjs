import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {RoomShadows} from '../src/engine/roomShadows.ts'

function setup(){
  const cache=new RoomShadows()
  const scene=new T.Scene(),target=new T.WebGLRenderTarget(1024,1024)
  const cam=new T.OrthographicCamera(-5,5,5,-5,.1,50)
  cam.position.z=10
  cam.layers.set(1);cam.updateMatrixWorld()
  const light=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const wall=new T.Mesh(new T.BoxGeometry(7,7,.2))
  wall.name='Sun depth';wall.layers.set(1)
  scene.add(wall)
  const begin=()=>cache.begin(target,scene,cam,light)
  const end=()=>cache.end(target)
  return {cache,scene,target,cam,light,wall,begin,end}
}

test('the old and new footprints include bending leaves, removal and a transformed parent',()=>{
  const {scene,cam,target,begin,end}=setup()
  const leaf=new T.Mesh(new T.PlaneGeometry(.2,.2),new T.ShaderMaterial())
  leaf.name='set/crowns';leaf.layers.set(1)
  const bend=new Float32Array(12)
  for(let i=2;i<bend.length;i+=3)bend[i]=.2
  leaf.geometry.setAttribute('surface',new T.BufferAttribute(bend,3))
  const parent=new T.Group()
  parent.scale.setScalar(.5)
  parent.add(leaf);scene.add(parent)
  parent.position.x=-2
  assert.equal(begin(),undefined);end()
  parent.position.x=2
  const eye=cam.projectionMatrix.clone()
  const crop=begin()
  assert.equal(target.scissorTest,true)
  assert.ok(target.scissor.w<100)
  assert.ok(cam.projectionMatrix.equals(eye))
  for(const x of [-2.35,2.35]){
    const p=new T.Vector3(x,0,0).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(crop)
    assert.ok(Math.abs(p.x)<1)
  }
  end()
  parent.visible=false
  assert.ok(begin())
  assert.ok(target.scissor.x>512)
  end()
  assert.equal(begin(),null)
  end()
  assert.equal(target.scissorTest,false)
  assert.deepEqual(target.scissor.toArray(),[0,0,1024,1024])
})

test('switching rooms, reassigning a target or changing sun, doors or geometry invalidates static depth',()=>{
  const {cache,scene,wall,light,target,cam,begin,end}=setup()
  const hinge=new T.Group()
  scene.add(hinge);hinge.add(wall)
  const full=()=>{
    assert.equal(begin(),undefined)
    end()
    assert.equal(begin(),null)
    end()
  }
  full()
  hinge.rotation.y=.01;full()
  wall.geometry.getAttribute('position').needsUpdate=true;full()
  wall.geometry.index.needsUpdate=true;full()
  wall.visible=false;full()
  wall.visible=true;full()
  light.elements[0]+=.00001;full()
  cache.invalidate(target);full()
  cache.begin(target,new T.Scene(),cam,light);end()
  full()
  cache.reset();full()
  const unknown=new T.Mesh(new T.PlaneGeometry(),new T.ShaderMaterial())
  unknown.layers.set(1);scene.add(unknown)
  assert.equal(begin(),undefined);end()
  assert.equal(begin(),undefined);end()
  scene.remove(unknown);full()
})
