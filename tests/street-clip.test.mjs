import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {StreetClip} from '../src/engine/streetClip.ts'

// Consecutive strips are separate signs sharing one street material.
// The check projects actual vertices and never asks the culler what it
// expected to draw.
function road(wind=0){
  const xyz=[],surface=[],idx=[]
  for(let j=0;j<48;j++){
    const x=(j-24)*.84,y=Math.sin(j),z=-5.3-.6*(j%3)
    for(const [u,v] of [[-.14,0],[.14,0],[0,.23]]){
      xyz.push(x+u,y+v,z)
      surface.push(0,0,wind)
    }
    for(let k=0;k<64;k++)idx.push(3*j,3*j+1,3*j+2)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('surface',new T.Float32BufferAttribute(surface,3))
  g.setIndex(idx)
  g.computeBoundingSphere()
  return g
}
function sign(s,g,x=0){
  const m=new T.Mesh(g)
  m.name='set/road'
  m.position.x=x
  s.add(m)
  return m
}
function indices(m){
  const g=m.geometry
  return new Set(m.visible?g.index.array.subarray(0,Math.min(g.drawRange.count,g.index.count)):[])
}
function check(m,c,g,wind=0){
  const point=new T.Vector3(),active=indices(m),a=g.attributes.position
  const screen=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
  for(let j=0;j<a.count;j++){
    point.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld)
    point.x+=wind*1.42
    point.y+=wind*.38
    point.applyMatrix4(screen)
    if(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))<=1)
      assert.ok(active.has(j),'visible vertex '+j+' disappeared')
  }
  return active
}

test('turn, walk, zoom and walk back into the guard region without a missing sign or fluttering pennant',()=>{
  const s=new T.Scene(),g=road(.16),m=sign(s,g)
  const c=new T.PerspectiveCamera(41,1.54,.1,91),clip=new StreetClip()
  let reduced=0
  for(let i=0;i<720;i++){
    c.position.x=8.5*Math.sin(i*.018)
    c.position.z=.32*Math.cos(i*.011)
    c.rotation.y=Math.sin(i*.049)*.39
    c.aspect=i<270?1.54:i<570?.52:2.21
    c.zoom=1+Math.sin(i*.012)*.24
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    clip.collect(s,c)
    const seen=check(m,c,g)
    check(m,c,g,.16)
    check(m,c,g,-.16)
    if(seen.size&&seen.size<g.attributes.position.count)reduced++
    clip.reset()
    assert.equal(m.geometry,g)
    assert.ok(m.visible)
  }
  assert.ok(reduced>600)
  g.dispose()
})

test('repeated models keep independent selections, including when only one moves',()=>{
  const s=new T.Scene(),g=road(),a=sign(s,g,-8),b=sign(s,g,8)
  const c=new T.PerspectiveCamera(32,1,.1,60),clip=new StreetClip()
  clip.collect(s,c)
  assert.notEqual(a.geometry,b.geometry)
  const left=check(a,c,g),right=check(b,c,g)
  assert.ok(left.size&&right.size&&[...left].every(k=>!right.has(k)))
  let freed=0
  for(const m of [a,b])m.geometry.addEventListener('dispose',()=>freed++)
  clip.reset()
  b.position.x=44
  clip.collect(s,c)
  assert.equal(b.visible,false)
  assert.deepEqual(indices(a),left)
  clip.reset()
  assert.ok(b.visible)
  g.dispose()
  assert.equal(freed,2)
})

test('a door exposure can update an index list without replacing its geometry',()=>{
  const s=new T.Scene(),g=road(),m=sign(s,g)
  const c=new T.PerspectiveCamera(39,1,.1,60),clip=new StreetClip()
  clip.collect(s,c)
  assert.ok(!indices(m).has(0))
  clip.reset()
  const src=g.index.array
  src.copyWithin(0,24*192,25*192)
  g.index.needsUpdate=true
  clip.collect(s,c)
  assert.equal(m.geometry.index.array[0],72)
  assert.ok(m.geometry.drawRange.count<g.index.count)
  clip.reset()
  const prev=g.index.array.slice()
  g.setDrawRange(0,18*192)
  clip.collect(s,c)
  assert.equal(m.geometry.drawRange.count,192)
  clip.reset()
  assert.deepEqual(g.index.array,prev)
  g.dispose()
})

test('a small moving parent keeps the unabridged world-space wind range',()=>{
  const s=new T.Scene(),parent=new T.Group(),g=road(.16),m=sign(parent,g)
  s.add(parent)
  parent.scale.set(.3,1,.8)
  const c=new T.PerspectiveCamera(31,1,.1,60),clip=new StreetClip()
  clip.collect(s,c)
  assert.equal(m.geometry,g)
  clip.reset()
  g.dispose()
})
