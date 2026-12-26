import test from 'node:test'
import assert from 'node:assert/strict'
import {loadModules} from './modules.mjs'
const [{World},{Company},{Passage,connect},{trainAnchor,trainDoors},{Frame}]=await loadModules(
  'world/world','world/company','world/seam','world/network','world/layout'
)

function trip(hz,door,side){
  function actor(x=0,z=0,seated=false){
    return {x,z,seated,lift:seated?.111:0,root:{visible:true},contact:{visible:!seated},
      place(u,v){this.x=u;this.z=v},face(){},walk(){},wear(){}}
  }
  const seats=new Map([[1,[.439,-.691]],[2,[-.519,-.691]],[3,[-1.463,-.691]]])
  function cell(id,frame){
    const partners=Array.from(seats,([role,[x,z]])=>({role,actor:actor(x,z,id==='train')}))
    return Object.assign(Object.create(World.prototype),{id,frame,partners,guestSeats:new Map(),
      companySlot(role){return partners[role-1]},terrain:()=>0,player:actor(),exits:[],barriers:[],
      bounds:[-15,15,-2.118,2.118],outing:id==='train',coachSeats:seats})
  }
  const f=new Frame(6,10,9,90),stop=cell('platform',f),train=cell('train',trainAnchor(f,side))
  const passage=new Passage(trainDoors('platform',f,side)[door])
  connect(passage,stop,train)
  passage.angle=1
  const area={plan:{name:'shimokita'},current:train,cells:new Map([['train',train],['platform',stop]]),
    mains:new Map([[1,'train'],[2,'train'],[3,'train']]),cast(){}}
  const group=new Company(area),gate=stop.exits[0]
  function cross(){
    const e=area.current.exits[0]
    area.current=e.mate.world
    area.current.player.place(...e.mate.at(.009))
    group.throughTrainDoor(e)
  }
  const feet=new Map()
  function walk(inset,time){
    const w=area.current,e=w.exits[0]
    for(let n=0;n<hz*time;n++){
      w.player.place(...e.at(Math.min(inset,(n+1)*2.429/hz)))
      group.step(1/hz,{yaw:0},true)
      const others=[]
      for(const m of group.team){
        const a=m.w.companySlot(m.role).actor,d=m.w.exits[0]
        const foot=m.w.frame.global(a.x,a.z),prev=feet.get(m.role)
        const gap=([x,z])=>Math.hypot(foot[0]-x,foot[1]-z)
        if(prev)assert.ok(gap(prev)*hz<=2.71,'Accelerated through the hatch or towards a seat')
        assert.ok(others.every(p=>gap(p)>.59),'Bandmates crossed through each other')
        others.push(foot)
        feet.set(m.role,foot)
        // All riders must already be in the carriage even at the outer
        // doors. Walking the remaining aisle to the middle bench can take
        // another second. Do not require a sprint to finish that pose.
        if(w===train&&n+1===6*hz)assert.equal(m.w,train,'Missed boarding window')
        if(d.depth(a.x,a.z)>-.55)assert.ok(Math.abs(d.side(a.x,a.z))<=d.span+.01,JSON.stringify({why:'walked through the wall',hz,door,side,n,w:m.w.id,role:m.role,x:a.x,z:a.z}))
      }
    }
  }
  function onPlatform(){
    const points=[]
    for(const m of group.team){
      assert.equal(m.w.id,'platform','left in the car')
      const {x,z}=stop.companySlot(m.role).actor
      assert.ok(-gate.depth(x,z)>1.11&&stop.inside(x,z),'waiting on the tracks')
      assert.ok(points.every(([u,v])=>Math.hypot(x-u,z-v)>.92),JSON.stringify({why:'standing on another passenger',hz,door,side,points,x,z}))
      points.push([x,z])
    }
  }
  function onBoard(){
    const assigned=new Set()
    for(const m of group.team){
      assert.equal(m.w.id,'train','missed the train')
      const a=train.companySlot(m.role).actor
      assert.ok(a.seated&&a.z<-.6,'not seated')
      assigned.add(a.x)
    }
    assert.equal(assigned.size,3,'duplicate seat')
  }
  return {cross,walk,onBoard,onPlatform}
}

for(const hz of [30,60,160])test('passengers clear the doors, wait and reboard through the same opening at '+hz+' Hz',()=>{
  for(const d of [0,1,2,3])for(const s of [-1,1]){
    const t=trip(hz,d,s)
    t.cross();t.walk(2.56,6);t.onPlatform()
    t.cross();t.walk(1.62,8);t.onBoard()
    // Reverse before the first person reaches the door, then reverse
    // while just one or two have crossed. The seats must remain unique.
    for(const delay of [.42,1.09,1.88,2.9]){
      t.cross();t.walk(1.83,delay);t.cross();t.walk(1.6,8);t.onBoard()
    }
    t.cross();t.walk(1.26,6);t.onPlatform()
  }
})
