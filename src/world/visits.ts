import type {Neighbourhood} from './district'
import type {Place} from './types'
import type {World} from './world'
import type {Screen} from '../engine/view'

export type Mark=[Place,number,number]

/** A path that can be walked forward or backwards with no off-screen warps.
 * The distance cursor stays put when a door is still swinging. */
export class Journey {
  marks:{w:World,x:number,z:number,at:number}[]=[]
  length=0
  distance=0
  wait=0
  w:World
  constructor(readonly area:Neighbourhood,readonly role:number,stops:Mark[]){
    const cells=area.cells
    this.w=cells.get(stops[0][0])!
    for(const [id,u,v] of stops){
      const w=cells.get(id)!
      const [x,z]=w.frame.global(u,v)
      const prev=this.marks.at(-1)
      if(prev)this.length+=Math.hypot(x-prev.x,z-prev.z)
      this.marks.push({w,x,z,at:this.length})
      const {actor}=w.companySlot(role)
      actor.solid=false
      actor.indoor=true
    }
  }
  progress(w:World){
    const [x,z]=w.frame.global(w.player.x,w.player.z)
    let best=4.86,progress=0
    for(let i=1;i<this.marks.length;i++){
      const a=this.marks[i-1],b=this.marks[i]
      if(a.w!==w&&b.w!==w)continue
      const dx=b.x-a.x,dz=b.z-a.z
      const u=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)))
      const distance=Math.hypot(x-a.x-u*dx,z-a.z-u*dz)
      if(distance>=best)continue
      best=distance;progress=a.at+u*(b.at-a.at)
    }
    return progress
  }
  get a(){return this.w.companySlot(this.role).actor}
  advance(dt:number,s:Screen,forward:boolean,limit:number,minimum=0,pace=1){
    if(this.wait>0){this.wait-=dt;this.a.walk(0);return}
    const prev=this.distance
    const speed=(forward?2.475:2.218)*pace
    let len=forward?Math.max(prev,Math.min(limit,this.length,prev+dt*speed)):Math.min(prev,Math.max(minimum,prev-dt*speed))
    if(len===prev){this.a.walk(0);return}
    let a=this.a
    const row=this.marks
    const idx=row.findIndex((m,i)=>i>0&&m.at>=len-.000002)
    const m=row[idx-1],n=row[idx]
    const door=m.w===n.w?undefined:m.w.exits.filter(e=>e.mate.world===n.w)
      .sort((a,b)=>a.distance(...m.w.frame.local(m.x,m.z))-b.distance(...m.w.frame.local(m.x,m.z)))[0]
    if(door){
      const gate=door
      if(!gate.passage.permanent)gate.passage.push()
      if(!gate.passage.passable){a.walk(0);return}
    }
    a.seated=false;a.lift=0;a.contact.visible=true
    const t=(len-m.at)/(n.at-m.at)
    const x=m.x+(n.x-m.x)*t,z=m.z+(n.z-m.z)*t
    const active=this.area.current
    const yaw=s.yaw+active.frame.angle
    const dx=(n.x-m.x)*(forward?1:-1),dz=(n.z-m.z)*(forward?1:-1)
    const w=(door&&door.depth(...m.w.frame.local(x,z))>0)?n.w:m.w
    if(this.w!==w){
      this.w=w
      const b=this.a
      b.phase=a.phase;b.seed=a.seed;b.lift=0;b.seated=false;b.contact.visible=true;b.wear(a.costume)
      a=b
      this.area.mains.set(this.role,w.id)
      this.area.cast()
    }
    this.distance=len
    a.face(dx*Math.cos(yaw)-dz*Math.sin(yaw),dx*Math.sin(yaw)+dz*Math.cos(yaw))
    const [px,pz]=w.frame.local(x,z)
    // The festival dining layout replaces the first aisle. Approach the
    // counter via the service lane and turn behind the guest at the till.
    if(w.id==='school'&&w.cafeOpen&&m.w===n.w){
      const lane=Math.min(1,Math.max(0,(pz+3.409)/1.006))
      // At the far table the aisle turns with the offset dining row.
      // Leave room between the server and a visitor beside the omelette.
      const turn=Math.min(1,Math.max(0,(px+.488)/1.541))
      a.place(px+.541*lane*Math.min(1,Math.max(0,px-1.741)),pz+lane*(1.122+turn*.458))
    }else a.place(px,pz)
    a.walk(Math.abs(len-prev))
    if(len===this.length){
      a.walk(0);a.seated='mat';a.lift=.091;a.contact.visible=false;a.dir=this.role===1?4:2
    }else if(len===0){
      a.walk(0);a.dir=this.role===1?1:7
    }
  }
}

const bedroom=(id:string)=>id==='room'||id==='closet'
/** Episode 7. Both paths pass through the same door leaves as the player.
 * Leave the front of the fusuma clear for the walk to the amp. */
export class Visit {
  members:Journey[]=[]
  upstairs=false
  host=0
  /** From the bedroom the two at the gate are only hair in the corner of
   * the picture. They come once it looks elsewhere, or on the way down. */
  away:boolean
  constructor(private area:Neighbourhood){
    this.away=bedroom(area.current.id)
    const home=area.cells.get('home')!,room=area.cells.get('room')!
    const shared:Mark[]=[
      ['home',2.722,1.34],['home',2.692,-1.899],
      ['genkan',2.692,-2.662],['genkan',2.973,-4.443],['genkan',3.604,-4.443],
      ['upstairs',.332,0],['upstairs',1.596,-.017],['upstairs',1.611,-5.561],['upstairs',1.148,-5.561],
      ['upperhall',.575,-5.561],['upperhall',-.241,-5.569],['upperhall',-.292,-.739],['upperhall',-1.162,-.739],
      ['room',-.003,3.002],['room',-.061,2.003]
    ]
    for(const role of [1,3]){
      const a=home.companySlot(role).actor
      const seat:Mark[]=role===1?[['room',-.111,1.125]]:[
        ['room',-1.55,1.335],['room',-1.55,-.12]
      ]
      this.members.push(new Journey(area,role,[['home',a.x,a.z],...shared,...seat]))
      area.mains.set(role,'home')
    }
    const pic=home.spots.find(s=>s.kind==='snap')!
    const invite=(roles:number[],party:boolean)=>{
      if(this.upstairs===party)return
      this.upstairs=party
      this.host=party&&area.current===home?0:3
      if(area.current===home)room.arrange?.(party)
      for(const m of this.members)m.wait=party?(m.role===1?.12:.761):(m.role===1?.158:.438)
    }
    room.invite=home.invite=invite
    home.guestsHere=()=>this.upstairs
    home.frames.push(()=>pic.suppressed=this.members.some(m=>m.distance>.01))
  }
  step(dt:number,s:Screen,canWalk:boolean){
    const w=this.area.current
    if(!canWalk||w.endPhoto)return
    if(this.away!==bedroom(w.id)){
      const home=this.area.cells.get('home'),below=!bedroom(w.id)&&w.id!=='upperhall'
      if(below||!home||!this.members.some(m=>m.distance<.01&&this.area.inShot(home,m.a.x,m.a.z))){
        this.away=bedroom(w.id);this.area.cast()
      }
    }
    if(this.upstairs){
      if(w.id==='genkan'||w.id==='living')this.host=Math.max(this.host,1)
      if(w.id==='upstairs')this.host=Math.max(this.host,2)
      if(w.id==='upperhall'||w.id==='room'||w.id==='closet')this.host=3
    }
    for(const m of this.members){
      const gap=m.role===3?1.96:3.24
      const limit=this.host===0?0:(w.id==='room'&&w.player.z<2.573||w.id==='closet')?Infinity:
        (w.id==='living'?m.marks[5].at:m.progress(w))-gap
      // Match a running host when falling behind, then settle back to a
      // walk. A fixed walking speed left the last guest at the stairs.
      const lag=(Number.isFinite(limit)?limit:m.length)-m.distance
      const pace=this.upstairs?1+Math.max(0,Math.min(.675,(lag-.415)*.316)):1
      m.advance(dt,s,this.upstairs,limit,0,pace)
    }
  }
}
