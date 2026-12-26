import type {V2} from '../engine/math'
import type {Area} from './types'

/** Intersect the whole segment with an open furniture footprint. The
 * walkable boundary itself is legal, just like World.inside. A door's
 * authored walk-through collar can override a barrier at a jamb. */
export function clearsFurniture(a:V2,b:V2,blocks?:Area[],door?:(x:number,z:number)=>boolean){
  if(!blocks?.length)return true
  const [x,z]=a,dx=b[0]-x,dz=b[1]-z
  for(const [l,r,n,s] of blocks){
    if(x<=l&&b[0]<=l||x>=r&&b[0]>=r||z<=n&&b[1]<=n||z>=s&&b[1]>=s)continue
    const start=Math.max(0,dx?((dx>0?l:r)-x)/dx:0,dz?((dz>0?n:s)-z)/dz:0)
    const end=Math.min(1,dx?((dx>0?r:l)-x)/dx:1,dz?((dz>0?s:n)-z)/dz:1)
    if(end-start<=1e-10)continue
    if(door){
      // Check inside the overlap. A midpoint alone could be within
      // the collar when one end already clips the frame.
      const inset=(end-start)*.0001
      if(door(x+dx*(start+inset),z+dz*(start+inset))&&
         door(x+dx*(end-inset),z+dz*(end-inset))&&
         door(x+dx*(start+end)*.5,z+dz*(start+end)*.5))continue
    }
    return false
  }
  return true
}

/** A surveyed floor is the union of closed rectangles. Join intervals on
 * the ray, not just points every few centimetres. Handles narrow stair
 * and door throats, oblique corridors and rails without corner cutting. */
export function supportedSpan(a:V2,b:V2,floor:Area[]){
  const [x,z]=a,dx=b[0]-x,dz=b[1]-z
  let reach=0
  const waiting:V2[]=[]
  for(const [l,r,n,s] of floor){
    if(x<l&&b[0]<l||x>r&&b[0]>r||z<n&&b[1]<n||z>s&&b[1]>s)continue
    const start=Math.max(0,dx?((dx>0?l:r)-x)/dx:0,dz?((dz>0?n:s)-z)/dz:0)
    const end=Math.min(1,dx?((dx>0?r:l)-x)/dx:1,dz?((dz>0?s:n)-z)/dz:1)
    if(start>=end||end<=reach)continue
    if(start>reach+1e-10)waiting.push([start,end])
    else{
      reach=end
      if(reach>=1-1e-10)return true
    }
  }
  waiting.sort((p,q)=>p[0]-q[0])
  for(const [start,end] of waiting){
    if(start>reach+1e-10)break
    reach=Math.max(end,reach)
  }
  return reach>=1-1e-10
}
