import {crossingStep,finishingCrossing,stopDepth} from '../city/levelCrossing'
import {Passing} from './passing'
import {Stride,WalkingPace} from './stride'
import {besideLeader} from './landingPoint'
import type {Neighbourhood} from './district'
import type {Screen} from '../engine/view'
import type {World} from './world'
import type {Actor} from './actors'
import type {End} from './seam'
import {clamp,damp,smoothstep,type V2} from '../engine/math'

interface Step{
  w:World
  x:number
  z:number
  distance:number
  side:V2
  reversal?:number
}
interface Follower{
  role:number
  w:World
  gap:number
  offset:number
  cursor:number
  stand?:{path:V2[],leaving:boolean}
  seat?:{at:number,leaving:boolean}
  coach?:{path:V2[],exit?:End,wait?:number}
  platform?:{door:End,spot?:V2}
  lane?:Passing
  foot?:V2
  route?:V2
  phase?:number
  dir?:number
  gait?:Stride
  waiting?:boolean
  bend?:V2
}

/** A short record of walked ground, in district coordinates. Track points
 * belong to specific floors. This prevents a member on the street above the
 * stage from taking a shortcut through its ceiling. */
export class Company{
  tape:Step[]=[]
  team:Follower[]=[]
  length=0
  private curtain=false
  private pace=new WalkingPace()
  constructor(readonly area:Neighbourhood){
    this.gather(area.current,true)
  }
  gather(w:World,first=false){
    const area=this.area
    if(this.team.length===3)return
    const joined=w.outing||!!w.guestSeats.size||
      ['station','street','mural','ichiban','donguri','steps','bar','bend','island','approach','katase','summit','candle'].includes(w.id)
    const roaming=joined&&w.partners.filter(m=>m.actor.root.visible)
    if(first)for(const each of area.cells.values()){
      if(area.plan.name==='shimokita'&&w.id!=='train'){
        each.player.wear(w.player.costume)
        each.player.indoor=w.player.indoor
      }
    }
    if(roaming){
      for(const {role,actor} of roaming.slice().sort((a,b)=>a.role-b.role)){
        const n=this.team.length
        if(area.mains.get(role)!==w.id||this.team.some(m=>m.role===role))continue
        for(const each of area.cells.values()){
          const member=each.companySlot(role).actor
          member.wear(actor.costume)
          member.indoor=actor.indoor;member.solid=false
        }
        this.team.push({role,w,gap:1.06+1.02*n,offset:[.58,-.62,.14][n],cursor:Math.max(0,this.tape.length-1)})
      }
    }
    if(this.team.length&&!this.tape.length&&w.id!=='train')this.trace(w,true)
  }
  /** A map pin has no intervening steps or doorways. Drop the previous
   * trail and any half-finished boarding manoeuvre, including a musician
   * who was still across the doorway. Keep the cast on the same outing. */
  arrive(yaw:number,travelling:number[]=[]){
    const w=this.area.current
    if(w.id==='train')return
    for(const role of travelling){
      if(this.team.some(m=>m.role===role))continue
      this.team.push({role,w,cursor:0,offset:0,gap:0})
    }
    if(!this.team.length)return
    this.trainDoor=undefined
    this.tape=[];this.length=0
    this.trace(w,true)
    const occupied:V2[]=[[w.player.x,w.player.z]]
    for(const cell of this.area.cells.values()){
      if(cell!==w&&(!w.city||w.city!==cell.city))continue
      for(const a of cell.actors){
        if(!a.root.visible||a.selected||a.who<4)continue
        occupied.push(cell.frame.into(w.frame,a.x,a.z))
      }
    }
    this.team=this.team.map(({role},i)=>{
      const m:Follower={role,w,gap:1.06+1.02*i,offset:[.58,-.62,.14][i],cursor:0}
      const a=w.companySlot(role).actor,seat=w.guestSeats.get(role)
      const mark=w.id==='stage'?w.groupSpots.get(a.who):undefined
      const point=seat?.path.at(-1)??mark??besideLeader(w,yaw,i,occupied)
      occupied.push(point)
      a.place(...point);a.ground=w.terrain(...point);a.walk(0)
      a.seated=seat?.pose??false;a.resting=false;a.contact.visible=!seat
      a.play=!!mark;a.lift=seat?.lift??(mark&&a.who===1?.3:0)
      a.dir=seat?.dir??0
      if(mark)m.stand={leaving:false,path:[]}
      if(!seat&&!mark){a.wear(w.player.costume);a.indoor=w.player.indoor}
      this.area.mains.set(role,w.id)
      return m
    })
    this.extend()
    this.area.cast()
  }
  companion(w:World,who:number){
    for(const m of this.team){
      if(m.w!==w||m.seat||m.stand)continue
      const actor=w.companySlot(m.role).actor
      if(actor.who===who)return actor
    }
  }
  references(w:World){
    return this.team.some(m=>m.w===w)||this.tape.some(step=>step.w===w)
  }
  extend(){
    for(const m of this.team){
      const a=m.w.companySlot(m.role).actor
      for(const w of this.area.cells.values()){
        // Streamed sets can already contain the musician as a standing NPC.
        // They must inherit the same movement rules as a newly allocated copy.
        const b=w.companySlot(m.role).actor
        b.indoor=a.indoor;b.wear(a.costume);b.solid=false
      }
    }
  }
  private trace(w:World,reset=false){
    const p=w.player,[x,z]=w.frame.global(p.x,p.z)
    const prev=this.tape.at(-1)
    const dx=prev?x-prev.x:0,dz=prev?z-prev.z:0
    const dl=Math.hypot(dx,dz)
    if(dl<.104&&!reset&&prev?.w===w)return
    let side:V2=prev?.side??[0,0]
    if(dl>.005){
      // The first recorded point cannot know the direction of departure.
      // Give it the first real tangent before anyone starts following,
      // instead of sending everyone through the centre of a map pin.
      if(prev?.w===w&&w.city&&this.tape.length===1&&prev.side[0]===0&&prev.side[1]===0)
        side=prev.side=[dz/dl,-dx/dl]
      const k=prev?.w===w?.33:1
      side=[side[0]*(1-k)+dz/dl*k,side[1]*(1-k)-dx/dl*k]
    }
    this.length+=dl
    // When the leader doubles back, keep companions on the side they
    // were walking on. Mirroring the offsets immediately would route
    // all three through the leader at the same point.
    let reversal=prev?.w.city&&prev.w.city===w.city?prev.reversal:undefined
    if(w.city&&prev&&prev.w.city===w.city&&dl>.005){
      const dot=(prev.side[0]*dz-prev.side[1]*dx)/dl
      if(dot<-.693){
        reversal=-(reversal??1)
        side=[dz/dl,-dx/dl]
      }
    }
    this.tape.push({w,x,z,distance:this.length,side,reversal})
    const floor=Math.min(...this.team.map(m=>m.cursor))
    if(floor>66){
      this.tape.splice(0,floor-4)
      for(const m of this.team)m.cursor-=floor-4
    }
  }
  private adjust(m:Follower,node:Step):V2{
    const w=node.w
    const p=w.frame.local(node.x,node.z)
    const lane=m.gap<2?1.152:m.gap<3?-1.243:.722
    if(w.city&&w.city.sites.has('bend')){
      const upper=this.area.cells.get('steps')
      if(upper){
        const [sx,sz]=w.frame.into(upper.frame,...p)
        if(sz>=3.359&&sz<4.882&&Math.abs(sx)<1.622){
          const k=(1-smoothstep(sz,3.511,4.882))*smoothstep(Math.abs(node.side[0]),.04,.85)
          const u=upper.frame.into(w.frame,sx+(lane-sx)*k,sz)
          if(w.inside(...u))return u
        }
      }
    }
    if(w.id==='steps'){
      // A column walking down the flight lies almost on the optical axis.
      // Use three actual lanes on the 3.63 m stair, tapering at the doors.
      const t=smoothstep(p[1],-2.499,-1.177)
      if(t>.002){
        const full=p[0]+(lane-p[0])*t
        for(let k=5;k>=0;k--){
          const x=p[0]+(full-p[0])*.2*k
          if(w.inside(x,p[1]))return [x,p[1]]
        }
      }
    }
    const width=room(w,p)
    const spread=w.city?m.gap>3?.644:m.offset*1.247:m.offset
    const k=width*spread*(node.reversal??1)
    const city=w.city
    const previous=city&&city===m.w.city&&this.tape[m.cursor-1]
    for(let i=5;i>=1;i--){
      const a=k*i*.2
      const q=w.frame.local(node.x+node.side[0]*a,node.z+node.side[1]*a)
      if(!w.inside(...q)||Math.abs(w.terrain(...q)-w.terrain(...p))>=.208)continue
      // A free point across a thin fence is not a free lane. Require
      // both the lateral step and the approach from the track to fit.
      if(city){
        const [x,z]=w.frame.global(...q)
        if(!city.clear(node.x,node.z,x,z))continue
        if(previous&&previous.w.city===city&&!city.clear(previous.x,previous.z,x,z))continue
      }
      return q
    }
    return p
  }
  /** Follow a recorded path with a single physical foot velocity. A
   * camera turn, a stationary companion or a new set cannot start a stride. */
  private stride(m:Follower,s:Screen,dt:number){
    const w=m.w,a=w.companySlot(m.role).actor
    const goal=w.frame.global(a.x,a.z)
    const foot=m.foot
    if(!foot||m.stand||(m.seat&&m.seat.at>=0)||m.coach||m.platform||w.id==='train'){
      m.route=undefined;m.gait=undefined
      return
    }
    const [x,z]=foot,[tx,tz]=this.guide(m,foot,goal)
    const dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz)
    const gait=m.gait??=new Stride()
    // When the leader waits inside, finish walking to the door. No sprint
    // and no consuming the future trail cursor on the frame a lift starts.
    const boarding=this.area.current.lift||this.area.current.id==='train'
    let limit=boarding?2.57:this.pace.limit(d)
    if(w.crossing&&this.area.current===w&&w.crossing(...w.frame.local(x,z))){
      // The leader can wait on the far pavement without slowing the
      // people still on the rails to the idle shuffle. Hold a walking
      // pace only toward that curb, with the ordinary turn and brake.
      const exit=w.player.z
      if(Math.abs(exit)>=stopDepth&&exit*(w.frame.local(tx,tz)[1]-w.frame.local(x,z)[1])>0)
        limit=Math.max(limit,2.38)
    }
    let [du,dv]=gait.step(dt,dx,dz,d,limit)
    const f=Math.hypot(du,dv)/(d||1)
    // A rounded turn can graze a jamb. Fall back to the already
    // checked line to the waypoint without buying any extra speed.
    if(!w.inside(...w.frame.local(x+du,z+dv))){
      du=f*dx;dv=f*dz
    }
    const u=x+du,v=z+dv,distance=Math.hypot(du,dv)
    a.place(...w.frame.local(u,v))
    m.route=Math.hypot(u-goal[0],v-goal[1])>.00001?goal:undefined
    a.phase=m.phase!
    const yaw=s.yaw+this.area.current.frame.angle,c=Math.cos(yaw),k=Math.sin(yaw)
    const moving=distance>Math.max(.0001,dt*.108)
    a.dir=moving?gait.face(dt,m.dir!,du*c-dv*k,du*k+dv*c):m.dir!
    a.walk(moving?distance:0)
  }
  // Stepping in and out of the mouth is one turn, not a series of trips.
  // Let someone already on the landing wait and consume the short loop
  // in the trail. Resume from their actual side when the leader leaves.
  private waitAtLip(m:Follower,w:World){
    if(!m.foot||m.stand||!(w.id==='steps'||w.city?.sites.has('bend'))||
        !(m.w.id==='steps'||m.w.city?.sites.has('bend')))return false
    const stair=this.area.cells.get('steps')
    if(!stair)return false
    const [x,z]=stair.frame.local(...m.foot)
    const [u,v]=w.frame.into(stair.frame,w.player.x,w.player.z)
    const near=Math.abs(x)<1.66&&Math.abs(u)<1.75&&z>2.73&&z<4.211&&
      v>2.04&&v<5.16&&Math.abs(z-v)<(m.waiting?1.43:.712)
    if(!near){m.waiting=false;return false}
    // Preserve lateral space for the person about to cross, not a queue
    // of musicians at the exact same height against the last riser.
    if(Math.abs(x-u)<.776&&!m.waiting)return false
    const end=this.length-m.gap
    while(m.cursor<this.tape.length){
      const q=this.tape[m.cursor]
      if(q.distance>end||q.w!==stair&&q.w.city!==this.area.cells.get('bend')?.city)break
      const [sx,sz]=stair.frame.local(q.x,q.z)
      if(Math.abs(sx)>2.027||sz<1.85||sz>5.47)break
      m.cursor++
    }
    m.waiting=true
    m.lane=undefined;m.route=undefined
    return true
  }
  private guide(m:Follower,foot:V2,goal:V2):V2{
    const w=m.w,lead=this.area.current,p=lead.player
    const [x,z]=foot,[rx,rz]=goal
    if(!w.city||w.city!==lead.city||m.waiting||Math.hypot(x-rx,z-rz)<.00001){
      m.lane=undefined;m.bend=undefined
      return goal
    }
    const [u,v]=lead.frame.global(p.x,p.z)
    const a=w.companySlot(m.role).actor
    const valid=(u:number,v:number)=>{
      if(w.crossing){
        const [tx,tz]=w.frame.local(u,v)
        // A sidestep cannot undo the stop line or walk back beneath the
        // boom to make more space on the same side as the leader.
        if(w.stopLine?.(tx,tz))return false
        if(w===lead&&!w.crossing(p.x,p.z)&&!w.crossing(...w.frame.local(x,z))&&
          w.crossing(tx,tz)&&p.z*w.frame.local(x,z)[1]>0&&p.z*a.z>0)return false
      }
      return w.city!.clear(x,z,u,v)
    }
    const same=Math.abs(w.terrain(a.x,a.z)+w.frame.y-lead.frame.y-p.ground)<.61
    // Use the same bounded, corner-safe path search as click-to-walk.
    // Reuse its next vertex until the desired line is clear again.
    const nav=w.city.walkable(x,z)&&(w.city.walkable(rx,rz)||!w.exits.some(e=>e.distance(a.x,a.z)<.72))
    if(nav&&!valid(rx,rz)){
      if(!w.city.walkable(rx,rz))return foot
      if(m.bend&&Math.hypot(x-m.bend[0],z-m.bend[1])>.012&&valid(...m.bend))return m.bend
      m.bend=this.area.walk?.paths.find(foot,goal,.08,undefined,320)[0]
      return m.bend??foot
    }
    m.bend=undefined
    if(!same||!nav)return goal
    const lane=m.lane??=new Passing(Math.sign(m.offset))
    return lane.toward(x,z,rx,rz,u,v,valid)
  }
  private handover(m:Follower,w:World){
    const a=m.w.companySlot(m.role).actor
    const b=w.companySlot(m.role).actor
    const [x,z]=m.w.frame.into(w.frame,a.x,a.z)
    b.place(x,z);b.phase=a.phase;b.seed=a.seed;b.dir=a.dir
    b.lift=a.lift;b.play=a.play;b.seated=a.seated;b.moving=a.moving
    b.resting=a.resting;b.contact.visible=a.contact.visible
    b.ground=w.terrain(x,z)
    m.w=w;m.lane=undefined;m.bend=undefined;m.seat=undefined
    this.area.mains.set(m.role,w.id)
    this.area.cast()
    return b
  }
  // Follow the front edge of the tatami and pass the backs of the
  // cushions. A short visit can reverse on any segment. The leader's
  // indoor detours do not become a second trip through the same room.
  private seatGuest(m:Follower,dt:number,screen:Screen){
    const w=m.w,here=this.area.current===w,table=w.guestSeats.get(m.role)
    if(!table)return false
    const a=w.companySlot(m.role).actor,path=table.path
    const state=m.seat??={at:a.seated?path.length:0,leaving:false}
    if(state.leaving===here){
      // Reverse towards the previous waypoint, not a diagonal shortcut.
      state.leaving=!here
      state.at=clamp(state.at+(here?1:-1),0,path.length-1)
    }
    if(!here&&state.at<0){
      // Resume at the original street side of the sill.
      while(this.tape[m.cursor]?.w===w)m.cursor++
      return false
    }
    if(here&&state.at>=path.length){
      a.dir=table.dir;a.seated=table.pose;a.lift=table.lift
      a.contact.visible=false;a.walk(0)
      return true
    }
    a.seated=false;a.lift=0;a.contact.visible=true
    const [tx,tz]=path[state.at],dx=tx-a.x,dz=tz-a.z
    const d=Math.hypot(dx,dz),step=Math.min(d,dt*2.65)
    if(d>1e-5){
      const yaw=screen.yaw+this.area.current.frame.angle-w.frame.angle
      const c=Math.cos(yaw),s=Math.sin(yaw)
      a.face(dx*c-dz*s,dx*s+dz*c)
      a.place(a.x+dx*step/d,a.z+dz*step/d)
    }
    if(d-step<.001)state.at+=here?1:-1
    a.walk(step)
    return true
  }
  /** The apron has a single stair between two monitor wedges. Musicians
   * walk it both ways, then rejoin the leader's trail at the audience door.
   * A drummer must pass behind the kit to reach or leave the stool. */
  private stageRoute(m:Follower,leaving:boolean){
    const w=m.w,a=w.companySlot(m.role).actor
    const dest=w.groupSpots.get(a.who)
    if(!dest)return
    const [x,z]=dest,path:V2[]=[]
    // The narrow rear passage runs just inside the back wall.
    const rim:V2[]=[[1.72,-1.91],[1.72,-3.827],[.33,-3.827]]
    const centre:V2=[.047,-.835],foot:V2=[.047,1.776]
    if(a.z< -2.003&&a.x<1.72)path.push([a.x,-3.827],rim[1])
    if(a.z< -1.91)path.push(rim[0])
    if(leaving){
      if(a.z<-.119)path.push(centre)
      if(a.z<foot[1])path.push(foot)
      // Retain the floor change itself even on a very short reversal.
      // Don't replay a solo, a walk backstage or an entire rehearsal.
      for(let i=this.tape.length-1;i>=0;i--)if(this.tape[i].w===w){
        m.cursor=i
        break
      }
      if(a.x<3.66||a.z<2.19)path.push([3.66,3.04])
    }else{
      if(a.z>1.409)path.push(foot)
      if(a.z>-.119)path.push(centre)
      if(a.who===1)path.push(...rim)
      path.push([x,z])
    }
    a.play=false
    m.stand={path,leaving}
  }
  private stageMovement(m:Follower,w:World){
    if(m.w.id!=='stage')return
    const on=w.id==='stage'
    const playing=on&&w.player.x<3.279||w.id==='backstage'||w.id==='studio'
    if(playing&&(!m.stand||m.stand.leaving))this.stageRoute(m,false)
    if(!m.stand)return
    // Wait for the player to actually take the bar exit. Swapping
    // instruments or looking into the wings must not dismiss the band.
    if(!on&&!playing&&!m.stand.leaving)this.stageRoute(m,true)
    if(m.stand.leaving&&!m.stand.path.length)m.stand=undefined
  }
  reseat(swap=false){
    if(swap&&this.team.length){
      this.length=0;this.tape=[]
      this.trace(this.area.current,true)
      for(const m of this.team)m.cursor=0
    }
    for(const m of this.team){
      if(!m.stand||m.stand.leaving)continue
      const a=m.w.companySlot(m.role).actor,mark=m.w.groupSpots.get(a.who)
      if(mark&&Math.hypot(a.x-mark[0],a.z-mark[1])<.01)m.stand.path=[]
      else this.stageRoute(m,false)
    }
  }
  /** Performances are deliberate staging. Restore the exact walking locations
   * afterwards, without leaving performer proxies in neighbouring rooms. */
  performance(show:boolean){
    this.curtain=show
    if(show){
      for(const m of this.team)this.area.mains.set(m.role,this.area.current.id)
    }else{
      for(const m of this.team)this.area.mains.set(m.role,m.w.id)
    }
    this.area.cast()
  }
  private trainDoor?:End
  /** A train has four different seams to the same platform. Retain the
   * actual sill crossed by the player and only one point in the coach.
   * Once aboard, no part of the walk is relative to the moving rails. */
  throughTrainDoor(e:End){
    if(!this.team.length)return
    const to=e.mate.world
    if(to.id==='train'){
      this.trainDoor=e
      // On a return trip, empty the aisle away from the hatch first.
      // Whoever is furthest inside gets the far end of the bench. If the
      // leader reversed during disembarkation, the original exit queue
      // would otherwise make all three walk through one another.
      if(this.team.every(m=>m.platform?.door===e||m.w===to)){
        const distance=(m:Follower)=>{
          const a=m.w.companySlot(m.role).actor
          if(m.w===to)return -Math.abs(a.x-e.mate.x)-1
          return Math.hypot(a.x-e.x,a.z-e.z)
        }
        this.team.sort((a,b)=>distance(a)-distance(b))
      }
      this.trace(to,true)
      for(const m of this.team){
        // A turn back at the same open door cancels a pending exit.
        if(m.w===to)m.coach=undefined
        else if(m.platform?.door===e)m.cursor=this.tape.length-1
        m.platform=undefined
      }
      return
    }
    this.trainDoor=undefined
    this.tape=[];this.length=0
    this.trace(to,true)
    const distance=(m:Follower)=>Math.abs(m.w.companySlot(m.role).actor.x-e.x)
    this.team.sort((a,b)=>distance(a)-distance(b))
    for(const [i,m] of this.team.entries()){
      m.cursor=0;m.gap=1.06+1.02*i
      if(m.w!==e.world)continue
      const a=m.w.companySlot(m.role).actor
      const path:V2[]=Math.abs(a.z)>.28&&!a.seated&&Math.abs(a.x-e.x)<.66?
        [[e.x,e.z]]:[[a.x,.036],[e.x,.036],[e.x,e.z]]
      m.coach={path,exit:e,wait:i*.06}
    }
  }
  private inCoach(m:Follower,screen:Screen,dt:number){
    const car=m.w,actor=car.companySlot(m.role).actor
    if(!m.coach){
      if(actor.seated){actor.walk(0);return}
      const door=this.trainDoor
      const seats=[...car.coachSeats.values()].sort((a,b)=>(door?.mate.x??-1)<0?b[0]-a[0]:a[0]-b[0])
      // Someone still seated on a quick reversal keeps that seat.
      const seat=seats.find(([x])=>!this.team.some(other=>{
        if(other.w!==car||other===m)return false
        const a=car.companySlot(other.role).actor
        return (a.seated?a.x:other.coach?.path.at(-1)?.[0])===x
      }))
      if(!seat)return
      car.outing=true
      m.coach={path:[[actor.x,.036],[seat[0],.036],seat]}
    }
    const {exit,path}=m.coach
    // Getting off is a real action, independent of how far the leader
    // walks afterwards. A short stagger lets each seat empty in order.
    if(m.coach.wait&&m.coach.wait>0){
      m.coach.wait-=dt;actor.walk(0);return
    }
    actor.lift=0;actor.contact.visible=true;actor.seated=false;actor.resting=false
    const dx=path[0][0]-actor.x,dz=path[0][1]-actor.z,d=Math.hypot(dx,dz)
    const step=Math.min(d,dt*2.65)
    if(step>0){
      const yaw=screen.yaw+this.area.current.frame.angle-car.frame.angle
      const c=Math.cos(yaw),s=Math.sin(yaw)
      actor.face(dx*c-dz*s,dx*s+dz*c)
      actor.place(actor.x+dx*step/d,actor.z+dz*step/d)
    }
    actor.walk(step)
    if(step<d)return
    actor.place(...path.shift()!)
    if(path.length)return
    m.coach=undefined
    if(exit){
      this.handover(m,exit.mate.world)
      m.platform={door:exit.mate}
      if(this.team.every(r=>r.w!==car))car.outing=false
    }else{
      actor.dir=0;actor.lift=.111;actor.contact.visible=false;actor.seated='bench'
      actor.walk(0)
    }
  }
  /** Cross the sill, clear the platform edge, and leave room for the
   * next passenger. Do not follow the first metre of tape backwards
   * into the doorway once the leader starts walking again. */
  private stepOff(m:Follower,a:Actor,screen:Screen,dt:number){
    const state=m.platform!,{door}=state
    const p=m.w.player,inside=-door.depth(a.x,a.z)
    if(this.length>=m.gap+1.926||this.area.current!==m.w){
      m.platform=undefined
      while(this.tape[m.cursor]?.distance<Math.max(.63,inside*.93))m.cursor++
      return false
    }
    if(!state.spot){
      const free=([x,z]:V2)=>m.w.inside(x,z)&&Math.hypot(x-p.x,z-p.z)>1.126&&
        !this.team.some(other=>{
          if(other===m||other.w!==m.w)return false
          const a=m.w.companySlot(other.role).actor
          const [u,v]=other.platform?.spot??[a.x,a.z]
          return Math.hypot(x-u,z-v)<1.15
        })
      // The first passenger walks past the near waiting spot. Otherwise
      // the third one would have to walk *through* the first to get out.
      const rank=this.team.indexOf(m)
      const order=rank===0?[2.666,-2.666]:rank===1?[-1.337,1.337]:[1.337,-1.337]
      const slots=[...order,1.337,-1.337,0,2.666,-2.666].map(u=>door.at(1.612,u))
      state.spot=slots.find(free)??door.at(1.16)
    }
    const [x,z]=inside<.693?door.at(.764):state.spot
    const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*2.48)
    if(d>.0001){
      const c=Math.cos(screen.yaw),s=Math.sin(screen.yaw)
      a.face(dx*c-dz*s,dx*s+dz*c)
      a.place(a.x+dx*step/d,a.z+dz*step/d)
    }else a.dir=0
    a.walk(step)
    return true
  }
  // The cabin has one hatch on its west side. Follow the recorded walk
  // up to the sill before taking a place. Never bring a friend still on
  // the gallery (or in the lobby) up or down through the floor.
  private board(w:World,a:Actor,slot:number,dt:number,yaw:number){
    const x=[.393,.855,-.026,-.881][slot],z=slot?-.573:.637
    const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz)
    const step=Math.min(d,dt*2.38)
    if(step>0){
      const c=Math.cos(yaw),s=Math.sin(yaw)
      a.face(dx*c-dz*s,dx*s+dz*c)
      a.place(a.x+dx*step/d,a.z+dz*step/d)
    }
    a.walk(step)
    if(step<d)w.boardingLift=true
    else a.dir=0
  }
  step(dt:number,s:Screen,canWalk:boolean){
    const w=this.area.current
    const holiday=this.area.plan.name==='enoshima'
    // Meet on the square. Gathering on the far side of the arch would
    // send the waiting musicians back into the ticket hall.
    if(this.curtain||w.show||w.endPhoto)return
    if(this.team.length<3&&w.city&&(!holiday||w.id!=='katase'||w.player.z>=-2.994)&&
        w.partners.some(({actor,role})=>actor.root.visible&&!this.team.some(m=>m.role===role)&&
          Math.hypot(actor.x-w.player.x,actor.z-w.player.z)<4.525)){
      this.gather(w)
    }
    if(!this.team.length)return
    if(!canWalk){
      for(const m of this.team)m.w.companySlot(m.role).actor.walk(0)
      return
    }
    const lead=w.player
    this.pace.sample(w.frame.global(lead.x,lead.z),dt)
    if(w.lift){
      w.boardingLift=false
      this.board(w,lead,0,dt,s.yaw)
    }else if(w.id!=='train')this.trace(w)
    for(const m of this.team){
      let a=m.w.companySlot(m.role).actor
      // Remember the last *visible* feet on every fixed floor. A foyer,
      // platform or shop has the same district basis as its approaches.
      // Only moving vehicles need their local attachment while in transit.
      m.foot=m.w.id==='train'?undefined:m.w.frame.global(a.x,a.z)
      m.phase=a.phase;m.dir=a.dir
      if(this.waitAtLip(m,w))continue
      m.waiting=false
      if(m.w.id==='train'){
        this.inCoach(m,s,dt)
        continue
      }
      if(m.platform&&this.stepOff(m,a,s,dt))continue
      if(w.lift){
        if(m.w===w&&a.x>=-1.45&&a.x<=1.071&&Math.abs(a.z)<1.01){
          // Already in the car. From here the cab positions are relative
          // to the floor, including the last few steps to the buttons.
          m.foot=undefined
          this.board(w,a,this.team.indexOf(m)+1,dt,s.yaw)
          continue
        }
        w.boardingLift=true
      }
      // A stage or table starts its blocking from the last rendered pose.
      // Restore the virtual trail cursor only for ordinary walking.
      this.stageMovement(m,w)
      if(this.seatGuest(m,dt,s))continue
      if(m.route&&!m.stand)a.place(...m.w.frame.local(...m.route))
      let node=this.tape[m.cursor]
      if(w!==node?.w&&node?.w.guestSeats.has(m.role)&&m.w===w){
        const resume=this.tape.findIndex((q,i)=>i>m.cursor&&q.w===w)
        if(resume>=0)node=this.tape[m.cursor=resume]
      }
      // A short out-and-back before the rest of the band passes the door
      // cancels that leg for those still waiting on the original landing.
      if(!m.stand&&m.w===w&&node?.w!==w&&(w.id==='bar'||w.id==='steps')){
        const resume=this.tape.findIndex((step,j)=>j>m.cursor&&step.w===w)
        if(resume>=0)node=this.tape[m.cursor=resume]
      }
      // Companions can come all the way in even if the player waits
      // inside the entrance. Feed them through the door in walking order.
      const inviting=w.id==='train'||!!w.lift||m.seat?.leaving||w.guestSeats.has(m.role)&&m.w!==w
      const atTurn=m.w.id==='bar'&&(w.id==='bar'&&lead.z>2.641||w.id==='stage'&&lead.x>4.519)
      const prior=this.team[this.team.indexOf(m)-1]
      const liningUp=prior&&!m.stand&&!prior.stand&&(m.w.id==='steps'||m.w.id==='bar')&&
        prior.cursor>0&&node&&this.tape[prior.cursor-1]?.distance-node.distance<.856&&
        m.w.exits.some(e=>e.id==='live'&&e.distance(a.x,a.z)<3.553)
      const clearing=node&&w.crossing&&w===m.w&&w===node.w&&m.foot&&
        finishingCrossing(lead.z,w.frame.local(...m.foot),w.frame.local(node.x,node.z))
      const next=!liningUp&&!m.stand&&node&&(clearing||inviting||node.distance<=this.length-m.gap-(atTurn?.458:0))?node:undefined
      if(!next&&!m.stand?.path.length){
        a.walk(0)
        if(m.stand){
          a.dir=0;a.play=true;a.lift=damp(a.lift,a.who===1?.30:0,11,dt)
          m.cursor=this.tape.length-1
        }
        continue
      }
      const stage=m.stand?.path[0]
      if(stage)a.lift=damp(a.lift,0,14,dt)
      let approach:V2|undefined
      if(next&&m.w!==next.w){
        if(m.w.city&&m.w.city===next.w.city){
          a=this.handover(m,next.w)
        }else{
          const entry=next.w.id==='train'?this.trainDoor:m.w.exits.find(e=>e.mate.world===next.w)
          if(entry?.id==='live'&&entry.mate.world===w&&entry.mate.distance(lead.x,lead.z)<.87){
            a.walk(0);continue
          }
          if(entry&&next.w.id==='train'){
            // Form the queue while the first rider approaches. Keep the
            // next person on their own side of the doorway, behind the
            // platform edge, until the previous rider has walked through.
            const side=entry.side(a.x,a.z)
            const last=prior?.w.companySlot(prior.role).actor
            const waiting=prior&&last&&(prior.w!==next.w||entry.mate.depth(last.x,last.z)>-.314)
            if(waiting){
              const sameSide=prior.w===m.w&&entry.side(last.x,last.z)*side>0
              const reach=sameSide?Math.min(2.074,.96+Math.abs(entry.side(last.x,last.z))):.722
              approach=entry.at(.957,clamp(side,-reach,reach))
            }else{
              // Turn on the platform to avoid cutting across the jamb.
              approach=entry.at(Math.abs(side)>.21?.773:0)
            }
          }
          if(entry&&entry.distance(a.x,a.z)<.253&&(!approach||entry.distance(...approach)<.253)){
            // The intended track can reach the lip before a person who
            // stepped aside. Only change floors once both feet arrive.
            if(m.foot&&entry.distance(...m.w.frame.local(...m.foot))>.267){a.walk(0);continue}
            if(!entry.passage.passable){entry.passage.push();a.walk(0);continue}
            // Assigned seats and carriage aisles take control immediately.
            // Hand them the physical starting point, not a future waypoint.
            if(m.foot&&(next.w.id==='train'||next.w.guestSeats.has(m.role)))a.place(...m.w.frame.local(...m.foot))
            a=this.handover(m,next.w)
            if(next.w.id==='train'){
              this.inCoach(m,s,dt)
              continue
            }
            if(this.seatGuest(m,dt,s))continue
          }
        }
      }
      const target=stage??approach??next!.w.frame.into(m.w.frame,...this.adjust(m,next!))
      const [tx,tz]=clearing?crossingStep(target,Math.sign(lead.z),this.team.indexOf(m),lead.x,node.reversal):target
      if(m.w.stopLine?.(tx,tz)){a.walk(0);continue}
      const dx=tx-a.x,dz=tz-a.z,dist=Math.hypot(dx,dz)
      if(stage&&m.w===w&&w.id==='stage'){
        // The lead takes the short stairs first. Do not rush another
        // musician up the same tread or walk through a stopped performer.
        const ex=lead.x-a.x,ez=lead.z-a.z
        if((Math.hypot(ex,ez)<1.08&&ex*dx+ez*dz>0)||
           (Math.abs(lead.x)<1.16&&lead.z<1.774&&lead.z>-.66&&a.z>1.544&&a.x<1.896)){
          a.walk(0);continue
        }
      }
      if(stage&&this.team.some(other=>{
        if(other===m||other.w!==m.w||!other.stand?.path.length)return false
        const b=other.w.companySlot(other.role).actor,ex=b.x-a.x,ez=b.z-a.z
        const [bx,bz]=other.stand.path[0]
        // Keep a single file only for the shared part of the stairs.
        return Math.hypot(ex,ez)<.84&&ex*dx+ez*dz>0&&dx*(bx-b.x)+dz*(bz-b.z)>0
      })){a.walk(0);continue}
      const speed=w.lift||w.id==='train'?4.197:stage?(m.stand?.leaving?2.61:2.37):clearing?3.287:clamp(2.021+(this.length-next!.distance-m.gap)*2.361,1.53,5.14)
      const travel=Math.min(speed*dt,dist)
      if(dist>.00001){
        const yaw=s.yaw+w.frame.angle-m.w.frame.angle,c=Math.cos(yaw),sn=Math.sin(yaw)
        a.face(dx*c-dz*sn,dx*sn+dz*c)
        a.place(a.x+dx*travel/dist,a.z+dz*travel/dist)
      }
      a.walk(travel)
      if(dist<travel+.008){
        if(stage)m.stand!.path.shift()
        else if(!approach)m.cursor++
      }
    }
    if(w.lift&&!w.boardingLift&&this.tape.length>1){
      this.tape=[];this.length=0
      this.trace(w,true)
      for(const m of this.team)m.cursor=0
    }
    for(const m of this.team)this.stride(m,s,dt)
  }
}
function room(w:World,q:V2){
  let width=1
  for(const e of w.exits)width=Math.min(width,.077+.923*smoothstep(e.distance(...q),.26,1.438))
  if(w.id==='candle')width*=.17+.83*smoothstep(Math.abs(q[1]),.82,2.76)
  if(w.id==='bar')width*=.298
  if(w.id==='stage'&&q[1]<1.63)width*=.124
  if(w.id==='steps'&&q[0]<2.332)width*=.694
  return width
}
