import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Texture} from 'three'
import {from} from '../scripts/structure-load.mjs'

const {World}=await from('world/world')
const {Assets}=await from('engine/art')
const {hall}=await from('scenes/hall')

// A path can be connected even when the model shows another stair above it.
// Check the rendered floor against the actual movement height in both bays.
test('the school hall has one visible flight from the corridor and a clear practice aisle',()=>{
  const texture=new Texture()
  const w=new World(Object.assign(new Assets(),{get:()=>texture}),'hall','day',0)
  w.light.signs.make=()=>({c:'ffffff',rect:[0,0,1,1]})
  hall(w)
  w.kit.finish(w.scene)
  w.scene.updateMatrixWorld()
  const ray=new Raycaster()
  ray.layers.set(3) // solid set pieces, including the moving groups
  ray.ray.direction.set(0,-1,0)
  function checkFloor(x,z){
    assert.ok(w.inside(x,z),'blocked at '+[x,z])
    ray.ray.origin.set(x,6,z)
    const surface=ray.intersectObject(w.scene,true)[0]
    assert.ok(surface,'missing floor at '+[x,z])
    const y=w.terrain(x,z)
    assert.ok(Math.abs(surface.point.y-y)<.025,'surface '+surface.point.y+' over floor '+y+' at '+[x,z])
  }
  for(let x=1.47;x>=-6.65;x-=.1)checkFloor(x,-2.329)
  for(let x=-.6;x>=-5.6;x-=.25)checkFloor(x,1.55)
  w.dispose()
  texture.dispose()
})
