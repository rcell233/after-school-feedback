import type {V2,V3} from '../engine/math'
import {offset,type Builder,type Rect,type Polygon} from './blueprint.ts'

/** X east, Z south. These anchors share the existing underground tracks and
 * school. Playable space belongs to the continuous ground, never a caption. */
export const koenjiFrames={
  ome:[-22.516,0,-6.5,0],
  itsuka:[-27.495,0,13.223,0],
  matsu:[-34.908,-.332,28.445,0],
  park:[-46.338,-.332,39.110,0],
  shuka:[-34.908,-.332,55.259,0],
  lookstreet:[-26.175,.247,-52.681,0],
  umehill:[14.23,-.2136,29.866,0]
} satisfies Record<string,[number,number,number,number]>
// Keep the sign and its foot outside the full painted crossing, including
// the diagonals between the north pavement and the arcade.
export const omeBusStop:V2=[2.927,-6.897]
export type Marker=keyof typeof koenjiFrames
export function locator(id:Marker){
  const [x,,z]=koenjiFrames[id]
  const at=(u:number,v:number):V2=>[x+u,z+v]
  const box=(u:number,v:number,w:number,h:number):Rect=>[x+u-w/2,x+u+w/2,z+v-h/2,z+v+h/2]
  return {at,box}
}
// Measured in the same frame as the curb, including the drop to school
// level. Both render and collision take their coordinates from this list.
function head(id:Marker,u:number,v:number,height:number):V3{
  const [x,z]=locator(id).at(u,v)
  return [x,height+koenjiFrames[id][1],z]
}
// The sign sits west of the pole. The mirror faces the corner from
// the other side, leaving both arrows legible down Matsunoki.
export const schoolTurn={sign:[-11.469,7.728],mirror:[-9.646,9.904]} as const
export const schoolMasts=[
  head('itsuka',-9.965,8.911,7.529),head('matsu',-2.809,6.461,7.161),
  head('matsu',2.952,19.584,7.673),head('shuka',3.009,3.298,6.632)
]
export const parkMasts=[head('park',4.772,-7.476,7.228),head('park',-9.053,-7.749,7.351)]
// Wrap tightly around schoolBlock so koenjiSky.ts distantBlocks stay outside
// the entire campus (never overlapping shuka's fair courtyard), while adding
// 0 m2 walkable area since schoolBlock is masked solid in koenjiSites.ts.
export const neighborhood:Polygon=[
  [-58.8,-27.8],[-41.5,-27.8],[-41.5,-63.2],[-13.0,-63.2],[-13.0,-27.8],
  [12.5,-27.8],[12.5,46.8],[-11.0,46.8],[-11.0,72.5],[-33.0,72.5],
  [-38.05,76.0],[-38.05,109.45],[-94.5,109.45],[-94.5,56.2],[-61.8,56.2],[-61.8,24.5],
  [-58.8,22.8]
]
export const wells:Rect[]=[[-15.982,-9.127,8.121,10.823]]
export const campusWells:Rect[]=[
  [-94.524,-49.567,56.184,65.676],[-94.524,-38.047,65.676,109.462]
]
/** A point in this survey has no special navigation status. These simply
 * set drainage runs, kerbs, lamps, address plates and building frontage. */
// Consolidate the small survey offsets inside a block. Keep the curve of
// Itsukaichi-kaido, the underground platform and the school gates fixed.
const arcade=-26.7315,schoolLane=-34.908
const west=-104.21,mid=-74.4,books=-48.59,plum=3.137,outer=31.1
const shelf=-38.614,ridge=-60.638,rear=-75.718,temple=-14.713
const crossing=68.931,post=84.55,south=98.18,bell=114.85
export const omeRoad={halfWidth:6.143,shoulder:5.573,divider:2.958}
export const places:Record<string,V2>={
  // Ome-kaido. The train roof is below this carriageway.
  W:[-58.6,-6.5],WA:[-51,-6.5],WB:[mid,-6.5],WC:[books,-6.5],
  Junction:[arcade,-6.5],Stop:[-22.401,-6.5],EA:[plum,-6.5],EB:[6.5,-6.5],E:[12.3,-6.5],
  Gate:[arcade,-18.33],Look:[arcade,shelf],Mint:[arcade,-52.681],
  Bend:[arcade,ridge],Patio:[arcade,rear],
  WN1:[west,shelf],WN2:[mid,shelf],WN3:[books,shelf],
  WN4:[west,ridge],WN5:[mid,ridge],WN6:[books,ridge],WN7:[books,rear],
  EN1:[plum,shelf],EN2:[outer,shelf],EN3:[plum,ridge],EN4:[outer,ridge],EN5:[plum,rear],
  // Itsukaichi-kaido curves SW. The school lane branches south before the
  // red post box. The footpath hugs the inside of the curve.
  Turn:[arcade,3.817],Curve:[-31.96,10.002],Mouth:[-38.242,14.84],
  Spur:[books,18.394],WestSlope:[mid,27.992],X:[-50.5,19.1],WExit:[-58.5,22.05],
  Orange:[west,12.65],Kasumi:[mid,12.65],Red:[schoolLane,22.146],
  Fence:[schoolLane,30.238],Swing:[schoolLane,43.071],Beside:[schoolLane,47.651],
  Garden:[-54.5,47.651],WAve:[-63.757,24.08],WestEnd:[west,47.651],
  // The temple and its back lane use the same grid. Keep a small side
  // street at the lower edge of the garden, before the school field.
  SouthA:[temple,19.738],SouthB:[plum,19.738],SouthC:[outer,19.738],
  EastWalk:[temple,43.119],EastTurn:[plum,43.119],EastYard:[outer,43.119],
  EastLane:[temple,crossing],EastCross:[plum,crossing],EastArc:[outer,crossing],
  LowerLane:[temple,post],Hill:[plum,post],Post:[outer,post],PostCorner:[outer,south],Pivot:[-4.792,south],
  // Fictional school enclosure. Approaching from behind never teleports
  // into a classroom. Only the historic main entrance and yard are open.
  School:[schoolLane,61.167],Sun:[schoolLane,crossing],South:[schoolLane,south],
  SW:[west,87.1],Soccer:[west,bell],Bell:[schoolLane,bell],SE:[-4.792,bell],
}
export type Road='avenue'|'curve'|'paver'|'lane'|'arcade'|'link'|'service'
export interface Lane {
  key:string,road:Road,start:string,end:string,a:V2,b:V2,width:number,length:number,dx:number,dz:number,
  at:(run:number,lateral?:number)=>V2,apron:Polygon
}
function street(key:string,road:Road,width:number,chain:string):Lane[]{
  const ids=chain.split(' ')
  return ids.slice(1).map((end,i)=>{
    const start=ids[i],a=places[start],b=places[end]
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length
    const at=(run:number,t=0):V2=>[a[0]+run*dx-dz*t,a[1]+run*dz+dx*t]
    return {key,road,start,end,a,b,width,length,dx,dz,at,apron:offset(a,b,width,road==='curve'?1.53:.267)}
  })
}
export const lanes:Lane[]=[
  ...street('ome','avenue',12.218,'W WC Junction Stop EA E'),
  ...street('look','arcade',6.861,'Junction Gate Look Mint Bend'),
  ...street('itsuka','curve',7.572,'Junction Turn Curve Mouth Spur WExit'),
  ...street('plum','service',4.171,'WC Spur'),
  ...street('school','lane',5.853,'Red Fence Swing Beside School Sun'),
  ...street('school','link',3.693,'Mouth Red'),
  ...street('garden','lane',4.042,'Garden Beside'),
  ...street('temple','lane',4.67,'SouthA SouthB'),
  ...street('temple','paver',4.792,'SouthA EastWalk EastLane'),
  ...street('east','lane',4.118,'EA SouthB EastTurn'),
  ...street('temple','lane',4.116,'EastWalk EastTurn'),
  ...street('temple','service',3.852,'Sun EastLane')
]
export function fieldSurvey(d:Builder){
  d.land(neighborhood)
  const names:[Marker,string,V2,Rect,number][]=[
    ['ome','新高圆寺 · 青梅街道',[-21.132,1.5],[-49.846,2.873,-27.865,14.253],1.31],
    ['itsuka','五日市街道 · 邮筒',[-31.517,17.31],[-58.17,-20,10.662,26.713],1.29],
    ['matsu','松之木三丁目',[-34.957,41.186],[-38.163,-27.23,28.119,54.41],1.04],
    ['park','松之木儿童游园',[-46.208,41.187],[-54.62,-38.154,31.713,45.643],1.75],
    ['shuka','秀华高中 · 正门',[-43.489,60.683],[-50.143,-31.628,55.147,65.676],1.623],
    ['lookstreet','高圆寺 LOOK 商店街',[-26.118,-49.334],[-30.81,-21.7,-62.424,-22.657],1.24],
    ['umehill','梅里一丁目',[-13.586,39.27],[-16.996,10.5,22.32,46.0],1.127]
  ]
  for(const a of names)d.mark(...a)
  for(const name of 'WC EA Look Bend Spur Beside Garden Red SouthA SouthB EastWalk EastTurn EastLane Sun'.split(' '))d.plan.nodes.push(places[name])
  for(const q of lanes)d.pad(q.road,q.apron)
  for(const [a,b,name]of [['Stop','Gate','路对面的商店街牌楼'],['Turn','Mouth','弯道边的红邮筒'],
    ['Fence','School','沿儿童公园到校门'],['Garden','Beside','树篱后通往学校的岔路'],
    ['Bend','Look','看见青梅街道'],['EastWalk','EastLane','沿寺院山墙南行']])d.sight(places[a],places[b],name)
}
