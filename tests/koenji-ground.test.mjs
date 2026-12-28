import test from 'node:test'
import assert from 'node:assert/strict'
import {loadModules} from './modules.mjs'

const [{koenji},{Passage,connect},{World},{inRoom,groundFor},{roomSurvey}]=await loadModules(
  'world/layout','world/seam','world/world','ui/cartography','ui/cartographyFloors'
)

// Exercise both sides with the actual street and the surveyed furniture.
// A clear threshold alone can still leave the first step inside a stall.
function cell(id){
  const frame=koenji.frames[id],city=id==='shuka'?groundFor(id):undefined
  const player={pos:{},place(x,z){this.pos={x,z}},get x(){return this.pos.x},get z(){return this.pos.z}}
  return Object.assign(Object.create(World.prototype),{
    id,frame,city,player,actors:[],animals:[],exits:[],neighbours:[],spots:[],
    bounds:roomSurvey[id].b,barriers:roomSurvey[id].blocks??[],
    restrict:(x,z)=>inRoom(id,x,z),height:(x,z)=>city?city.height(...frame.global(x,z))-frame.y:0
  })
}

for(const id of ['arch','tents','recess','firstFlight','pavillion','backsteps','gymnasium']){
  test(id+' admits a full stride on both sides across its clear width',()=>{
    const door=koenji.joins.find(q=>q.id===id)
    for(const direction of [0,1])for(const offset of [-.98,-.58,0,.58,.98]){
      const passage=new Passage(door)
      connect(passage,cell(door.from),cell(door.to))
      const start=passage.ends[direction],end=start.mate,step=.045
      let side=start
      side.world.player.place(...start.at(1.2,start.span*offset))
      if(!passage.permanent)assert.equal(start.world.inside(start.x,start.z),false)
      for(let i=0;i<100;i++){
        const w=side.world,p=w.player
        assert.ok(w.inside(p.x,p.z),w.id+' at '+[p.x,p.z])
        if(side===end&&end.depth(p.x,p.z)<-1.18)break
        w.move(p,start.nx*step,start.nz*step,true)
        passage.tick(1/60,...w.frame.global(p.x,p.z),true)
        if(side===start&&start.depth(p.x,p.z)>0){
          assert.ok(passage.passable)
          end.world.player.place(...start.into(p.x,p.z))
          side=end
        }
      }
      const p=end.world.player
      assert.equal(side.world.id,end.world.id,JSON.stringify({offset,at:side.world.player.pos}))
      assert.ok(end.depth(p.x,p.z)<-1.18,end.world.id+' stopped at '+[p.x,p.z])
    }
  })
}
