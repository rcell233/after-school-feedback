import * as T from 'three'

type Slot={
  scene:number
  light:T.Matrix4
  fixed:number[]
  moving:T.Box3
}

const padding=3 // texels beyond the combined old and new shadow
const viewport=new T.Box3(new T.Vector3(-1,-1,-1),new T.Vector3(1,1,1))

/**
 * A room has its own orthographic sun, independent of the walking camera.
 * Keep the static depth already in its target. Include BOTH footprints on
 * each redraw, so a door, sprite or pot cannot leave its old silhouette.
 * The scissor only limits the clear and rasterisation. Never change the
 * light projection, depth range or texel grid used to sample the result.
 */
export class RoomShadows{
  private slots=new WeakMap<T.WebGLRenderTarget,Slot>()
  private bends=new WeakMap<T.BufferGeometry,number>()
  private box=new T.Box3()
  private change=new T.Box3()
  private moving=new T.Box3()
  private crop=new T.Matrix4()
  private fixed:number[]=[]
  reset(){this.slots=new WeakMap()}
  invalidate(target:T.WebGLRenderTarget){this.slots.delete(target)}
  private wind(g:T.BufferGeometry){
    let bend=this.bends.get(g)
    if(bend!==undefined)return bend
    const surface=g.getAttribute('surface')
    bend=0
    if(surface)for(let i=0;i<surface.count;i++)bend=Math.max(bend,Math.abs(surface.getZ(i))*1.55)
    this.bends.set(g,bend)
    return bend
  }
  /** Returns a projection for CPU strip selection, null for a fully
   * unchanged map, or undefined for a full redraw. */
  begin(target:T.WebGLRenderTarget,scene:T.Scene,cam:T.OrthographicCamera,light:T.Matrix4){
    const previous=this.slots.get(target)
    const fixed=this.fixed
    fixed.length=0
    this.moving.makeEmpty()
    let valid=true
    scene.traverseVisible(o=>{
      if(!o.layers.test(cam.layers))return
      if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||Array.isArray(o.material)){
        valid=false;return
      }
      const g=o.geometry as T.BufferGeometry
      o.updateWorldMatrix(true,false)
      const m=o.material
      if(o.name==='Sun depth'||m instanceof T.MeshBasicMaterial&&!m.map&&!m.alphaMap){
        // Baked room architecture and light blockers have no moving
        // vertices. A moved parent, edited batch or visibility change
        // invalidates this target before the next shadow sample.
        const xyz=g.attributes.position
        if(!(xyz instanceof T.BufferAttribute)){valid=false;return}
        fixed.push(o.id,g.id,xyz.version,g.index?.version??0,g.drawRange.start,g.drawRange.count,m.id,m.version,
          +m.visible,...o.matrixWorld.elements)
        return
      }
      if(!(o.name.startsWith('set/')||m.defines?.ACTOR)){valid=false;return}
      // This includes wind, actor atlas changes and joint movement even
      // when the parent has not moved. Kit positions are immutable.
      if(!g.boundingBox)g.computeBoundingBox()
      this.box.copy(g.boundingBox!).applyMatrix4(o.matrixWorld).expandByScalar(this.wind(g))
      this.moving.union(this.box.applyMatrix4(light))
    })
    if(!valid){this.invalidate(target);return}
    const reuse=previous&&previous.scene===scene.id&&previous.light.equals(light)&&
      fixed.length===previous.fixed.length&&fixed.every((n,i)=>n===previous.fixed[i])
    const slot=previous??{scene:scene.id,light:new T.Matrix4(),fixed:[],moving:new T.Box3()}
    this.change.copy(slot.moving).union(this.moving).intersect(viewport)
    slot.scene=scene.id
    slot.light.copy(light)
    slot.moving.copy(this.moving)
    this.fixed=slot.fixed
    slot.fixed=fixed
    if(!previous)this.slots.set(target,slot)
    if(!reuse)return
    if(this.change.isEmpty())return null
    const {min,max}=this.change,w=target.width,h=target.height
    const x=Math.max(0,Math.floor((1+min.x)*w*.5)-padding)
    const y=Math.max(0,Math.floor((1+min.y)*h*.5)-padding)
    const dx=Math.min(w,Math.ceil((1+max.x)*w*.5)+padding)-x
    const dy=Math.min(h,Math.ceil((1+max.y)*h*.5)+padding)-y
    if(!(dx>0&&dy>0)||dx*dy>=w*h*.84)return
    target.scissor.set(x,y,dx,dy)
    target.scissorTest=true
    return this.crop.set(
      w/dx,0,0,(w-2*x-dx)/dx,
      0,h/dy,0,(h-2*y-dy)/dy,
      0,0,1,0,
      0,0,0,1
    ).multiply(cam.projectionMatrix)
  }
  end(target:T.WebGLRenderTarget){
    target.scissorTest=false
    target.scissor.set(0,0,target.width,target.height)
  }
}
