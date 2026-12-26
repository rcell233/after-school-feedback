import {test} from 'node:test'
import assert from 'node:assert/strict'
import {clearsFurniture,supportedSpan} from '../src/world/walkSpan.ts'

test('a sliver of desk between regular path samples still blocks the line',()=>{
  const tip=[[.412,.423,-.01,.01]]
  for(const sign of [-1,1]){
    const a=[.5-.5*sign,0],b=[.5+.5*sign,0]
    assert.equal(clearsFurniture(a,b,tip),false)
    assert.equal(clearsFurniture(a,b,tip,(x,z)=>x<.417),false)
    assert.equal(clearsFurniture(a,b,tip,(x,z)=>x>.412&&x<.423),true)
  }
  assert.equal(clearsFurniture([0,.01],[1,.01],tip),true)
  assert.equal(clearsFurniture([.42,0],[.42,0],tip),false)
})
test('tangent edges and corners agree with world collision',()=>{
  const blocks=[[0,1,0,1]]
  for(const z of [0,1])assert.equal(clearsFurniture([-.1,z],[1.1,z],blocks),true)
  assert.equal(clearsFurniture([0,1],[1,0],blocks),false)
  assert.equal(clearsFurniture([-1,1],[1,-1],blocks),true)
  assert.equal(clearsFurniture([1,2],[1,-1],blocks),true)
  assert.equal(clearsFurniture([.999,2],[.999,-1],blocks),false)
})
test('a corridor must have uninterrupted support regardless of strip order',()=>{
  for(const span of [0,.003]){
    const floor=[[1,2,-2,2],[2+span,3,-2,2],[0,1,-2,2]]
    const x=[0,-1],y=[3,1]
    assert.equal(supportedSpan(x,y,floor),!span)
    assert.equal(supportedSpan(y,x,floor.reverse()),!span)
    assert.equal(supportedSpan([1,0],[1,0],floor),true)
    assert.equal(supportedSpan([2.2,0],[2.3,0],floor),true)
    assert.equal(supportedSpan([-1,0],y,floor),false)
  }
})
