import {shimoPorts,platformX,platformZ} from '../city/shimoPorts'
import * as T from 'three'
import {diningVisibility,diningWindows} from '../city/shimoDining'
import {ochanoVisibility} from '../city/ochanoPorts'
import {Streets} from '../city/walk'
import {distance} from '../city/blueprint'
import {shadesStreet} from '../city/shadowReach'
import {survey} from '../city/surface'
import {railState,platformView,isPlatform,type StopId} from './network'
import {Sections,houseRooms,houseView,campusRooms,clubRooms} from './sections'
import {Visit} from './visits'
import {Rounds} from './rounds'
import {Company} from './company'
import {leadMark} from './stageMarks'
import {monitor} from './acoustics'
import {enclosedRooms,type World} from './world'
import type {Place,Mode} from './types'
import type {Screen} from '../engine/view'
import {type District} from './layout'
import {riseAboveRoofs} from '../city/altitude'
import {Passage,connect,type End} from './seam'
import {clamp,damp,smoothstep,type V2} from '../engine/math'
import {pathTo} from './route'
import type {Sound} from './sound'

// The platform and the open car share one cross-section. Only the
// underground metro needs the street above it removed. The JR cutting
// remains open to the road, even at its lowest landing.
const streetsAtPlatform:Record<StopId,boolean>={
  kk50:true,platform:true,oe16:true,jc03:true,m03:false
}
export type Cross=(a:World,b:World,end:Pick<End,'into'>)=>void
const principals=(w:World)=>w.actors.filter(a=>a!==w.player&&(a.who<7||a.who===14||a.who===15))

/** Only the current district is resident. Each set keeps its light rig in
 * local metres. Adjacent sets render into a shared depth buffer. */
export class Neighbourhood {
  cells=new Map<Place,World>()
  panels=new Map<string,World>()
  private waterTimer=0
  private waterFlow=.16
  private sections=new Sections()
  private outlook=new Sections()
  private inHouse=false
  private frustum=new T.Frustum()
  private projScreen=new T.Matrix4()
  private cullBox=new T.Box3()
  walk?:Streets
  get city(){return this.walk?.field}
  private setStreet(plan:District){
    const field=survey(plan.town)
    this.walk=field?new Streets(field):undefined
  }
  gates:Passage[]=[]
  mains=new Map<number,Place>()
  bandmates?:Company
  visit?:Visit
  rounds?:Rounds
  visited=new Set<Place>()
  transfers=0
  crossingError=0
  onCross:Cross=()=>{}
  constructor(public plan:District,public current:World,public sound:Sound){
    this.setStreet(plan)
    this.cells.set(current.id,current)
    this.visited.add(current.id)
  }
  add(w:World){
    if(w.panel){
      w.active=false
      w.player.root.visible=false
      this.panels.set(w.panel,w)
      return
    }
    if(this.cells.has(w.id))return
    this.cells.set(w.id,w)
    w.active=false
    w.player.root.visible=false
    this.stitch()
  }
  stitch(){
    for(const spec of this.plan.joins){
      if(this.gates.some(p=>p.spec===spec))continue
      const a=this.cells.get(spec.from),b=this.cells.get(spec.to)
      if(a&&b){
        const p=new Passage(spec)
        p.sound=(kind,seconds)=>{
          if(!p.domestic&&spec.id!=='live'){this.sound.latch();return}
          // A visitor can also operate the door, including on another floor.
          const w=this.current,u=w.player
          const [x,z]=w.frame.global(u.x,u.z)
          const distance=Math.hypot(x-spec.x,z-spec.z,2.5*(u.ground+w.frame.y-spec.level))
          if(spec.id==='live')this.sound.clubDoor(kind,distance)
          else{
            const yaw=w.streetYaw+w.frame.angle
            const side=(spec.x-x)*Math.cos(yaw)-(spec.z-z)*Math.sin(yaw)
            this.sound.houseDoor(spec.id,kind,seconds,distance,side)
          }
        }
        this.gates.push(p)
        connect(p,a,b)
      }
    }
  }
  drop(id:Place){
    const b=this.cells.get(id)
    if(!b||b===this.current||id==='train'||b.visibleMix>.002)return false
    // Visitors retain their route and seats until we leave on a train.
    if(this.visit&&(this.visit.upstairs||this.visit.members.some(m=>m.distance>.001))&&
      ['home','genkan','living','upstairs','upperhall','room','closet'].includes(id))return false
    if(this.bandmates?.team.length&&this.bandmates.references(b))return false
    if(id==='home'||id==='room')this.visit=undefined
    if(id==='school'||id==='clinic'||id==='hall'||id==='rooftop')this.rounds=undefined
    for(const e of b.exits){
      const a=e.mate.world
      a.exits=a.exits.filter(q=>q!==e.mate)
      if(e.mate.handle)a.spots=a.spots.filter(h=>h!==e.mate.handle)
      this.gates=this.gates.filter(p=>p!==e.passage)
    }
    for(const [who,here] of this.mains)if(here===id)this.mains.delete(who)
    this.sections.forget(id)
    this.cells.delete(id)
    b.dispose()
    return true
  }
  /** Whether someone standing there can be seen in the picture. */
  inShot(w:World,x:number,z:number){
    const a=this.current,up=w.frame.y-a.frame.y,[cx,cz]=a.frame.local(...w.frame.global(x,z))
    this.cullBox.min.set(cx-.88,up-.2,cz-.88)
    this.cullBox.max.set(cx+.88,up+1.75,cz+.88)
    return w.visibleMix>.002&&this.frustum.intersectsBox(this.cullBox)
  }
  // The two concourses open on opposite sides of the tracks. Decide the
  // meeting point before emerging, independent of which shop loads first.
  // Someone who has already joined the walk never moves to a second copy.
  private meetAt(exit:Place){
    if(this.plan.name!=='shimokita'||this.bandmates?.team.length)return
    if(exit!=='platform'&&exit!=='eastin'&&exit!=='shimoeast'&&exit!=='westmb'&&exit!=='station')return
    this.mains.set(1,'street');this.mains.set(2,'street')
    this.mains.set(3,exit==='westmb'||exit==='station'?'station':'street')
  }
  prepare(initial=true){
    const w=this.current
    if(initial)this.meetAt(w.id)
    for(const slot of [w,this.cells.get('stage'),this.cells.get('bar'),...this.cells.values()]){
      if(!slot||slot.id==='train'&&!slot.outing)continue
      for(const a of principals(slot)){
        if(!a.root.visible)continue
        const key=slot.partners.find(p=>p.actor===a)?.role??a.who
        if(!this.mains.has(key))this.mains.set(key,slot.id)
      }
    }
    // The bar counter is Seika's station; the seats by the mixer belong to PA.
    if(this.cells.has('bar')&&(initial||!this.mains.has(4)))this.mains.set(4,w.id==='stage'?'stage':'bar')
    if(!this.visit&&this.plan.name==='hakkei'&&['home','genkan','upstairs','upperhall','room'].every(q=>this.cells.has(q as Place)))this.visit=new Visit(this)
    if(!this.rounds&&this.plan.name==='koenji'&&this.cells.has('school')&&this.cells.has('hall')&&this.cells.has('clinic')&&this.cells.has('rooftop'))this.rounds=new Rounds(this)
    // Cast identity belongs to the travelling group, not the order in
    // which the station, beach and upper gardens finish streaming.
    if(initial&&(this.plan.name==='shimokita'||this.plan.name==='enoshima'))this.bandmates=new Company(this)
    if(!initial)this.bandmates?.extend()
    this.cast()
    this.projectNeighbours()
  }
  // Both of Hiroi's encounters live in the same waterfront district.
  // The walk around the inlet leaves both seats out of shot at Seto.
  // Never let the order of streamed cells decide who plays at the bay.
  private waterfrontCast(x:number,z:number){
    const a=this.current
    if(!a.city||a.show||a.endPhoto||this.photoCall)return
    const before=this.mains.get(6)
    const old=before&&this.cells.get(before)
    const next=before==='bay'?this.cells.get('shrine')
      :this.cells.get('bay')??(!before?this.cells.get('shrine'):undefined)
    if(!next)return
    if(old){
      const current=old.actors.find(actor=>actor.who===6)
      const target=next.actors.find(actor=>actor.who===6)
      if(!current||!target)return
      const [u,v]=old.frame.global(current.x,current.z),[tx,tz]=next.frame.global(target.x,target.z)
      const approach=Math.hypot(x-tx,z-tz)
      if(approach+2.2>=Math.hypot(x-u,z-v))return
      // A custom wide view can include the distant side of the water.
      // Prefer a handoff out of shot, but keep close encounters playable.
      if(approach>9&&this.inShot(old,current.x,current.z))return
    }
    this.mains.set(6,next.id)
    this.cast()
  }
  // Posing is deliberate and temporary. A physical arrival may have left
  // musicians at another landmark or part way through a portal. Keep their
  // street positions and the order of the walking party intact.
  private photoCall?:{w:World,pair:boolean}
  poseBand(pose:()=>void,pair=false){
    const w=this.current
    w.endPhoto?.()
    this.photoCall={w,pair}
    this.cast()
    const restore=()=>{this.photoCall=undefined;this.cast()}
    try{
      pose()
      const done=w.endPhoto
      if(done)w.endPhoto=()=>{try{done()}finally{restore()}}
      else restore()
    }catch(error){restore();throw error}
  }
  cast(){
    for(const w of this.cells.values()){
      for(const a of principals(w)){
        const key=w.partners.find(p=>p.actor===a)?.role??a.who
        const photo=this.photoCall
        const show=photo&&key>0&&key<4?photo.w===w&&(!photo.pair||key===3):
          this.mains.get(key)===w.id&&!(w.id==='home'&&this.visit?.away)
        a.root.visible=show
        const spot=w.spots.find(s=>s.who===a.who&&s.kind==='talk')
        if(spot)spot.suppressed=!show
      }
    }
  }
  change(n:number){
    const old=this.current.player.who
    if(old===n)return
    // Handoff at a settled instrument swaps control of the standing band.
    // During an approach, a stage exit or ordinary walking keep the feet.
    const stage=this.current,p=stage.player
    const mark=(stage.id==='stage'||stage.id==='festival')&&leadMark(stage.id,old)
    const swap=!!mark&&!p.moving&&Math.hypot(p.x-mark[0],p.z-mark[1])<.45&&
      !this.bandmates?.team.some(m=>m.w!==stage||!m.stand||m.stand.leaving||m.stand.path.length)
    for(const w of this.cells.values())w.switchTo(n,!swap||w!==stage)
    this.bandmates?.reseat(swap)
    this.cast()
  }
  weather(m:Mode){for(const w of this.cells.values())w.atmosphere(m);for(const w of this.panels.values())w.atmosphere(m)}
  /** Change only the world outside the carriage. The same player object and
   * camera basis survive the switch, along with the railcar and its sound. */
  exchange(plan:District,train:World,newCells:World[]){
    const previous=[...this.cells.values(),...this.panels.values()].filter(w=>w!==train)
    this.panels.clear()
    this.setStreet(plan)
    this.sections.reset();this.outlook.reset()
    this.plan=plan
    this.cells.clear()
    this.gates.length=0
    this.mains.clear()
    this.bandmates=undefined;this.visit=undefined;this.rounds=undefined
    train.exits.length=0
    train.neighbours.length=0
    this.current=train
    this.cells.set('train',train)
    for(const w of newCells)this.add(w)
    this.prepare()
    return previous
  }
  dispose(){
    for(const w of this.panels.values())w.dispose()
    this.panels.clear()
    for(const w of this.cells.values())w.dispose()
    this.gates.length=0
    this.cells.clear()
  }
  /** Conditions are evaluated in the shared frame. Crossing the mathematically
   * thin border never independently fades either neighbour. */
  projectNeighbours(screen?:Screen,dt=0){
    const a=this.current,p=a.player
    const [x,z]=a.frame.global(p.x,p.z)
    a.neighbours.length=0
    a.sunOccluders.length=0
    a.visibleMix=1
    a.castShadows=true
    a.shadowFocus=[p.x,p.ground,p.z]
    if(a.city)a.onStreet=true
    // Also detach a paid train when the west exit itself becomes active.
    // The current cell is not processed in the neighbours loop below.
    const crossing=this.cells.get('station')
    if(crossing){
      const service=this.cells.get('platform')
      crossing.rightOfWay=service?railState(service):undefined
    }
    const outside=!!a.city
    const level=p.ground+a.frame.y
    // The whole park stands on the west retaining wall. When looking
    // out from that hillside across the tracks, section the rock and its
    // planting together. Keep the shallow railway plinth and its shadow.
    // At concourse height it is again a real, accessible destination.
    const cutWest=(a.id==='kk50'||a.id==='train'&&railState(a)?.at==='kk50')?
      smoothstep(-Math.sin((screen?.yaw??a.streetYaw)+a.frame.angle),-.052,.133)*
      (1-smoothstep(level,4.12,6.21)):0
    const sky=1
    if(a.sky&&a.id!=='train'){
      a.skyExposure=sky
      a.sky.visible=sky>0
    }
    const climb=smoothstep(riseAboveRoofs(this.plan.town,level),4.87,14.11)
    const stop=a.id==='train'?railState(a):undefined
    const railView=stop?Number(streetsAtPlatform[stop.at])*(1-smoothstep(stop.away,.004,.58)):
      isPlatform(a.id)?Number(streetsAtPlatform[a.id]):undefined
    const indoors=houseRooms.has(a.id)
    if(a.id==='room'||a.id==='closet')a.threshold('practice')?.observeNook(a.id==='closet',x)
    const outerDoor=this.cells.get('home')?.threshold('porch')
    const porchPeek=outside&&this.plan.name==='hakkei'&&(outerDoor?.angle??0)>.001&&Math.hypot(x-2.679,z+2.301)<13.74
    const collar=(porchPeek||indoors?9.5:15.0)+climb*12.0,farEnd=collar+5.0
    // Finish the step before bringing the roof back over the porch.
    // Both cells span the sill. A change of cell on a toe tap must not
    // undo the current section while the walker straddles the doorway.
    const acrossSill=z-(outerDoor?.spec.z??-2.301)
    const atSill=a.id==='genkan'||a.id==='home'&&porchPeek&&Math.abs(x-2.679)<.904
    this.inHouse=indoors&&a.id!=='genkan'||atSill&&acrossSill<(this.inHouse ? .327 : -.28)
    const atHome=this.inHouse
    a.observer=a.id;a.homeOpen=atHome
    const house:Partial<Record<Place,number>>|undefined=indoors?houseView(a):undefined
    const campus=campusRooms.has(a.id)||a.id==='shuka'
    const clubInterior=clubRooms.has(a.id)
    const connectedStation=this.plan.name==='koenji'
    const paidIsland=a.id==='westmb'||a.id==='eastin'||a.id==='platform'
    const musicShop=a.id==='guitars'||a.id==='guitars2'||a.id==='kurosawa'
    const dining=a.id==='kaomise'||a.id==='lachic'||a.id==='lachicsteps'
    const inStation=connectedStation&&!outside&&a.id!=='train'
    if(indoors||campus||clubInterior||musicShop||dining||a.id==='home'||inStation||paidIsland)this.sections.update(a.id,1,dt,true)
    const enclosed=enclosedRooms.has(a.id)
    // Feed the same clock to the exterior shells, ground, lamps and shadow
    // casters. Switching the shadow scene at the sill causes a visible flash.
    const frontStreet=house?this.sections.update('home',house.home??0,dt):0
    // A door is a request to reveal a complete neighbour. Walking
    // further in cannot freeze the view between two incomplete rooms.
    const live=clubInterior&&a.threshold('live')?.target
    const atLanding=live&&p.z<2.49?1-smoothstep(p.x,-5.697,-4.53):0
    const clubStair=a.id==='bar'?this.sections.update('steps',atLanding,dt):0
    // The subway stairs and the real strip of pavement above them share
    // a section. Bring in the exterior as the traveller approaches the first
    // riser. The depth pass follows the tread edge on the way to daylight.
    const metroMouth=a.id==='umeone'
    const streetAtWell=this.plan.name==='koenji'
      ?metroMouth?Number(p.x< -6.62&&p.z>7.56):Number(outside):0
    // The town over the fence of the festival court comes and goes with a
    // breath when somebody steps through one of its two school doors.
    const court=this.outlook.update('fair',+(a.id==='fair'),dt)
    const windowMix=house?frontStreet:enclosed?0:railView!==undefined?railView:outside||a.id==='candle'?1:
      a.id==='steps'?1:
      a.id==='bar'?0:
      a.id==='westmb'?1:
      a.id==='eastin'?1:
      metroMouth?streetAtWell:
      a.id==='foyer'?Math.max(court,smoothstep(p.x,-5.279,-1.936)):a.id==='fair'||a.id==='gallery'?court:
      musicShop?1:
      a.id==='ochagate'?1:
      a.id==='skywalk'?smoothstep(a.player.z,-23.61,-18.42):diningWindows(a.id,x,z,level)
    // Padded 3D camera frustum test in the active cell's local basis for
    // outdoor street cells and panels outside the narrow HD-2D telephoto view.
    let hasFrustum=false
    if(screen&&windowMix>0){
      this.projScreen.multiplyMatrices(screen.cam.projectionMatrix,screen.cam.matrixWorldInverse)
      this.frustum.setFromProjectionMatrix(this.projScreen)
      hasFrustum=true
      if(this.plan.name==='hakkei')this.waterfrontCast(x,z)
    }
    const offFrustum=(area:[number,number,number,number],b:World,pad=1.5)=>{
      if(!hasFrustum)return false
      const [x0,x1,z0,z1]=area
      const [ax,az]=a.frame.local(x0,z0),[bx,bz]=a.frame.local(x1,z0)
      const [cx,cz]=a.frame.local(x0,z1),[dx,dz]=a.frame.local(x1,z1)
      const minX=Math.min(ax,bx,cx,dx)-pad,maxX=Math.max(ax,bx,cx,dx)+pad
      const minZ=Math.min(az,bz,cz,dz)-pad,maxZ=Math.max(az,bz,cz,dz)+pad
      const dy=b.frame.y-a.frame.y
      this.cullBox.min.set(minX,b.boundsY[0]+dy-.5,minZ)
      this.cullBox.max.set(maxX,b.boundsY[1]+dy+.5,maxZ)
      return !this.frustum.intersectsBox(this.cullBox)
    }
    for(const [id,b] of this.cells){
      if(b===a)continue
      b.observer=a.id;b.homeOpen=atHome
      const e=a.exits.find(q=>q.mate.world===b)
      let alpha=0
      if(e)for(const door of a.exits){
        if(door.mate.world!==b)continue
        const reach=door.passage.permanent?11.428:5.602
        alpha=Math.max(alpha,1-smoothstep(door.distance(p.x,p.z),reach-.992,reach))
      }
      if(this.plan.name==='shimokita'){
        const depth=Math.hypot(x-shimoPorts.club.x,z-shimoPorts.club.z)
        // Keep both landings on the same sightline as the platform. Doors
        // on the near and far side are simultaneous, never a room switch.
        if(outside||paidIsland){
          if(id==='platform')alpha=1-smoothstep(Math.hypot(Math.max(Math.abs(x-platformX)-16,0),z-platformZ),18,28)
          if(id==='eastin')alpha=1-smoothstep(Math.hypot(Math.max(-16-x,x,0),z-platformZ),17,26)
          if(id==='westmb')alpha=1-smoothstep(Math.hypot(Math.max(shimoPorts.wn.x-x,x+45,0),Math.max(Math.abs(z)-9.5,0)),12,19)
        }
        if(outside&&id==='steps')alpha=1-smoothstep(depth,22.385,33.371)
        if(outside&&(id==='stage'||id==='bar'||id==='backstage'||id==='studio'))alpha=0
        // The service door and the upper flight share a wall. Street,
        // shaft and basement are separately depth-tested, fully opaque views.
        // Only the actual leaf opening can expose the basement from outside.
        if(a.id==='steps'&&(id==='bar'||id==='stage'))
          alpha=live?1-smoothstep(p.z,-1.91,-.823):0
        if(a.id==='bar'&&id==='stage')alpha=1
        // The audience entrance is on the floor, the separate wing door
        // 5.15 m upstage. The foyer stair core sits in front of the wing.
        if(a.id==='stage'&&id==='bar')alpha=smoothstep(p.z,-1.47,.53)
        if(a.id==='stage'&&id==='backstage'||a.id==='backstage'&&id==='stage'||
            a.id==='studio'&&id==='backstage'||a.id==='backstage'&&id==='studio'){
          alpha=(e?.passage.angle??0)>.012?1:0
        }
        if((a.id==='backstage'||a.id==='studio')&&!e)alpha=0
        if((outside||paidIsland)&&(id==='platform'||id==='westmb'||id==='eastin'))
          alpha=this.sections.update(id,alpha,dt)
        alpha=diningVisibility(a.id,id,x,z,level,alpha)
        if(clubRooms.has(id)){
          if(a.id==='bar'&&id==='steps')alpha=clubStair
          else if(clubInterior)alpha=this.sections.update(id,alpha,dt)
          else this.sections.forget(id)
        }
        if(a.id==='lachic'&&id==='lachicsteps')alpha=1
        if(id==='lachic'||id==='kaomise'||id==='lachicsteps')
          alpha=this.sections.update(id,alpha,dt)
      }
      if(this.plan.name==='enoshima'&&id==='oe16'&&outside){
        // The terminus lies open beside the square and the highway. Its
        // tracks stay in the picture as far as they can be seen from there.
        const gap=Math.hypot(Math.max(12.25-x,x-58.21,0),Math.max(Math.abs(z)-9,0))
        alpha=this.sections.update(id,1-smoothstep(gap,22,30),dt)
      }
      if(this.plan.name==='koenji'){
        const onHall=z-93.929
        if((a.id==='school'||a.id==='clinic')&&id==='hall')alpha=1
        if(a.id==='hall'&&id==='clinic')alpha=smoothstep(p.z,.899,4.313)
        if((a.id==='hall'||a.id==='school')&&id==='flight')alpha=1-smoothstep(onHall,9.124,13.818)
        if(a.id==='hall'&&id==='foyer')alpha=1-smoothstep(onHall,-10.023,-3.869)
        if(a.id==='hall'&&id==='school')alpha=1-smoothstep(p.z,-4.86,-1.782)
        if(a.id==='school'&&id!=='hall'&&id!=='flight')alpha=0
        if(a.id==='clinic'&&id!=='hall')alpha=0
        if(a.id==='flight'&&id==='hall')alpha=smoothstep(p.z,2.616,4.228)
        if(a.id==='flight'&&id==='foyer')alpha=1
        if(a.id==='foyer'&&id==='flight')alpha=smoothstep(p.z,.779,3.736)*(1-smoothstep(p.x,-7.823,-6.315))
        if(a.id==='shuka'&&id==='matsu')alpha=1-smoothstep(-p.x,9.613,12.731)
        if(a.id==='matsu'&&id==='shuka')alpha=smoothstep(p.z,14.956,18.613)
        // Glass in the entrance shows the shoe hall before a hand reaches the door.
        if(a.id==='shuka'&&id==='foyer'&&e)alpha=1-smoothstep(e.distance(p.x,p.z),6.8,9.4)
        if(a.id==='foyer'&&id==='shuka')alpha=1-smoothstep(-p.x,4.677,7.881)
        if(a.id==='shuka'&&id==='fair')alpha=1
        if(a.id==='fair'&&id==='shuka')alpha=1
        if(a.id==='fair'&&id==='foyer')alpha=1
        if(a.id==='fair'&&id==='gallery')alpha=1-smoothstep(p.x,.8,3.6)
        if(a.id==='shuka'&&id==='gallery')alpha=smoothstep(p.z,8.522,10.276)
        if(a.id==='gallery'&&id==='fair')alpha=smoothstep(p.x,-8.076,-4.056)
        if(a.id==='gallery'&&(id==='shuka'||id==='foyer'))alpha=smoothstep(p.x,-5.938,-2.764)
        if(a.id==='gallery'&&id==='yard')alpha=1-smoothstep(Math.abs(p.x+9.26),3.148,6.217)
        if(a.id==='yard'&&id==='gallery')alpha=1
        if(a.id==='gallery'&&id==='festival')alpha=1-smoothstep(p.x,-10.123,-7.747)
        if(a.id==='festival'&&id==='gallery')alpha=smoothstep(p.x,3.179,7.042)*smoothstep(p.z,5.318,8.847)
        if(a.id==='yard'&&id==='festival')alpha=1-smoothstep(p.z,.694,2.986)
        if(a.id==='foyer'&&id==='fair')alpha=Math.max(windowMix,smoothstep(p.z,-.578,2.884)*smoothstep(p.x,-8.359,-5.745))
        if(a.id==='matsu'&&id==='park')alpha=1-smoothstep(p.z,24.463,27.383)
        if(a.id==='park'&&id==='matsu')alpha=1-smoothstep(-p.x,2.94,5.681)
        if(a.id==='m03'&&id==='umeone'||a.id==='umeone'&&id==='m03')alpha=1
        if(metroMouth&&id==='ome')alpha=streetAtWell
        if(a.id==='ome'&&id==='umeone'&&e)alpha=1-smoothstep(e.distance(p.x,p.z),5.267,8.927)
      }
      if(this.plan.name==='hakkei'){
        // Both ends of the pedestrian bridge overlook the same cutting.
        // The west park starts on the upper landing above the tracks.
        if((a.id==='skywalk'||a.id==='gongen')&&id==='kk50'){
          const [u,v]=this.plan.frames.skywalk!.local(x,z)
          const reach=Math.hypot(Math.max(v+20,0,-v-37),Math.max(0,Math.abs(u+4.7)-7))
          alpha=this.sections.update(id,1-smoothstep(reach,4.63,10.23),dt)
        }
        if(a.id==='kk50'&&id==='skywalk')alpha=1-smoothstep(p.x,-12.21,-5.662)
        if(house){
          alpha=id==='home'?frontStreet:id in house?this.sections.update(id,house[id]!,dt):0
        }else if(houseRooms.has(id)){
          // No lower floor or furniture may be projected through an intact
          // upstairs facade. Only the actual vestibule shows through the door.
          if(porchPeek){
            // The porch frame takes time to close over the interior. Keep
            // the adjacent hall underneath it until that transition ends.
            const backing=id==='genkan'||id==='living'||id==='upstairs'
            alpha=this.sections.update(id,+backing,dt,backing)
          }else{
            this.sections.forget(id)
            alpha=0
          }
        }
      }
      if(campusRooms.has(id)){
        if(campus)alpha=this.sections.update(id,alpha,dt)
        else this.sections.forget(id)
      }
      if(connectedStation&&!b.city&&!campusRooms.has(id)&&id!=='train'&&a.id!=='train')
        alpha=this.sections.update(id,alpha,dt)
      if(this.plan.name==='ochano'){
        alpha=ochanoVisibility(a.id,id,x,z,level,alpha)
        // The street and all its backing sheets use the same clock.
        // A showroom door changes the facade, never the pavement below it.
        if(id==='guitars'||id==='guitars2'||id==='kurosawa'){
          if(!outside&&!musicShop)alpha=0
          alpha=this.sections.update(id,alpha,dt)
        }
        if(outside&&(id==='jc03'||id==='ochagate')){
          const gap=Math.hypot(Math.max(-x-16,x-68,0),Math.max(z+3.43,-z-30,0))
          // Walking west of the bridge leaves the station entirely out of
          // shot. Distance is a request to retire the set, not permanent
          // translucency when stopping in a coffee house or in the alley.
          alpha=this.sections.update(id,1-smoothstep(gap,24,34.6),dt)
        }
        if(a.id==='ochagate'&&(id==='jc03'))alpha=1
        if(a.id==='jc03'){
          if(id==='jc03'||id==='ochagate')alpha=1
        }
      }
      b.castShadows=true
      if(b.city){
        b.onStreet=outside
        const m=this.plan.town!.marks.find(m=>m.id===id)!
        const reach=distance(x,z,m.region)
        const [sx,sz]=b.frame.local(x,z)
        b.shadowFocus=[sx,level-b.frame.y,sz]
        b.castShadows=windowMix>.002&&reach<39&&shadesStreet(b,m.region,x,level,z)
        if(windowMix>0){
          const culled=reach>6&&offFrustum(m.region,b)
          if(culled)alpha=0
          else alpha=Math.max(alpha,windowMix*(1-smoothstep(reach,collar,farEnd)))
        }
      }
      if(id==='gongen')alpha*=1-cutWest
      // The train anchor moves in the town frame. Keep the same city cells
      // as the panels behind the open doors until both recede together.
      if(id==='train'||a.id==='train'&&!b.city){
        const q=railState(id==='train'?b:a)
        const nearCar=id==='train'&&q?.showCar?platformView(a,this.cells.get(q.at)):0
        const nearStop=a.id==='train'&&(q?.at===id||q?.at==='jc03'&&id==='ochagate'||
          q?.at==='m03'&&id==='umeone')
        alpha=q?(nearStop?1:nearCar)*(1-smoothstep(q.away,.004,.591)):0
        // The concourse stairs overhang the first part of the line. Leave
        // that room with the vestibule, ahead of the first solid landing.
        if(nearStop&&id==='ochagate')alpha*=1-smoothstep(Math.abs(q!.offset),.08,4.71)
        if(nearCar&&q!.side===1)alpha*=smoothstep(p.x,-13.79,-11.536)
      }
      if(b.sky){
        b.skyExposure=1
        b.sky.visible=id!=='train'&&!a.sky&&!indoors&&alpha>.999
      }
      b.visibleMix=alpha
      if(alpha>.002)a.neighbours.push(b)
      else if(b.city&&b.castShadows)a.sunOccluders.push(b)
    }
    // The near and distant versions of the same parcel must meet. Keep
    // the real detail across a street in a low camera view. Leave the
    // foreground range alone so a receding cut cannot grow a second wall.
    const yaw=(screen?.yaw??a.streetYaw)+a.frame.angle
    const ax=Math.sin(yaw),az=Math.cos(yaw)
    const beyond=(r:[number,number,number,number])=>
      (x-clamp(x,r[0],r[1]))*ax+(z-clamp(z,r[2],r[3]))*az
    const detailRange=(forward:number)=>collar+7.62*smoothstep(forward,1.5,10)
    for(const panel of this.panels.values()){
      panel.onStreet=outside
      panel.observer=a.id;panel.homeOpen=atHome
      const [sx,sz]=panel.frame.local(x,z)
      panel.shadowFocus=[sx,level-panel.frame.y,sz]
      const dist=panel.footprint?distance(x,z,panel.footprint):0
      const culled=!!panel.footprint&&dist>4&&offFrustum(panel.footprint,panel)
      panel.castShadows=windowMix>.002&&(!panel.footprint||dist<39&&shadesStreet(panel,panel.footprint,x,level,z))
      const near=panel.footprint?detailRange(beyond(panel.footprint)):0
      panel.visibleMix=culled?0:windowMix*(panel.footprint?1-smoothstep(dist,near,near+5):1)
      if(panel.panel==='gongen')panel.visibleMix*=1-cutWest
      if(frontStreet&&panel.panel==='land'&&dist<13)panel.visibleMix=frontStreet
      if(panel.visibleMix>.002||panel.castShadows){
        // Strips can extend well beyond the camera. Keep nearby casters
        // even outside the view (long afternoon shadows and reflections).
        for(const {node,area,detail} of panel.scenery){
          if(detail){
            const d=distance(x,z,area),forward=beyond(area)
            // A shell stands in for a street sheet or for a whole place.
            const place=this.cells.get(detail as Place)
            const ready=place?place===a||place.visibleMix>.4:this.panels.has(detail)
            const range=this.plan.name==='enoshima'?277.36:49+climb*143
            node.visible=d<range&&(!ready||!place&&d>detailRange(forward)+.08)&&
              (forward>=-d*.56||d>=27.434+15.8*climb)&&!offFrustum(area,panel,2.6)
          }else node.visible=(panel.castShadows&&shadesStreet(panel,area,x,level,z))||!offFrustum(area,panel,2.6)
        }
        if(panel.visibleMix>.002)a.neighbours.push(panel)
        else a.sunOccluders.push(panel)
      }
    }
  }
  /** Segment planning at physical portals. The returned route is expressed
   * entirely in the current basis. A crossed portal changes the basis once. */
  planTo(target:World,tx:number,tz:number,stop=.1,through?:End):V2[]{
    const from=this.current,p=from.player
    if(this.walk&&from.city&&target.city){
      return this.walk.path(from,target.frame.global(tx,tz),stop)
    }
    if(target===from)return pathTo(from,tx,tz,stop)
    let queue:{cell:World,passed:End[]}[]=[{cell:from,passed:[]}]
    const seen=new Set<World>([from])
    let route:End[]=through?.world===from&&through.mate.world===target?[through]:[]
    while(queue.length&&!route.length){
      const {cell,passed}=queue.shift()!
      const choices=cell.exits.length>1?[...cell.exits].sort((a,b)=>{
        if(a.mate.world!==b.mate.world)return 0
        const [ox,oz]=from.frame.into(cell.frame,p.x,p.z)
        const [gx,gz]=target.frame.into(cell.frame,tx,tz)
        return a.distance(ox,oz)+a.distance(gx,gz)-b.distance(ox,oz)-b.distance(gx,gz)
      }):cell.exits
      for(const e of choices){
        const to=e.mate.world
        if(seen.has(to)||e.passage.spec.type==='rail'&&!e.passage.passable)continue
        seen.add(to)
        if(to===target){route=[...passed,e];break}
        if(to.visibleMix>.1)queue.push({cell:to,passed:[...passed,e]})
      }
    }
    if(!route.length)return []
    const points:V2[]=[]
    let origin:V2=[p.x,p.z]
    for(const e of route){
      const [gx,gz]=target.frame.into(e.frame,tx,tz)
      const d0=Math.abs(e.depth(...origin)),d1=Math.abs(e.depth(gx,gz))
      const aim=(d0*e.side(gx,gz)+d1*e.side(...origin))/(d0+d1+.00001)
      const side=through===e?0:clamp(aim,-e.span*.78,e.span*.78)
      const apron=e.at(.325,side)
      const lead=this.walk&&e.world.city
        ?(e.world===from
          ?this.walk.path(e.world,e.frame.global(...apron),.12)
          :this.walk.paths.find(e.frame.global(...origin),e.frame.global(...apron),.12).map(([u,v])=>e.frame.local(u,v)))
        :pathTo(e.world,...apron,.12,origin)
      const closest=lead.at(-1)??origin
      if(Math.hypot(closest[0]-apron[0],closest[1]-apron[1])>.299)return []
      if(d0>.329||Math.abs(e.side(...origin)-side)>.51)
        points.push(...lead.map(v=>e.frame.into(from.frame,...v)))
      const far=e.at(-.338,side)
      points.push(e.frame.into(from.frame,...far))
      origin=e.into(...far)
    }
    const trail=this.walk&&target.city
      ?this.walk.paths.find(target.frame.global(...origin),target.frame.global(tx,tz),stop).map(([u,v])=>target.frame.local(u,v))
      :pathTo(target,tx,tz,stop,origin)
    points.push(...trail.map(v=>target.frame.into(from.frame,...v)))
    return points
  }
  move(dx:number,dz:number,passive=false){
    const w=this.current,p=w.player
    const x=p.x,z=p.z
    w.move(p,dx,dz,passive)
    const len=Math.hypot(p.x-x,p.z-z)
    for(const e of w.exits){
      if(!e.passage.passable)continue
      if(e.depth(p.x,p.z)<=0||e.depth(x,z)>.00001||Math.abs(e.side(p.x,p.z))>e.span)continue
      this.cross(e)
      return len
    }
    if(w.city&&this.walk&&len>0){
      const b=this.walk.focus(w,this.cells,...w.frame.global(p.x,p.z))
      if(b!==w)this.setFocus(b)
    }
    return len
  }
  setFocus(b:World){
    const w=this.current
    if(!this.walk||!w.city||!b.city||b===w)return
    this.walk.transfer(w,b)
    this.current=b
    this.visited.add(b.id)
    this.projectNeighbours()
    this.onCross(w,b,{into:(x,z)=>w.frame.into(b.frame,x,z)})
  }
  cross(e:End){
    const w=this.current,b=e.mate.world,a=w.player
    const [x,z]=e.into(a.x,a.z)
    const [u,d]=b.frame.into(w.frame,x,z)
    this.crossingError=Math.max(this.crossingError,Math.hypot(u-a.x,d-a.z))
    this.transfers++
    this.receive(b,x,z,e)
    if(e.passage.spec.type==='rail')this.bandmates?.throughTrainDoor(e)
  }
  /** A local map jump retains the hosts, visitors and active furniture.
   * It is not a traversed doorway and must not count as a walking seam. */
  relocation(id:Place){
    const same=(rooms:Set<Place>,entry:Place)=>rooms.has(id)&&(rooms.has(this.current.id)||this.current.id===entry)
    if(same(houseRooms,'home')||same(campusRooms,'shuka'))return this.cells.get(id)
  }
  relocate(b:World,[x,z]:V2){
    const w=this.current
    this.receive(b,x,z,{into:(u,v)=>w.frame.into(b.frame,u,v)})
  }
  private receive(b:World,x:number,z:number,e:Pick<End,'into'>){
    const w=this.current,a=w.player,v=b.player
    this.visited.add(b.id)
    w.active=false;b.active=true
    this.current=b
    v.place(x,z)
    if(b.id==='train'||w.id==='train')v.wear(a.costume)
    const dress=['yard','gallery','fair','foyer','flight','hall','school','clinic','shuka']
    if(dress.includes(b.id)){
      if(a.costume==='cafe'&&dress.includes(w.id))v.wear('cafe')
      else if(v.costume==='cafe')v.wear('')
    }
    v.ground=b.terrain(x,z);v.lift=0;v.pos.y=v.ground
    v.walk(0);v.dir=a.dir;v.phase=a.phase;v.moving=a.moving;v.seed=a.seed
    v.favourUntil=a.favourUntil
    v.play=false;v.seated=false;v.resting=false
    v.root.visible=true;v.body.layers.set(0);v.body.layers.enable(1);v.contact.visible=true
    a.root.visible=false;a.contact.visible=false
    w.neighbours.length=0
    // A return via a different flight can activate the same storey.
    // Start on the occupied landing instead of resuming the last stair.
    b.arrivalsFrom=w.id
    if(w.id==='platform'&&(b.id==='eastin'||b.id==='westmb')){
      this.meetAt(b.id)
      this.cast()
    }
    b.onFocus.forEach(f=>f(w))
    this.projectNeighbours()
    this.onCross(w,b,e)
  }
  /** Project the same player into the neighbour solely for local switches,
   * light occlusion and shadows. The spectator proxy never renders in colour. */
  proxy(b:World){
    const w=this.current,a=w.player,v=b.player
    const [x,z]=w.frame.into(b.frame,a.x,a.z)
    v.place(x,z);v.ground=a.ground+w.frame.y-b.frame.y
    v.phase=a.phase;v.seed=a.seed;v.dir=a.dir;v.moving=a.moving
    v.contact.visible=false
    v.root.visible=b.visibleMix>.1&&b.exits.some(e=>e.mate.world===w&&e.distance(x,z)<1.951)
    v.body.layers.set(1)
  }
  update(dt:number,t:number,beat:number,screen:Screen,panic:number,canMove:boolean){
    const a=this.current,p=a.player
    const [x,z]=a.frame.global(p.x,p.z)
    this.walk?.paths.warm()
    if(this.walk){
      this.waterTimer=Math.max(this.waterTimer,this.cells.get('mill')?.waterOnUntil??0)
      const full=this.waterTimer>t
      this.waterFlow=damp(this.waterFlow,full?1:.16,full?2.23:.878,dt)
      for(const v of this.panels.values())v.waterFlow=this.waterFlow
      for(const v of this.cells.values())v.waterFlow=this.waterFlow
    }
    for(const gate of this.gates)gate.tick(dt,x,z,canMove,a.frame.y+p.ground)
    this.bandmates?.step(dt,screen,canMove)
    this.visit?.step(dt,screen,canMove)
    if(this.plan.name==='koenji'){
      this.rounds?.step(dt,screen,canMove)
      const school=this.cells.get('school')
      const serving=school?.cafeOpen&&['school','hall','flight','clinic','foyer'].includes(a.id)
      const venue=['festival','gallery','yard','fair'].includes(a.id)
      for(const n of [1,2]){
        const role=serving?'school':n===2||venue?'festival':'park'
        const requested=this.cells.get(role)
        if(this.mains.get(n)===role)continue
        if(requested){this.mains.set(n,role);this.cast()}
        else if(this.mains.get(n)==='school'&&!serving){this.mains.delete(n);this.cast()}
      }
    }
    this.projectNeighbours(screen,dt)
    monitor(a,this.sound,screen.yaw)
    if(!a.show&&(this.plan.name==='shimokita'||this.plan.name==='koenji')&&this.sound.rehearsalBeat!==undefined)beat=this.sound.rehearsalBeat
    const upcoming=screen.turnWithin(.37)
    a.turnAhead=upcoming
    a.update(dt,t,beat,screen.yaw,screen.pitch,panic)
    for(const b of this.cells.values()){
      if(b===a)continue
      this.proxy(b)
      if(b.visibleMix<=.002&&(!b.city||!b.castShadows))continue
      b.turnAhead=upcoming
      b.update(dt,t,beat,screen.yaw+a.frame.angle-b.frame.angle,screen.pitch,panic)
    }
    for(const b of this.panels.values()){
      if(b.visibleMix<=.002&&!b.castShadows)continue
      this.proxy(b)
      b.update(dt,t,beat,screen.yaw+a.frame.angle-b.frame.angle,screen.pitch,panic)
    }
  }
}
