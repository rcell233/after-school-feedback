import test from 'node:test'
import assert from 'node:assert/strict'
import {loadModules} from './modules.mjs'
const [{World},{guideReaders},{carriageAisle},{doorXs},{Passage,End},{shimokita,hakkei},{bridgeEnclosure,ochanoPorts},{liftFloor}]=await loadModules(
  'world/world','scenes/railworks','scenes/train','world/network','world/seam','world/layout','city/ochanoPorts','scenes/enoshimaDeck'
)

test('the bridge station only opens on its west entrance, never from the south sidewalk',()=>{
  const {x:mouth,z:centre}=ochanoPorts.station
  for(let z=-3.41;z<4;z+=.34){
    for(let x=6;x<34;x+=.175)assert.equal(bridgeEnclosure(x-mouth,z-centre,0),1)
  }
  for(let z=-2.121;z<2.124;z+=.32){
    assert.equal(bridgeEnclosure(-.56,z,0),1)
    assert.equal(bridgeEnclosure(.626,z,0),0)
  }
  for(const z of [-7.217,-4.23,0,2.764])assert.equal(bridgeEnclosure(4.721,z,0),0)
  assert.equal(bridgeEnclosure(17,-4.231,-5.774),0)
})

test('both Keikyu stair edges admit a straight step onto the ticket concourse and back',()=>{
  const join=hakkei.joins.find(c=>c.id==='northsteps')
  const seam=new Passage(join)
  const a=new End(seam,{},hakkei.frames.kk50,-1)
  const b=new End(seam,{},hakkei.frames.skywalk,1)
  for(const side of [-1.054,-1.01,0,1.01,1.054]){
    for(const [from,to] of [[a,b],[b,a]]){
      for(const d of [-.16,-.02,.02]){
        const [u,v]=from.at(-d,side)
        assert.equal(from.accepts(u,v,false),true)
        const [x,z]=from.frame.into(to.frame,u,v)
        assert.ok(Math.abs(to.depth(x,z)+d)<1e-6)
        assert.ok(Math.abs(to.side(x,z)+side)<1e-6)
        assert.equal(to.accepts(x,z,false),d>=-.061?true:undefined)
      }
    }
  }
  assert.equal(a.accepts(...a.at(0,1.3),false),undefined)
})

for(const hz of [30,60,120,144]){
  test('turn off the exposed lift sill without walking through the closed cab at '+hz+' Hz',()=>{
    const p={pos:{x:0,z:0},place(x,z){this.pos={x,z}},get x(){return this.pos.x},get z(){return this.pos.z}}
    const w=Object.assign(Object.create(World.prototype),{
      actors:[],animals:[],barriers:[],exits:[],bounds:[-7.177,4.911,-4.916,4.917],neighbours:[],
      id:'candle',player:p})
    let moving=false,upper=true
    liftFloor(w,()=>upper,()=>moving)
    for(const s of [-1,1])for(const step of [2.43/hz,4.18/hz]){
      for(const x of [-1.53,-1.694,-1.721,-2.11]){
        p.place(x,.637*s)
        for(let i=0;i<.72*hz;i++){
          const {x:u,z:v}=p
          w.move(p,0,s*step,true)
          assert.ok(w.inside(p.x,p.z)&&Math.hypot(u-p.x,v-p.z)<=step+.000001)
        }
        assert.ok(p.z*s>2.1)
        if(x< -1.721)assert.equal(p.x,x)
      }
      for(const x of [-1.4,-1.3]){
        p.place(x,.637*s)
        for(let i=0;i<hz;i++)w.move(p,0,s*step,true)
        assert.ok(Math.abs(p.z)<.686&&x===p.x)
      }
      for(upper of [true,false]){
        p.place(-2.5,.797*s)
        for(let i=0;i<hz;i++)w.move(p,step,0,true)
        assert.ok(p.x>-.4&&Math.abs(p.z)<.686)
        p.place(.393,.637*s)
        moving=true
        for(let i=0;i<hz;i++)w.move(p,-step,0,true)
        assert.ok(p.x>=-1.051&&p.z===.637*s)
        moving=false
      }
      upper=true
    }
  })
  test('Turn towards the street immediately outside the STARRY sound door at '+hz+' Hz',()=>{
    const live=shimokita.joins.find(q=>q.id==='live')
    const p={pos:{x:0,z:0},place(x,z){this.pos={x,z}},get x(){return this.pos.x},get z(){return this.pos.z}}
    const w=Object.assign(Object.create(World.prototype),{
      actors:[],animals:[],barriers:[],exits:[],bounds:[-1.529,1.544,-3.197,3.502],neighbours:[],
      id:'steps',player:p,hot(){return {}}})
    const door=new Passage({...live,open:true})
    const end=new End(door,w,shimokita.frames.steps,1)
    w.exits.push(end)
    // Real recess depth from the west wall. A short right tap left the
    // player at -1.553 in the doorway. Down then failed for the entire run.
    assert.ok(Math.abs(end.x+1.816)<1e-5&&Math.abs(end.z+2.721)<1e-5)
    for(const x of [-1.801,-1.687,-1.553,-1.529,-1.47,0])for(const speed of [2.43,4.18]){
      p.place(x,end.z)
      for(let tick=0;tick<hz;tick++){
        w.move(p,0,speed/hz,true)
        assert.ok(w.inside(p.x,p.z))
      }
      assert.ok(p.z>end.z+speed-.46,JSON.stringify({hz,x,speed,at:p.pos}))
      if(x>=-1.529)assert.equal(p.x,x,'Do not bias an unobstructed stride.')
      else assert.ok(p.x>=-1.529&&p.x<=-1.382)
    }
    p.place(-1.553,end.z)
    w.move(p,2.43/hz,0,true)
    assert.equal(p.z,end.z)
    assert.equal(p.x,-1.553+2.43/hz)
    door.angle=0
    assert.equal(end.jamb(end.x+.052,end.z+end.span,0,2.43/hz),undefined)
  })
  test('Gate readers guide a direct approach and still permit retreat at '+hz+' Hz',()=>{
    for(const yaw of [0,Math.PI/2,-Math.PI/2])for(const [count,length] of [[1,1.731],[3,1.731],[3,1.224]])for(const side of [-1,1]){
      const w=Object.assign(Object.create(World.prototype),{
        actors:[],animals:[],barriers:[],exits:[],bounds:[-6,6,-6,6],neighbours:[]})
      const c=Math.cos(yaw),s=Math.sin(yaw),span=1.695
      guideReaders(w,0,0,count,span,yaw,length)
      for(let i=0;i<=count;i++){
        const centre=(i-count*.5)*span
        w.block(c*centre,-s*centre,yaw?length:.353,yaw?.353:length,.158)
      }
      for(let i=0;i<=count;i++)for(const delta of [-.253,0,.176])for(const speed of [2.49,4.17]){
        const u=(i-count*.5)*span+delta,v=side*1.615
        const p={pos:{x:c*u+s*v,z:-s*u+c*v},place(x,z){this.pos={x,z}},
          get x(){return this.pos.x},get z(){return this.pos.z}}
        const d=-side*speed/hz
        for(let j=0;j<hz*2;j++){
          w.move(p,s*d,c*d,true)
          assert.ok(w.inside(p.x,p.z),'must never enter the reader')
          if((p.x*s+p.z*c)*side< -1.4)break
        }
        assert.ok((p.x*s+p.z*c)*side< -1.4,JSON.stringify({hz,yaw,count,side,delta,speed,u,v,position:p.pos}))
        // Walk away from the obstructed end of the same cabinet.
        const face=side*(length*.5+.175)
        p.place(c*u+s*face,-s*u+c*face)
        w.move(p,-s*d,-c*d,true)
        assert.ok(Math.abs(u-(p.x*c-p.z*s))<.001)
        assert.ok(Math.abs((p.x*s+p.z*c)-(face-d))<.001)
      }
    }
  })
}

for(const hz of [30,60,120,144]){
  test('The coach retains all cross-passages and feeds the aisle at '+hz+' Hz',()=>{
    const p={pos:{x:0,z:0},place(x,z){this.pos={x,z}},get x(){return this.pos.x},get z(){return this.pos.z}}
    const w=Object.assign(Object.create(World.prototype),{
      actors:[],animals:[],barriers:[],exits:[],bounds:[-10.081,10.081,-1.29,1.291],neighbours:[],player:p})
    carriageAisle(w,1.428,-.583)
    for(const x of doorXs)for(const side of [-1,1])for(const speed of [2.49,4.17]){
      const d=speed/hz
      p.place(x,side*1.211)
      for(let n=0;n<Math.ceil(2.37/d);n++)w.move(p,0,-side*d,true)
      assert.ok(p.z*side< -1.13&&Math.abs(p.x-x)<.001)
      for(const sign of [-1,1]){
        if(Math.abs(x+sign*5)>10)continue
        for(const z of [.12,.265,.385,.594]){
          p.place(x,z*side)
          for(let n=0;n<Math.ceil(3.3/d);n++){
            w.move(p,sign*d,0,true)
            assert.ok(w.inside(p.x,p.z))
          }
          assert.ok((p.x-x)*sign>2.61,JSON.stringify({hz,x,side,speed,sign,z,at:p.pos}))
        }
        p.place(x,.98*side)
        for(let n=0;n<hz;n++)w.move(p,sign*d,0,true)
        assert.equal(p.z,.98*side,'a passenger already boarding must remain in their doorway')
      }
    }
    p.seated=true
    assert.ok(w.inside(1.428,-.583))
    p.seated=false
    assert.ok(!w.inside(1.428,-.583))
  })
}
