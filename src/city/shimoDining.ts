import {rad,smoothstep,type V2,type V3} from '../engine/math.ts'
import type {Threshold} from '../world/layout'
import type {Place} from '../world/types'

import {streetLevel,eveningZ} from './shimoPorts.ts'

/** X runs along the shopfront. Negative Z is inside the premises. */
type Origin=[number,number,number,number]
export const southDoor:Origin=[27.44,streetLevel,eveningZ-2.65,0]
export const northStair:Origin=[46.1,streetLevel,-22.18,0]
export const rise=3.264,flightX=-5.28,landingX=-4.14,landingZ=-7.426
export function facade(o:Origin){
  const [x,y,z,yaw]=o,a=rad(yaw),c=Math.cos(a),s=Math.sin(a)
  return {
    normal:(u:number,v:number):V2=>[c*u+s*v,-s*u+c*v],
    map:(u:number,v:number):V2=>[x+c*u+s*v,z-s*u+c*v],
    pt:(u:number,h:number,v:number):V3=>[x+c*u+s*v,y+h,z-s*u+c*v],
    local:(u:number,v:number):V2=>[c*(u-x)-s*(v-z),s*(u-x)+c*(v-z)]
  }
}
const south=facade(southDoor),north=facade(northStair)
const [dx,dz]=south.map(.25,0),[a,b]=north.map(flightX,0),[u,v]=north.map(landingX,landingZ)
export const diningFrames:Record<string,Origin>={
  kaomise:southDoor,lachicsteps:northStair,
  lachic:[northStair[0],northStair[1]+rise,northStair[2],northStair[3]]
}
export const diningJoins:Threshold[]=[
  {id:'dinner',from:'bend',to:'kaomise',x:dx,level:southDoor[1],z:dz,
    normal:south.normal(0,-1),width:2.40,type:'slide',range:2.95,trim:.72,
    titles:['拉开木格门','回到茶泽通旁的小路'],
    shot:{target:south.pt(.25,1.392,-.634),width:9.167,pitch:22.113,yaw:-12.161,fov:25.379}},
  {id:'coffeesteps',from:'mural',to:'lachicsteps',x:a,level:northStair[1],z:b,
    normal:north.normal(0,-1),width:1.80,type:'stairs',range:3.391,trim:.55,
    shot:{target:north.pt(flightX+.351,1.804,-1.492),width:8.731,pitch:24.74,yaw:-8.637,fov:25.551}},
  {id:'coffeelatch',from:'lachicsteps',to:'lachic',x:u,level:northStair[1]+rise,z:v,
    normal:north.normal(1,0),width:1.66,type:'leaf',range:2.35,trim:.55,
    titles:['推开 La chic 的门','回到楼梯平台'],
    shot:{target:north.pt(landingX+.064,rise+1.277,landingZ+.027),width:6.668,pitch:18.418,yaw:-16.332,fov:24.837}}
]
/** The cut only follows the real door and two landings. The roof above a
 * neighbour on the street stays opaque even if their XZ is very close. */
export function diningVisibility(from:Place,to:Place,x:number,z:number,level:number,alpha:number){
  if(to==='kaomise'){
    const [p,q]=south.local(x,z)
    // Exterior izakaya shell is part of the street silhouette along Chazawa-dori side lane.
    return 1-smoothstep(Math.hypot(p*.773,q+3.4,level-southDoor[1]),22,28)
  }
  if(to==='lachicsteps'){
    if(from==='lachic'){
      const [p,q]=north.local(x,z)
      return 1-smoothstep(Math.hypot(p-landingX,q-landingZ),2.734,5.784)
    }
    const [p,q]=north.local(x,z)
    // Exposed stairs and 2-story La chic cafe building are part of the street silhouette.
    return 1-smoothstep(Math.hypot(p-flightX,q+3.468),22,28)
  }
  if(to==='lachic'){
    if(from!=='lachicsteps')return 0
    return smoothstep(level-northStair[1],1.607,2.695)
  }
  if(from==='kaomise'&&to==='bend')return diningWindows(from,x,z,level)
  if((from==='lachicsteps'||from==='lachic')&&to==='mural')return diningWindows(from,x,z,level)
  return alpha
}
export function diningWindows(from:Place,x:number,z:number,_level:number){
  // The pavement is still occupied by the rest of the group when the
  // leader crosses the sill. It also supports the cafe's first storey.
  if(from==='lachicsteps'||from==='kaomise'||from==='lachic')return 1
  return 0
}
