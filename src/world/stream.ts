import {houseRooms} from './sections'
import {needsExteriors,riseAboveRoofs} from '../city/altitude'
import {streetJobs,owner,tag,code,type Request} from '../city/pages'
import type {Game} from './game'
import type {Place} from './types'
import type {World} from './world'
import type {District} from './layout'
import type {Work} from './survey'
import {scenes} from '../scenes'

/** A walk costs one edge. Walking parties and overlapping floors which share
 * actors form indivisible groups. Only the adjacent side of a railway link
 * belongs to this graph. */
const ensembles:Place[][]=[
  ['home','genkan','living','upstairs','upperhall','room','closet'],
  ['hall','school','clinic','flight','foyer','rooftop'],
  ['street','bend','steps','bar','stage','backstage','studio']
]
export function nearby(plan:District,id:Place,radius=2){
  let ring:Place[]=[id]
  const keys=new Set(ring)
  for(let depth=0;depth<radius;depth++){
    const next:Place[]=[]
    for(const here of ring)for(const join of plan.joins){
      const to=join.to===here?join.from:join.from===here?join.to:null
      if(to&&!keys.has(to)){next.push(to);keys.add(to)}
    }
    ring=next
  }
  for(const group of ensembles)if(group.some(id=>keys.has(id))){
    for(const member of group)if(plan.frames[member])keys.add(member)
  }
  return [...keys].filter(id=>scenes[id])
}
/** A street pin may be in the middle of a continuous district and its
 * nominal scene may be two blocks away. Wells are holes in the ground
 * mesh. Their exposed flights must be present on the first frame. */
export function streetOpenings(plan:District,x:number,z:number,reach:number){
  const marks=plan.town?.marks
  if(!marks)return []
  const connected=new Set<Place>()
  for(const join of plan.joins){
    if(join.type!=='stairs'&&join.type!=='walk'||Math.hypot(x-join.x,z-join.z)>reach+join.width*.5)continue
    if(!marks.some(m=>m.id===join.from||m.id===join.to))continue
    connected.add(join.from);connected.add(join.to)
  }
  return [...connected]
}
export type Timing={id:Place,tag?:string,ms:number,warm?:number,total?:number,worker?:number,link?:number,compile?:number}
interface Stage {world:World,measure:Timing,ready:boolean,link?:Promise<unknown>,pass?:Generator<void,void,unknown>}

/** Geometry and ink are generated off-thread. Creation of dynamic behaviours,
 * program linking and GPU uploads each get a separate frame. A block cannot
 * become a visible neighbour before the last of those operations succeeds. */
export class Batch {
  cells:World[]=[]
  private tasks:Work[]=[]
  private staging:Stage[]=[]
  private rest=0
  constructor(readonly g:Game,readonly plan:District,readonly queue:Request[]){}
  get complete(){return !(this.queue.length||this.staging.length||this.tasks.length)}
  get next(){return this.tasks[0]?.id??this.queue[0]}
  tick(){
    const g=this.g
    const {mode}=g.w
    while(this.queue.length&&this.tasks.length<2){
      const request=this.queue.shift()!
      this.tasks.push(g.survey.request(owner(request),mode,g.quality,g.profile.who,tag(request)))
    }
    if(this.rest>0){this.rest--;return}
    const candidate=this.staging.find(s=>!s.link)
    if(candidate){
      const start=performance.now(),m=candidate.measure
      candidate.link=g.screen.link(candidate.world)
        .catch(e=>g.survey.faults.push(m.id+' program '+String(e)))
        .then(()=>{candidate.ready=true;m.compile=+(performance.now()-start).toFixed(3)})
      m.link=+(performance.now()-start).toFixed(3)
      this.rest=1
      return
    }
    const i=this.staging.findIndex(s=>s.ready)
    if(i>=0){
      const task=this.staging[i],{world,measure}=task,start=performance.now()
      const step=task.pass??=g.screen.stage(world)
      if(step.next().done){
        this.staging.splice(i,1)
        this.cells.push(world)
      }
      const cost=+(performance.now()-start).toFixed(3)
      measure.warm=Math.max(cost,measure.warm??0)
      measure.total=+((measure.total??0)+cost).toFixed(3)
      this.rest=cost>2?2:0
    }else if(this.tasks[0]?.ready&&this.staging.length<3){
      const {id,data,ms,tag:panel}=this.tasks.shift()!,start=performance.now()
      let world:World
      try{world=g.construct(id,mode,data,panel)}
      catch(e){
        if(!data)throw e
        g.survey.faults.push(id+' replay '+String(e))
        world=g.construct(id,mode,undefined,panel)
      }
      const m={id,tag:panel,ms:+(performance.now()-start).toFixed(3),worker:ms}
      g.stream.metrics.push(m)
      if(g.stream.metrics.length>160)g.stream.metrics.shift()
      this.staging.push({world,measure:m,ready:false})
      this.rest=2
    }
  }
  synchronize(){
    for(const w of this.cells){
      if(w.mode!==this.g.w.mode)w.atmosphere(this.g.w.mode)
      if(w.player.who!==this.g.profile.who)w.switchTo(this.g.profile.who,true)
    }
  }
  cancel(){
    for(const t of this.tasks)this.g.survey.cancel(t)
    for(const {world,link} of this.staging){
      if(link)void link.then(()=>world.dispose())
      else world.dispose()
    }
    for(const w of this.cells)w.dispose()
    this.tasks.length=this.cells.length=this.staging.length=0
  }
}
export class Stream {
  metrics:Timing[]=[]
  local?:Batch
  centre?:Place
  private x=Infinity
  private z=Infinity
  private expires=new Map<string,number>()
  retired=0
  quiet=0
  constructor(readonly g:Game){}
  reset(){
    this.local?.cancel()
    this.local=undefined;this.centre=undefined
    this.expires.clear()
  }
  tick(){
    const g=this.g,area=g.area,w=g.w
    if(!area||g.busy||g.panel!=='free')return
    if(w.id==='train'){
      if(g.traffic?.reserved&&this.centre)this.reset()
      return
    }
    if(g.t<this.quiet)return
    const [x,z]=w.frame.global(w.player.x,w.player.z)
    if((this.centre!==w.id||w.city&&Math.hypot(this.x-x,this.z-z)>2.12)&&!this.local){
      this.centre=w.id
      this.x=x;this.z=z
      const ahead:Request[]=nearby(area.plan,w.id)
      const keep=new Set<string>(nearby(area.plan,w.id,3))
      const plan=area.plan.town
      const indoor=houseRooms.has(w.id)
      if(plan&&(w.city||indoor||needsExteriors(w.id))){
        // Load the opposite kerb, parallel streets and the reverse side of
        // buildings as well. Nothing here depends on finding a doorway.
        const d=w.city?39.86+Math.min(17.5,Math.max(0,(riseAboveRoofs(plan,w.player.ground+w.frame.y)-3.411)*2.1)):indoor?(w.id==='genkan'?32:23.77):w.id==='skywalk'?31:w.id==='candle'?57.327:39.86
        if(w.city){
          ahead.unshift(...streetOpenings(area.plan,x,z,32))
          for(const id of streetOpenings(area.plan,x,z,42))keep.add(id)
        }
        const near=streetJobs(plan,x,z,d,!g.params.has('plain'))
        for(const q of near)ahead.push(q)
        for(const q of streetJobs(plan,x,z,d+7.86))keep.add(code(q))
        for(const here of streetJobs(plan,x,z,16.6,false)){
          if(typeof here==='string')ahead.push(...nearby(area.plan,here,2))
        }
        for(const there of streetJobs(plan,x,z,24.9,false)){
          if(typeof there==='string')for(const site of nearby(area.plan,there,3))keep.add(site)
        }
      }
      const todo:Request[]=[],seen=new Set<string>()
      for(const q of ahead){
        if(!scenes[owner(q)])continue
        const key=code(q)
        if(seen.has(key))continue
        seen.add(key)
        if(typeof q==='string'?area.cells.has(q):area.panels.has(q.tag))continue
        todo.push(q)
      }
      if(todo.length)this.local=new Batch(g,area.plan,todo)
      for(const q of [...area.cells.keys(),...area.panels.keys()]){
        if(q==='train'||keep.has(q))this.expires.delete(q)
        else if(!this.expires.has(q))this.expires.set(q,g.t+(area.panels.has(q)?5.61:10.362))
      }
    }
    const job=this.local
    if(job){
      job.tick()
      if(job.cells.length){
        job.synchronize()
        let update=false
        for(const other of job.cells){area.add(other);if(!other.panel)update=true}
        job.cells.length=0
        if(update)area.prepare(false)
      }
      if(job.complete)this.local=undefined
      return
    }
    for(const [key,due] of this.expires){
      if(g.t<due||key===w.id||g.targetWorld?.id===key)continue
      const panel=area.panels.get(key)
      if(panel){
        if(panel.visibleMix>.002)continue
        panel.dispose();area.panels.delete(key)
      }else if(!area.drop(key as Place))continue
      this.retired++;this.expires.delete(key);return
    }
  }
}
