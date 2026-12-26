import type {Area,Place} from '../world/types'
import type {V2} from '../engine/math'

/** Metres in the district frame. These footprints describe things on the
 * ground, independently of where the renderer divides the street. */
export type Rect=Area // xmin, xmax, zmin, zmax
export type Polygon=V2[]
export type Footprint=Rect|Polygon
export type Facing='N'|'S'|'E'|'W'
export type PlotKind='house'|'row'|'apartments'|'bakery'|'food'|'records'|'repair'|'studio'|'mart'|'warehouse'|'cafe'|'inn'|'fish'|'books'|'clinic'|'laundry'|'bath'|'nursery'|'tea'|'florist'|'shutter'|'boathouse'
export type Material='parkMesh'|'rail'|'brick'|'hedge'|'fence'|'curb'|'bulkhead'|'bamboo'|'bank'|'screen'|'stone'|'trunk'|'concrete'|'steel'|'steps'|'built'
/** Clockwise yaw in the same convention as the mesh builder. Width and
 * depth are the unturned x and z spans, independent of the entrance side. */
export interface LotTurn {
  yaw:number
  c:number
  s:number
  width:number
  depth:number
  corners:Polygon
}
export interface Lot {
  /** Axis-aligned envelope used for spatial queries only. */
  bounds:Rect
  turn?:LotTurn
  /** A low street frontage such as a detached house or a corner tea shop. */
  singleStorey?:boolean
  face:Facing
  entry?:number|false
  /** Landmark that owns interactions on the accessible sales floor. */
  host?:Place
  /** Fit-out behind this facade, in metres in the local street basis.
   * Wings are total fixture depths including side walls, from left to right. */
  interior?:{depth:number,counter:number,wings:[number,number],clerk:number}
  /** Single external tread. Drop is measured down from the sales floor. */
  tread?:{depth:number,drop:number,halfWidth:number}
  kind:PlotKind
  seed:number
  text?:string
  /** Existing bespoke models can own their own meshes. */
  model?:Place
  pitch?:number
}
export interface Divider {
  a:V2
  b:V2
  style:Material
  thickness:number
  height:number
  /** A run owns its first newel. Only a free end needs a second one. */
  terminal?:boolean
  model?:Place
}
export interface ObjectPlan {
  style:string
  x:number
  z:number
  yaw:number
  size:number
  text?:string
  bed?:LotTurn
  obstacle?:Footprint
}
export interface Pad {
  kind:string
  area:Footprint
  /** Underside relative to the analytic ground. */
  level:number
  color?:string
  pitch?:number
}
export interface Landmark {
  id:Place
  name:string
  /** Control point for the caption, not an arrival or a movement constraint. */
  focus:V2
  /** Approximate AABB of significant scenery in this layer. */
  region:Rect
  weight?:number
}
export interface Composed {
  from:V2
  to:V2
  label:string
}
export interface Conveyor {a:V2,b:V2,width:number}
export interface StreetPlan {
  /** Blend to a view over a sunken crossing, measured continuously in plan. */
  wellView?:(x:number,z:number)=>number
  conveyors?:readonly Conveyor[]
  extent:Rect
  land:Footprint[]
  solids:{kind:string,area:Footprint}[]
  lots:Lot[]
  walls:Divider[]
  marks:Landmark[]
  paving:Pad[]
  street:ObjectPlan[]
  views:Composed[]
  nodes:V2[]
  height:(x:number,z:number)=>number
}
export function rectShape(a:Rect):Polygon{
  return [[a[0],a[2]],[a[1],a[2]],[a[1],a[3]],[a[0],a[3]]]
}
export function shape(f:Footprint):Polygon{return typeof f[0]==='number'?rectShape(f as Rect):f as Polygon}
export function bounds(f:Footprint):Rect{
  if(typeof f[0]==='number')return f as Rect
  const px=(f as Polygon).map(t=>t[0]),pz=(f as Polygon).map(t=>t[1])
  return [Math.min(...px),Math.max(...px),Math.min(...pz),Math.max(...pz)]
}
export function offset([x,z]:V2,[u,v]:V2,w:number,ext=0):Polygon{
  const n=Math.hypot(u-x,v-z)||1,c=(u-x)/n,s=(v-z)/n
  const dx=w*s*.5,dz=-w*c*.5
  return [[x+dx-ext*c,z+dz-ext*s],[u+dx+ext*c,v+dz+ext*s],[u-dx+ext*c,v-dz+ext*s],[x-dx-ext*c,z-dz-ext*s]]
}
export const middle=(f:Rect):V2=>[(f[0]+f[1])/2,(f[2]+f[3])/2]
export function turnLot(r:Rect,yaw:number):LotTurn|undefined{
  if(Math.abs(yaw)<1e-7)return
  const c=Math.cos(yaw),s=Math.sin(yaw),[x,z]=middle(r)
  const width=r[1]-r[0],depth=r[3]-r[2]
  const corners=rectShape(r).map(([a,b]):V2=>[x+(a-x)*c+(b-z)*s,z-(a-x)*s+(b-z)*c])
  return {yaw,c,s,width,depth,corners}
}
export const lotArea=(lot:Lot):Footprint=>lot.turn?.corners??lot.bounds
export function along([x,z]:V2,[u,v]:V2):number{return Math.atan2(z-v,u-x)}
export function distance(x:number,z:number,[a,b,c,d]:Rect):number{
  return Math.hypot(Math.max(a-x,0,x-b),Math.max(c-z,0,z-d))
}
export function builder(extent:Rect,height:StreetPlan['height']=()=>0){
  const plan:StreetPlan={extent,height,land:[],solids:[],lots:[],walls:[],street:[],marks:[],paving:[],nodes:[],views:[]}
  return {
    plan,land:(...parts:Footprint[])=>plan.land.push(...parts),
    mask:(kind:string,...areas:Footprint[])=>{for(const area of areas)plan.solids.push({kind,area})},
    pad:(kind:string,area:Footprint,level=0,color?:string,pitch?:number)=>plan.paving.push({kind,area,level,color,pitch}),
    shop:(kind:PlotKind,face:Facing,seed:number,r:Rect,text?:string,model?:Place,pitch=0):Lot=>{
      const lot={bounds:r,kind,face,seed,text,model,pitch}
      plan.lots.push(lot)
      return lot
    },
    wall:(style:Material,h:number,t:number,a:V2,b:V2,model?:Place)=>plan.walls.push({style,a,b,height:h,thickness:t,model}),
    line:(style:Material,h:number,t:number,...p:V2[])=>{
      for(let i=1;i<p.length;i++)plan.walls.push({style,a:p[i-1],b:p[i],height:h,thickness:t})
    },
    prop:(style:string,x:number,z:number,yaw=0,size=1,text?:string,block?:number|V2|Footprint)=>{
      let obstacle:Footprint|undefined
      if(block!==undefined){
        if(typeof block==='number'||block.length===2){
          const [a,b]=typeof block==='number'?[block,block]:block as V2
          obstacle=[x-a*.5,x+a*.5,z-b*.5,z+b*.5]
        }else obstacle=block as Footprint
      }
      plan.street.push({style,x,z,yaw,size,text,obstacle})
    },
    mark:(id:Place,name:string,focus:V2,region:Rect,weight=1)=>plan.marks.push({id,name,focus,region,weight}),
    sight:(from:V2,to:V2,label:string)=>plan.views.push({from,to,label})
  }
}
export type Builder=ReturnType<typeof builder>
