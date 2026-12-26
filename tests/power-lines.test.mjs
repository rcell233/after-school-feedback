import test from 'node:test'
import assert from 'node:assert/strict'
import {coastTown} from '../src/city/hakkei.ts'
import {koenjiTown} from '../src/city/koenjiPlan.ts'
import {ochanoTown} from '../src/city/ochanoPlan.ts'
import {wiresPlaced} from '../src/city/koenjiFittings.ts'
import {schoolMasts,parkMasts} from '../src/city/koenjiSurvey.ts'
import {sheets} from '../src/city/pages.ts'
import {conductor,insulator,mastHeading,livePins,utilityPin,utilityGrid} from '../src/city/serviceRun.ts'

for(const [plan,top,secondary] of [[coastTown,8.353,6.228],[koenjiTown,8.048,5.941],[ochanoTown,6.318]]){
  test(plan.marks[0].id+' clamps, conductors and foundations stay in the district batch',()=>{
    const {poles,spans}=utilityGrid(plan,wiresPlaced)
    const used=new Set()
    assert.ok(spans.length>0)
    for(const page of sheets(plan).values())assert.ok(!page.street.some(p=>p.style==='pole'))
    for(const {a,b,sag,count,overHouse} of spans){
      assert.ok(Math.hypot(b[0]-a[0],b[2]-a[2])>2.5)
      if(overHouse)assert.deepEqual([a[0],b[0]],[-7.743,8.414])
      for(let i=0;i<count;i++){
        const curve=conductor(utilityPin(a,i),utilityPin(b,i),sag*(1+i*.12))
        for(const [x,h,z] of [curve[0],curve.at(-1)]){
          const pole=poles.find(p=>Math.abs(x-p.x-(i-1)*.634)<1e-6&&Math.abs(z-p.z-.1*i)<1e-6)
          assert.ok(pole,'no clamp under '+[x,h,z])
          if(Math.abs(h+.319-top)<1e-5)used.add(pole)
          else assert.ok(i===0&&Math.abs(h+.319-secondary)<1e-5,'absent service crossarm')
        }
        for(const [x,y,z] of curve)assert.ok(y-plan.height(x,z)>3.6,'cable reaches the pavement')
      }
    }
    assert.equal(used.size,poles.length,'unconnected pole')
  })
}
test('the school and playground use the full crossarm vectors in the sloping street frame',()=>{
  for(const heads of [schoolMasts,parkMasts]){
    const angle=mastHeading(heads[0],heads.at(-1))
    for(const pin of livePins)for(const head of heads){
      const [x,h,z]=head,[u,y,v]=insulator(head,angle,pin)
      const c=Math.cos(angle),s=Math.sin(angle)
      assert.ok(Math.abs((u-x)*c-(v-z)*s-pin)<1e-6)
      assert.ok(Math.abs((u-x)*s+(v-z)*c-.022)<1e-6)
      assert.ok(Math.abs(h-y-.201)<1e-6)
      assert.ok(y-koenjiTown.height(x,z)>5.6)
    }
  }
})
