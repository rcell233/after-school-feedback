import type {World} from './world'
import {smoothstep as curve,type V2} from '../engine/math'
import {coastTown,canalLeft,boatSpit,shoreY} from '../city/hakkei'
import {islandTown,beach,bridgeZ,islandZ,fan,pier,westQuay,bankEast,bankWest} from '../city/enoshimaSite'

// Shore sounds follow exposed edges in district coordinates. Land polygons
// also include backs of buildings and arbitrary map edges, which are silent.
const quay:V2[]=[[-56.931,-52.12],[-56.931,-61.17],[-51.236,-61.17],
  [-51.236,shoreY],[canalLeft,shoreY],[canalLeft,-19.237]]
const lock:V2[]=[[canalLeft,-19.237],[canalLeft,38.55]]
const yard:V2[]=[...boatSpit,boatSpit[0]]
const sand=beach.slice(1,-1)
const causeway:V2[]=[fan.at(-2)!,fan.at(-1)!,fan[0],fan[1]]
const port=[...pier.slice(-3),...pier.slice(0,10)]
const seaWall=westQuay.slice(2)

function distance(x:number,z:number,edge:V2[]){
  let d=Infinity
  for(let j=1;j<edge.length;j++){
    const [a,b]=edge[j-1],dx=edge[j][0]-a,dz=edge[j][1]-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    d=Math.min(d,(x-a-t*dx)**2+(z-b-t*dz)**2)
  }
  return Math.sqrt(d)
}

// A soft, filtered wash is audible beyond the promenade. Leave the last
// metres almost level so stopping or turning by the rail doesn't pump.
function wash(metres:number,reach:number){
  const t=1-curve(metres,1.6,reach)
  return t*(.44+.56*t)
}

export function bayLevel(x:number,z:number){
  const sea=wash(distance(x,z,quay),34)
  const canal=.36*wash(Math.min(distance(x,z,lock),distance(x,z,yard)),16)
  return Math.max(sea,canal)
}

export function islandLevel(x:number,y:number,z:number){
  const beachLevel=wash(Math.min(distance(x,z,sand),distance(x,z,causeway),distance(x,z,seaWall)),41)
  // Open water runs all the way along the bridge. Its piers are not a
  // second coast. Dampen the wash below the road and up on the hill.
  const crossing=curve(bridgeZ-z,-12,1)*(1-curve(islandZ-z,0,13))
  const bank=.34*wash(Math.max(0,Math.abs(x-(bankEast+bankWest)*.5)-(bankWest-bankEast)*.5),16)
    *(1-curve(z,0,24))
  const harbour=wash(Math.hypot(distance(x,z,port),Math.max(0,y)),43)
  const outside=.24+.76*curve(y,-2.64,-1.16)
  return Math.max(beachLevel,crossing,bank,harbour)*outside
}

/** Undefined means no coastal audio in this location. Zero is inland
 * within a coastal district, where the loop should already be warm. */
export function shoreAt(w:World,x:number,z:number){
  const plan=w.city?.plan
  if(plan===coastTown)return bayLevel(x,z)
  if(plan===islandTown)return islandLevel(x,w.player.ground+w.frame.y,z)
}
