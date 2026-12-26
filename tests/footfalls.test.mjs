import assert from 'node:assert/strict'
import test from 'node:test'
import {contactAt} from '../src/world/footfalls.ts'
import {stepAcousticsFor} from '../src/world/stepAcoustics.ts'

function place(id,mode='day'){
  return {id,mode,player:{x:0,z:0,dir:0},bounds:[-1,1,-2,2],inside:()=>false}
}

test('open ground stays dry even at a roof edge, courtyard gate or street obstacle',()=>{
  for(const id of ['home','bay','sento','rooftop','street','fair','yard','park','island','steps']){
    for(const wet of [false,true]){
      const w=place(id,wet?'rain':'day')
      assert.equal(stepAcousticsFor(id,wet).space,wet?'outdoor_wet':'outdoor_open',id)
      assert.deepEqual(contactAt(w,0,false).reflections,[],id)
      w.frame={global:(x,z)=>[x,z]}
      w.city={footing:()=> 'street',onLand:()=>true,reason:()=> 'barrier'}
      assert.deepEqual(contactAt(w,Math.PI/4,true).reflections,[],id)
    }
  }
})

test('nearby room walls add only a short early return, attenuated with distance',()=>{
  const w=place('hall','rain')
  assert.equal(stepAcousticsFor(w.id,true).space,'hall_indoor')
  w.bounds=[-1,2.8,-4,4]
  const [left,right]=contactAt(w,0,false).reflections
  assert.ok(left.delay>0&&left.delay<right.delay&&right.delay<.014)
  assert.ok(left.gain<.1&&left.gain>right.gain&&right.gain>0)
  w.inside=x=>x>0
  assert.deepEqual(contactAt(w,0,false).reflections,[left])
  w.bounds=[-6,6,-6,6]
  assert.deepEqual(contactAt(w,0,false).reflections,[])
})
