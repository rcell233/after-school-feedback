import assert from 'node:assert/strict'
import {test} from 'node:test'
import {loadModules} from './modules.mjs'
const [{Passage,connect},{hakkei,landingPost,landingTurn},{coversFace},{World},{survey},{roomSurvey},{landingWalk}]=await loadModules(
  'world/seam','world/layout','engine/sight','world/world','city/surface','ui/cartographyFloors','scenes/landing'
)

function fixture(id,fromInside,hz=60){
  const spec=hakkei.joins.find(q=>q.id===id)
  const p=new Passage(spec),sounds=[]
  const cell=(id,active)=>({id,active,frame:hakkei.frames[id],exits:[],hot:(title,x,z,data)=>({title,x,z,...data})})
  connect(p,cell(spec.from,!fromInside),cell(spec.to,fromInside))
  p.sound=(name,t)=>sounds.push([name,t,p.angle])
  const tick=(seconds,d=0,side=0,level=spec.level)=>{
    const [nx,nz]=spec.normal
    for(let i=0;i<Math.round(seconds*hz);i++)
      p.tick(1/hz,spec.x+nx*d+nz*side,spec.z+nz*d-nx*side,true,level)
  }
  return {p,tick,sounds,kinds:()=>sounds.map(e=>e[0])}
}
for(const hz of [30,60,144])for(const id of ['tatami','practice','family','porch']){
  test(id+' has one opening, a protected sill, and an audible final stop at '+hz+'Hz',()=>{
    const {p,tick,kinds,sounds}=fixture(id,true,hz)
    tick(.52,.824)
    assert.equal(p.angle,0)
    p.ends[1].handle.effect()
    tick(.175,.554)
    assert.ok(p.angle>.06&&p.angle<.6)
    assert.ok(!p.passable)
    assert.equal(p.angle,p.opening)
    if(id==='porch')assert.ok(p.fromInside)
    for(let i=0;i<8;i++){p.push();tick(.075,.66)}
    tick(4.5)
    assert.equal(p.target,1)
    assert.ok(p.passable)
    assert.ok(!p.canShut)
    assert.deepEqual(kinds(),['open','opened'])
    assert.ok(sounds[0][1]>.35&&sounds[0][1]<.65)
    assert.equal(sounds[1][2],1)
    tick(.3,-2.1)
    assert.ok(p.canShut)
    p.ends[0].handle.effect()
    tick(.21,-2.1)
    assert.ok(p.angle>.3&&p.angle<1)
    tick(1,-2.1)
    assert.equal(p.angle,0)
    assert.deepEqual(kinds(),['open','opened','close','closed'])
    assert.equal(sounds[3][2],0)
    assert.ok(p.ends.every(e=>e.handle.r>0))
  })
}
test('an intentional open stays open while the player waits within reach',()=>{
  const {p,tick,kinds}=fixture('tatami',false)
  p.ends[0].handle.effect()
  tick(5,-1.30)
  assert.equal(p.angle,1)
  assert.ok(p.canShut)
  assert.deepEqual(kinds(),['open','opened'])
  tick(.2,.21)
  tick(2.1,1.37)
  assert.equal(p.angle,0)
})

for(const hz of [30,60,144])test('a quick look into a room and back uses one slide each way at '+hz+' Hz',()=>{
  for(const id of ['practice','family']){
    const {p,tick,kinds}=fixture(id,false,hz)
    p.push();tick(.64)
    const far=id==='practice'?1.46:2.81
    for(let i=0;i<Math.ceil(hz*far/2.42);i++)tick(1/hz,i*2.42/hz)
    tick(.43,far)
    for(let i=0;i<Math.ceil(hz*far/2.42);i++)tick(1/hz,far-i*2.42/hz)
    assert.deepEqual(kinds(),['open','opened'])
    tick(2.42,-2.7)
    assert.deepEqual(kinds(),['open','opened','close','closed'])
    assert.equal(p.angle,0)
  }
})

test('returning through a sliding door cancels the close without a false latch',()=>{
  const {p,tick,kinds}=fixture('family',false)
  p.push();tick(1.25)
  tick(1.61,1.71)
  assert.ok(p.angle<1&&p.angle>0)
  const before=p.angle
  tick(1/60,.319)
  assert.ok(p.angle>before&&p.angle-before<.098)
  tick(.88,.13)
  assert.deepEqual(kinds(),['open','opened','close','open','opened'])
  tick(2.1,3.4)
  assert.equal(p.angle,0)
})
// Use both real door ends. The outdoor collision field used to skip
// the jamb entirely. On the way out the indoor bounds went into the post.
function porchWalk(inside){
  const {p:door,kinds}=fixture('porch',inside)
  const end=door.ends[+inside],w=end.world
  const p={pos:{},place(x,z){this.pos={x,z}},get x(){return this.pos.x},get z(){return this.pos.z}}
  const city=inside?undefined:survey(hakkei.town)
  Object.setPrototypeOf(w,World.prototype)
  Object.assign(w,{player:p,neighbours:[],actors:[],animals:[],city,
    barriers:roomSurvey.genkan.blocks,bounds:roomSurvey.genkan.b,
    height:inside?()=>0:(x,z)=>city.height(x,z)})
  return {w,p,door,end,kinds}
}
for(const hz of [30,60,144])for(const inside of [true,false]){
  test('front step, both stiles and a sideways turn '+(inside?'from inside':'from street')+' at '+hz+' Hz',()=>{
    for(const speed of [2.43,4.18]){
      const pieces=Math.ceil(speed/hz/.05),step=speed/hz/pieces
      for(const x of [2.025,2.07,2.153,2.68,3.173,3.28,3.31,3.48,3.51]){
        const {w,p,door,end,kinds}=porchWalk(inside)
        p.place(x,end.z-end.nz*1.14)
        assert.ok(w.inside(p.x,p.z))
        for(let n=0;n<hz*1.3&&end.depth(p.x,p.z)<=0;n++){
          for(let i=0;i<pieces&&end.depth(p.x,p.z)<=0;i++)w.move(p,0,step*end.nz,true)
          door.tick(1/hz,p.x,p.z,true)
        }
        assert.ok(end.depth(p.x,p.z)>0,JSON.stringify({x,inside,speed,stuck:p.pos}))
        assert.ok(Math.abs(end.side(p.x,p.z))<=end.span)
        if(Math.abs(x-end.x)<end.span)assert.equal(p.x,x)
        assert.ok(door.passable)
        assert.equal(kinds().filter(k=>k==='open').length,1)
      }
      for(const sign of [-1,1]){
        const {w,p,door,end,kinds}=porchWalk(inside)
        p.place(...end.at(.42))
        for(let n=0;n<hz*.4;n++){
          for(let i=0;i<pieces;i++)w.move(p,sign*step,0,true)
          door.tick(1/hz,p.x,p.z,true)
        }
        assert.deepEqual(kinds(),[],'walking past must not push the door')
        door.push()
        p.place(...end.at(.055))
        for(let n=0;n<hz;n++)door.tick(1/hz,p.x,p.z,true)
        for(let n=0;n<hz*pieces;n++)w.move(p,sign*step,0,true)
        assert.ok((p.x-end.x)*sign>end.span+.02,'turn stalled at '+JSON.stringify(p.pos))
        assert.ok(end.depth(p.x,p.z)<-.268)
      }
    }
  })
}

test('the wall beside the flower vase is not an entrance',()=>{
  const {w,p,door,end,kinds}=porchWalk(true)
  p.place(3.64,-3.54)
  for(let i=0;i<90;i++){
    w.move(p,0,.04,true)
    door.tick(1/60,p.x,p.z,true)
  }
  assert.equal(p.x,3.64)
  assert.ok(end.depth(p.x,p.z)<-.36)
  assert.deepEqual(kinds(),[])
  for(let i=0;i<12;i++)w.move(p,-.04,0,true)
  for(let i=0;i<58&&end.depth(p.x,p.z)<=0;i++){
    w.move(p,0,.04,true)
    door.tick(1/60,p.x,p.z,true)
  }
  assert.ok(end.depth(p.x,p.z)>0)
  assert.equal(kinds().filter(k=>k==='open').length,1)
})

for(const hz of [30,60,144])for(const hall of [false,true]){
  test('graze the top post from the '+(hall?'gallery':'stairs')+' at '+hz+' Hz',()=>{
    const {p:door}=fixture('south',hall)
    const end=door.ends[+hall],w=end.world,dir=hall?1:-1
    const p={pos:{},place(x,z){this.pos={x,z}},get x(){return this.pos.x},get z(){return this.pos.z}}
    Object.setPrototypeOf(w,World.prototype)
    Object.assign(w,{player:p,neighbours:[],actors:[],animals:[],barriers:[]})
    landingWalk(w)
    for(const speed of [2.43,4.18]){
      const pieces=Math.ceil(speed/hz/.05),step=speed/hz/pieces
      for(const z of [landingTurn-.125,landingTurn+.04,landingPost-.016,landingPost+.025,-3.01]){
        p.place(hall?.2:1.65,z)
        assert.ok(w.inside(p.x,p.z))
        for(let k=0;k<hz*pieces&&end.depth(p.x,p.z)<=0;k++){
          const {x,z:before}=p
          w.move(p,dir*step,0,true)
          assert.ok(Math.hypot(p.x-x,p.z-before)<=step+1e-6)
          if(p.z!==before)assert.ok(Math.abs(p.x-(hall?.682:1.466))<=step+.001)
        }
        assert.equal(end.depth(p.x,p.z)>0,z<=landingPost,JSON.stringify({z,halt:p.pos}))
        if(z<=landingTurn||z>landingPost)assert.equal(p.z,z,'clear path or full railing must not steer')
        else assert.ok(p.z<=landingTurn&&p.z>landingTurn-.003)
      }
    }
  })
}

test('a front door clears a standing person within its sweep on either side',()=>{
  for(const fromInside of [true,false]){
    const {p,tick}=fixture('porch',fromInside)
    p.push();tick(1.75)
    assert.equal(p.fromInside,fromInside)
    tick(2,fromInside?-1.15:1.15,.473)
    assert.equal(p.angle,1)
    assert.ok(!p.canShut)
    tick(2.25,fromInside?-2.1:2.1,.473)
    assert.equal(p.angle,0)
  }
})
test('approaching the door without pushing, a grazing edge, and a leaf behind the camera ray stay solid',()=>{
  const {p,tick,kinds}=fixture('tatami',false)
  tick(1,.427)
  p.pressed=true
  tick(.15,.399)
  assert.equal(p.angle,0)
  assert.deepEqual(kinds(),[])
  const panel=[0,1,1.64,.08,.22,2.61]
  assert.ok(coversFace(panel,0,0,0,0,1,9,13))
  assert.ok(!coversFace(panel,.964,0,0,0,1,9,13))
  assert.ok(!coversFace(panel,0,0,2,0,1,9,13))
  assert.ok(!coversFace([0,1,.1,1.64,.1,2.61],0,0,0,0,1,9,13))
})
