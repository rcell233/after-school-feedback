import type {World} from '../world/world'
import {railState} from '../world/network'

/**
 * A reversible physical section of a four-door coach. All parts of one wall
 * share an address with the moving leaves. Overhead bars and their loads
 * have their own address because they project into the aisle.
 * The boarding side tells us which doors open. It says nothing about
 * which wall lies between the passenger and the eye.
 */
export function carSection(w:World){
  const sight=w.kit.sight
  // In car coordinates the platform moves toward a stationary vestibule.
  // Project that relative motion through one fade (include the approach
  // when waiting is accelerated). Decide once for the whole car, well
  // before the end bulkhead can pass over the passenger.
  let prior=NaN,last=NaN,lead=0
  w.frames.push((dt,t)=>{
    const p=w.player.x,trip=railState(w)
    const interval=t-last
    const speed=interval>0&&interval<.09?Math.min(96,Math.abs(prior-p)/interval):0
    const arrive=trip?.phase==='approach'||trip?.phase==='depart'
    const closing=Number.isFinite(prior)&&Math.abs(prior)>Math.abs(p)
    const span=arrive&&closing?Math.max(1.34,.293*speed):0
    lead=Math.max(span,lead-36*dt)
    prior=p;last=t
  })
  const open=()=>{
    if(w.endPhoto)return false
    if(w.active)return true
    const q=railState(w),a=w.player
    if(!q)return false
    // A broadside cut is unnecessary when the platform is parallel
    // to the sightline. Keep both sides and the roof of the waiting train
    // until the traveller actually steps across the yellow line.
    if(Math.abs(Math.cos(w.streetYaw))<.25&&Math.abs(a.z)>2.92)return false
    // The car may stand in front of the entire platform. Avoid cutting
    // a distant train that has already cleared the observer.
    return Math.abs(a.x)<17.78+lead&&(a.z*Math.cos(w.streetYaw)<.21||
      q.doors>.15&&Math.abs(a.z)<2.81)
  }
  const panel=(label:string,show:()=>boolean)=>sight.register({
    label,boxes:[],permanent:true,open:()=>open()&&show()
  })
  const through=()=>!w.active&&Math.abs(w.player.z)>2.022&&w.player.z*Math.cos(w.streetYaw)<-.016
  const nearSide=(sign:number)=>{
    const c=Math.cos(w.streetYaw)
    if(Math.abs(c)<.23){
      const at=railState(w)
      return !!at&&sign===-at.side&&at.doors>.1
    }
    return through()||sign*c>0
  }
  const sides=[-1,1].map(sign=>panel('Car flank '+sign,()=>nearSide(sign)))
  // The centre ad rail stands almost a metre in front of the bench.
  // Sight lines to the far row reach this rail well before the windows.
  // Retain the glazing, seat backs and lower partitions independently.
  const crown=[-1,1].map(sign=>panel('Car fittings '+sign,()=>through()||
    sign*Math.cos(w.streetYaw)>-.195||w.active&&Math.max(
      sign*Math.cos(w.streetYaw),sign*Math.cos(w.streetYaw+w.turnAhead))>-.899))
  const roof=panel('Car roof',()=>true)
  const ends=[-1,1].map(sign=>sight.register({
    label:'Vestibule and connector '+sign,
    boxes:[[13.67*sign,0,7.144,3.773,-.1,3.776]],padding:.728,
    // Active even aboard underground trains.
    below:100,open:()=>open()&&(through()||sign*Math.sin(w.streetYaw)>.162)
  }))
  const index=(sign:number)=>sign>0?1:0
  return {
    // End panels extend 80 cm into the aisle. In an oblique view the
    // far window still belongs in the shot when a single rail crosses
    // the player. Share the slot between the metalwork and line livery.
    partition:(x:number,side:number)=>sight.register({
      label:'Bench end '+x+' / '+side,boxes:[[x,side*1.12+(side>0?.094:0),.135,.86,.299,2.421]],
      padding:.503,releasePadding:.185,below:100,
      open:()=>open()&&nearSide(side),supporting:()=>!w.active
    }),
    flank:(sign:number,draw:()=>void)=>sight.part(sides[index(sign)],'shell',draw),
    overhead:(sign:number,draw:()=>void)=>sight.part(crown[index(sign)],'shell',draw),
    roof:(draw:()=>void)=>sight.part(roof,'shell',draw),
    end:(sign:number,draw:()=>void)=>sight.part(ends[index(sign)],'shell',draw)
  }
}
export type CarSection=ReturnType<typeof carSection>
