import type {Brick} from '../engine/sight'
import type {World} from '../world/world'
import type {Rect} from './blueprint'

/** A roof close below the lens fills half of the picture without ever
 * covering the walker. Where people arrive or stop, such a house yields like
 * one that does and shows its floor. From the other sides it is the view. */
export function underLens(w:World,boxes:Brick[],stops:Rect[]){
  return ()=>{
    if(!w.onStreet)return false
    const {x,z}=w.player,[u,v]=w.frame.global(x,z)
    if(!stops.some(([l,r,n,s])=>u>l&&u<r&&v>n&&v<s))return false
    const a=w.streetYaw,dx=Math.sin(a),dz=Math.cos(a)
    return boxes.some(([bx,bz,W,D,,,yaw=0])=>(bx-x)*dx+(bz-z)*dz+
      Math.abs(Math.sin(a-yaw))*W*.5+Math.abs(Math.cos(a-yaw))*D*.5>6)
  }
}
