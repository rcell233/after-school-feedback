import type {V2} from '../engine/math'
import {shape,type Footprint,type Polygon,type StreetPlan} from './blueprint.ts'
import type {Lane} from './shimoSurvey.ts'
import type {Course} from './shimoMesh.ts'

interface Arm {
  lane:Lane
  x:number
  z:number
  u:number
  v:number
  at:(t:number,d:number)=>V2
}
export interface Ends {
  // Longitudinal paint limits at each bank. Offset is signed from
  // the centre line, so a T should only interrupt the near gutter.
  span:(d:number,pad?:number)=>V2
  cross:V2
  yaw:number
}
type Recipe={h:number,c:string,tile:string,size:number}
const near=(a:number,b:number)=>Math.abs(a-b)<1e-5
const bearing=(q:Lane)=>{
  const a=Math.atan2(-q.dz,q.dx)
  return a-Math.round(a/(Math.PI/2))*Math.PI/2
}

/** Street junctions are keyed survey points. A flyover crossing in plan
 * has no influence on ground paint unless the two roads genuinely meet.
 * Work in the outward frame at each end to handle reversed links. */
export function intersections(roads:readonly Lane[]){
  const nodes=new Map<string,Arm[]>()
  const ways=new Map<Footprint,Lane>()
  for(const lane of roads){
    ways.set(lane.apron,lane)
    for(const start of [true,false]){
      const id=start?lane.start:lane.end,k=start?1:-1
      const [x,z]=start?lane.a:lane.b
      let arms=nodes.get(id)
      if(!arms)nodes.set(id,arms=[])
      arms.push({lane,x,z,u:k*lane.dx,v:k*lane.dz,at:(t,d)=>lane.at(start?t:lane.length-t,d*k)})
    }
  }
  function nearEnd(q:Lane,head:boolean,d:number,pad:number){
    const arms=nodes.get(head?q.start:q.end)!
    const k=head?1:-1
    let run=0,through=false
    for(const a of arms){
      if(a.lane===q)continue
      const co=k*(q.dx*a.u+q.dz*a.v),si=k*(q.dx*a.v-q.dz*a.u)
      if(co<-.96&&near(a.lane.width,q.width))through=true
      if(Math.abs(si)<.025||si*d*k<0)continue
      // At this offset find the far edge of the joining street. Ignore
      // its infinite extension on the far side of a bend.
      const h=a.lane.width*.5
      const t=(h+co*Math.abs(d))/Math.abs(si)
      const along=t*co+Math.abs(d*si)
      if(along<-.05||t<=0)continue
      run=Math.max(run,Math.min(t,a.lane.length+Math.abs(d))+pad)
    }
    if(run===0&&!through)return arms.length===1?.36:.13
    return run
  }
  function ends(q:Lane):Ends{
    const span=(d:number,pad=.19):V2=>[nearEnd(q,true,d,pad),q.length-nearEnd(q,false,d,pad)]
    return {span,cross:span(0,.39),yaw:bearing(q)}
  }
  const courses=(plan:StreetPlan,look:(id:string)=>Recipe|undefined)=>{
    const list:Course[]=[]
    for(const pad of plan.paving){
      const m=look(pad.kind)
      if(!m)continue
      const q=ways.get(pad.area)
      const outline=shape(pad.area)
      const e=outline[0],f=outline[1]
      const yaw=q?bearing(q):Math.atan2(e[1]-f[1],f[0]-e[0])
      list.push({...m,c:pad.color??m.c,outline,yaw,priority:q?.width})
    }
    // Fill the outside of unequal turns with a small chamfer. Avoid a
    // round disc at a junction: it swallows narrow doorways on the corner.
    for(const arms of nodes.values()){
      if(arms.length<2)continue
      arms.sort((a,b)=>Math.atan2(a.v,a.u)-Math.atan2(b.v,b.u))
      for(let k=0;k<arms.length;k++){
        const a=arms[k],b=arms[(k+1)%arms.length]
        if(a.u*b.v-a.v*b.u>-.012)continue
        const q=a.lane.width>=b.lane.width?a.lane:b.lane
        const m=look(q.road)
        if(!m)continue
        // Connect the two outside normals in angular order. A fixed
        // setback can overshoot a shallow bend and fold the polygon over
        // itself. The neighbouring aprons already cover the straight ends.
        const start=Math.atan2(a.u,-a.v)
        const arc=Math.atan2(-a.u*b.v+a.v*b.u,-a.u*b.u-a.v*b.v)
        const count=Math.max(1,Math.ceil(arc/(Math.PI/6)))
        const outline:Polygon=[[a.x,a.z]]
        for(let i=0;i<=count;i++){
          const u=i/count,angle=start+u*arc
          const radius=(a.lane.width*(1-u)+b.lane.width*u)*.5
          outline.push([a.x+Math.cos(angle)*radius,a.z+Math.sin(angle)*radius])
        }
        list.push({...m,outline,yaw:bearing(q),priority:-1})
      }
    }
    return list
  }
  return {ends,courses}
}
