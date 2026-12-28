import type {World} from './world'
import type {Hot} from './types'
import type {Frame,Threshold} from './layout'
import {clamp,damp,smoothstep,type V2} from '../engine/math'

/** Both ends address one state. Opening a leaf on the right-hand side is
 * immediately observable from the other side, even before changing rooms. */
export class Passage {
  angle=0
  opening=0
  fromInside=false
  target=0
  hold=0
  shove=0
  pressed=false
  sound?:(kind:'open'|'close'|'opened'|'closed',seconds:number)=>void
  private latchTime=0
  private manualSide=0
  private atRest=0
  private clearForClose=false
  private lastGap=0
  ends:End[]=[]
  constructor(readonly spec:Threshold){
    if(this.permanent||spec.open)this.target=this.angle=this.opening=this.latchTime=1
  }
  // Once inside the acoustic nook the fusuma is camera-side scenery.
  // A few centimetres back over the track should not rebuild its roof.
  inPractice=false
  observeNook(inside:boolean,x:number){
    if(inside&&!this.inPractice){
      this.inPractice=true
      // A map arrival has no preceding push or sound. Never leave an
      // invisible closed door between the cushion and the tatami.
      if(!this.target)this.angle=this.target=this.opening=this.latchTime=1
    }else if(!inside&&x>this.spec.x+.36)this.inPractice=false
  }
  get slidingPartition(){return this.spec.type==='slide'&&['practice','family','tatami'].includes(this.spec.id)}
  get domestic(){return this.slidingPartition||this.spec.id==='porch'}
  get permanent(){return this.spec.type==='walk'||this.spec.type==='stairs'}
  get passable(){return this.permanent||this.angle>(this.domestic?.898:.74)}
  get canShut(){return this.domestic&&!this.inPractice&&this.target===1&&this.angle===1&&this.clearForClose&&this.atRest>.17}
  private travel(open:boolean){
    const base=this.spec.id==='practice'?.417:this.spec.id==='tatami'?.46:this.spec.id==='family'?.491:.568
    return base*(open?1:1.172)
  }
  push(){
    if(!this.target){
      if(this.spec.id==='porch'&&this.angle===0)
        this.fromInside=this.ends.some(end=>end.world.active&&end.world.id===this.spec.to)
      this.sound?.('open',this.domestic?this.travel(true)*(1-this.latchTime):0)
    }
    this.target=1
    this.hold=this.domestic?1.048:3.8
  }
  use(side:number){
    if(this.canShut)this.shut()
    else{
      this.push()
      if(this.domestic)this.manualSide=side
    }
  }
  private shut(){
    this.manualSide=0
    this.target=0
    this.hold=0
    this.sound?.('close',this.travel(false)*this.latchTime)
  }
  /** The leaf, collision opening and both sounds run on the same clock.
   * Test the shoulder against the aperture and (for the porch) its swing.
   * A quick reversal continues from the present position. */
  private moveDoor(dt:number,x:number,z:number,y:number){
    const s=this.spec,dx=x-s.x,dz=z-s.z
    const d=dx*s.normal[0]+dz*s.normal[1]
    const side=Math.abs(dx*s.normal[1]-dz*s.normal[0])
    const across=Math.max(0,side-s.width/2)
    const gap=Math.hypot(d,across,Math.max(0,Math.abs(y-s.level)-.46))
    const sweep=s.id==='porch'&&d*(this.fromInside?-1:1)>0&&
      Math.hypot(dx+s.width*.5,dz)<s.width+.291&&dx> -s.width*.5-.29&&Math.abs(y-s.level)<1
    // A step into the closet and straight back out is one continuous
    // passage. Keep the track quiet on a short turnaround. Approaching
    // a closed panel still requires the handle or an actual push.
    const returning=this.slidingPartition&&gap<3.13&&this.lastGap-gap>dt*.37&&Math.abs(y-s.level)<.56
    this.lastGap=gap
    this.clearForClose=gap>.713&&!sweep
    if(this.target){
      if(d*this.manualSide>.05||Math.hypot(dx,dz)>1.632||Math.abs(y-s.level)>.87)this.manualSide=0
      if(this.inPractice||this.manualSide||gap<.941||sweep||returning)this.hold=this.slidingPartition?1.386:.774
      else this.hold=Math.max(0,this.hold-dt)
      if(!this.hold&&this.clearForClose&&this.angle===1)this.shut()
    }else if(this.angle>0&&(gap<.479||sweep))this.push()
    const before=this.latchTime
    this.latchTime=clamp(before+dt*(this.target?1:-1)/this.travel(!!this.target),0,1)
    this.angle=this.opening=smoothstep(this.latchTime,0,1)
    this.atRest=this.angle===1?this.atRest+dt:0
    if(before!==this.latchTime&&this.angle===this.target)
      this.sound?.(this.target?'opened':'closed',0)
  }
  tick(dt:number,x:number,z:number,canMove:boolean,y=this.spec.level){
    const s=this.spec
    const near=Math.hypot(x-s.x,z-s.z)
    if(s.type==='rail'){this.pressed=false;return}
    if(this.domestic){
      this.shove=this.pressed&&canMove?this.shove+dt:0
      if(this.shove>.074)this.push()
      this.pressed=false
      this.moveDoor(dt,x,z,y)
    }else if(!this.permanent){
      // Latch the hinge side for the entire swing, including holds and
      // reversals. Crossing one threshold cannot flip an already open leaf.
      if((s.id==='live'||s.id==='coffeelatch')&&this.opening===0&&this.angle===0)
        this.fromInside=this.ends.some(end=>end.world.active&&end.world.id===s.to)
      this.shove=this.pressed&&canMove?this.shove+dt:0
      if(this.shove>.217)this.push()
      this.pressed=false
      if(near<2.26&&this.target)this.hold=3.84
      else this.hold=Math.max(0,this.hold-dt)
      if(!this.hold&&near>2.361)this.target=0
      const closing=!this.target&&this.angle>0
      this.angle=damp(this.angle,this.target,this.target?9.94:4.817,dt)
      if(Math.abs(this.angle-this.target)<.001)this.angle=this.target
      if(closing&&this.angle===0&&s.id==='live')this.sound?.('closed',0)
      // The hinges can physically clear a person before the building
      // section has fully opened. A reversal always retraces the same span.
      this.opening=clamp(this.opening+dt*(this.target?1.78:-2.08),0,1)
    }
    for(const e of this.ends)if(e.handle){
      e.handle.r=!this.target||this.canShut?e.handleRange:-1
      e.handle.title=this.canShut?(s.id==='porch'?'关上家门':s.id==='practice'?'合上壁橱':'拉上门'):e.title
    }
  }
}

const stileReach=.241
export class End {
  x:number
  z:number
  nx:number
  nz:number
  mate!:End
  handle?:Hot
  constructor(readonly passage:Passage,readonly world:World,readonly frame:Frame,readonly sign:1|-1){
    const {x,z,normal}=passage.spec
    ;[this.x,this.z]=frame.local(x,z)
    this.nx=(frame.c*normal[0]-frame.s*normal[1])*sign
    this.nz=(frame.s*normal[0]+frame.c*normal[1])*sign
    passage.ends.push(this)
    if(!passage.permanent&&passage.spec.type!=='rail'){
      const s=passage.spec
      this.handle=world.hot(this.title,this.x,this.z,{
        id:'gate/'+s.id,kind:'door',r:this.handleRange,effect:()=>passage.use(sign)
      })
    }
  }
  get title(){return this.passage.spec.titles?.[this.sign===1?0:1]??'推门'}
  get id(){return this.passage.spec.id}
  // The whole upper landing faces the acoustic leaf. The street side
  // keeps a short handle reach so its noticeboard can still be read.
  get handleRange(){return this.id==='live'&&this.world.id==='bar'?2.256:1.47}
  get level(){return this.passage.spec.level-this.frame.y}
  private get handOverlap(){return this.id==='porch'||this.passage.spec.recessed?stileReach:0}
  withinReach(x:number,z:number){
    const overlap=this.handOverlap
    return Math.abs(this.side(x,z))<=this.span+overlap&&Math.hypot(x-this.x,z-this.z)<=this.handleRange
  }
  get span(){return this.passage.spec.clearHalfWidth??this.passage.spec.width*.5-.136}
  depth(x:number,z:number){return this.nx*(x-this.x)+this.nz*(z-this.z)}
  side(x:number,z:number){return this.nz*(x-this.x)-this.nx*(z-this.z)}
  distance(x:number,z:number){
    return Math.hypot(this.depth(x,z),Math.max(0,Math.abs(this.side(x,z))-this.span))
  }
  at(inset:number,slide=0):V2{return [this.x-inset*this.nx+slide*this.nz,this.z-inset*this.nz-slide*this.nx]}
  into(x:number,z:number):V2{return this.frame.into(this.mate.frame,x,z)}
  /** Only the threshold strip may extend the footprint. When pressed against
   * a closed door we remember intent, even at a shallow diagonal. */
  accepts(x:number,z:number,press:boolean){
    const d=this.depth(x,z),spec=this.passage.spec
    const normalDoor=spec.type==='leaf'||spec.type==='slide'
    const offset=Math.abs(this.side(x,z))-this.span
    // A hand can reach the lock when the shoulder still grazes the post.
    // This is only the reach for pushing. The opening keeps its true width.
    if(d>.061||offset>this.handOverlap)return
    // On the room side the slider is between the camera and the player.
    // Begin its real travel while walking down the centre of the track,
    // before the panel reaches eye level. Sideways passes stay quiet.
    const ready=spec.id==='tatami'&&this.world.id==='room'?1.882:this.passage.domestic?1.01:.716
    if(normalDoor&&press&&d> -ready&&!this.passage.passable){
      const a=this.world.player
      if(d>this.depth(a.x,a.z)+.00001)this.passage.pressed=true
    }
    if(offset>0||d<-(spec.trim??.614))return
    // A closed train door has no recessed vestibule on the platform.
    // Exposing the entire threshold here used to trap a diagonal walker
    // 38 cm beyond the otherwise straight edge, at the jamb.
    if(spec.type==='rail'&&!this.passage.passable)return
    // Deep pull handles project from both sides of the acoustic door.
    // Keep a shoulder's width until the actual leaf clears the landing.
    // Keep a shallow slider behind the line of its wall so a shoulder
    // can pass along the wall without jamming on an invisible lip.
    const stop=this.passage.slidingPartition?-.237:spec.id==='live'||spec.id==='coffeelatch'?-.593:normalDoor?-.315:-.176
    if(!this.passage.passable&&d>stop)return false
    return true
  }
  /** Bevel the inner corner of each stile, only on an actual collision. */
  jamb(x:number,z:number,dx:number,dz:number):V2|undefined{
    const push=dx*this.nx+dz*this.nz,sideStep=dx*this.nz-dz*this.nx
    const d=this.depth(x,z),spec=this.passage.spec
    // At recessed school doors and the subway landings the side floor
    // starts farther back than a typical jamb. Follow the entire inset.
    const lip=spec.recessed?(spec.trim??.614):spec.id==='porch'?.413:.36
    // The sill extends a short way beyond the rectangular floor. Turning
    // parallel to the wall just after crossing can put the shoulder in
    // the last few centimetres of this recess. Bevel only that lip.
    // A through stride or a walk along clear pavement stays unchanged.
    if((this.passage.passable||spec.recessed)&&(spec.recessed||spec.type==='leaf'||spec.type==='slide')&&
       d<=.001&&d> -Math.min(lip,spec.trim??.614)&&Math.abs(push)<.42*Math.abs(sideStep)){
      const u=this.side(x,z)
      if(Math.abs(u)<=this.span+.001&&Math.abs(u+sideStep)>this.span){
        const clear=this.span+.024
        const inside=(inset:number)=>this.world.inside(...this.at(inset,Math.sign(u)*clear))
        if(!inside(-d)&&inside(lip)){
          const distance=Math.min(lip+d,Math.hypot(dx,dz))
          return [-this.nx*distance,-this.nz*distance]
        }
      }
    }
    const clearDoor=this.passage.passable&&spec.clearHalfWidth!==undefined&&
      (spec.type==='slide'||spec.type==='leaf')
    // A head-on step that overlaps the porch stile should slide around
    // its inner edge, just like a slider. Do not steer a clear approach,
    // a stride along the facade or a push into the solid wall.
    if(spec.recessed ? d< -lip||d>.001 : !(this.passage.domestic||clearDoor)||d<-.535)return
    if(push<=0||Math.abs(dx*this.nz-dz*this.nx)>.45*push)return
    const u=this.side(x,z),gap=Math.abs(u)-this.span
    if(gap<=0||gap>stileReach)return
    const along=-Math.sign(u)*Math.min(push,gap+.012)
    return [along*this.nz,-along*this.nx]
  }
  weight(x:number,z:number){
    const range=this.passage.spec.range??2.8
    // Crossed flights can be a single metre apart in plan, six metres apart
    // in height. A camera entrance has to be on the actor's own floor.
    const dy=Math.max(0,Math.abs(this.world.terrain(x,z)-this.level)-.563)
    const k=1-smoothstep(Math.hypot(this.distance(x,z),dy),.04,range)
    return this.passage.spec.type==='rail'?k*this.passage.angle:k
  }
}
export function connect(p:Passage,a:World,b:World){
  const front=new End(p,a,a.frame,1),back=new End(p,b,b.frame,-1)
  front.mate=back;back.mate=front
  a.exits.push(front);b.exits.push(back)
}
