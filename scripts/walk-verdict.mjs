/** Machine checks shared by live runs and fault-injection tests.
 * Readback invalidates frame pacing. Measure performance on a second walk
 * with --budget only, using the same scene graph and render settings. */
export function verdict(d,spec,{visual=true,budget=false}={}){
  const errors=[],metrics={}
  const fail=(kind,info)=>errors.push({kind,info})
  const s=d.summary,q=d.continuity
  if(!s)return {ok:false,errors:[{kind:'missing summary'}],metrics}
  if(s.err)fail('route',s.err)
  if(s.index!==spec.steps.length)fail('short route',[s.index,spec.steps.length])
  if(d.problems?.length)fail('browser',d.problems.slice(0,3))
  if(d.faults?.length)fail('worker',d.faults.slice(0,3))
  if(s.hard)fail('loading during walk',s.hard)
  if(s.error>1e-4)fail('portal drift',s.error)
  if(!s.camera||s.camera.largeFrames||s.camera.maxSlip>6)
    fail('camera',s.camera)
  if(!d.frames?.length||!d.samples?.length)fail('no samples')
  if(d.samples?.some(v=>v.some((n,i)=>i!==2&&!Number.isFinite(n))))fail('invalid sample')
  const crossed=d.cross?.map(c=>c[1])??[]
  if(spec.through){
    let i=0
    for(const id of spec.through.split(' ')){
      i=crossed.indexOf(id,i)
      if(i<0){fail('missing passage',{id,crossed});break}
      i++
    }
  }
  if(visual){
    if(!q?.frames||q.frames!==d.frames?.length||q.native?.frames!==q.frames)
      fail('incomplete framebuffer readback',[q?.native?.frames,q?.frames,d.frames?.length])
    if(!d.occlusion?.length||d.occlusion.length!==d.samples?.length)
      fail('missing depth samples')
    // An occlusion sample is evidence about depth, not a visibility
    // target. Retain the raw 10% count for comparisons with old runs.
    // Flag sustained loss of the head/body for actual playback. Crossing
    // behind a railing or a pole for a few frames is entirely normal.
    let worst=0,blocked=0,first=null,gap=0,interval
    const playback=[]
    const close=()=>{
      if(interval&&interval.end-interval.start>=.45)playback.push(interval)
      interval=undefined
    }
    for(const [i,row] of (d.occlusion??[]).entries()){
      if(row.length<10||!row[9]||row.some((v,j)=>j!==2&&!Number.isFinite(v))||
         row[0]!==d.samples?.[i]?.[0]||row[2]!==d.samples?.[i]?.[2]){
        fail('invalid depth sample',i)
        break
      }
      const [time,,place,x,z,solid,cover,visible,head,pixels]=row
      if([solid,cover,visible,head].some(v=>v<0||v>1)||!Number.isInteger(pixels)||pixels<=0||
         cover+visible>1.002||time<(d.occlusion[i-1]?.[0]??0)){
        fail('inconsistent depth channels',i)
        break
      }
      if(head>=.62||cover>=.78){
        interval??={start:time,place,x,z,head,cover}
        interval.end=time
        interval.head=Math.max(interval.head,head)
        interval.cover=Math.max(interval.cover,cover)
      }else close()
      gap=Math.max(gap,row[0]-(d.occlusion[i-1]?.[0]??0))
      if(row[6]>=.1){blocked++;first??=i}
      worst=Math.max(worst,row[6])
    }
    close()
    metrics.occlusion={samples:d.occlusion?.length,blocked,worst,first,gap:+gap.toFixed(3),playback}
    if(gap>.2)fail('capture gap',metrics.occlusion.gap)
    for(const field of ['support','duplicates','sections','flashes','bright','dark']){
      if(!Array.isArray(q?.[field]))fail('missing continuity test',field)
      else if(q[field].length)fail(field,{count:q[field].length,first:q[field][0]})
    }
    if(q?.maxJump>5)fail('luma jump',q.maxJump)
    for(const field of ['dark','bright']){
      const events=q?.native?.[field]
      if(!Array.isArray(events)||events.length)
        fail('native '+field,{count:events?.length,first:events?.[0]})
    }
  }
  if(budget){
    if(q?.frames||d.occlusion?.length)fail('GPU readback during performance test')
    if(!s.motion||s.motion.frames<120||s.motion.fps<60||s.motion.p95>22||s.motion.mean>16.6)
      fail('frame time',s.motion)
    if(!s.cost?.length)fail('no frame costs')
    for(const item of s.cost??[]){
      const {calls,tris,outdoor}=item
      if(calls>(outdoor?450:250)||tris>(outdoor?1200000:400000))
        fail('scene budget',item)
    }
  }
  return {ok:!errors.length,errors,metrics}
}
