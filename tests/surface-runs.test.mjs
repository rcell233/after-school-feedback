import assert from 'node:assert/strict'
import {test} from 'node:test'
import {BufferGeometry,Int16BufferAttribute,Mesh} from 'three'
import {SurfaceIndex} from '../src/engine/surfaceIndex.ts'

function furniture(ordinary=false){
  const g=new BufferGeometry(),roots=[],idx=[]
  for(const [j,x] of [-4,0,4].entries()){
    for(let k=0;k<3;k++)roots.push(...(ordinary?[x*100,0,-1100,65]:[j*100,0,0,-300]))
    for(let i=0;i<100;i++)idx.push(j*3,j*3+1,j*3+2)
  }
  g.setIndex(idx)
  g.setAttribute('footing',new Int16BufferAttribute(roots,4))
  return g
}

test('each architectural section keeps its own index range during a fade',()=>{
  const g=furniture(),mesh=new Mesh(g),filter=SurfaceIndex.forBatch(g)
  assert.ok(filter)
  let previous
  for(const id of [1,2,1,0,2,0]){
    const opaque=[],faded=[]
    filter.select(mesh,{opacity:channel=>channel===4*id?.52:1},1,opaque,faded)
    assert.equal(opaque.length,1)
    assert.equal(opaque[0].geometry.drawRange.count,600)
    assert.equal(faded.length,1)
    const sub=faded[0].geometry
    assert.ok(!previous||previous===sub)
    previous=sub
    assert.equal(sub.drawRange.count,300)
    assert.deepEqual(sub.index.array.slice(0,300),g.index.array.slice(id*300,(id+1)*300))
    assert.equal(g.index.count,900)
  }
  let released=0
  previous.addEventListener('dispose',()=>released++)
  g.dispose()
  assert.equal(released,1)
})

test('ordinary furniture in the foreground stays on the full opaque mesh',()=>{
  const g=furniture(true)
  assert.equal(SurfaceIndex.forBatch(g),undefined)
  g.dispose()
})

test('a dissolving room keeps the whole batch including distant chairs',()=>{
  const g=furniture(),filter=SurfaceIndex.forBatch(g)
  const opaque=[],faded=[]
  filter.select(new Mesh(g),{opacity:()=>1},.54,opaque,faded)
  assert.equal(faded.length,0,'no subset should replace the full draw')
  assert.equal(g.drawRange.count,Infinity)
  g.dispose()
})
