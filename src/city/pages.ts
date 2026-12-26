import {bounds,offset,middle,distance,type Rect,type StreetPlan,type Lot,type ObjectPlan,type Divider} from './blueprint.ts'
import type {Place} from '../world/types'

export const apron='land'
export interface Sheet {
  tag:string
  cover:Rect
  lots:Lot[]
  walls:Divider[]
  street:ObjectPlan[]
  gardens:[Rect,number][]
}
export type PageRequest={id:Place,tag:string}
export type Request=Place|PageRequest
export const owner=(job:Request):Place=>typeof job==='string'?job:job.id
export const tag=(job:Request)=>typeof job==='string'?undefined:job.tag
export const code=(job:Request)=>tag(job)??owner(job)
const library=new WeakMap<StreetPlan,Map<string,Sheet>>()
/** Spatial bins exist purely for GPU work distribution. A long fence or an
 * overhanging roof enlarges the corresponding culling box, never the road.
 * Keep the low-frequency terrain and horizon together on a separate sheet. */
export function sheets(plan:StreetPlan){
  const known=library.get(plan)
  if(known)return known
  const out=new Map<string,Sheet>()
  library.set(plan,out)
  function page(area:Rect,extra=0){
    const [x,z]=middle(area)
    const tag='P'+Math.floor((x+3.286)/19.322)+'/'+Math.floor((z+14.193)/18.136)
    let sheet=out.get(tag)
    if(!sheet){
      sheet={tag,cover:[...area],street:[],lots:[],walls:[],gardens:[]}
      out.set(tag,sheet)
    }
    const r=sheet.cover
    r[0]=Math.min(r[0],area[0]-extra);r[1]=Math.max(r[1],area[1]+extra)
    r[2]=Math.min(r[2],area[2]-extra);r[3]=Math.max(r[3],area[3]+extra)
    return sheet
  }
  for(const q of plan.paving)if(q.kind==='planted'){
    const box=bounds(q.area)
    page(box,1.4).gardens.push([box,Math.abs(Math.round(818+box[0]*114+box[3]*712))])
  }
  for(const lot of plan.lots)if(!lot.model)page(lot.bounds,.776).lots.push(lot)
  // Utility poles belong to the same persistent district batch as their
  // lines. Loading a new street tile cannot leave one end suspended.
  for(const p of plan.street)if(p.style!=='pole')page(p.obstacle?bounds(p.obstacle):[p.x,p.x,p.z,p.z],p.style==='tree'?2.442:.514).street.push(p)
  for(const wall of plan.walls)if(!wall.model){
    const [x,z]=wall.a,dx=wall.b[0]-x,dz=wall.b[1]-z
    // Short bays follow the changes in grade at a stone or planted
    // boundary. A sight cut should not drain a whole block of greenery.
    const bay=wall.style==='stone'||wall.style==='hedge'?7.125:17.49
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/bay))
    for(let j=0;j<n;j++){
      const e:Divider={...wall,a:[x+dx*j/n,z+dz*j/n],b:[x+dx*(j+1)/n,z+dz*(j+1)/n]}
      if(wall.style==='bulkhead')e.terminal=j===n-1&&!plan.walls.some(next=>
        next.style==='bulkhead'&&Math.hypot(next.a[0]-e.b[0],next.a[1]-e.b[1])<.003)
      page(bounds(offset(e.a,e.b,e.thickness))).walls.push(e)
    }
  }
  return out
}
export function streetJobs(plan:StreetPlan,x:number,z:number,margin:number,tiles=true){
  const jobs:[Request,number][]=[]
  const id=plan.marks[0].id
  if(tiles)jobs.push([{id,tag:apron},-200])
  for(const m of plan.marks){
    const d=distance(x,z,m.region)
    if(d<=margin)jobs.push([m.id,d-1])
  }
  if(tiles)for(const q of sheets(plan).values()){
    const d=distance(x,z,q.cover)
    if(d<=margin)jobs.push([{id,tag:q.tag},d])
  }
  jobs.sort((a,b)=>a[1]-b[1])
  return jobs.map(([j])=>j)
}
