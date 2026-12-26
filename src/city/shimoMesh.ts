import {BufferGeometry,Float32BufferAttribute,ShapeUtils,Vector2} from 'three'
import type {Kit} from '../engine/geometry'
import type {V2} from '../engine/math'
import {bounds,type Polygon,type Rect} from './blueprint.ts'
import {shimoPlanes,type Plane} from './shimoTerrain.ts'
import {vacantCuts} from './shimoSites.ts'

/** Cut all paving, curbs and road paint against the same surveyed triangles.
 * Covers stay flush on a ridge. There is no oversized plane across an open
 * stair. Subtract the wells once before clipping the material layers. */
export function side(a:V2,b:V2,c:V2){
  return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
}
export function overlaps(a:Rect,b:Rect){
  return !(a[0]>=b[1]||a[1]<=b[0]||a[2]>=b[3]||a[3]<=b[2])
}
function forward(p:Polygon){
  let signed=0
  for(let i=1;i+1<p.length;i++)signed+=side(p[0],p[i],p[i+1])
  return signed>=0?p:[...p].reverse()
}
function half(p:Polygon,a:V2,b:V2,negative=false){
  const out:Polygon=[]
  let l=p[p.length-1],s=side(a,b,l)
  for(const r of p){
    const t=side(a,b,r)
    if(s*t<0){
      const k=s/(s-t)
      out.push([l[0]+k*(r[0]-l[0]),l[1]+k*(r[1]-l[1])])
    }
    if(negative?t<=0:t>=0)out.push(r)
    l=r;s=t
  }
  return out
}
function intersect(p:Polygon,clip:Polygon){
  for(let i=0;p.length>=3&&i<clip.length;i++)p=half(p,clip[i],clip[(i+1)%clip.length])
  return p
}
function minus(p:Polygon,clip:Polygon){
  const result:Polygon[]=[]
  for(let i=0;p.length>=3&&i<clip.length;i++){
    const a=clip[i],b=clip[(i+1)%clip.length]
    const outside=half(p,a,b,true)
    if(outside.length>=3)result.push(outside)
    p=half(p,a,b)
  }
  return result
}
function convex(p:Polygon){
  for(let i=0;i<p.length;i++)if(side(p[i],p[(i+1)%p.length],p[(i+2)%p.length])<-.000001){
    return ShapeUtils.triangulateShape(p.map(([x,z])=>new Vector2(x,z)),[]).map(index=>forward(index.map(k=>p[k])))
  }
  return [p]
}
/** A bed is tiled once. Wider streets have priority over their branches
 * at the same elevation. Cut in district coordinates before terrain
 * triangulation, so all triangles share interpolated heights at a join. */
export interface Course {
  outline:Polygon
  h:number
  c:string
  tile:string
  size:number
  yaw?:number
  priority?:number
  gloss?:number
}
function area(poly:Polygon){
  let n=0
  for(let i=1;i+1<poly.length;i++)n+=side(poly[0],poly[i],poly[i+1])
  return n*.5
}
export function partition(courses:Course[],paint:(poly:Polygon,material:Course)=>void){
  const occupied:{poly:Polygon,box:Rect}[]=[]
  const layers=courses.slice().sort((a,b)=>b.h-a.h||(b.priority??0)-(a.priority??0))
  for(const layer of layers){
    for(const p of convex(forward(layer.outline))){
      const box=bounds(p)
      let pieces=[p]
      for(const other of occupied){
        if(!pieces.length)break
        if(!overlaps(box,other.box))continue
        const fragments:Polygon[]=[]
        for(const piece of pieces){
          if(area(intersect(piece,other.poly))<=1e-8){fragments.push(piece);continue}
          for(const clip of minus(piece,other.poly))if(area(clip)>1e-8)fragments.push(clip)
        }
        pieces=fragments
      }
      for(const piece of pieces)paint(piece,layer)
      occupied.push({poly:p,box})
    }
  }
}
function openGround(planes:readonly Plane[],cutouts:readonly Polygon[]){
  const holes=cutouts.map(q=>({poly:forward(q),extent:bounds(q)}))
  return planes.flatMap(f=>{
    let polygons=[f.poly]
    for(const hole of holes)if(overlaps(f.extent,hole.extent))polygons=polygons.flatMap(p=>minus(p,hole.poly))
    return polygons.map(poly=>({poly,extent:bounds(poly),at:f.at}))
  })
}
type Batch={p:number[],uv:number[],ix:number[],c:string,tile:string,size:number,gloss:number}
export function roadPainter(planes:readonly Plane[]=shimoPlanes,cutouts:readonly Polygon[]=vacantCuts){
  const data=new Map<string,Batch>()
  const ground=openGround(planes,cutouts)
  const bins=new Map<number,Plane[]>()
  const bin=(v:number)=>Math.floor(v/12)
  for(const f of ground){
    const [l,r,n,s]=f.extent
    for(let x=bin(l);x<=bin(r);x++)for(let z=bin(n);z<=bin(s);z++){
      const k=x*512+z
      let cell=bins.get(k)
      if(!cell)bins.set(k,cell=[])
      cell.push(f)
    }
  }
  function emit(f:Plane,poly:Polygon,h:number,c:string,tile:string,size:number,gloss:number,yaw=0){
    if(poly.length<3||area(poly)<1e-8)return
    const key=c+tile+size+','+gloss
    let batch=data.get(key)
    if(!batch)data.set(key,batch={p:[],uv:[],ix:[],c,tile,size,gloss})
    const co=Math.cos(yaw),si=Math.sin(yaw)
    // Apply the same precision as the GPU before accepting the final
    // triangle. Narrow clips at two coincident edges can round to a line.
    let root=-1,previous=-1
    const push=([x,z]:V2)=>{
      batch.p.push(x,f.at(x,z)+h,z)
      batch.uv.push((co*x-si*z)/size,-(si*x+co*z)/size)
      return batch.p.length/3-1
    }
    const [x,z]=poly[0].map(Math.fround)
    for(let i=1;i+1<poly.length;i++){
      const a=poly[i],b=poly[i+1]
      const dx=Math.fround(a[0])-x,dz=Math.fround(a[1])-z
      const ux=Math.fround(b[0])-x,uz=Math.fround(b[1])-z
      if(dx*uz-dz*ux<=1e-7){previous=-1;continue}
      if(root<0)root=push(poly[0])
      if(previous<0)previous=push(a)
      const next=push(b)
      batch.ix.push(root,next,previous)
      previous=next
    }
  }
  function draw(poly:Polygon,q:Course){
    const e=bounds(poly)
    const done=new Set<Plane>()
    for(let x=bin(e[0]);x<=bin(e[1]);x++)for(let z=bin(e[2]);z<=bin(e[3]);z++){
      const cell=bins.get(x*512+z)
      if(!cell)continue
      for(const f of cell){
        if(done.has(f)||!overlaps(e,f.extent))continue
        done.add(f)
        emit(f,intersect(poly,f.poly),q.h,q.c,q.tile,q.size,q.gloss??.152,q.yaw)
      }
    }
  }
  // Gutters, tactile paths and road paint meet at the same height even
  // when their base courses differ. Cut them per elevation, with the
  // topmost paint stroke owning the join. No polygon offsets or gaps.
  const markings=new Map<number,Course[]>()
  function patch(poly:Polygon,h:number,c:string,tile='plain',size=1,gloss=.152,yaw=0){
    let row=markings.get(h)
    if(!row)markings.set(h,row=[])
    row.push({outline:poly,h,c,tile,size,gloss,yaw})
  }
  for(const f of ground)emit(f,f.poly,-.004,'b9afb0','concrete',3.012,.119)
  function upload(b:Kit){
    for(const row of markings.values())partition(row.reverse(),draw)
    markings.clear()
    for(const {p,uv,ix,c,tile,gloss} of data.values()){
      if(!ix.length)continue
      const g=new BufferGeometry()
      g.setAttribute('position',new Float32BufferAttribute(p,3))
      g.setAttribute('uv',new Float32BufferAttribute(uv,2))
      g.setIndex(ix)
      g.computeVertexNormals()
      b.rooted(0,0,0,-1,()=>b.geo(g,[0,0,0],[1,1,1],{c,tile,gloss,noShadow:true}))
      g.dispose()
    }
  }
  function beds(courses:Course[]){
    partition(courses,draw)
  }
  return {patch,beds,upload}
}
export type RoadPainter=ReturnType<typeof roadPainter>
