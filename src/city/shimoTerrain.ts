import {rectShape,type Polygon,type Rect} from './blueprint.ts'
import {streetLevel,westLevel} from './shimoPorts.ts'

export interface Plane { poly:Polygon, extent:Rect, at:(x:number,z:number)=>number }
// Three contiguous landings. The west crossing is level with the rails;
// the two sidewalks ease down to the central plaza at the same grade. No
// triangle can slope across a door sill, a shop aisle or a flight of stairs.
const profile=[
  [-114,westLevel],[-54,westLevel],[-50,9.62],[-44,8.98],[-21,6.16],
  [-14,5.54],[-10,streetLevel],[106,streetLevel]
] as const
export const shimoPlanes:Plane[]=profile.slice(1).map(([r,y],i)=>{
  const [l,h]=profile[i],slope=(y-h)/(r-l)
  const extent:Rect=[l,r,-69,65]
  return {poly:rectShape(extent),extent,at:(x:number)=>h+(x-l)*slope}
})
export function shimoY(x:number,z:number){
  const plane=shimoPlanes.find(p=>x<=p.extent[1])??shimoPlanes[shimoPlanes.length-1]
  return plane.at(x,z)
}
