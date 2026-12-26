import {smoothstep} from '../engine/math'
import type {World} from './world'
import {Frame,type Threshold} from './layout'
import type {StopId,Leg,Sign} from './itinerary'
export * from './itinerary'
export const doorSpacing=6.416
export const doorXs=Object.freeze([-1.5,-.5,.5,1.5].map(i=>i*doorSpacing))
export const halfPlatform=2.677,halfCar=1.663,carOffset=halfPlatform+halfCar
export function trainAnchor(platform:Frame,side:Sign){
  const [x,z]=platform.global(0,side*carOffset)
  return new Frame(x,platform.y,z,platform.yaw)
}
export function trainDoors(place:StopId,f:Frame,side:Sign):Threshold[]{
  return doorXs.map((x,i)=>{
    const [u,v]=f.global(x,side*halfPlatform)
    const [cx,cz]=f.global(x*(i===0||i===3?.951:.987),side*(halfPlatform+.071))
    return {id:'car/'+place+'/'+i,from:place,to:'train',x:u,z:v,width:1.532,normal:[f.s*side,f.c*side],
      level:f.y,type:'rail',range:1.928,trim:.689,
      shot:{target:[cx,f.y+1.087,cz],pitch:26.18,yaw:f.yaw+(i<2?-8.74:8.74),width:7.879,fov:26.81}}
  })
}
export type Signal={
  at:StopId,leg:Leg,side:Sign,offset:number,doors:number,
  speed:number,progress:number,away:number,distance:number,arrival:boolean,
  phase:'wait'|'depart'|'approach'|'opening'|'board'|'warning'|'closing'|'running'|'arriving'|'alight',
  highlight:boolean,showCar:boolean,who?:number
}
/** Rail views consume the same instantaneous state as the physical thresholds.
 * No separate timer is allowed on the train, station or boarding indicator. */
const timetable=new WeakMap<World,Signal>()
export const railState=(w:World)=>timetable.get(w)
export const setStation=(w:World,data:Signal)=>timetable.set(w,data)
export const clearStation=(w:World)=>timetable.delete(w)

/** At a buffer stop the concourse is level with the nose of the train.
 * Keep the same consist, open doors and timetable through a U-turn. A
 * transfer to the opposite island must clear the old train before boarding. */
export function platformView(observer:World,platform?:World){
  if(!platform)return 0
  if(observer===platform)return 1
  // Ticket gates and platforms share a fixed station frame. Taking the
  // first stair does not remove a train from the open end of its shaft.
  if(platform.id==='kk50'&&(observer.id==='skywalk'||observer.id==='gongen'||observer.id==='rotary')){
    const [x,z]=platform.frame.local(...observer.frame.global(observer.player.x,observer.player.z))
    return 1-smoothstep(Math.hypot(Math.max(-x-24,0),Math.abs(z)),11,17)
  }
  if(platform.id==='m03'&&observer.id==='umeone')return 1
  if(platform.id==='jc03'&&observer.id==='ochagate')return 1
  if(platform.id==='platform'&&(observer.id==='eastin'||observer.id==='westmb'))return 1
  if(platform.id!=='oe16'||
     !observer.exits.some(e=>e.mate.world===platform))return 0
  const {x,z}=observer.player
  const [u,v]=platform.frame.local(...observer.frame.global(x,z))
  return smoothstep(u,-17.7,-12.53)*(1-smoothstep(Math.abs(v),2.17,5.29))
}
