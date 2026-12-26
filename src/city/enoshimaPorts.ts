import type {V2} from '../engine/math'
import type {Place} from '../world/types'

/** Fujisawa's island guide places north at the bottom. In this district
 * +X is west, -Z is south, matching the view from Katase East Beach. */
export const enoshimaFrames={
  katase:[0,0,0,-90],
  island:[-65,-1.16,-42,0],
  approach:[-40,2.6,-163.4,0],
  escar:[0,0,0,0],
  summit:[0,0,0,0],
  candle:[-14,18.616,-211,0]
} satisfies Record<string,[number,number,number,number]>
function port(from:Place,x:number,level:number,z:number,nx:number,nz:number,width:number){
  return {from,x,z,level,normal:[nx,nz] as V2,width}
}
export const enoshimaPorts={
  oe16:port('katase',12.25,0,0,1,0,4.226),
  candle:port('summit',-21,18.616,-211,1,0,2.312)
}
/** Each 'a' is the lower yellow comb. The first section has two machines
 * with a shared landing. Return paths are separate stone staircases. */
export const escarRuns=[
  {a:[-50.071,-171.031],b:[-50.071,-178.191],y0:2.6,y1:6.438,width:1.566,section:1},
  {a:[-50.071,-179.73],b:[-50.071,-185.97],y0:6.438,y1:9.706,width:1.566,section:1},
  {a:[-52.31,-195],b:[-52.31,-204.26],y0:9.706,y1:14.656,width:1.566,section:2},
  {a:[-47,-213.42],b:[-38.86,-213.42],y0:14.656,y1:18.616,width:1.566,section:3}
] satisfies {a:V2,b:V2,y0:number,y1:number,width:number,section:number}[]
