import type {Road} from './hakkeiRoads.ts'

export type CarPose={x:number,z:number,yaw:number}
type Car=CarPose&{at:number,next:number,speed:number,brake:boolean}
type Crossing={centre:number,stops:number[],walk:boolean,green:boolean,hold:number}

// Positive outside the rounded bumper. Use the very same outline for a car
// approaching a pedestrian and a pedestrian approaching a stationary car.
function clearance(c:CarPose,x:number,z:number){
  const dx=x-c.x,dz=z-c.z,cs=Math.cos(c.yaw),sn=Math.sin(c.yaw)
  const side=Math.abs(dx*cs-dz*sn)-.747,front=Math.abs(dx*sn+dz*cs)-1.608
  return Math.hypot(Math.max(0,side),Math.max(0,front))+Math.min(0,Math.max(side,front))-.453
}
export function approachesFoot(from:CarPose,to:CarPose,x:number,z:number){
  const d=clearance(to,x,z)
  return d<.08&&d<clearance(from,x,z)
}

export function carBlocks(c:CarPose,x:number,z:number,toX:number,toZ:number){
  if(Math.abs(c.x-toX)>2.4||Math.abs(c.z-toZ)>2.4)return false
  const away=clearance(c,toX,toZ)
  return away<0&&away<clearance(c,x,z)-1e-7
}

/** A closed centreline with two straights and two half circles. All gaps
 * include the arcs so the back of a queue can extend around either bend.
 * No wrapping between lanes while a follower is still on the old lane. */
export class RoadTraffic {
  readonly length:number
  readonly half:number
  readonly span:number
  readonly road:Road
  readonly cars:Car[]
  readonly lights:Crossing[]
  private candidate:CarPose={x:0,z:0,yaw:0}

  constructor(road:Road){
    this.road=road
    this.span=road.to-road.from
    this.half=this.span+Math.PI*road.side
    this.length=this.half*2
    this.lights=road.crossings.map(centre=>{
      const stop=road.vertical?4.823:4.372
      return {centre,stops:[centre-road.from-stop,this.half+road.to-centre-stop],walk:false,green:false,hold:0}
    })
    this.cars=Array.from({length:road.vertical?5:3},(_,i)=>{
      const p=this.span*(.139+.181*i)
      const at=i%2?this.half+this.span-p:p
      const car={at,next:at,speed:3.116+i*.37,brake:false,x:0,z:0,yaw:0}
      this.place(car,at)
      return car
    })
  }
  private place(c:CarPose,at:number){
    const {from,to,side,vertical,origin}=this.road
    const reverse=at>=this.half,u=reverse?at-this.half:at
    const turn=Math.max(0,(u-this.span)/side)
    const sign=reverse?-1:1
    const along=(reverse?to:from)+sign*(Math.min(u,this.span)+side*Math.sin(turn))
    const across=origin+(vertical?1:-1)*sign*side*Math.cos(turn)
    c.x=vertical?across:along
    c.z=vertical?along:across
    c.yaw=(vertical?(reverse?Math.PI:0):sign*Math.PI*.5)-turn
  }
  private ahead(start:number,end:number){
    return end<start?end-start+this.length:end-start
  }
  update(dt:number,t:number,x:number,z:number){
    const {vertical,origin}=this.road
    const along=vertical?z:x,across=(vertical?x:z)-origin
    for(const light of this.lights){
      // Request on approach. Do not pulse the light on every sidestep at
      // the kerb, and leave enough time to clear the last lane.
      const call=Math.abs(along-light.centre)<4.71&&Math.abs(across)<(vertical?11.8:9.8)
      light.hold=call?1.84:Math.max(0,light.hold-dt)
      light.walk=light.hold>0||(t+light.centre*.037+54)%24.6<7.817
    }
    for(const c of this.cars){
      let gap=100
      for(const other of this.cars)if(other!==c)gap=Math.min(gap,this.ahead(c.at,other.at)-5.59)
      for(const light of this.lights)if(light.walk){
        for(const stop of light.stops){
          // A car past the stop line clears the crossing before WALK.
          const free=this.ahead(c.at,stop)
          gap=Math.min(gap,free>this.length-.06?0:free)
        }
      }
      const dx=x-c.x,dz=z-c.z
      if(dx*dx+dz*dz<144){
        const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw)
        const front=dx*sn+dz*cs
        if(front>0&&Math.abs(dx*cs-dz*sn)<1.47)gap=Math.min(gap,front-3.98)
      }
      const toTurn=this.span-c.at%this.half
      const desired=Math.min(toTurn<4.33?2.042:vertical?6.97:5.33,Math.max(0,gap*1.275))
      c.speed+=(desired-c.speed)*(1-Math.exp(-(c.speed>desired?6.862:1.826)*dt))
      c.next=(c.at+Math.min(Math.max(0,gap),c.speed*dt))%this.length
      // On the inside of a bend even a rear corner can sweep across a foot.
      if(dx*dx+dz*dz<12){
        this.place(this.candidate,c.next)
        if(approachesFoot(c,this.candidate,x,z)){c.next=c.at;c.speed=0}
      }
      c.brake=desired<c.speed-.5||c.speed<.749
    }
    for(const c of this.cars){
      c.at=c.next
      this.place(c,c.at)
    }
    for(const q of this.lights){
      q.green=q.walk&&!this.cars.some(c=>Math.abs((vertical?c.z:c.x)-q.centre)<(vertical?4.07:3.7))
    }
  }
}
