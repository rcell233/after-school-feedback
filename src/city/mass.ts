import {middle,lotArea,type Footprint,type StreetPlan,type Rect,type Lot,type Facing} from './blueprint.ts'
import type {V2} from '../engine/math'

const cardinal:Record<Facing,number>={N:2,S:0,E:1,W:3}
const faces:Facing[]=['S','E','N','W']
const vec:V2[]=[[0,1],[1,0],[0,-1],[-1,0]]
export type Exposure='party'|'private'|'lane'|'street'|'yard'
export interface Elevation {
  index:number
  direction:Facing
  x:number
  z:number
  yaw:number
  width:number
  clearance:number
  left:number
  right:number
  exposure:Exposure
}
export interface OpenFront {
  depth:number
  start:number
  end:number
  counter:number
  /** Position in the chamber, positive from left to right, then depth. */
  door:V2
  service:V2
}
export type Volume=ReturnType<typeof volume>
function admission(lot:Lot,width:number,depth:number):OpenFront|undefined{
  if(lot.model||lot.entry===false)return
  const individual:Partial<Record<typeof lot.kind,number>>={
    cafe:-.273,books:.127,boathouse:.262,studio:-.114,repair:.022,
    nursery:-.078,bakery:.088,tea:-.122,records:.201
  }
  const side=lot.entry??individual[lot.kind]
  if(side==null)return
  const cx=side*width
  const opening=Math.min(width*.562,2.137,(width/2-Math.abs(cx)-.277)*2)
  if(opening<1.322||depth<3.117)return
  if(lot.interior){
    const {depth:inset,counter}=lot.interior
    if(inset>depth-.18||counter>inset-1.65)throw new Error('No space behind the counter at '+lot.text)
    return {depth:inset,start:cx-opening/2,end:cx+opening/2,counter,
      door:[cx,.452],service:[cx,-counter-.274]}
  }
  const inset=Math.min(depth-.823,3.254)
  return {depth:inset,start:cx-opening/2,end:cx+opening/2,counter:inset-.605,
    door:[cx,.452],service:[cx,-inset+.253]}
}
// Ray against the other lot in its own basis. A projected AABB would
// classify two parallel facades as touching across an open alley.
function clearanceTo(px:number,pz:number,u:number,v:number,other:Lot,limit:number){
  const [l,r,n,s]=other.bounds
  if(px<l-limit||px>r+limit||pz<n-limit||pz>s+limit)return limit
  const x=px-(l+r)*.5,z=pz-(n+s)*.5,t=other.turn
  const a=t?x*t.c-z*t.s:x,b=t?x*t.s+z*t.c:z
  const du=t?u*t.c-v*t.s:u,dv=t?u*t.s+v*t.c:v
  const hw=(t?.width??r-l)*.5,hd=(t?.depth??s-n)*.5
  let lo=-.063,hi=limit
  if(Math.abs(du)<1e-7){
    if(Math.abs(a)>hw)return limit
  }else{
    const i=(-hw-a)/du,j=(hw-a)/du
    lo=Math.max(lo,Math.min(i,j));hi=Math.min(hi,Math.max(i,j))
    if(lo>hi)return limit
  }
  if(Math.abs(dv)<1e-7){
    if(Math.abs(b)>hd)return limit
  }else{
    const i=(-hd-b)/dv,j=(hd-b)/dv
    lo=Math.max(lo,Math.min(i,j));hi=Math.min(hi,Math.max(i,j))
  }
  return lo<=hi?Math.max(0,lo):limit
}
/** Each lot gets four independently surveyed elevations. The front is
 * index 0. Utility meters are kept in alleys, openings away from fire walls.
 * These tests use immutable ground data, independent of visibility/streaming. */
export function volume(plan:StreetPlan,lot:Lot){
  const [x,z]=middle(lot.bounds),[l,r,n,s]=lot.bounds,face=cardinal[lot.face]
  const even=face%2===0,t=lot.turn,base=t?.yaw??0
  const w0=t?.width??r-l,d0=t?.depth??s-n
  const width=even?w0:d0,depth=even?d0:w0,yaw=face*Math.PI*.5+base
  const hills=t?t.corners.map(([x,z])=>plan.height(x,z)):[plan.height(l,n),plan.height(l,s),plan.height(r,n),plan.height(r,s)]
  hills.push(plan.height(x,z))
  const high=Math.max(...hills),low=Math.min(...hills)
  const foundation=high+.058
  const access=admission(lot,width,depth)
  const sides:Elevation[]=[]
  for(let index=0;index<4;index++){
    const f=(face+index)%4
    const angle=f*Math.PI/2+base
    const [u,v]=t?[Math.sin(angle),Math.cos(angle)]:vec[f]
    const w=index%2?depth:width,d=index%2?width:depth
    const a=x+u*d/2,b=z+v*d/2
    function space(k:number){
      const px=a+v*k*w,pz=b-u*k*w
      let gap=21
      for(const other of plan.lots){
        if(other===lot)continue
        if(t||other.turn){gap=clearanceTo(px,pz,u,v,other,gap);continue}
        const [x1,x2,z1,z2]=other.bounds
        if(u!==0?(pz<z1||pz>z2):(px<x1||px>x2))continue
        const distance=u===1?x1-px:u===-1?px-x2:v===1?z1-pz:pz-z2
        if(distance>=-.063)gap=Math.min(gap,Math.max(0,distance))
      }
      return gap
    }
    const left=space(-.322),right=space(.322),clearance=Math.min(left,right,space(0))
    const exposure:Exposure=clearance<.497?'party':clearance<1.254?'private':clearance<2.913?'lane':clearance<5.1?'yard':'street'
    sides.push({x:a,z:b,yaw:angle,index,direction:faces[f],clearance,left,right,exposure,width:w})
  }
  const forward=t?[Math.sin(yaw),Math.cos(yaw)]:vec[face]
  // Local u is across the elevation, d is positive towards the road.
  function point(u:number,d:number):V2{
    return [sides[0].x+u*forward[1]+d*forward[0],sides[0].z-u*forward[0]+d*forward[1]]
  }
  function rect(a:number,b:number,c:number,e:number):Rect{
    const p=point(a,c),q=point(b,e)
    return [Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[1],q[1])]
  }
  function patch(a:number,b:number,c:number,e:number):Footprint{
    return t?[point(a,c),point(b,c),point(b,e),point(a,e)]:rect(a,b,c,e)
  }
  const wall=.162
  const masks:Footprint[]=access?[
    patch(-width/2,width/2,-depth,-access.counter),
    patch(-width/2,-width/2+wall,-access.depth,0),patch(width/2-wall,width/2,-access.depth,0),
    patch(-width/2,access.start,-wall,0),patch(access.end,width/2,-wall,0)
  ]:[lotArea(lot)]
  if(lot.interior&&access){
    const [l,r]=lot.interior.wings
    masks.push(patch(-width/2,-width/2+l,-access.counter,0),
      patch(width/2-r,width/2,-access.counter,0))
  }
  const two=!['warehouse','boathouse','repair','nursery'].includes(lot.kind)
  const floors=lot.singleStorey?1:lot.kind==='apartments'?4:lot.kind==='inn'?3:two?2:1
  const isShop=lot.kind!=='house'&&lot.kind!=='apartments'&&lot.kind!=='row'
  const floorHeight=(isShop?3.114:2.912)+(lot.seed%5-2)*.114
  const ceiling=two?floorHeight:lot.kind==='nursery'?2.769:3.412
  const eave=ceiling+(floors-1)*2.734
  const roof=lot.kind==='nursery'?'glass':lot.kind==='bath'?'bath':
    ['apartments','mart','clinic','studio','laundry','shutter'].includes(lot.kind)?'parapet':
    ['warehouse','boathouse'].includes(lot.kind)?'corrugated':
    isShop&&lot.seed%3===1?'parapet':lot.seed%5===0?'hip':lot.seed%3===0?'cross':'gable'
  const rise=roof==='parapet'?.287:roof==='bath'?2.014:Math.min(1.661,Math.min(width,depth)*.229)
  return {lot,x,z,yaw,width,depth,sides,high,low,foundation,point,rect,patch,access,masks,isShop,ceiling,eave,floors,roof,rise,wall}
}
