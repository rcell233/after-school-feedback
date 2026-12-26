import {volume} from './mass.ts'
import {lotArea,bounds,offset,shape,type StreetPlan,type Polygon,type Rect,type Footprint} from './blueprint.ts'
import {respectsFlow} from './conveyor.ts'
import type {V2} from '../engine/math'
import type {Place} from '../world/types'

export const radius=.182
type Matter={area:Footprint,box:Rect,polygon?:Polygon,label:string,pad:number}
type Floor=Matter&{y:number,host?:Place}
const cellSize=4
const fringe=.163
const index=(x:number,z:number)=>Math.floor(x/cellSize)*8192+Math.floor(z/cellSize)

function item(label:string,area:Footprint,pad=0):Matter{
  return {label,area,box:bounds(area),polygon:typeof area[0]==='number'?undefined:area as Polygon,pad}
}
function projection(x:number,z:number,a:number,b:number,dx:number,dz:number){
  return Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
}
function squaredDistance(x:number,z:number,[a,b]:V2,[c,d]:V2){
  const dx=c-a,dz=d-b,m=projection(x,z,a,b,dx,dz)
  const u=x-a-dx*m,v=z-b-dz*m
  return u*u+v*v
}
/** The moving foot is a disc, including at acute fence corners. The exterior
 * shoreline is a union, so its internal polygon seams do not form walls. */
export function contains(q:Matter,x:number,z:number,margin=0){
  const b=q.box,p=q.pad+margin
  if(x<b[0]-p||x>b[1]+p||z<b[2]-p||z>b[3]+p)return false
  const v=q.polygon
  if(!v){
    if(!p)return true
    const dx=Math.max(b[0]-x,0,x-b[1]),dz=Math.max(b[2]-z,0,z-b[3])
    return dx*dx+dz*dz<=p*p
  }
  let inside=false
  for(let i=0,j=v.length-1;i<v.length;j=i++){
    const a=v[i],b=v[j]
    if(p&&squaredDistance(x,z,a,b)<=p*p)return true
    if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside
  }
  return inside
}
// Segment against the round end of each inflated edge. Testing the
// destination alone misses grazing strides between two free endpoints.
function clipsVertex(q:Matter,x:number,z:number,a:number,b:number){
  const [l,r,t,d]=q.box,pad=q.pad
  if(Math.max(a,x)<l-pad||Math.min(a,x)>r+pad||Math.max(b,z)<t-pad||Math.min(b,z)>d+pad)return false
  const dx=a-x,dz=b-z,length2=dx*dx+dz*dz,poly=q.polygon
  for(let i=0;i<(poly?poly.length:4);i++){
    const u=(poly?poly[i][0]:i&1?l:r)-x,v=(poly?poly[i][1]:i&2?t:d)-z
    const at=u*dx+v*dz,side=u*dz-v*dx
    if(at>0&&at<length2&&side*side<=pad*pad*length2)return true
  }
  return false
}
export type Extra={box:Rect,label:string}
const empty:Matter[]=[]
/** One immutable collision field per urban district, available even when
 * every mesh in the destination street has been unloaded. */
export class Ground {
  readonly land:Matter[]
  readonly things:Matter[]=[]
  private floors:Floor[]=[]
  readonly counters:ReturnType<typeof volume>[]=[]
  private buckets=new Map<number,Matter[]>()
  private groundCells=new Map<number,Matter[]>()
  private shore=new Map<number,Matter[]>()
  private floorBins=new Map<number,Floor[]>()
  private paving?:Matter[]
  readonly sites=new Set<Place>()
  readonly plan:StreetPlan
  readonly height:StreetPlan['height']
  constructor(plan:StreetPlan){
    this.plan=plan
    this.height=(x,z)=>{
      const floors=this.floorBins.get(index(x,z))
      if(floors)for(let i=0;i<floors.length;i++){
        const b=floors[i].box
        if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&(!floors[i].polygon||contains(floors[i],x,z)))return floors[i].y
      }
      return plan.height(x,z)
    }
    for(const m of plan.marks)this.sites.add(m.id)
    this.land=plan.land.map(f=>item('land',f))
    for(const q of this.land){
      this.partition(this.groundCells,q)
      const path=shape(q.area)
      for(let i=0;i<path.length;i++){
        const a=path[i],b=path[(i+1)%path.length]
        const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/6))
        const p=(j:number):V2=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]
        for(let j=0;j<n;j++)this.partition(this.shore,item('shore',[p(j),p(j+1)],.159))
      }
    }
    for(const o of plan.solids)this.add(o.kind,o.area)
    for(const lot of plan.lots){
      const v=volume(plan,lot)
      for(const shape of v.masks)this.add(lot.text??lot.kind,shape)
      if(v.access){
        const y=v.high+.047
        this.floors.push({...item(lot.kind,lotArea(lot)),y,host:lot.host})
        if(lot.tread){
          const {halfWidth:w,depth,drop}=lot.tread,x=v.access.door[0]
          this.floors.push({...item('stone step',v.patch(x-w,x+w,-.009,depth)),y:y-drop})
        }
        this.counters.push(v)
      }
    }
    for(const e of plan.walls)this.add(e.style,offset(e.a,e.b,e.thickness,e.thickness*.284))
    for(const p of plan.street)if(p.obstacle)this.add(p.style,p.obstacle)
    for(const f of this.floors){
      const [a,b,c,d]=f.box
      for(let i=Math.floor(a/cellSize);i<=Math.floor(b/cellSize);i++)for(let j=Math.floor(c/cellSize);j<=Math.floor(d/cellSize);j++){
        const k=i*8192+j
        if(!this.floorBins.has(k))this.floorBins.set(k,[])
        this.floorBins.get(k)!.push(f)
      }
    }
  }
  private partition(table:Map<number,Matter[]>,q:Matter){
    const [a,b,c,d]=q.box,p=q.pad+(q.pad?fringe:0)
    for(let i=Math.floor((a-p)/cellSize);i<=Math.floor((b+p)/cellSize);i++){
      for(let j=Math.floor((c-p)/cellSize);j<=Math.floor((d+p)/cellSize);j++){
        const key=i*8192+j
        let group=table.get(key)
        if(!group)table.set(key,group=[])
        group.push(q)
      }
    }
  }
  private add(label:string,area:Footprint,pad=radius){
    const q=item(label,area,pad)
    this.things.push(q)
    this.partition(this.buckets,q)
  }
  /** A pair of points of interest can have a small gap between their
   * action radii. Crossing it should not switch to a nearby street. */
  shopAt(x:number,z:number){
    const floors=this.floorBins.get(index(x,z))
    if(floors)for(const f of floors)if(f.host&&contains(f,x,z))return f.host
  }
  /** Use the same footprint as the pavement drawn in this district.
   * Queried at foot contact only. The newest matching overlay sits on top. */
  footing(x:number,z:number){
    const floors=this.floorBins.get(index(x,z))
    if(floors)for(const q of floors)if(contains(q,x,z))return q.label==='stone step'?'stone':'shop'
    this.paving??=this.plan.paving.map(q=>item(q.kind,q.area)).reverse()
    for(const q of this.paving)if(contains(q,x,z))return q.label
    return 'street'
  }
  onLand(x:number,z:number,k=index(x,z)){
    const bucket=this.groundCells.get(k)??empty
    for(let i=0;i<bucket.length;i++)if(contains(bucket[i],x,z))return true
    return false
  }
  reason(x:number,z:number):string|undefined{
    const k=index(x,z)
    if(!this.onLand(x,z,k))return 'shore or boundary'
    const bucket=this.buckets.get(k)??empty
    for(let i=0;i<bucket.length;i++)if(contains(bucket[i],x,z))return bucket[i].label
  }
  walkable(x:number,z:number){return this.reason(x,z)===undefined}
  // A 6 mm safety margin on path nodes covers the sagitta between two
  // 8 cm probes around an 18 cm round post. A click or a starting position
  // pressed against a wall is still legal, including on the end segments.
  navigable(x:number,z:number,margin=.006){
    const k=index(x,z)
    if(!this.onLand(x,z,k))return false
    // Walking and navigation fit in the pre-indexed fringe. A bench,
    // garden bed or door approach may span several cells. A centre-cell
    // query used to miss the nearest wall when it was across a page edge.
    if(margin>fringe){
      const r=margin-fringe
      const l=Math.floor((x-r)/cellSize),h=Math.floor((x+r)/cellSize)
      const n=Math.floor((z-r)/cellSize),s=Math.floor((z+r)/cellSize)
      for(let i=l;i<=h;i++)for(let j=n;j<=s;j++){
        const list=this.buckets.get(i*8192+j)??empty
        for(let a=0;a<list.length;a++)if(contains(list[a],x,z,margin))return false
      }
      return true
    }
    const bucket=this.buckets.get(k)??empty
    for(let i=0;i<bucket.length;i++)if(contains(bucket[i],x,z,margin))return false
    return true
  }
  /** Half the longest A* edge is .151 m. If an edge crosses a wall, a
   * shoreline or a convex post, at least one endpoint has to be this close.
   * Centre-line tests remain exact in these bands, including at section seams. */
  nearEdge(x:number,z:number){
    const k=index(x,z)
    const walls=this.buckets.get(k)??empty
    for(let i=0;i<walls.length;i++)if(contains(walls[i],x,z,.157))return true
    const shores=this.shore.get(k)??empty
    for(let i=0;i<shores.length;i++)if(contains(shores[i],x,z))return true
    return false
  }
  step(a:number,b:number,x:number,z:number){
    return this.walkable(x,z)&&Math.abs(this.height(x,z)-this.height(a,b))<.234
  }
  /** Project a blocked stride onto the contact plane of the padded
   * footprint. Work in district metres, independent of the active camera
   * and parcel rotation. Keep any gap we can close along the normal. */
  slide(x:number,z:number,u:number,v:number):V2|undefined{
    const dx=u-x,dz=v-z,length=Math.hypot(dx,dz)
    if(!length||!this.onLand(u,v))return
    const bucket=this.buckets.get(index(u,v))??empty
    for(const q of bucket){
      if(!contains(q,u,v)&&!clipsVertex(q,x,z,u,v))continue
      const [l,r,t,b]=q.box,poly=q.polygon
      let nx=x-Math.max(l,Math.min(r,x)),nz=z-Math.max(t,Math.min(b,z))
      if(poly){
        let best=Infinity
        for(let i=0,j=poly.length-1;i<poly.length;j=i++){
          const [a,c]=poly[j],ex=poly[i][0]-a,ez=poly[i][1]-c
          const m=projection(x,z,a,c,ex,ez)
          const h=x-a-ex*m,k=z-c-ez*m,d=h*h+k*k
          if(d<best){best=d;nx=h;nz=k}
        }
      }
      const distance=Math.hypot(nx,nz)
      if(distance<q.pad||!distance)continue
      nx/=distance;nz/=distance
      const inward=-nx*dx-nz*dz,free=Math.max(0,distance-q.pad-.00015)
      // No bias to one side when walking straight into a wall.
      if(inward<=free||Math.abs(dx*nz-dz*nx)<.038*length)continue
      const a=u+(inward-free)*nx,c=v+(inward-free)*nz
      if(this.clear(x,z,a,c))return [a,c]
    }
  }
  /** Both ends of a short step are clear and the step is shorter than the
   * foot radius. A straight wall cannot be crossed between those probes.
   * A rounded corner CAN be grazed, even on the first or last millimetre.
   * Test its vertex against the segment, also for rotated lots and fences. */
  clipsCorner(x:number,z:number,a:number,b:number){
    const bucket=this.buckets.get(index(x,z))??empty
    for(const q of bucket)if(clipsVertex(q,x,z,a,b))return true
    return false
  }
  clear(x:number,z:number,u:number,v:number){
    if(this.plan.conveyors&&!respectsFlow(this.plan.conveyors,x,z,u,v))return false
    const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.078))
    const dx=(u-x)/n,dz=(v-z)/n
    let h=this.height(x,z),near=!this.navigable(x,z)
    if(near&&!this.walkable(x,z))return false
    for(let i=1;i<=n;i++){
      const a=i===n?u:x+i*dx,b=i===n?v:z+i*dz,y=this.height(a,b)
      if(Math.abs(y-h)>.233)return false
      const next=!this.navigable(a,b)
      if(next&&!this.walkable(a,b))return false
      if((near||next)&&this.clipsCorner(a-dx,b-dz,a,b))return false
      near=next
      h=y
    }
    return true
  }
  snapshot(){
    const {height,...plan}=this.plan
    return {plan,radius,obstacles:this.things.map(q=>[q.label,q.area,q.pad])}
  }
}

const surveys=new WeakMap<StreetPlan,Ground>()
export function survey(plan?:StreetPlan){
  if(!plan)return
  let field=surveys.get(plan)
  if(!field)surveys.set(plan,field=new Ground(plan))
  return field
}
