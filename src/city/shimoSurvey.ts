import type {V2,V3} from '../engine/math'
import {offset,type Polygon} from './blueprint.ts'
import {crossingX,platformZ,eveningZ} from './shimoPorts.ts'
import {shimoY} from './shimoTerrain.ts'

/** Walking axes, not teleport destinations. One point per junction, shared
 * by the pavement, ground queries, local directions and atlas. The west
 * slope follows the tracks. The eastern streets sit on the two sides of
 * the viaduct. Dead-end lanes terminate at an actual entrance. */
const points:Record<string,V2>={
  WN:[crossingX,-11.05], X:[crossingX,0], WS:[crossingX,11.88],
  WPN:[-56,-11.05],WPS:[-56,11.88],
  WRN:[-33.8,-11.05],WRS:[-33.8,11.88],
  NW:[-8.8,-11.05],SW:[-8.8,11.88],
  Central:[1.818,platformZ],E:[6.1,platformZ],N:[6.1,-11.05],VinylBack:[-8.8,8.324],S:[6.1,8.324],
  Gate:[8.4,-11.05],Post:[8.4,-19.6],Vintage:[8.4,-25.85],
  Nook:[1.16,-19.6],ParkTurn:[1.16,-25.85],ParkG:[1.16,-30.6],
  Park:[-6,-30.6],NorthBack:[-8.8,-25.85],NorthEdge:[-8.8,-19.6],
  StudioTurn:[20.82,-25.85],StudioCross:[20.82,-18.8],StudioSouth:[20.82,-11.05],
  Mural:[29,-18.8],BendN:[36.1,-18.8],BendS:[36.1,-11.05],
  Cafe:[40.82,-18.8],NE:[57,-18.8],AzumaN:[57,-11.05],
  Azuma:[57,0],Pier:[57,9.62],Upper:[46.8,9.62],Lower:[64,9.62],
  NookE:[64,19],End:[64,32.68],U:[58.156,32.68],C:[46.8,32.68],
  Tea:[27.69,eveningZ],Lane:[19.2,eveningZ],Garden:[6.1,eveningZ],Pocket:[-8.8,eveningZ],Kado:[46.8,eveningZ],
  Disc:[-8.8,19],O:[6.1,19],T:[19.2,19],A:[33.45,19],AM:[40.37,19],Corner:[46.8,19]
}
export const shimoPins:Record<string,V3>=Object.fromEntries(Object.entries(points).map(([k,[x,z]])=>[k,[x,shimoY(x,z),z] as V3]))
export const spot=(id:string):V2=>[shimoPins[id][0],shimoPins[id][2]]
// The tactile strip is offset from the centre of the paving. Follow it
// north through the arch, clear of both the western standard and the shop
// blade. South it leads between the record counter and theatre signs.
export const centralFork:V2=[7.324,platformZ]
export interface Lane{
  key:string
  road:string
  width:number
  start:string
  end:string
  a:V2
  b:V2
  dx:number
  dz:number
  length:number
  at:(distance:number,side?:number)=>V2
  apron:Polygon
}
const lanes:Lane[]=[]
export function street(key:string,width:number,road:string,path:string){
  const ids=path.split(' ')
  for(let i=1;i<ids.length;i++){
    const start=ids[i-1],end=ids[i],a=spot(start),b=spot(end)
    if(a[0]!==b[0]&&a[1]!==b[1])throw Error('Non-orthogonal street: '+key)
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length
    const at=(s:number,v=0):V2=>[a[0]+s*dx-v*dz,a[1]+s*dz+v*dx]
    lanes.push({key,road,width,start,end,a,b,dx,dz,length,at,apron:offset(a,b,width,Math.min(.82,width*.15))})
  }
}
street('west-north',4.1,'lane','WN WPN WRN NW N Gate')
street('west-x',4.4,'crossing','WN X WS')
street('west-south',4.1,'lane','WS WPS WRS SW')
street('back-of-shop',2.274,'lane','VinylBack S')
street('central',4.2,'station','Central E')
street('central-promenade',5.03,'paved','N E S O Garden')
// The western part is a shop apron inside a larger pedestrian square.
// Join the wide theatre paving at O without running a drain under the door.
street('record-apron',2.34,'paved','Disc O')
street('record-row',4.46,'paved','O T A')
street('theatre',4.28,'lane','A AM Corner')
street('backstage',4.42,'lane','Upper Corner C Kado')
street('evening',4.44,'paved','Pocket Garden Lane Tea Kado')
street('club',4.44,'paved','C U End')
street('theatre-passage',3.38,'walk','T Lane')
street('pocket',3.96,'lane','VinylBack SW Disc Pocket')
street('ichiban',4.65,'paved','Gate Post Vintage')
street('park',3.34,'lane','NorthBack NorthEdge NW')
street('nursery',3.69,'lane','NorthEdge Nook Post')
street('vintage',3.48,'lane','NorthBack ParkTurn Vintage StudioTurn')
street('park-gate',3.8,'walk','Park ParkG')
street('tree',3.49,'walk','ParkG ParkTurn Nook')
street('east-gate',4.12,'lane','Gate StudioSouth BendS AzumaN')
street('studio',3.68,'lane','StudioTurn StudioCross StudioSouth')
street('mural',3.96,'lane','StudioCross Mural BendN Cafe NE')
street('post',3.71,'lane','BendN BendS')
street('azuma',6.18,'asphalt','NE AzumaN Azuma Pier')
street('east-side',3.83,'lane','Upper Pier Lower')
street('return',4.1,'lane','Lower NookE End')
export const shimoStreets:readonly Lane[]=lanes
