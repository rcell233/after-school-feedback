import test from 'node:test'
import assert from 'node:assert/strict'
import {coastTown} from '../src/city/hakkei.ts'
import {shimoTown} from '../src/city/shimo.ts'
import {ochanoTown} from '../src/city/ochanoPlan.ts'
import {Ground} from '../src/city/surface.ts'

for(const plan of [coastTown,shimoTown,ochanoTown]){
  const ground=new Ground(plan)
  for(const counter of ground.counters){
    const {lot,access}=counter
    test(lot.text+' keeps one visit across all the open floor, including between prompts',()=>{
      const host=lot.host
      assert.ok(plan.marks.some(m=>m.id===host))
      const [u,d]=access.service
      assert.equal(ground.shopAt(...counter.point(u,d)),host)
      let count=0
      for(let v=-.073;v>d;v-=.073){
        for(let x=-counter.width/2+.16;x<counter.width/2;x+=.061){
          const p=counter.point(x,v)
          if(!ground.walkable(...p))continue
          assert.equal(ground.shopAt(...p),host)
          count++
        }
      }
      assert.ok(count>0)
      assert.notEqual(ground.shopAt(...counter.point(access.door[0],.47)),host)
    })
  }
}
