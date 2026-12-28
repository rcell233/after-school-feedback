import test from 'node:test'
import assert from 'node:assert/strict'
import {loadModules} from './modules.mjs'

const [{roomSurvey},{inRoom},{koenji},{flightGround},{hallGround},{yardGround},{festivalGround}]=await loadModules(
  'ui/cartographyFloors','ui/cartography','world/layout','scenes/flight','scenes/hall','scenes/yard','scenes/festival'
)

// The atlas survey records the same barriers as World.inside, before
// thresholds extend the floor. Check both arrangements of the classroom.
const ground={flight:(_,z)=>flightGround(z),hall:hallGround,yard:yardGround,festival:festivalGround}
for(const id of ['foyer','fair','gallery','yard','festival','flight','hall','school','clinic','rooftop']){
  const room=roomSurvey[id]
  for(const cafe of room.dressed?[false,true]:[false]){
    const plan=cafe?{...room,...room.dressed}:room
    test((cafe?'school café':id)+' has one connected floor with no drops across a walkable edge',()=>{
      const clear=(x,z)=>inRoom(id,x,z,false,plan)
      assert.ok(clear(...room.at),'regular arrival blocked')
      assert.ok(clear(...plan.at),'map arrival blocked')
      const [l,r,n,s]=plan.b,step=.05
      const width=Math.ceil((r-l)/step),rows=Math.ceil((s-n)/step)
      const pos=i=>[l+(i%width+.5)*step,n+(Math.floor(i/width)+.5)*step]
      const floor=new Uint8Array(width*rows)
      const height=ground[id]??(()=>0)
      for(let i=0;i<floor.length;i++)floor[i]=+clear(...pos(i))
      const [x,z]=plan.at
      const start=Math.floor((x-l)/step)+width*Math.floor((z-n)/step)
      const queue=[start]
      assert.equal(floor[start],1,'no room at arrival')
      floor[start]=2
      for(let j=0;j<queue.length;j++){
        const i=queue[j],h=height(...pos(i))
        for(const k of [i-width,i+width,i-1,i+1]){
          if(!floor[k]||Math.abs(k%width-i%width)>1)continue
          if(Math.abs(h-height(...pos(k)))>.19)assert.fail('drop at '+pos(i)+' → '+pos(k))
          if(floor[k]===1){floor[k]=2;queue.push(k)}
        }
      }
      const island=floor.indexOf(1)
      if(island>=0)assert.fail('isolated floor at '+pos(island))
    })
  }
}

test('the two school staircases climb to the surveyed landings one tread at a time',()=>{
  const {frames}=koenji
  for(const [from,to,run,h,steps] of [
    ['flight','hall',roomSurvey.flight.b[3],flightGround,24],
    ['hall','rooftop',frames.hall.x-frames.rooftop.x,d=>hallGround(-d,-2.329),7]
  ]){
    assert.equal(h(0),0)
    let rises=0
    for(let d=.05;d<=run;d+=.05){
      const delta=h(d)-h(d-.05)
      assert.ok(delta>=0&&delta<.19)
      if(delta>0)rises++
    }
    assert.equal(rises,steps)
    assert.ok(Math.abs(frames[from].y+h(run)-frames[to].y)<1e-6)
  }
})

test('arriving in the hall gives a straight walk to both ends and into the practice alcove',()=>{
  const {at:[x,z],b:[,,n,s]}=roomSurvey.hall
  for(let v=n+.03;v<s;v+=.05)assert.ok(inRoom('hall',x,v),'corridor blocked at '+v)
  for(let u=x;u>-5.7;u-=.05)assert.ok(inRoom('hall',u,z),'practice aisle blocked at '+u)
})
