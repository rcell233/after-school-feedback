import test from 'node:test'
import assert from 'node:assert/strict'
import {flicker} from '../scripts/seam-motion.mjs'

const frames=Array.from({length:8},(_,i)=>Uint8Array.of(17+30*i,i<4?20:215,124+11*(-1)**i,90))

test('a moving edge and small tone changes do not flicker',()=>{
  assert.deepEqual(flicker(frames,2),{count:0,peak:0})
})

test('a single unstable pixel is enough to fail the sample',()=>{
  const unstable=frames.map((f,i)=>f.with(3,i%2?65:188))
  assert.deepEqual(flicker(unstable,2),{count:1,peak:6})
})

test('a missing frame or truncated image cannot pass',()=>{
  assert.throws(()=>flicker(frames.slice(1),2))
  assert.throws(()=>flicker(frames.with(4,frames[4].slice(1)),2))
})
