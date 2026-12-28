import {streetJobs} from '../city/pages'
import {needsExteriors} from '../city/altitude'
import {Batch,nearby} from './stream'
import type {Game} from './game'
import type {Place,Hot} from './types'
import type {World} from './world'
import {districtFor} from './layout'
import {connect,Passage} from './seam'
import {clamp,smoothstep} from '../engine/math'
import {
  type StopId,type Signal,type Sign,trainDoors,trainAnchor,
  platformView,isPlatform,ride,nextStops,dockSide,setStation,clearStation,changeAt,railNames,nodes,currentPart,passingCar
} from './network'

const arrows=['↓','↙','←','↖','↑','↗','→','↘']
export function railArrow(yaw:number,x:number,z:number){
  const i=Math.round((yaw-Math.atan2(x,z))*4/Math.PI)
  return arrows[(i%8+8)%8]
}
const visual=(q:Signal)=>{
  const {part}=currentPart(q.leg,q.progress)
  return part.route.line==='M'||part.route.line==='IN'?-part.direction:part.direction
}
const approachFor=(q:Signal)=>q.at==='oe16'||q.at==='platform'?-1:visual(q)
const ready=(f:number)=>clamp(f,0,1)
export class Traffic {
  signal?:Signal
  platform?:World
  doors:Passage[]=[]
  timer=0
  cursor=0
  skip=false
  private justArrived=false
  reserved?:Batch
  discard:World[]=[]
  get buildTimes(){return this.g.stream.metrics}
  history:{station:Place,leg:string,time:number,kind:string,x:number,z:number}[]=[]
  constructor(readonly g:Game,readonly car:World){}
  reset(){
    this.reserved?.cancel()
    for(let w of this.discard)w.dispose()
    this.reserved=undefined;this.discard.length=0
  }
  private event(kind:string){
    const q=this.signal!
    const p=this.g.w.player
    this.history.push({station:q.at,leg:q.leg.departure+' → '+q.leg.to,time:+this.g.t.toFixed(3),kind,x:+p.x.toFixed(4),z:+p.z.toFixed(4)})
    if(this.history.length>384)this.history.shift()
  }
  private phase(next:Signal['phase']){
    const q=this.signal!
    this.timer=0;q.phase=next
    this.event(next)
  }
  release(){
    this.justArrived=false
    const area=this.g.area!
    if(this.platform){
      const w=this.platform
      w.exits=w.exits.filter(e=>e.passage.spec.type!=='rail')
      clearStation(w)
    }
    this.car.exits.length=0
    area.gates=area.gates.filter(p=>p.spec.type!=='rail')
    this.doors.length=0
    clearStation(this.car)
    this.signal=undefined;this.platform=undefined
  }
  couple(id:StopId,dir?:Sign,arriving?:Signal){
    this.release()
    const area=this.g.area!,car=this.car
    const stop=area.cells.get(id)!
    const target=nextStops(id).find(to=>dir&&ride(id,to).direction===dir)??nextStops(id)[0]
    const leg=arriving?.leg??ride(id,target)
    const side=dockSide(id,leg.direction)
    this.platform=stop
    this.signal=arriving??{
      at:id,leg,side,offset:0,doors:0,speed:0,progress:0,away:0,distance:0,
      arrival:false,phase:'wait',highlight:false,showCar:false
    }
    const data=this.signal
    data.at=id;data.side=side
    this.timer=0;this.cursor=0
    if(!arriving)this.skip=false
    const anchor=trainAnchor(stop.frame,side)
    if(arriving&&this.g.w===car)this.g.screen.rebaseTrip(car.frame,anchor)
    car.frame=anchor
    car.linked=true
    setStation(car,data);setStation(stop,data)
    for(const spec of trainDoors(id,stop.frame,side)){
      const p=new Passage(spec)
      area.gates.push(p);this.doors.push(p);connect(p,stop,car)
    }
    if(!arriving)this.event('wait')
  }
  private setFrame(offset:number){
    const w=this.platform!,q=this.signal!,f=w.frame
    const base=trainAnchor(f,q.side)
    q.offset=offset
    const local=this.car.frame
    local.x=base.x+f.c*offset;local.z=base.z-f.s*offset
  }
  private journey(){
    const q=this.signal!,key=q.leg.to
    const plan=districtFor(key)
    if(!plan){this.g.ui.toast('本次列车暂停发车。','rail');return false}
    this.g.stream.reset()
    const jobs=nearby(plan,key,2)
    const f=plan.frames[key]!
    const neighbourhood=plan.town&&needsExteriors(key)?streetJobs(plan.town,f.x,f.z,26.577).filter(j=>typeof j!=='string'||!jobs.includes(j)):[]
    this.reserved=new Batch(this.g,plan,[...jobs,...neighbourhood])
    this.phase('running')
    this.skip=false
    this.g.sound.train()
    return true
  }

  private swap(){
    const job=this.reserved!,q=this.signal!,g=this.g
    if(!job.complete)return false
    // During the long run only the moving window view is visible. No movement,
    // standing or framing state is reset. We swap only the platforms outside.
    this.release()
    job.synchronize()
    this.discard.push(...g.area!.exchange(job.plan,this.car,job.cells))
    this.reserved=undefined
    this.couple(q.leg.to,q.leg.direction,q)
    q.arrival=true
    q.progress=1;q.speed=1;q.away=1
    this.setFrame(-24.112*approachFor(q))
    this.phase('arriving')
    return true
  }
  private aboard(){
    const q=this.signal!
    return this.g.w===this.car&&this.car.player.z*-q.side<1.155
  }
  board(w:World){
    const id=w.id
    if(!isPlatform(id)||!nextStops(id).length)return
    this.couple(id)
  }
  get options(){return this.signal?nextStops(this.signal.at):[]}
  get recommended(){
    const dest=this.g.destination
    if(!dest)return
    const d=districtFor(dest.id)
    return this.options.find(id=>districtFor(id)===d)
  }
  shift(by:number){
    const n=this.options.length
    if(!n)return
    this.cursor=(this.cursor+by+n)%n
    this.g.ui.selectTicket(this.cursor)
  }
  depart(to:string){
    const q=this.signal
    if(!q||this.g.panel!=='tickets'||q.phase!=='board'||!this.aboard()||
      !isPlatform(to)||!this.options.includes(to))return
    q.leg=ride(q.at,to)
    this.g.free()
    this.phase('warning');this.g.sound.train()
  }
  shorten(){
    const q=this.signal
    if(!q||this.g.panel!=='free')return false
    if(this.g.w===this.car&&q.phase==='running'){
      this.skip=true;return true
    }
    if(this.g.w===this.car&&q.phase==='arriving'){
      this.skip=true;return true
    }
    if(this.aboard()&&q.phase==='board'){
      const next=this.recommended
      this.cursor=next?this.options.indexOf(next):0
      this.g.open('tickets')
      return true
    }
    if(this.g.w===this.platform&&(q.phase==='wait'||q.phase==='approach'||q.phase==='depart')){
      this.skip=true;return true
    }
    return false
  }
  prompt():Hot|undefined{
    const q=this.signal
    if(!q)return
    const g=this.g
    let title=''
    if(g.w===this.platform&&nextStops(q.at).length&&q.phase!=='board'&&q.phase!=='alight'&&q.phase!=='opening')title='跳过候车'
    if(g.w===this.car){
      if(q.phase==='running'||q.phase==='arriving')title='快进到站'
      else if(this.aboard()&&q.phase==='board')title='选择目的地'
    }
    if(!title)return
    return {id:'trip',x:g.w.player.x,z:g.w.player.z,r:0,kind:'ride',title,effect:()=>this.shorten()}
  }
  get hint(){
    const q=this.signal
    if(!q)return
    const on=this.g.w===this.car,{at,phase,leg,side,progress}=q
    if(!on&&this.platform!==this.g.w)return
    const station=railNames[at],target=railNames[leg.to]
    const {part,progress:local,change}=currentPart(leg,progress)
    const enroute=phase==='running'||phase==='arriving'
    const yaw=this.g.screen.yaw
    const arrowFor=(z:number,x=0)=>railArrow(yaw,x,z)
    if(this.justArrived&&!on){
      // The same train is immediately available for the return. Don't
      // switch the wayfinding to that service while walking to the exit.
      const gate=this.g.w.exits.find(e=>e.passage.spec.type!=='rail')
      if(gate){
        const p=this.g.w.player
        const along=Math.abs(gate.x-p.x)>gate.span?Math.sign(gate.x-p.x):0
        const exit=gate.nx?arrowFor(0,gate.nx):along?arrowFor(0,along):arrowFor(gate.nz)
        const name=at==='platform'?arrowFor(0,-1)+' 西口　中央口 '+arrowFor(0,1):exit+'　'+station[1]+'　出站'
        const sub=at==='platform'?'西口去道口　·　中央口去 STARRY':changeAt[at]
        return {name,sub,progress:1,color:part.route.color,change:false,passing:undefined}
      }
    }
    const arrow=arrowFor(side)+'　'
    const exit=arrowFor(-dockSide(leg.to))+' 下车'
    const passing=phase==='running'?passingCar(leg,progress,change):undefined
    const name=on&&enroute?change?nodes[change.from][1]+'　换乘 '+change.route.title:
        local>.79&&part.to===leg.to?'即将到站　'+target[1]:part.route.title+'　往'+nodes[part.to][1]:
      on&&phase==='board'?(this.aboard()?'选择目的地':'请往车厢内走'):
      phase==='alight'?'到达　'+station[1]:
      phase==='warning'||phase==='closing'?'车门即将关闭　前往'+target[1]:
      arrow+part.route.title+'　'+nodes[part.to][1]+'方向'
    const remaining=leg.sections.slice(1).filter(q=>q.start>progress*leg.seconds).length
    const sub=phase==='alight'?(on?exit+'　·　':'')+changeAt[at]:
      on&&phase==='board'?(this.aboard()?
        (this.recommended?'导航至 '+railNames[this.recommended][1]+'　·　确认乘车':this.g.ui.touch?'点这里选站':'点这里，或按空格键'):'走到黄色门线内侧，再选择目的地'):
      on&&enroute?'目的地　'+target[1]+(change?'　·　自动换乘中':remaining?'　·　还有 '+remaining+' 次换乘':'　·　'+exit):
      on?leg.via.join('、')+'换乘':
      station[3]+'　'+station[0]+'　·　上车后选目的地'
    return {name,sub,progress:enroute?progress:phase==='alight'?1:0,color:part.route.color,change:!!change,passing}
  }
  update(dt:number){
    const g=this.g,w=g.w,current=w.id
    if(this.discard.length)this.discard.pop()!.dispose()
    if(w!==this.platform)this.justArrived=false
    if(w!==this.car&&!isPlatform(current)){
      if(!this.platform||g.panel==='photo')return
      if(!platformView(w,this.platform)){this.release();return}
      // Keep an arriving or departing consist moving through the visible
      // landing. Only a traveller on the island can ask to switch lines.
    }
    if(isPlatform(current)&&w!==this.platform)this.board(w)
    const q=this.signal
    if(!q||g.busy||g.panel!=='free')return
    const wait=this.skip?dt*5.41:dt
    this.timer+=dt
    this.reserved?.tick()
    const aboard=w===this.car
    const approach=approachFor(q),outbound=q.leg.departure==='oe16'?1:visual(q)
    switch(q.phase){
      case 'wait':{
        this.timer+=wait-dt
        if(this.timer>.748){q.showCar=true;this.setFrame(-44*approach);this.phase('approach')}
        break
      }
      case 'approach':{
        this.timer+=wait-dt
        const u=ready(this.timer/3.964)
        this.setFrame(-approach*44*(1-u)**2)
        if(u>=1){this.skip=false;this.phase('opening');g.sound.door()}
        break
      }
      case 'opening':{
        q.doors=smoothstep(this.timer,.108,1.036)
        if(q.doors===1){
          this.phase(q.arrival?'alight':'board')
          this.skip=false
        }
        break
      }
      case 'alight':
        if(!aboard&&w===this.platform&&w.player.z*q.side<2.26){
          // The traveller has stepped clear. The same physical train is
          // available for a return trip; no crossing to a duplicate island.
          q.leg=ride(q.at,nextStops(q.at)[0])
          q.arrival=false;q.phase='board';q.progress=0
          this.justArrived=true
          this.event('off')
        }
        break
      case 'board':break
      case 'warning':{
        if(!this.aboard()){this.phase('board');break}
        // Only close after the last companion has crossed the same sill.
        if(this.timer>1.534&&!g.area?.bandmates?.team.some(m=>m.w!==this.car)){
          this.phase('closing');g.sound.latch()
        }
        break
      }
      case 'closing':{
        if(!this.aboard()){this.phase('opening');break}
        q.doors=1-smoothstep(this.timer,0,.953)
        if(this.timer>1.276&&!this.journey())this.phase('opening')
        break
      }
      case 'running':{
        const rate=this.skip?5:1,u=ready(q.progress+dt*rate/q.leg.seconds)
        const before=currentPart(q.leg,q.progress)
        q.progress=u;q.speed=smoothstep(u,0,.251);q.away=smoothstep(u,.064,.277)
        const now=currentPart(q.leg,u)
        if(before.index!==now.index){
          if(now.index===q.leg.sections.length-1)g.screen.boardConnection(this.car)
          this.event('change/'+now.part.from)
        }
        const distance=u<.251?u*u/.502:u-.1255
        const dx=q.leg.seconds*distance*15.061*outbound
        q.distance+=dt*outbound*q.speed*(this.skip?20.184:12.235)
        this.setFrame(dx)
        if(u===1)this.swap()
        break
      }
      case 'arriving':{
        this.timer+=this.skip?dt*.829:0
        const u=ready(this.timer/3.552)
        q.speed=1-u
        q.distance+=dt*approach*q.speed*12.235
        q.away=1-smoothstep(u,.056,.514)
        this.setFrame(-24.112*approach*(1-u)**2)
        if(u===1){q.speed=0;q.away=0;this.phase('opening');g.sound.door()}
        break
      }
    }
    for(let gate of this.doors)gate.angle=gate.target=this.signal?.doors??0
  }
}
