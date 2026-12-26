/** Exercise the real worker and live replay. No map pin or spawn is required.
 * node scripts/packet-check.mjs [mode] [filter] */
import {from} from './structure-load.mjs'
import {launch,worldPage} from './browser.mjs'

const [mode='day',pattern='.']=process.argv.slice(2)
const {sheets,apron}=await from('city/pages')
const {scenes}=await from('scenes/index')
const jobs=Object.keys(scenes).map(id=>[id])
for(const name of ['hakkei','shimo','koenjiPlan','enoshimaSite','ochanoPlan']){
  const lib=await from('city/'+name)
  const plan=Object.values(lib).find(x=>x?.marks&&x?.lots)
  const owner=plan.marks[0].id
  for(const tag of [apron,...sheets(plan).keys()])jobs.push([owner,tag])
}
const filter=new RegExp(pattern)
const wanted=jobs.filter(j=>filter.test(j.join(':')))
if(!wanted.length)throw Error('Empty packet set')
const browser=await launch(),problems=[]
try{
  const page=await worldPage(browser,'scene=room&q=1&mode='+mode,720,405,problems)
  const report=await page.evaluate(async jobs=>{
    const g=game,failures=[]
    g.paused=true
    let count=0,slots=0,peak=0,batches=0,sprites=0
    for(const [id,tag] of jobs){
      const key=tag?id+':'+tag:id
      const q=g.survey.request(id,g.w.mode,g.quality,g.profile.who,tag)
      const start=performance.now()
      while(!q.ready&&performance.now()-start<25000)await new Promise(r=>setTimeout(r,5))
      if(!q.data){failures.push([key,q.error||'No worker data']);continue}
      let scene
      try{
        scene=g.construct(id,g.w.mode,q.data,tag)
        for(const actor of scene.actors){
          // A fractional row can still draw a perfectly valid rectangle
          // containing half a head and the boots from the preceding frame.
          actor.frame(0)
          const row=actor.frameRow
          if(!Number.isInteger(actor.dir)||actor.dir<0||actor.dir>7||
            !Number.isInteger(row)||row<0||row>23)
            throw Error('Invalid facing / sprite row for '+actor.who+' @ '+actor.x+','+actor.z+': '+actor.dir+'/'+row)
          sprites++
        }
        const n=scene.light.sight.slots.length
        if(q.data.sections.length!==n)throw Error('Incorrect live section count')
        peak=Math.max(peak,n)
        slots+=n
        batches+=q.data.rows.length
        count++
      }catch(e){failures.push([key,String(e)])}
      finally{scene?.dispose()}
    }
    return {count,slots,peak,batches,sprites,failures,faults:g.survey.faults}
  },wanted)
  console.log(JSON.stringify({mode,expected:wanted.length,...report,problems}))
  if(report.count!==wanted.length||report.faults.length||problems.length)process.exitCode=1
}finally{await browser.close()}
