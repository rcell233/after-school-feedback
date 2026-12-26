import type {Place} from '../world/types'
import type {V2} from '../engine/math'
import type {Polygon} from './blueprint.ts'

export type MapXZ=(x:number,z:number)=>V2
export function around(x:number,z:number,yaw:number):MapXZ{
  // All district parcels are cut on the street axes. Avoid a sliver at
  // the shared edges of an opening rotated through a quarter turn.
  const a=yaw*Math.PI/180,c=+Math.cos(a).toFixed(12),s=+Math.sin(a).toFixed(12)
  return (u,v)=>[x+c*u+s*v,z-s*u+c*v]
}
export function parcel(map:MapXZ,l:number,r:number,n:number,s:number):Polygon{
  return [map(l,n),map(r,n),map(r,s),map(l,s)]
}

export const streetLevel=5.32
export const platformLevel=streetLevel+5.58
export const westLevel=platformLevel-1.05
export const underpassHeight=2.845
export const westConcourse=westLevel-underpassHeight
// Side platform. The boarding train is 2.677 + 1.663 m behind its
// centre. Both tracks clear the paid route in the default camera.
export const platformX=-29
export const platformZ=4.34-1.831
export const northRun=8.954+platformZ
export const southRun=10.118-platformZ
export const westX=platformX+10
export const crossingX=westX-42.597
/** Distance west of the platform centre, positive towards Kichijoji.
 * Straight edges at the doors. The two running lines meet at the crossing.
 * The train's bogies and the rails sample the same short turnout curves. */
export function railAxis(u:number,side:number){
  // The nearer track never crosses the walking axis. A single turnout
  // west of the platforms connects the two lines to the level crossing.
  const t=Math.max(0,Math.min(1,(u-15.954)/(28.246-15.954)))
  return side*1.831-3.662*(1-t*t*(3-2*t))
}
export const shimoFrames={
  street:[19.2,streetLevel,19,180],
  bend:[64,streetLevel,19,0],
  station:[crossingX,westLevel,0,0],
  shimoeast:[0,streetLevel,0,0],
  mural:[29,streetLevel,-18.8,0],
  ichiban:[8.4,streetLevel,-12.987,0],
  donguri:[-6,streetLevel,-34.2,0]
} satisfies Record<string,[number,number,number,number]>
export function siteFrame(id:keyof typeof shimoFrames){
  const [x,,z,a]=shimoFrames[id]
  return around(x,z,a)
}
export const smallTheatre:V2=[36,19]
// The public apron lies between the two playbills. The low playhouse
// and the izakaya behind it share the same one-storey building line.
export const rakuenDoor=9.16
export const eveningZ=39.52
export const venueOrigin=siteFrame('bend')
export const stepsFoot:MapXZ=(x,z)=>venueOrigin(x-5.844,z+6.471)
export const muralFoot=siteFrame('mural')
export const in05=around(platformX,platformZ,0)
export const westPassage=around(westX,platformZ,180)
export const crossingGates=[
  [3.328,4.162,-1,true],[-3.116,4.528,1,true],
  [3.317,-4.454,1,false],[-3.139,-4.116,-1,false]
] as const
function port(from:Place,[x,z]:V2,level:number,normal:V2,width:number){
  return {from,x,z,level,normal,width}
}
export const shimoPorts={
  wn:port('station',westPassage(37,northRun),westLevel,[0,1],2.18),
  ws:port('station',westPassage(37,-southRun),westLevel,[0,-1],2.18),
  inC:port('shimoeast',in05(29,0),streetLevel,[-1,0],4.76),
  club:port('bend',stepsFoot(0,3.487),streetLevel,[0,-1],3.06)
}
export type ShimoPort=typeof shimoPorts[keyof typeof shimoPorts]
export function atPort(p:ShimoPort,depth:number,side=0):V2{
  const {x,z,normal:[u,v]}=p
  return [x+depth*u+side*v,z+depth*v-side*u]
}
