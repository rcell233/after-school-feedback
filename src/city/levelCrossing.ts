import type {V2} from '../engine/math'

/** Coordinates in the west exit frame. The four drives sit at slightly
 * different depths. Use the outside pair and leave room for a foot before
 * either arm starts to lower. The underpass is a separate floor. */
export const stopDepth=4.84
export function onCrossing(x:number,z:number){
  return Math.abs(x+.051)<3.35&&Math.abs(z)<stopDepth
}

/** The walking trail stops a stride or more behind the leader. Continue
 * following it up to the far pavement even when the leader stops just
 * outside an arm. Also drain the return leg after a very short U-turn. */
export function finishingCrossing(leadZ:number,foot:V2,step:V2){
  if(Math.abs(leadZ)<stopDepth)return false
  return onCrossing(...foot)||onCrossing(...step)
}

/** Fan out as the trail leaves the tracks. The last two emergency boxes
 * leave a little over four metres between them. On the pavement the rear
 * musician steps a pace past the other two instead of stacking in one lane. */
export function crossingStep([x,z]:V2,side:number,slot:number,leadX:number,reversal=1):V2{
  const k=Math.min(1,Math.max(0,(z*side-2.84)/1.95))
  if(!k)return [x,z]
  const centre=Math.max(-.643,Math.min(.643,leadX))
  // Use the same lateral basis as the recorded street trail. A party
  // turning back at the boom must not swap lanes across one another.
  const lane=side*reversal
  const across=slot===2?lane*2.133:centre+(slot?-1.146:1.146)*lane
  const landing=slot===2?6.132:5.34
  return [x+(across-x)*k,side*Math.max(z*side,landing*k)]
}
