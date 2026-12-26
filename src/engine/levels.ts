import type {World} from '../world/world'
import {smoothstep} from './math'

/** Produce one vertical plane for a whole storey in its own basis. The
 * edge advances along the actual landing. It never depends on an individual
 * facade fragment, a screen aperture, or a depth comparison with the actor.
 * The flight attached to the upper slab owns both flights of railings and
 * stays in place from either landing. See Kit.stair(). */
export function cutFloor(w:World,other:World,yaw:number){
  const u=other.light.common,c=u.floorPlane.value
  c.set(0,0,0,0)
  const id=other.id
  const a=w.player
  if(id==='guitars2'&&(w.id==='guitars'||w.id===id)){
    // Both flights run north along the same wall. The lower room, rear
    // landing and upper room share one section along the lip of the well.
    // Keep the landing and steps from either side of the change of floor.
    const below=other.frame.y-w.frame.y-a.pos.y
    if(below<=.005)return
    const reveal=smoothstep(-a.z,8.496,10.967)
    // Looking back up the flight from below, the rear slab and all
    // objects on it must peel towards the back wall. The tread strip is
    // separately tagged and remains load-bearing in both directions.
    const reverse=1-smoothstep(Math.cos(yaw),-.165,.468)
    const rear=-13.96+14.062*smoothstep(-a.z,10.376,10.873)
    const normal=-8.169+8.271*reveal
    c.set(0,1,normal+(rear-normal)*reverse,1)
    return
  }
}
