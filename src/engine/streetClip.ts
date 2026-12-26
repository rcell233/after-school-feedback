import * as T from 'three'
import {indexBuffer} from './surfaceIndex.ts'

/** A merged street can contain both the sliver visible through a window and
 * a kilometre of distant scenery. Bound short consecutive strips of triangles
 * in mesh space. Preserve their source order, shared attributes and material.
 * Shadow and colour cameras get separate lists so the house never loses a
 * shadow cast by an unseen neighbour. */
type Strip={bounds:T.Box3,start:number,end:number,visible:boolean}
const stride=3*64,large=3*1024
// Keep a small strip outside each view plane. Within this margin the
// previous selection remains conservative, even after a turn. For every
// point in a sphere, the change in signed distance to a plane is bounded
// above by its change at the centre plus radius * |change in normal|.
const guard=.26
function containsView(prev:T.Frustum,f:T.Frustum,ball:T.Sphere,wind:number){
  const v=ball.center,r=ball.radius+wind
  for(let i=0;i<6;i++){
    const p=prev.planes[i],q=f.planes[i]
    const x=q.normal.x-p.normal.x,y=q.normal.y-p.normal.y,z=q.normal.z-p.normal.z
    const budget=guard-(v.x*x+v.y*y+v.z*z+q.constant-p.constant)
    if(budget<=0||budget*budget<r*r*(x*x+y*y+z*z))return false
  }
  return true
}
// Wind is a world-space displacement applied after modelMatrix. A
// shrunken parent can enlarge it in mesh space, so leave these props
// (and instanced geometry) with Three's ordinary object culling.
function scaledDown(o:T.Object3D){
  for(let q:T.Object3D|null=o;q;q=q.parent){
    const v=q.scale
    if(Math.min(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))<1)return true
  }
  return false
}
class Strips{
  private items:Strip[]=[]
  private view?:T.BufferGeometry
  private version=-1
  private count=0
  private wind=0
  private previous?:T.Frustum
  private selected:T.BufferGeometry|null=null
  private readonly source:T.BufferGeometry
  constructor(source:T.BufferGeometry){this.source=source}
  private rebuild(source:T.BufferGeometry,length:number){
    this.version=source.index!.version
    this.count=length
    this.wind=0
    let next=0
    const idx=source.index!.array,xyz=source.attributes.position.array
    const material=source.attributes.surface?.array
    for(let start=0;start<length;start+=stride){
      const end=Math.min(start+stride,length)
      const item=this.items[next]??={start,end,bounds:new T.Box3(),visible:true}
      const bounds=item.bounds.makeEmpty()
      item.end=end
      next++
      const {min,max}=bounds
      let wind=0
      for(let i=start;i<end;i++){
        const j=idx[i]*3,x=xyz[j],y=xyz[j+1],z=xyz[j+2]
        min.x=Math.min(min.x,x);min.y=Math.min(min.y,y);min.z=Math.min(min.z,z)
        max.x=Math.max(max.x,x);max.y=Math.max(max.y,y);max.z=Math.max(max.z,z)
        if(material)wind=Math.max(wind,Math.abs(material[j+2]))
      }
      // The vertex shader bends leaves, laundry and paper signs.
      this.wind=Math.max(this.wind,wind*1.55)
      bounds.expandByScalar(.055+1.55*wind)
    }
    this.items.length=next
  }
  select(f:T.Frustum,receivers?:T.Frustum){
    const src=this.source.index!
    const count=Math.min(src.count,this.source.drawRange.count)
    let length=0,dirty=this.version!==src.version||this.count!==count
    // SurfaceIndex can replace the active triangles without replacing the
    // BufferGeometry. Do not reuse bounds or the packed list across versions.
    if(dirty)this.rebuild(this.source,count)
    const sphere=this.source.boundingSphere
    if(!receivers&&sphere&&count>=large){
      if(!dirty&&this.previous&&containsView(this.previous,f,sphere,this.wind))return this.selected
      this.previous??=new T.Frustum()
      this.previous.copy(f)
      // The frustum is a scratch value rebuilt for each mesh.
      for(const plane of f.planes)plane.constant+=guard
    }else this.previous=undefined
    for(const item of this.items){
      const visible=f.intersectsBox(item.bounds)&&(!receivers||receivers.intersectsBox(item.bounds))
      if(visible!==item.visible)dirty=true
      item.visible=visible
      if(visible)length+=item.end-item.start
    }
    if(length===0)return this.selected=null
    if(length===count)return this.selected=this.source
    const view=this.view??=indexBuffer(this.source)
    if(dirty){
      const idx=view.index!
      let out=0
      for(const {visible,start,end} of this.items){
        if(!visible)continue
        idx.array.set(src.array.subarray(start,end),out)
        out+=end-start
      }
      idx.clearUpdateRanges()
      idx.addUpdateRange(0,length)
      idx.needsUpdate=true
      view.setDrawRange(0,length)
    }
    return this.selected=view
  }
}

export class StreetClip{
  private lists=new WeakMap<T.Mesh,WeakMap<T.BufferGeometry,Strips>>()
  private restore=new Map<T.Mesh,T.BufferGeometry>()
  private eye=new T.Matrix4()
  private local=new T.Matrix4()
  private volume=new T.Frustum()
  private reach=new T.Frustum()
  private meshReach=new T.Frustum()
  private inverse=new T.Matrix4()
  private normal=new T.Matrix3()
  private limit=false
  /** Caster P can only affect a visible point if every view plane has
   * nonnegative distance somewhere along P - t * sun. Relax planes whose
   * distance grows along that ray, allowing the whole path to the lowest
   * receiving surface and extra space for the shadow filter. */
  receivers(camera:T.Camera,sun:T.Vector3,floor:number){
    this.limit=sun.y>.03
    if(!this.limit)return
    this.eye.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    this.reach.setFromProjectionMatrix(this.eye)
    for(const plane of this.reach.planes){
      const slope=Math.max(0,-plane.normal.dot(sun)/sun.y)
      plane.normal.y+=slope
      plane.constant+=.39-slope*floor
      if(plane.normal.lengthSq()<1e-10){this.limit=false;return}
      plane.normalize()
    }
  }
  collect(scene:T.Scene,camera:T.Camera,throughWindow=this.limit,projection=camera.projectionMatrix){
    const minimum=throughWindow?stride:large
    this.eye.multiplyMatrices(projection,camera.matrixWorldInverse)
    scene.traverseVisible(o=>{
      if(!(o instanceof T.Mesh)||o.children.length||!o.layers.test(camera.layers)||
         !(o.name==='Sun depth'||o.name.startsWith('set/')))return
      const src=o.geometry as T.BufferGeometry
      if(!src.index||src.index.count<minimum||src.drawRange.start||src.groups.length||o instanceof T.InstancedMesh||scaledDown(o))return
      o.updateWorldMatrix(true,false)
      this.local.multiplyMatrices(this.eye,o.matrixWorld)
      this.volume.setFromProjectionMatrix(this.local)
      // Instances may share an index buffer but not a local frustum.
      let list=this.lists.get(o)
      if(!list)this.lists.set(o,list=new WeakMap())
      let strips=list.get(src)
      if(!strips)list.set(src,strips=new Strips(src))
      if(this.limit){
        this.inverse.copy(o.matrixWorld).invert()
        this.normal.getNormalMatrix(this.inverse)
        this.meshReach.copy(this.reach)
        for(const p of this.meshReach.planes)p.applyMatrix4(this.inverse,this.normal)
      }
      const view=strips.select(this.volume,this.limit?this.meshReach:undefined)
      if(view===src)return
      this.restore.set(o,src)
      if(view)o.geometry=view
      else o.visible=false
    })
  }
  reset(){
    for(const [mesh,geometry] of this.restore){
      mesh.visible=true
      mesh.geometry=geometry
    }
    this.restore.clear()
    this.limit=false
  }
}
