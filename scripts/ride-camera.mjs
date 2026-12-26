// Walking uses district bearings, including the frame that crosses a sill.
// During a ride the car's axes are invariant. Changing the destination's
// grid changes the reported world angle even when the image is unchanged.
const delta=(a,b)=>((a-b)%360+540)%360-180
export function rideCamera(frames){
  const changes=[],rebases=[]
  let aboard=0,onFoot=0,unmasked=0
  for(let i=1;i<frames.length;i++){
    const a=frames[i-1],b=frames[i],world=delta(b.world,a.world)
    if(a.scene!=='train'||b.scene!=='train'){
      onFoot+=Math.abs(world)
      continue
    }
    if(!Number.isFinite(a.local)||!Number.isFinite(b.local))return null
    const local=delta(b.local,a.local),grid=delta(world,local)
    if(Math.abs(grid)>.01)rebases.push({ms:b.ms,degrees:grid})
    if(Math.abs(local)>.01)changes.push({ms:b.ms,degrees:local,change:b.change??null})
    aboard+=Math.abs(local)
    if(!b.change)unmasked+=Math.abs(local)
  }
  return {onFoot,aboard,unmasked,changes,rebases}
}
