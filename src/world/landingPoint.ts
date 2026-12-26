import type {World} from './world'
import type {V2} from '../engine/math'

/** The first step after a map jump is towards the leader. Test that segment
 * as well as the destination, to keep both sides of railings, ticket gates
 * and counters distinct. A one-way ride may only approach from upstream. */
function canJoin(w:World,x:number,z:number){
  const p=w.player
  if(!w.inside(x,z)||w.crossing?.(x,z))return false
  if(w.exits.some(e=>e.distance(x,z)<.34&&e.depth(x,z)>-.22))return false
  if(w.city)return w.city.clear(...w.frame.global(x,z),...w.frame.global(p.x,p.z))
  let h=w.terrain(x,z)
  const steps=Math.ceil(Math.hypot(p.x-x,p.z-z)/.074)
  for(let j=1;j<=steps;j++){
    const u=x+(p.x-x)*j/steps,v=z+(p.z-z)*j/steps,y=w.terrain(u,v)
    if(!w.inside(u,v)||Math.abs(y-h)>.233)return false
    h=y
  }
  return true
}

/** Prefer the two shoulders and a staggered second row, in screen
 * space. Fall back to single file on narrow landings. Called only at an
 * explicit map destination, never as a correction during ordinary walking. */
export function besideLeader(w:World,yaw:number,index:number,occupied:V2[]):V2{
  const {x,z}=w.player
  const approach=w.crossing?.(x,0)&&Math.abs(z)<12
  const c=approach?1:Math.cos(yaw),s=approach?0:Math.sin(yaw)
  // No one starts on the straight line through a pin. At a crossing,
  // line up on the approach pavement in the same order as the trail.
  // A map rotation must not put the rear musician in front of the leader.
  let [right,back]=[[1.27,.74],[-1.28,.85],[1.94,1.96]][index]
  if(approach){
    const dir=Math.sign(z)
    right=dir*[-1.18,1.22,-2.03][index]
    back=-dir*[.74,.87,2.14][index]
  }
  const candidates:V2[]=[[right,back]]
  for(const r of [.62,1,1.44,1.89,2.39,2.97]){
    for(let k=0;k<24;k++){
      const a=k*Math.PI/12
      candidates.push([r*Math.cos(a),r*Math.sin(a)])
    }
  }
  let best:V2=[x,z],cost=Infinity
  for(const [u,v] of candidates){
    // Prefer a clear first step on both axes. A narrow stair can still
    // use its centre line if there is no viable shoulder.
    let score=(u-right)**2+(v-back)**2+Math.max(0,.51-Math.min(Math.abs(u),Math.abs(v)))*3
    if(score>=cost)continue
    const a=x+u*c-v*s,b=z-u*s-v*c
    for(const [ox,oz] of occupied){
      const dx=(a-ox)*c-(b-oz)*s,dz=(a-ox)*s+(b-oz)*c
      const d=Math.hypot(dx,dz)
      // People on the same sightline need extra separation at a low pitch.
      score+=Math.max(0,.95-Math.hypot(dx,dz*.51))*12+Math.max(0,.777-d)*60
    }
    if(score>=cost||!canJoin(w,a,b))continue
    cost=score;best=[a,b]
    if(!score)break
  }
  return best
}

/** Use the same collision as walking, including handrails and the current
 * tower floor. Search locally around the requested pin, never silently
 * replace a street address with the district's default spawn. */
export function landingPoint(room:World,point:V2):V2|undefined{
  const [x,z]=point
  const valid=(u:number,v:number)=>room.inside(u,v)&&!room.crossing?.(u,v)&&
    room.actors.every(a=>a===room.player||!a.solid||!a.root.visible||Math.hypot(u-a.x,v-a.z)>.484)
  if(valid(x,z))return [x,z]
  for(let i=1;i<=21;i++){
    const r=.083*i,n=Math.ceil(6.284*r/.094)+4
    for(let j=0;j<n;j++){
      const angle=j*2*Math.PI/n
      const u=x+r*Math.sin(angle),v=z+r*Math.cos(angle)
      if(valid(u,v))return [u,v]
    }
  }
}
