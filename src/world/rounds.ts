import type {Neighbourhood} from './district'
import type {Screen} from '../engine/view'
import type {Place} from './types'
import {Journey,type Mark} from './visits'

const route:Mark[]=[
  ['school',1.827,-3.521],['school',2.593,-3.581],['school',2.711,-2.403],['school',-4.717,-2.403],
  ['school',-4.803,-3.352],['school',-5.173,-3.827],['hall',3.757,-13.857],['hall',2.441,-13.814],
  ['hall',1.066,-12.219],['hall',1.114,-9.642],['hall',1.135,-3.051],['hall',1.104,1.441],['hall',-.437,1.662],
  ['hall',-3.572,1.462],['hall',-4.224,1.322],['hall',-4.331,.918],
  ['hall',-4.351,1.511],['hall',-2.979,1.633],['hall',.745,1.569],['hall',1.531,3.336],
  ['hall',1.856,5.692],['hall',.169,6.176],['clinic',-.602,.011],['clinic',-.765,1.709],
  // Pass the visitors on the open side of the room. The guitar
  // case is tucked at the outer bed so the bedside aisle stays free.
  ['clinic',-1.396,2.954],['clinic',-4.88,3.632],['clinic',-6.92,3.774],
  ['clinic',-7.114,2.164],['clinic',-6.534,1.762],['clinic',-6.47,1.086],
  ['clinic',-5.984,.98],['clinic',-5.959,.046]
]
const seats=[0,15,route.length-1]
// Branch at the practice bench. The landing is reached from the east
// around the end of the rail, never through the wall behind the chair.
const toRoof:Mark[]=[
  route[seats[1]],['hall',-4.224,1.422],['hall',-2.94,1.55],['hall',.644,1.53],
  ['hall',.629,-2.608],['hall',-3.563,-2.639],['hall',-6.359,-2.643],
  ['hall',-7.14,-2.517],['rooftop',-.569,-.178],['rooftop',-3.73,-1.468],
  ['rooftop',-4.49,-3.318],['rooftop',-7.72,-3.418],['rooftop',-8.05,-3.35]
]
const rooms:Place[]=['school','hall','clinic','rooftop']

/** Between the bell and a rehearsal, Kita walks the same stairs corridor as
 * the player. The rooftop and the bench share one actor and doorway. */
export class Rounds {
  walk:Journey
  private upstairs:Journey
  private requested=-1
  private desired=0
  private at=0
  private pause=0
  private pending=-1
  private rehearsing=false
  constructor(readonly area:Neighbourhood){
    const id=area.current.id
    this.walk=new Journey(area,3,route)
    this.upstairs=new Journey(area,3,toRoof)
    this.at=this.desired=Math.max(0,rooms.indexOf(id))
    const index=seats[this.at===3?1:this.at]
    this.walk.distance=this.walk.marks[index].at
    this.walk.w=this.walk.marks[index].w
    if(this.at===3){
      this.upstairs.distance=this.upstairs.length
      this.upstairs.w=area.current
    }
    this.arrive()
    const hall=area.cells.get('hall')!,clinic=area.cells.get('clinic')!
    hall.hot('留一张练习便签',-5.951,1.249,{kind:'inspect',r:1.677,effect:()=>{
      this.requested=this.desired=1
    },lines:['在谱子旁边留了张字条。等一下，她会沿着走廊过来。']})
    clinic.hot('给喜多发消息',-5.362,1.693,{kind:'inspect',r:1.474,effect:()=>{
      this.requested=this.desired=2
    },lines:['消息发送成功。','「等我一下！我去拿你的拨片，马上到。」']})
    this.rehearsing=['festival','gallery','yard'].includes(id)
    this.mark()
  }
  private get active(){
    return this.upstairs.distance>0?this.upstairs:this.walk
  }
  private arrive(){
    const a=this.active.a
    const roof=this.at===3
    a.walk(0);a.seated=roof?false:'bench';a.contact.visible=roof
    a.lift=[.087,.133,.113,0][this.at]
    a.dir=[7,7,2,2][this.at]
    a.indoor=!roof
    a.wear(this.at===2?'show':this.at===0&&this.walk.w.cafeOpen?'cafe':'')
    this.pause=0
    if(this.requested===this.at)this.requested=-1
  }
  private mark(){
    const area=this.area
    const venue=area.cells.get('festival')
    const w=this.rehearsing&&venue?venue:this.active.w
    if(area.mains.get(3)!==w.id){
      area.mains.set(3,w.id)
      area.cast()
    }
    for(const [j,k] of rooms.entries()){
      const cell=area.cells.get(k)!
      const slot=cell.companySlot(3)
      const here=this.at===j&&cell===w
      if(slot.talk)slot.talk.suppressed=!here
      if(here&&j===0&&slot.actor.who===3&&!cell.cafeOpen&&slot.talk)slot.talk.lines=slot.original?.lines
      if(j===1){
        const duet=cell.spots.find(h=>h.title==='两个人的练习')
        if(duet)duet.suppressed=!here
        const call=cell.spots.find(h=>h.title==='留一张练习便签')
        if(call)call.suppressed=here
      }
      if(j===2){
        const photo=cell.spots.find(h=>h.title==='帘子缝里的光')
        if(photo)photo.suppressed=!here
        const call=cell.spots.find(h=>h.title==='给喜多发消息')
        if(call)call.suppressed=here
      }
    }
  }
  step(dt:number,s:Screen,free:boolean){
    const {current:w}=this.area
    if(!free||w.endPhoto||w.show)return
    const seat=rooms.indexOf(w.id)
    if(seat<0){
      if(['gallery','festival','yard'].includes(w.id))this.rehearsing=true
      if(['foyer','flight','shuka'].includes(w.id))this.rehearsing=false
      this.mark()
      return
    }
    this.rehearsing=false
    const member=this.active.a
    if(member.play||this.at===seat&&w.seatExit){this.mark();return}
    const candidate=w.id==='hall'&&w.player.z<-4.711?0:seat
    if(this.requested>=0)this.desired=this.requested
    else if(candidate!==this.desired){
      if(this.pending!==candidate){this.pending=candidate;this.pause=0}
      this.pause+=dt
      if(this.pause>(candidate===0?3.972:.647))this.desired=candidate
    }else{this.pending=-1;this.pause=0}
    const via=seats[this.desired===3?1:this.desired]
    const stop=this.walk.marks[via].at
    // Visit or leave the spur before resuming the corridor route. A
    // mid-flight reversal follows the same treads back to the bench.
    const spur=this.upstairs.distance>0||this.desired===3&&this.walk.distance===stop
    const leg=spur?this.upstairs:this.walk
    const dest=spur?this.desired===3?leg.length:0:stop
    if(leg.distance!==dest){
      this.at=-1
      leg.advance(dt,s,dest>leg.distance,dest,dest,spur?.93:.728)
      leg.a.indoor=leg.w.id!=='rooftop'
    }
    if(this.at===-1&&this.walk.distance===stop&&this.upstairs.distance===(this.desired===3?this.upstairs.length:0)){
      this.at=this.desired
      this.arrive()
    }
    this.mark()
  }
}
