import type {V2} from '../engine/math'
import type {Rect} from './blueprint.ts'

/** One water plane for the inlet, including the backs of both sides of
 * the causeway. Coordinates here are in metres in the town frame. */
export const biwa=4.398
export const bayFrame=[-30,.592,-34] as const
// Local centre then width and depth. Render, collision and inspection
// share a fixture even when the performance equipment moves.
export const buskingGear={
  guitarAmp:[-2.129,.024,.623,.322],
  bassAmp:[1.911,.038,.654,.436],
  bassCase:[1.376,-1.749,.541,.377],
  guitarCase:[-1.589,-1.747,.492,.456],
  tickets:[2.728,-1.886,.649,.431]
} as const
export const shrineFrame=[-54,0,-52.329,-90] as const
// The shrine sheet faces west, but the closed gate on the little stone
// apron faces south. Keep the two treads, seat and hotspots on that apron.
export const bentenX=-50.072,bentenZ=-57.06
export const bentenSeat:V2=[.534,.402],bentenExit:V2=[.384,1.608]
export const bentenLocal=(u=0,v=0):V2=>[bentenZ+v-shrineFrame[2],shrineFrame[0]-bentenX-u]
export function bentenTread(x:number,z:number){
  const u=x-bentenX-.081,v=z-bentenZ
  if(v<-.14||v>.628||Math.abs(u)>1.645)return 0
  return v<=.316&&Math.abs(u)<=1.483?.436:.218
}
// The stone overhang and the gravel path are different widths. Check
// vessels against the masonry. Standable space stops short of its curb.
export const shrineStone=[
  // Local centre x, z, width, length
  [.258,.917,18.447,7.282],[-4.234,-5.035,8.206,5.005],
  [biwa,-8.227,3.313,11.374],[biwa,-13.621,4.988,3.532]
] as const
export const biwaShore:Rect[]=shrineStone.map(([x,z,w,d])=>[
  shrineFrame[0]-z-d/2,shrineFrame[0]-z+d/2,
  shrineFrame[2]+x-w/2,shrineFrame[2]+x+w/2
])
// Local coordinates follow the keel. The shackle is forward of the bow
// and stays with the mooring block, independent of the launch's pitch.
export const fairlead=[0,.975,2.476] as const
export const buoyEye=[.104,.213,4.068] as const
type Berth=readonly [x:number,z:number,yaw:number,paint:number,scale:number]
export const hakkeiBerths={
  // Leave a water lane against the black pines on the Seto side and
  // keep the stern of the red launch outside the northern stone corner.
  pine:[-45.57,-44.444,1.487,0,.87],
  seto:[-48.102,-40.932,1.688,3,.89],
  lantern:[-42.806,-52.432,1.371,5,.811],
  north:[-35.429,-60.511,-1.305,2,.626],
  point:[-38.658,-41.972,-1.754,0,.673],
  buoy:[-35.576,-46.84,-2.844,2,.747],
  bay:[-31.638,-48.624,.326,1,.667],
  sail:[-26.247,-47.992,-.42,4,.827],
  fish:[-22.471,-49.721,-.574,3,.696],
  quay:[-19.09,-44.992,-.741,0,.751],
  breakwater:[-2.806,-44.843,.134,4,.713],
  inlet:[8.817,-46.502,-.124,3,.713],
  outside:[14.756,-47.014,-.06,1,.713],
  red:[22.361,-44.559,-.13,3,.713],
  east:[31.686,-45.866,.135,3,.713],
  canal:[41.89,-8.434,.154,3,.581],
  lock:[43.639,-18.021,.211,4,.727],
  tackle:[57.95,-1.1,-3.08,1,.84],
  skiff:[58.35,4.4,-.21,4,.72],
  channel:[70.073,-5.153,.28,0,.922],
  outer:[69.547,7.949,.037,4,.673]
} as const satisfies Record<string,Berth>

// Harbour marks follow the open channel. Avoid scattering floating objects
// across the shore, the footbridge or another cell's launch.
export const harbourMarks=[
  [-45.836,-52.137],[-45.411,-54.275],[-45.689,-56.02],
  [-39.313,-56.033],[-36.817,-54.263],[-34.243,-52.91],
  [-34.69,-43.326],[-32.38,-43.49],[-30.1,-43.586],[-27.445,-43.687],
  [-19.688,-51.714],[-16.53,-51.36],[-13.204,-51.293],
  [-6.7,-48.22],[-3.452,-49.331],[.28,-50.15],
  [8.942,-42.184],[11.998,-42.199],[15.371,-41.935],
  [26.486,-47.335],[27.758,-49.517],[29.272,-51.27]
] as const
