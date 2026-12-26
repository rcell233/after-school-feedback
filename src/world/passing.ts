import type {V2} from '../engine/math'
import {footSpace,stepsInto} from './feet'

type Clear=(x:number,z:number)=>boolean

/** A walker chooses the direction of their OWN next step. The camera and
 * the other person's speed are deliberately absent. The only reason to
 * change course is an occupied patch of ground on a walk already in progress. */
export class Passing{
  private side=0
  constructor(private preference=1){}

  toward(x:number,z:number,tx:number,tz:number,px:number,pz:number,clear:Clear):V2{
    const dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz)
    const ax=px-x,az=pz-z,dist=Math.hypot(ax,az)
    if(d<.001||dist>1.11||dist<.00001||!stepsInto(x,z,tx,tz,px,pz,.493)){
      this.side=0
      return [tx,tz]
    }
    // A person standing on the destination can simply be waited for.
    // Do not orbit them, or push someone else out of their way.
    if(Math.hypot(tx-px,tz-pz)<footSpace)return [x,z]
    const cross=ax*dz-az*dx
    if(!this.side||Math.abs(cross)>.19*d)this.side=Math.abs(cross)>.015*d?Math.sign(cross):this.preference
    // Aim along the nearer tangent. A confined passage can have a free
    // shoulder on one side only. If both are occupied, stop on this step.
    const sin=Math.min(1,.513/dist),cos=Math.sqrt(1-sin*sin)
    const scale=Math.min(.311,d)/dist
    for(const s of [this.side,-this.side]){
      const u=x+(ax*cos-s*az*sin)*scale,v=z+(az*cos+s*ax*sin)*scale
      if((u-x)*dx+(v-z)*dz<-.001||!clear(u,v))continue
      this.side=s
      return [u,v]
    }
    return [x,z]
  }
}
