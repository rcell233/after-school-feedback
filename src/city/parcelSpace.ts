import type {V2} from '../engine/math'
import {bounds,shape,middle,offset,lotArea,type LotTurn,type Builder,type Footprint,type Polygon,type Rect} from './blueprint.ts'

const touches=(a:Rect,b:Rect)=>a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2]
const expand=([l,r,n,s]:Rect,t:number):Rect=>[l-t,r+t,n-t,s+t]
function inside([x,z]:V2,p:Polygon){
  let hits=0
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const a=p[i],b=p[j]
    if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hits++
  }
  return hits%2!==0
}
function cuts(a:V2,b:V2,r:Rect){
  let i=0,j=1
  for(const k of [0,1]){
    const d=b[k]-a[k]
    if(Math.abs(d)<1e-7){
      if(a[k]<r[k*2]||a[k]>r[k*2+1])return false
    }else{
      const x=(r[k*2]-a[k])/d,y=(r[k*2+1]-a[k])/d
      i=Math.max(i,Math.min(x,y));j=Math.min(j,Math.max(x,y))
      if(j<i)return false
    }
  }
  return true
}
export function occupied(d:Builder,edge:Polygon,roads:readonly {apron:Polygon}[],aprons:Footprint[]){
  const table=new Map<number,{box:Rect,poly:Polygon,margin:number}[]>()
  function each(q:Rect,fn:(k:number)=>boolean){
    const [l,r,n,s]=q.map(f=>Math.floor(f/10))
    for(let u=l;u<=r;u++)for(let v=n;v<=s;v++)if(fn(u*1024+v))return true
    return false
  }
  function reserve(area:Footprint,margin:number){
    const box=expand(bounds(area),margin),p={box,poly:shape(area),margin}
    each(box,k=>{
      let v=table.get(k)
      if(!v)table.set(k,v=[])
      v.push(p)
      return false
    })
  }
  const available=(r:Rect,turn?:LotTurn)=>{
    const [x,z]=middle(r)
    if(!inside([x,z],edge))return false
    const box=turn?bounds(turn.corners):r
    return !each(box,k=>{
      const group=table.get(k)
      if(!group)return false
      for(const entry of group){
        if(!touches(entry.box,box))continue
        // Pull the reserved outline back into the candidate's basis.
        // The envelope is a spatial index, not a wall or a land parcel.
        const p=turn?entry.poly.map(([a,b]):V2=>[
          x+(a-x)*turn.c-(b-z)*turn.s,z+(a-x)*turn.s+(b-z)*turn.c
        ]):entry.poly
        const expanded=expand(r,entry.margin)
        if(inside([expanded[0],expanded[2]],p))return true
        for(let i=0;i<p.length;i++)if(cuts(p[i],p[(i+1)%p.length],expanded))return true
      }
      return false
    })
  }
  for(const t of d.plan.solids)reserve(t.area,.964)
  for(const t of d.plan.street)if(t.obstacle)reserve(t.obstacle,.622)
  for(const t of d.plan.walls)reserve(offset(t.a,t.b,t.thickness,t.thickness*.31),1.064)
  for(const p of aprons)reserve(p,.386)
  for(const t of d.plan.lots)reserve(lotArea(t),1.185)
  for(const lane of roads)reserve(lane.apron,.143)
  return {available,reserve}
}
