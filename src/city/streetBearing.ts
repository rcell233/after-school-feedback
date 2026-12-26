import {lanes} from './koenjiSurvey.ts'
import type {World} from '../world/world'

type Link=typeof lanes[number]
const limits=Math.cos(12*Math.PI/180)
const streets=(rows:readonly Link[])=>rows.filter(q=>q.length>=3.8&&
  !['plaza','station','walk','flight','ramp','crossing','link'].includes(q.road))
const koenji=streets(lanes)

/** A digital cardinal key has no way to express 10.84° of yaw between
 * two neighbouring blocks. At key-down, choose the parallel road under
 * the feet. No attraction to its centre, turning at junctions or snapping
 * to a destination. Moving sideways, diagonals and manual yaw stay free. */
export function streetCorrection(roads:readonly Link[],x:number,z:number,vx:number,vz:number){
  let score=Infinity,angle=0
  for(const q of roads){
    const dot=vx*q.dx+vz*q.dz
    if(Math.abs(dot)<limits)continue
    const dx=x-q.a[0],dz=z-q.a[1]
    const side=Math.abs(dx*q.dz-dz*q.dx)
    if(side>q.width*.5)continue
    const t=dx*q.dx+dz*q.dz
    const from=dot>0?t:q.length-t
    if(from<-.35||from>q.length-.34)continue
    const cost=side+Math.max(0,-from)+.3*(1-Math.abs(dot))
    if(cost>=score)continue
    score=cost
    angle=Math.atan((vz*q.dx-vx*q.dz)/dot)
  }
  return angle
}

export function departure(w:World,x:number,z:number,yaw:number){
  if(!w.city||x*z!==0)return 0
  const roads=w.city.sites.has('ome')?koenji:undefined
  if(!roads)return 0
  const [u,v]=w.frame.global(w.player.x,w.player.z)
  const a=yaw+w.frame.angle,c=Math.cos(a),s=Math.sin(a)
  return streetCorrection(roads,u,v,x*c+z*s,z*c-x*s)
}
