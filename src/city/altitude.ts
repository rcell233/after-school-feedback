import type {StreetPlan} from './blueprint'
import type {Place} from '../world/types'
// The first mark is stable for a whole plan and its backing sheets. These
// baselines are for atmospheric perspective only, never for foot positions.
export function riseAboveRoofs(plan:StreetPlan|undefined,h:number){
  const id=plan?.marks[0].id
  return h-(id==='street'||id==='station'||id==='shimoeast'?5.32:0)
}
const skyViews=new Set<Place>(['room','closet','living','genkan','upstairs','upperhall','skywalk','kk50','platform','westmb','eastin','jc03','ochagate','oe16','candle','umeone','foyer','fair','lachicsteps','lachic','kaomise','guitars','guitars2','kurosawa','bar','steps'])
export const needsExteriors=(id:Place)=>skyViews.has(id)
