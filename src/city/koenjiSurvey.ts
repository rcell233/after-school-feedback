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
/** From the playground, the garden lane and the car park, looking north, the
 * lens stands over the front wing of the school. So it does for anyone in
 * the festival court who looks south. The wing and its front step aside
 * together, or they are a blank wall down the side of the picture. Position
 * in the district's frame. */
export const besideSchool=(x:number,z:number,yaw:number)=>Math.cos(yaw)<-.41?z>65.676:
  Math.cos(yaw)>.41&&x>-61.9&&z<(x<-49.7?56.19:54.61)
// Measured in the same frame as the curb, including the drop to school
// level. Both render and collision take their coordinates from this list.
function head(id:Marker,u:number,v:number,height:number):V3{
  const [x,z]=locator(id).at(u,v)
  return [x,height+koenjiFrames[id][1],z]
}
// The sign sits west of the pole. The mirror faces the corner from
// the other side, leaving both arrows legible down Matsunoki.
export const schoolTurn={sign:[-10.85,5.61],mirror:[-10.69,8.88]} as const
export const schoolMasts=[
  head('itsuka',-10.412,11.913,7.529),head('matsu',-2.966,6.461,7.161),
  head('matsu',-2.956,15.771,7.673),head('shuka',-2.97,-1.542,6.632)
]
export const parkMasts=[head('park',4.772,-7.476,7.228),head('park',-9.053,-7.749,7.351)]
// The walk ends behind the last row of houses and at the gates of the side
// lanes. Nobody strolls down the middle of Ome-kaido: its carriageway belongs
// to the walk between the outer stop lines, and to the traffic beyond them.
export const neighborhood:Polygon=[
  [-58.8,-27.8],[-41.5,-27.8],[-41.5,-65.4],[-13.0,-65.4],[-13.0,-30.2],[-8.75,-30.2],[-8.75,-28.6],[-.9,-28.6],[-.9,-27.8],
  [12.5,-27.8],[12.5,-12.5],[7.6,-12.5],[7.6,-.5],[12.5,-.5],[12.5,55.6],[-3.4,55.6],[-3.4,80.9],[-31.3,80.9],[-31.3,72.6],
  [-38.05,72.6],[-38.05,109.45],[-94.5,109.45],[-94.5,56.2],[-66,56.2],[-66,4.6],[-58.8,4.6],[-58.8,-.5],[-53.3,-.5],[-53.3,-12.5],[-58.8,-12.5]
]
export const wells:Rect[]=[[-15.982,-9.127,8.121,10.823]]
export const campusWells:Rect[]=[
  [-94.524,-49.567,56.184,65.676],[-94.524,-38.047,65.676,109.462]
]
/** A point in this survey has no special navigation status. These simply
 * set drainage runs, kerbs, lamps, address plates and building frontage. */
// Share one grid between junctions, the blocks beside them and the outer scenery.
const arcade=-26.7315,schoolLane=-34.908
const west=-104.21,mid=-74.4,books=-48.59,plum=3.137,outer=24.6
const shelf=-38.614,ridge=-60.638,temple=-14.713
const crossing=68.931,post=85.1,highStreet=14.2,garden=47.651,westLane=-57.61
export const omeRoad={halfWidth:6.143,shoulder:5.573,divider:2.958}
export const places:Record<string,V2>={
  // Ome-kaido. The train roof is below this carriageway.
  W:[-58.6,-6.5],WA:[-51,-6.5],WB:[mid,-6.5],WC:[books,-6.5],
  Junction:[arcade,-6.5],Stop:[-22.401,-6.5],EA:[plum,-6.5],EB:[6.5,-6.5],E:[12.3,-6.5],
  Gate:[arcade,-18.33],Look:[arcade,shelf],Mint:[arcade,-52.681],
  Bend:[arcade,ridge],
  // A lane crosses LOOK behind the first shops. Beyond its two gates it
  // serves the backs of the avenue.
  ShelfWest:[-41.5,shelf],ShelfEast:[-13,shelf],WN1:[west,shelf],WN2:[mid,shelf],WN3:[-53.4,shelf],BackW:[-53.4,-93.4],BackE:[plum,-93.4],
  EN1:[plum,shelf],EN2:[outer,shelf],EN3:[54.2,shelf],Far:[arcade,-93.4],
  // Straight through from LOOK to the station plaza, west to the post
  // office junction, then due south along the same line as the school gate.
  Turn:[arcade,3.817],Square:[arcade,highStreet],Mouth:[schoolLane,highStreet],
  Spur:[books,highStreet],WestTurn:[westLane,highStreet],WExit:[-65.8,highStreet],WestSlope:[mid,highStreet],
  Red:[schoolLane,22.146],Fence:[schoolLane,32.236],Swing:[schoolLane,43.071],Beside:[schoolLane,garden],
  Garden:[westLane,garden],GardenGate:[-66,garden],
  // Both cross streets are through routes. The southern one passes the
  // playground and meets the temple path immediately below its gate.
  TempleHead:[temple,highStreet],SouthA:[temple,19.738],SouthB:[plum,19.738],PlumGate:[12.5,19.738],SouthC:[outer,19.738],
  EastCut:[temple,32.236],EastWalk:[temple,garden],EastTurn:[plum,garden],HillGate:[12.5,garden],EastYard:[outer,garden],
  EastLane:[temple,crossing],LowerGate:[-3.4,crossing],EastArc:[outer,crossing],Post:[outer,post],
  // Fictional school enclosure. Approaching from behind never teleports
  // into a classroom. Only the historic main entrance and yard are open.
  School:[schoolLane,61.167],Sun:[schoolLane,crossing],SunGate:[schoolLane,72.6],South:[schoolLane,post],Bell:[schoolLane,114.85],
  // Where the streets go on outside the walk.
  AvenueW:[mid,-17.4],AvenueE:[outer,-17.4],AvenueSW:[mid,4.6],AvenueSE:[outer,4.6],WestCross:[mid,garden],WestYard:[mid,55.1],
  WestEnd:[west,garden],WestFar:[-155,highStreet],EastEnd:[54.2,19.738],EastFar:[54.2,garden],EastOut:[54.2,crossing],PostOut:[54.2,post]
}
export type Road='avenue'|'main'|'paver'|'lane'|'arcade'|'service'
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
    return {key,road,start,end,a,b,width,length,dx,dz,at,apron:offset(a,b,width,.267)}
  })
}
export const lanes:Lane[]=[
  ...street('ome','avenue',12.218,'W WC Junction Stop EA E'),
  ...street('look','arcade',6.861,'Junction Gate Look Mint Bend'),
  ...street('itsuka','main',7.572,'Junction Turn Square Mouth Spur WestTurn WExit'),
  ...street('temple','lane',4.2,'Square TempleHead'),
  ...street('plum','service',4.171,'WC Spur'),
  ...street('school','lane',5.853,'Mouth Red Fence Swing Beside School Sun'),
  ...street('parkWest','lane',4.042,'WestTurn Garden'),
  ...street('garden','lane',4.042,'Garden Beside EastWalk EastTurn'),
  ...street('parkNorth','lane',3.448,'Fence EastCut'),
  ...street('temple','lane',4.67,'SouthA SouthB'),
  ...street('temple','paver',4.792,'TempleHead SouthA EastCut EastWalk EastLane'),
  ...street('east','lane',4.118,'EA SouthB EastTurn'),
  ...street('temple','service',3.852,'Sun EastLane'),
  // The mouths of the side lanes, as far as their gates.
  ...street('shelf','lane',4.117,'ShelfWest Look ShelfEast'),
  ...street('plumGate','lane',4.67,'SouthB PlumGate'),
  ...street('hillGate','lane',4.042,'EastTurn HillGate'),
  ...street('gardenGate','lane',4.042,'GardenGate Garden'),
  ...street('lowerGate','service',3.852,'EastLane LowerGate'),
  ...street('sunGate','lane',5.853,'Sun SunGate')
]
/** The same streets outside the gates. Houses face them and they are paved
 * like the others, but no one is led there: no poles, signs or shop doors. */
export const outerLanes:Lane[]=[
  ...street('look','arcade',6.861,'Bend Far'),
  ...street('shelf','lane',4.117,'WN1 WN2 WN3 ShelfWest'),
  ...street('shelf','lane',4.117,'ShelfEast EN1 EN2 EN3'),
  ...street('back','lane',4.231,'WN3 BackW'),
  ...street('back','lane',4.231,'EN1 BackE'),
  ...street('mid','lane',4.231,'WN2 AvenueW'),
  ...street('mid','lane',4.231,'AvenueSW WestSlope WestCross WestYard'),
  ...street('itsuka','main',7.572,'WExit WestSlope WestFar'),
  ...street('outer','lane',4.231,'EN2 AvenueE'),
  ...street('outer','lane',4.231,'AvenueSE SouthC EastYard EastArc Post'),
  ...street('plumGate','lane',4.67,'PlumGate SouthC EastEnd'),
  ...street('hillGate','lane',4.042,'HillGate EastYard EastFar'),
  ...street('gardenGate','lane',4.042,'WestEnd WestCross GardenGate'),
  ...street('lowerGate','lane',3.852,'LowerGate EastArc EastOut'),
  ...street('sunGate','lane',5.853,'SunGate South Bell'),
  ...street('post','lane',4.117,'South Post PostOut')
]
export function fieldSurvey(d:Builder){
  d.land(neighborhood)
  const names:[Marker,string,V2,Rect,number][]=[
    ['ome','新高圆寺 · 青梅街道',[-21.132,1.5],[-49.846,2.873,-27.865,14.253],1.31],
    ['itsuka','五日市街道 · 邮筒',[-32.9,17.31],[-66,-20,10.662,30.475],1.29],
    ['matsu','松之木三丁目',[-34.957,41.186],[-38.163,-27.23,28.119,54.41],1.04],
    ['park','松之木儿童游园',[-46.208,41.187],[-65.4,-38.154,26.713,48.2],1.75],
    ['shuka','秀华高中 · 正门',[-43.489,60.683],[-50.143,-31.628,55.147,65.676],1.623],
    ['lookstreet','高圆寺 LOOK 商店街',[-26.118,-49.334],[-30.81,-21.7,-62.424,-22.657],1.24],
    ['umehill','梅里一丁目',[-13.586,39.27],[-16.996,12.5,19.738,66.4],1.127]
  ]
  for(const a of names)d.mark(...a)
  for(const name of 'WC EA Look Bend Square Mouth Spur WestTurn Beside Garden Red Fence TempleHead SouthA SouthB EastCut EastWalk EastTurn EastLane Sun'.split(' '))d.plan.nodes.push(places[name])
  for(const q of [...lanes,...outerLanes])d.pad(q.road,q.apron)
  for(const [a,b,name]of [['Stop','Gate','路对面的商店街牌楼'],['Mouth','Red','岔路边的红邮筒'],
    ['Fence','School','沿儿童公园到校门'],['Garden','Beside','树篱后通往学校的岔路'],
    ['Bend','Look','看见青梅街道'],['EastWalk','EastLane','沿寺院山墙南行']])d.sight(places[a],places[b],name)
}
