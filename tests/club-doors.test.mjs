import test from 'node:test'
import assert from 'node:assert/strict'
import {loadModules} from './modules.mjs'
const [{Passage},{shimokita},{monitor}]=await loadModules('world/seam','world/layout','world/acoustics')

function listen(id,x,z,angle){
  let level
  const frame=shimokita.frames[id]
  const listener={id,frame,player:{x,z},mode:'day',threshold:k=>k==='live'?{angle}:undefined}
  monitor(listener,{shoreLevel(){},setStepAcoustics(){},room(...v){level=v}},-frame.angle)
  return level
}
test('the street, both landings and the bandstand agree at the whole width of the joins',()=>{
  for(const name of ['corner','live','floor']){
    const q=shimokita.joins.find(f=>f.id===name)
    for(const side of [-1,0,1])for(const open of [0,.21,.76,1]){
      const t=(q.clearHalfWidth??q.width/2-.136)*side
      const point=[q.x+t*q.normal[1],q.z-t*q.normal[0]]
      const sample=id=>listen(id,...shimokita.frames[id].local(...point),open)
      const left=sample(q.from),right=sample(q.to)
      left.forEach((value,i)=>assert.ok(Math.abs(value-right[i])<1e-5,JSON.stringify({name,side,open,left,right})))
    }
  }
})
test('listening outside an open door does not bypass the lower flight',()=>{
  const path=[listen('steps',0,3.43,0),listen('steps',0,.6,0),
    listen('steps',-.33,-2.58,0),listen('steps',-1.194,-2.59,1),
    listen('bar',-6.88,1.5,1),listen('bar',-4.1,1.56,1),
    listen('bar',-2.31,1.56,1),listen('bar',-4.88,4.98,1),listen('stage',0,0,1)]
  for(let i=1;i<path.length;i++){
    assert.ok(path[i][0]>path[i-1][0])
    assert.ok(path[i][1]>path[i-1][1])
  }
  assert.deepEqual(listen('bar',-4.91,3.62,0),listen('bar',-4.91,3.62,1))
})
test('the sound door unlatches and closes once even when the player stops and pushes again',()=>{
  const gate=new Passage(shimokita.joins.find(q=>q.id==='live')),heard=[]
  gate.sound=k=>heard.push(k)
  gate.push()
  for(let i=0;i<120;i++){
    gate.tick(1/60,gate.spec.x,gate.spec.z,true)
    if(i%21===0)gate.push()
  }
  for(let i=0;i<420;i++)gate.tick(1/60,gate.spec.x-3,gate.spec.z+3,true)
  assert.deepEqual(heard,['open','closed'])
})
