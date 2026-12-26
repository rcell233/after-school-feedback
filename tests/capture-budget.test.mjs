import test from 'node:test'
import assert from 'node:assert/strict'
import {captureBudget} from '../scripts/capture-budget.mjs'
const MiB=1024**2
test('quietly stop stills at the quota and reserve space for the next run',()=>{
 const one=captureBudget('.',1,4,()=>10000*MiB,()=>0)
 assert.equal(one.record(MiB),true)
 assert.equal(one.record(1),false)
 assert.equal(one.used,MiB)
 const library=captureBudget('.',2,7,()=>10000*MiB,()=>6*MiB)
 assert.throws(()=>library.requireRoom(),/capture limit/)
 const full=captureBudget('.',1,8,()=>8192*MiB,()=>0)
 assert.equal(full.record(1),false)
 assert.match(full.reason,/free/)
})
test('honour external disk pressure even after a recording starts',()=>{
 let free=10000*MiB
 const b=captureBudget('.',7,12,()=>free,()=>0)
 assert.ok(b.record(4*MiB))
 free=100*MiB
 assert.equal(b.record(4),false)
})
