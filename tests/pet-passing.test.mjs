import test from 'node:test'
import assert from 'node:assert/strict'
import {stepsInto,animalSpace} from '../src/world/feet.ts'
import {loadModules} from './modules.mjs'
import {Group} from 'three'

const [{animal}]=await loadModules('scenes/animals')

// Exercise the actual scene callback, including idle and interaction, rather
// than simulating an animal that is required to scatter in front of the player.
function pet(type,scale=1,path=[[0,0],[1,0]]){
  const w={piece:()=>new Group(),light:{material:()=>({uniforms:{region:{value:{set(){}}}}})},
    assets:{get:()=>null},height:()=>0,hot:(title,x,z,action)=>w.touch={x,z,...action},
    frames:[],animals:[],player:{x:0,z:0,ground:0},active:true,rng:()=>.3,streetYaw:0,playNote(){}}
  const g=animal(w,type,path,'hi',scale)
  return {w,g,step:w.frames[0]}
}
test('a resting pet never moves its paws to protect the player silhouette',()=>{
  for(const hz of [30,60,144])for(const speed of [2.46,4.17])for(const axis of [0,.523,1.571,3.77])for(const type of [0,1,2]){
    const {w,g,step}=pet(type,type===0?1.19:1)
    const radius=w.animals[0].radius,c=Math.cos(axis),s=Math.sin(axis)
    const a=w.player
    a.x=-2*c;a.z=-2*s
    for(let i=0;i<2*hz;i++){
      const x=a.x+c*speed/hz,z=a.z+s*speed/hz
      if(!stepsInto(a.x,a.z,x,z,0,0,radius)){a.x=x;a.z=z}
      w.streetYaw+=.033
      step(1/hz,i/hz)
      assert.equal(g.position.length(),0)
    }
    assert.ok(Math.hypot(a.x,a.z)>=radius&&Math.hypot(a.x,a.z)<w.touch.r)
    w.touch.effect()
    for(let i=0;i<hz;i++)step(1/hz,2+i/hz)
    assert.deepEqual([w.touch.x,w.touch.z],[0,0])
  }
})
test('a walking dog waits at occupied feet and resumes on its own route',()=>{
  const {w,g,step}=pet(0,1.19)
  w.player.x=.82
  for(let i=0;i<350;i++)step(1/60,i/60)
  const x=g.position.x
  assert.ok(x>.1&&x<.82-animalSpace(.772*1.19))
  w.player.z=.92
  for(let i=0;i<111;i++){
    const before=g.position.x
    step(1/60,6+i/60)
    assert.equal(g.position.z,0)
    assert.ok(Math.abs(g.position.x-before)<=1.24/60)
  }
  assert.ok(g.position.x>.98)
})
test('foot contact prevents tunnelling but never locks a saved overlap',()=>{
  assert.equal(stepsInto(-2,0,2,0,0,0,.42),true)
  assert.equal(stepsInto(.18,0,.21,0,0,0,.42),false)
  assert.equal(stepsInto(0,0,0,.4,0,0,.42),false)
  assert.equal(stepsInto(0,.42,.3,.42,0,0,.42),false)
})
