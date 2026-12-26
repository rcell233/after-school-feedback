import {test} from 'node:test'
import assert from 'node:assert/strict'
import {installBlockProbe} from '../scripts/block-probe.mjs'
import {verdict} from '../scripts/walk-verdict.mjs'

test('native 16px blocks at every origin, including screen edges',()=>{
  const width=39,height=43
  const gl={drawingBufferWidth:width,drawingBufferHeight:height,getParameter:()=>null,
    readPixels(...args){args.at(-1).set(this.frame)}}
  globalThis.game={screen:{renderer:{getContext:()=>gl}}}
  globalThis.window={}
  try{
    const base=new Uint8Array(width*height*4).fill(128)
    function run(x,y,size,color,hold=false){
      installBlockProbe()
      const q={}
      const disturbed=base.slice()
      for(let j=y;j<y+size;j++)disturbed.fill(color,(j*width+x)*4,(j*width+x+size)*4)
      for(const [i,image] of [base,disturbed,hold?disturbed:base].entries()){
        gl.frame=image;window.probeBlocks([i],q)
      }
      return q.native
    }
    for(const x of [0,1,2,3,4,5,6,7,width-16])for(const y of [0,1,2,3,4,5,6,7,height-16]){
      assert.deepEqual(run(x,y,16,67).dark,[[1,x,height-y-16]])
      assert.deepEqual(run(x,y,16,189).bright,[[1,x,height-y-16]])
    }
    assert.deepEqual(run(3,4,15,0).dark,[])
    assert.deepEqual(run(5,4,16,68).dark,[])
    assert.deepEqual(run(5,4,21,0,true).dark,[])
  }finally{delete globalThis.game;delete globalThis.window}
})

const route={steps:[[],[]],through:'room hall'}
const clean=()=>({
  summary:{index:2,hard:0,camera:{largeFrames:0,maxSlip:1},error:0},
  cross:[[0,'room'],[1,'hall']],problems:[],faults:[],
  samples:[[0,0,'room']],occlusion:[[0,0,'room',0,0,.01,.02,.96,.01,244]],
  frames:[[0,6.4]],continuity:{native:{frames:1,dark:[],bright:[]},frames:1,dark:[],bright:[],
    sections:[],support:[],duplicates:[],flashes:[],maxJump:1.2}
})
test('strict mode fails closed on incomplete, visually broken or interrupted routes',()=>{
  assert.ok(verdict(clean(),route).ok)
  for(const fault of [
    d=>d.summary.index--,d=>d.cross.pop(),d=>d.faults.push('bad worker packet'),
    d=>d.summary.hard++,d=>d.summary.camera.largeFrames++,d=>d.problems.push('404'),
    d=>d.occlusion.pop(),d=>d.occlusion[0][6]=.1,d=>d.samples[0][1]=null,
    d=>d.continuity.native.frames--,d=>d.continuity.native.dark.push([1]),
    d=>d.continuity.support.push([1]),d=>d.continuity.sections.push([1]),
    d=>d.continuity.duplicates.push([1]),d=>delete d.continuity.duplicates,
    d=>d.continuity.flashes.push([1]),d=>d.continuity.bright.push([1])
  ]){
    const broken=clean();fault(broken)
    assert.equal(verdict(broken,route).ok,false,String(fault))
  }
})
test('natural foreground coverage and a passing pole stay in the report without failing the walk',()=>{
  const d=clean()
  d.samples=[];d.occlusion=[]
  for(let i=0;i<17;i++){
    const row=[i*.125,0,'hall',1,2]
    d.samples.push(row)
    const cover=i===3?.91:.36
    d.occlusion.push([...row,cover,cover,1-cover,i===3?.97:0,168])
  }
  const brief=verdict(d,route)
  assert.equal(brief.ok,true)
  assert.equal(brief.metrics.occlusion.blocked,17)
  assert.deepEqual(brief.metrics.occlusion.playback,[])
  for(let i=7;i<=14;i++)d.occlusion[i][8]=.68
  const long=verdict(d,route).metrics.occlusion.playback
  assert.equal(long.length,1)
  assert.equal(long[0].start,.875)
  assert.equal(long[0].end,1.75)
})
test('performance samples run without readback and enforce both budgets',()=>{
  const d=clean(),options={visual:false,budget:true}
  const cost=[{calls:250,tris:400000,outdoor:false},{calls:450,tris:1200000,outdoor:true}]
  Object.assign(d.summary,{motion:{frames:121,fps:65,p95:21,mean:15.4},cost})
  assert.equal(verdict(d,route,options).ok,false)
  delete d.occlusion;delete d.continuity
  assert.ok(verdict(d,route,options).ok)
  for(const row of cost)for(const key of ['calls','tris']){
    row[key]++
    assert.equal(verdict(d,route,options).ok,false)
    row[key]--
  }
  d.summary.motion.p95=22.05
  assert.equal(verdict(d,route,options).ok,false)
})
