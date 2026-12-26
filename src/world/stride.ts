import {damp,smoothstep,type V2} from '../engine/math'

/** The leader sets the walking pace. Following a longer curve, taking
 * a side step or arriving late at a gate cannot turn a walk into a run. */
export class WalkingPace{
  private previous?:V2
  speed=0
  sample(position:V2,dt:number){
    const p=this.previous
    this.previous=position
    const distance=p?Math.hypot(position[0]-p[0],position[1]-p[1]):0
    const speed=dt>0&&distance<=4.35*dt+.035?Math.min(4.17,distance/dt):0
    this.speed=damp(this.speed,speed,speed>this.speed?13:6,dt)
  }
  limit(gap:number){
    const run=smoothstep(this.speed,2.61,4.17)
    return 1.43+Math.min(2.42,this.speed)*.46+run*1.75+.16*smoothstep(gap,.62,1.82)
  }
}

/** A physical foot velocity in district space. Turning has to spend
 * the same acceleration budget as starting. Small, alternating requests
 * from the avoidance solver shouldn't flip the walking animation. */
export class Stride{
  private vx=0
  private vz=0
  private facing=0
  private held=0
  step(dt:number,dx:number,dz:number,range:number,limit:number):V2{
    const d=Math.hypot(dx,dz)
    if(d<.00001||dt<=0){
      this.vx=this.vz=0
      return [0,0]
    }
    const pace=Math.min(limit,d/dt,Math.sqrt(21*range),range*13)
    const x=dx/d*pace,z=dz/d*pace
    const ax=x-this.vx,az=z-this.vz
    const brake=ax*this.vx+az*this.vz<0
    const share=Math.min(1,(brake?14:9.4)*dt/(Math.hypot(ax,az)||1))
    this.vx+=ax*share;this.vz+=az*share
    // Do not step through a stop line or keep drifting past a jamb.
    if(this.vx*dx+this.vz*dz<0)return [0,0]
    const t=Math.min(dt,d/(Math.hypot(this.vx,this.vz)||1))
    return [this.vx*t,this.vz*t]
  }
  face(dt:number,dir:number,x:number,z:number){
    const angle=Math.atan2(x,z)
    const wanted=(Math.round(angle*4/Math.PI)+8)%8
    if(wanted===dir||Math.cos(angle-dir*Math.PI/4)>.84){
      this.held=0
      return dir
    }
    if(this.facing!==wanted){this.held=0;this.facing=wanted}
    this.held+=dt
    return this.held>=.062?wanted:dir
  }
}
