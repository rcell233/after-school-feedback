import test from 'node:test'
import assert from 'node:assert/strict'
import {Ground} from '../src/city/surface.ts'
import {coastTown} from '../src/city/hakkei.ts'
import {roads} from '../src/city/hakkeiRoads.ts'
import {RoadTraffic,carBlocks} from '../src/city/roadTraffic.ts'

const ground=new Ground(coastTown)
function at(c,side,along){
  const a=Math.sin(c.yaw),b=Math.cos(c.yaw)
  return [c.x+side*b+along*a,c.z-side*a+along*b]
}
// A conservative box around compact(), including the brake lamps and
// both mirrors. Test all four separating axes, also around the return.
function separation(a,b){
  let gap=-Infinity
  for(const angle of [a.yaw,b.yaw,a.yaw+Math.PI/2,b.yaw+Math.PI/2]){
    const r=c=>1.03*Math.abs(Math.sin(angle-c.yaw))+1.81*Math.abs(Math.cos(angle-c.yaw))
    const d=(a.x-b.x)*Math.sin(angle)+(a.z-b.z)*Math.cos(angle)
    gap=Math.max(gap,Math.abs(d)-r(a)-r(b))
  }
  return gap
}
for(const road of roads){
  const id=road.vertical?'Route 16':'Hakkei waterfront'
  test(id+' · sweep the actual body, bumpers and mirrors past every guardrail',()=>{
    const q=new RoadTraffic(road),pose={}
    for(let u=0;u<q.length;u+=.035){
      q.place(pose,u)
      for(const [x,z] of [[.837,1.794],[1.027,.786],[.855,1.28],[.94,0],[0,1.814]])for(const s of [-1,1])for(const t of [-1,1]){
        const p=at(pose,s*x,t*z)
        const why=ground.reason(...p)
        if(why)assert.fail(why+' at '+p.join(', '))
      }
      for(const p of [[0,2.15],[0,-2.15],[1.28,.72],[-1.28,.72]]){
        const outside=at(pose,...p),inside=at(pose,p[0]*.85,p[1]*.85)
        assert.ok(carBlocks(pose,...outside,...inside))
        assert.ok(!carBlocks(pose,...inside,...outside))
      }
    }
  })
  test(id+' · stop a queue at both ends, clear the walk sign and move off again',()=>{
    const q=new RoadTraffic(road),distance=q.cars.map(()=>0)
    let green=0,slow=0
    const before=q.cars.map(c=>c.at)
    for(let frame=0,t=0;t<256;frame++){
      const dt=[1/20,1/60,1/120,.032][frame%4]
      const end=t<80?road.crossings[0]:road.crossings.at(-1)
      const waiting=t<62||t>=88&&t<149
      const p=waiting?(road.vertical?[road.origin+6,end]:[end,road.origin+4.2]):[0,50]
      q.update(dt,t,...p)
      for(const [i,c] of q.cars.entries()){
        const advance=(c.at-before[i]+q.length)%q.length
        assert.ok(advance<=7.01*dt+.00001)
        distance[i]+=advance;before[i]=c.at
        for(const other of q.cars.slice(i+1)){
          if(separation(c,other)<.12)assert.fail('bodies overlapped '+JSON.stringify([c,other]))
        }
      }
      if(q.cars.filter(c=>c.speed<.08).length>1)slow++
      for(const l of q.lights)if(l.green){
        if(l.centre===end&&waiting)green++
        for(const c of q.cars){
          const [x,z]=at(c,0,1.8)
          assert.ok(Math.abs((road.vertical?z:x)-l.centre)>(road.vertical?2:1.57))
        }
      }
      t+=dt
    }
    assert.ok(green>50&&slow>100,'did not exercise a stopped queue')
    for(const d of distance)assert.ok(d>q.length,'trapped after the crossing '+d)
  })
  test(id+' · give way to someone standing in the moving lane, including bends',()=>{
    for(const u of [9,road.to-road.from+.36,road.to-road.from+road.side*1.57]){
      const q=new RoadTraffic(road),person={}
      q.place(person,u)
      const p=[person.x,person.z]
      q.place(q.cars[0],q.cars[0].at=u-7)
      let stopped=false
      for(let i=0;i<520;i++){
        q.update(1/40,i/40,...p)
        const c=q.cars[0]
        if(c.speed<.13)stopped=true
        assert.ok(!carBlocks(c,person.x+6,person.z,...p),'drove into someone')
      }
      assert.ok(stopped)
    }
  })
}
