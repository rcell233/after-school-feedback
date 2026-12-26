import assert from 'node:assert/strict'
import {test} from 'node:test'
import {loadModules} from './modules.mjs'
import {Vector3} from 'three'

const [{Framing},{walkFrame},{Passage},{hakkei}]=await loadModules(
  'engine/framing','engine/walkCamera','world/seam','world/layout'
)

function cell(id,height=0){
  return {id,frame:hakkei.frames[id],player:{x:0,z:0,ground:height},terrain:()=>height}
}
function journey(mode,fps){
  const camera=new Framing(),cuts=[]
  camera.mode=mode
  let t=0
  const visit=(id,height=0,seconds=.8)=>{
    const w=cell(id,height)
    for(let i=0;i<Math.round(fps*seconds);i++)if(camera.step(w,t+=1/fps))cuts.push([id,height,camera.bearing(w)])
    return camera.bearing(w)
  }
  return {visit,cuts}
}

for(const hz of [24,60,144])for(const mode of ['guided','auto']){
  test(mode+' waits for the floor on descent and a committed climb at '+hz+' Hz',()=>{
    const {visit,cuts}=journey(mode,hz)
    for(const id of ['room','closet','room','upperhall','room','upperhall'])assert.equal(visit(id),90)
    for(let i=17;i>0;i--)assert.equal(visit('upstairs',i*.19,.31),90)
    // One foot momentarily touches the floor and retreats to the landing.
    assert.equal(visit('upstairs',0,.07),90)
    assert.equal(visit('upstairs',.19),90)
    assert.equal(visit('upstairs',0),0)
    for(const id of ['genkan','living','genkan','home','genkan'])assert.equal(visit(id),0)
    for(let i=0;i<3;i++){
      assert.equal(visit('upstairs',.19,.4),0)
      assert.equal(visit('upstairs',0,.4),0)
    }
    assert.equal(visit('upstairs',.38),90)
    for(const id of ['upperhall','room','closet'])assert.equal(visit(id),90)
    assert.deepEqual(cuts,[['upstairs',0,0],['upstairs',.38,90]])
  })
}
test('fixed means one compass direction across both floors',()=>{
  const {visit,cuts}=journey('fixed',60)
  for(const id of ['room','closet','upperhall','upstairs','genkan','living','home'])assert.equal(visit(id,3.23),0)
  assert.deepEqual(cuts,[])
})
test('a direct arrival inside the recording nook also opens the real track',()=>{
  const spec=hakkei.joins.find(s=>s.id==='practice'),p=new Passage(spec)
  const view=id=>walkFrame({...cell(id),inPractice:p.inPractice},new Vector3(),90,0).width
  const normal=view('room')
  p.observeNook(true,spec.x-.001)
  assert.ok(p.passable&&!p.canShut)
  const close=view('closet')
  assert.ok(close<normal*.7)
  for(let i=0;i<4;i++){
    p.observeNook(false,spec.x+.18)
    assert.equal(view('room'),close)
    p.observeNook(true,spec.x-.08)
    assert.equal(view('closet'),close)
  }
  p.observeNook(false,spec.x+.52)
  assert.equal(view('room'),normal)
})
