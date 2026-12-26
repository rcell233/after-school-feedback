import type {World} from '../world/world'

/** The camera and the sun see different sets of blocks. In particular a
 * 9 m eave can shade a road 20 m away in the evening. Project the top of
 * each block toward the receiver height before rejecting its shadow. */
export function shadesStreet(site:World,rect:readonly number[],x:number,y:number,z:number){
  const [left,right,near,far]=rect
  const v=site.light.common.sunDir.value,frame=site.frame
  const dx=frame.c*v.x+frame.s*v.z,dz=frame.c*v.z-frame.s*v.x
  const height=Math.max(0,site.boundsY[1]+frame.y-y+1.75)
  // The shadow camera is 34 m up the solar axis. The 2 m border also
  // encloses the underside of an awning and soft shadow taps.
  const scale=Math.min(36,height/Math.max(.07,v.y))
  const ax=left-x,bx=right-x,az=near-z,bz=far-z
  const u=Math.max(0,ax-Math.max(0,dx*scale),Math.min(0,dx*scale)-bx)
  const w=Math.max(0,az-Math.max(0,dz*scale),Math.min(0,dz*scale)-bz)
  return u*u+w*w<16.75**2
}
