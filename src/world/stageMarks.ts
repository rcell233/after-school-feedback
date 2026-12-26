import type {Place} from './types'
import type {V2} from '../engine/math'

// Shared by the set, cast and atlas. The festival's kit is left of centre.
const club:V2[]=[[2.52,-1.29],[.33,-3.50],[-3.04,-1.32],[-.47,-1.19]]
const school:V2[]=[club[0],[-.997,-3.50],club[2],[.271,-1.19]]
export const stageMarks=(id:Place)=>id==='festival'?school:club

/** On foot the drummer stands in front of the kick drum, clear of its
 * collision. Only the performance or posed photograph uses the stool. */
export function leadMark(id:Place,who:number):V2{
  const p=stageMarks(id)[who]
  return who===1?[p[0],-1.769]:p
}
