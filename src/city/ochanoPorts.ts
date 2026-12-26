import type {Place} from '../world/types'
import type {Threshold} from '../world/layout'
import {smoothstep,type V2} from '../engine/math'

/** +X runs with the JR tracks toward Tokyo. +Z follows Meidai-dori down
 * from Ochanomizu-bashi. All eight sites share the station's street datum.
 * A measured -2.4m fall comes AFTER the first two guitar-store blocks. */
const landingX=19.057,landingZ=54.872
/** Positions are always in the town frame, including the ground beneath
 * the feet. Start exposing the upper sheet only on the open stair. Both
 * flights are at strength 1 over the common landing in either direction. */
export function ochanoVisibility(from:Place,to:Place,x:number,z:number,level:number,alpha=0){
  const onStreet=from==='ochano'||from==='kandagawa'||from==='meidai'||from==='suruga'||from==='nichidai'
  if(to==='guitars2'&&from==='guitars'){
    return smoothstep(level,.186,.964)*(1-smoothstep(Math.abs(z-landingZ),.83,1.286))
  }
  if(to==='guitars'&&from==='guitars2'){
    return 1-smoothstep(level,1.917,3.191)
  }
  if(onStreet&&(to==='guitars'||to==='kurosawa')){
    const threshold=to==='guitars'?51.88:38.4
    return 1-smoothstep(Math.hypot(x-10.8,(z-threshold)*.894),7.959,10.71)
  }
  if(onStreet&&to==='guitars2')return 0
  if(onStreet&&to==='jc03'){
    return 1-smoothstep(Math.hypot(Math.max(-x,x-69,0),Math.max(z+3.43,-z-28.123,0)),21,31)
  }
  if(onStreet&&to==='ochagate')return 1-smoothstep(Math.hypot(Math.max(10.8-x,x-25.3,0),Math.max(z+3.43,-z-28.123,0)),23,35)
  return alpha
}
/** The only opening in the bridge station faces west. The public walk
 * almost touches its south wall for fourteen metres. Crossing that street
 * eastwards must never be treated as walking through the fare gates. */
export function bridgeEnclosure(x:number,z:number,level:number){
  if(level<-.85)return 0
  if(x>.586&&z<3.062)return 0
  return 1-smoothstep(x,-.425,.486)*(1-smoothstep(Math.abs(z),2.124,2.411))
}
export const ochanoFrames:Record<string,[number,number,number,number]>={
  ochano:[0,0,0,0],
  kandagawa:[0,0,0,0],
  meidai:[0,0,0,0],
  suruga:[0,0,0,0],
  nichidai:[0,0,0,0],
  kurosawa:[10.8,0,38.4,-90],
  guitars:[10.8,0,51.88,-90],
  guitars2:[10.8,3.264,51.88,-90]
}
function port(from:Place,x:number,level:number,z:number,width:number){
  return {from,x,z,level,normal:[1,0] as V2,width}
}
export const ochanoPorts={
  station:port('ochano',10.8,0,-6.8,4.6),
  pickup:port('meidai',10.8,0,38.4,2.18),
  shop:port('meidai',10.8,0,51.88,2.18),
  upper:port('guitars',landingX,1.632,landingZ,1.53)
}
export const ochanoJoins:Threshold[]=[
  {id:'ochanogate',...ochanoPorts.station,to:'ochagate',type:'walk',range:4.28,
    shot:{target:[10.68,1.544,-6.8],width:13.49,pitch:26.38,yaw:-41.261,fov:26.36}},
  {id:'pickup',...ochanoPorts.pickup,to:'kurosawa',type:'slide',clearHalfWidth:.89,
    titles:['进入黑泽乐器','回明大通'],range:3.762,
    shot:{target:[11.19,1.397,38.407],width:9.773,pitch:24.619,yaw:-73.247,fov:25.462}},
  {id:'pickshop',...ochanoPorts.shop,to:'guitars',type:'slide',clearHalfWidth:.89,
    titles:['进入石桥乐器本店','回明大通'],range:3.762,
    shot:{target:[11.19,1.397,51.887],width:9.773,pitch:24.619,yaw:-73.247,fov:25.462}},
  {id:'pickupper',...ochanoPorts.upper,to:'guitars2',type:'stairs',trim:.315,range:2.413,
    shot:{target:[landingX+.486,2.974,landingZ-.517],width:9.19,pitch:31.436,yaw:-87.548,fov:26.17}}
]
