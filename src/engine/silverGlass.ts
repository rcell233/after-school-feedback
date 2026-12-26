import * as T from 'three'
import type {World} from '../world/world'

// A returned wall may be hidden to the main eye and still be directly
// opposite the glass. It never needs a second copy of the geometry.
const reflected=4
export function insideGlass(group:T.Group){
  group.traverse(o=>{if(o.layers.isEnabled(0))o.layers.enable(reflected)})
}

/** A small, opaque silver backing in the same surface group as its frame.
 * Use the four real edges of the pane as an asymmetric camera frustum.
 * Only light from within this narrow opening is needed by the mirror. */
export function silverGlass(w:World,x:number,y:number,z:number,width:number,height:number,visible:()=>boolean,door?:string){
  const b=w.kit
  b.face(x,y,z,width,height,{tile:'silver',c:'ffffff',noShadow:true})
  const vector=(u:number,v:number,d:number)=>new T.Vector3(...b.point(x+u,y+v,z+d))
  const centre=vector(0,0,0)
  const normal=vector(0,0,1).sub(centre).normalize()
  const up=vector(0,1,0).sub(centre).normalize()
  const right=vector(-1,0,0).sub(centre).normalize()
  const pane=new T.Sphere(centre,.5*Math.hypot(width,height))
  const view=new T.Frustum(),m=new T.Matrix4()
  const camera=new T.PerspectiveCamera(),relative=new T.Vector3()
  const adjacent=new T.PerspectiveCamera(),vertical=new T.Vector3(0,1,0)
  camera.layers.enable(reflected)
  camera.up.copy(up)
  camera.lookAt(normal)
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:true})
  w.beforeDraw.push((r,cam)=>{
    if(!visible()||w.visibleMix<.002)return
    const depth=relative.subVectors(cam.position,centre).dot(normal)
    if(depth<.08||!view.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsSphere(pane))return
    const h=[156,244,348][w.light.quality]
    target.setSize(Math.ceil(h*width/height),h)
    const material=w.light.material('silver')
    camera.position.copy(cam.position).addScaledVector(normal,-2*depth)
    camera.updateMatrixWorld()
    const near=depth+.029,far=near+15,scale=near/depth
    const cx=-relative.dot(right),cy=-relative.dot(up)
    camera.near=near;camera.far=far
    camera.projectionMatrix.makePerspective((cx-width*.5)*scale,(cx+width*.5)*scale,
      (cy+height*.5)*scale,(cy-height*.5)*scale,near,far)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    const targetYaw=Math.atan2(-normal.x,-normal.z)
    const cast=w.actors.filter(a=>a.root.visible)
    const save=cast.map(a=>({yaw:a.root.rotation.y,uv:a.body.material.uniforms.region.value.clone()}))
    const previous=r.getRenderTarget(),light=w.light.common
    const oldMist=light.mist.value.clone()
    const background=r.getClearColor(new T.Color()),alpha=r.getClearAlpha()
    const wasVisible=material.visible,oldPass=light.surfacePass.value,clear=r.autoClear
    try{
      material.visible=false
      light.surfacePass.value=-1
      light.mist.value.set(near+4.1,near+11.7)
      // A billboard faces the virtual eye, keeping the exact step, gaze
      // and instrument pose from this frame. Restore before the main pass.
      for(const [i,a] of cast.entries()){
        const yaw=Math.atan2(camera.position.x-a.pos.x,camera.position.z-a.pos.z)
        const angle=depth<.12?targetYaw:yaw
        a.root.rotation.y=angle
        a.reflection(a.body.material.uniforms.region.value,(a.dir+Math.round(4*(save[i].yaw-angle)/Math.PI)%8+8)%8)
      }
      r.setClearColor(w.mode==='night'?0x443960:0xa59aa1,1)
      r.setRenderTarget(target)
      r.render(w.scene,camera)
      const other=door&&w.exits.find(e=>e.id===door)?.mate.world
      if(other&&other.visibleMix>.995){
        // Render the real sliding leaf and its jambs from the landing,
        // using the same virtual eye in the adjoining room's basis.
        adjacent.copy(camera)
        adjacent.position.set(...w.frame.point(other.frame,...camera.position.toArray()))
        adjacent.rotateOnWorldAxis(vertical,w.frame.angle-other.frame.angle)
        adjacent.updateMatrixWorld()
        const pass=other.light.common.surfacePass,prior=pass.value
        pass.value=-1;r.autoClear=false
        try{r.render(other.scene,adjacent)}finally{pass.value=prior}
      }
    }finally{
      light.mist.value.copy(oldMist)
      light.surfacePass.value=oldPass;r.autoClear=clear
      cast.forEach((a,i)=>{
        a.root.rotation.y=save[i].yaw
        a.body.material.uniforms.region.value.copy(save[i].uv)
        a.root.updateMatrixWorld(true)
      })
      r.setRenderTarget(previous)
      r.setClearColor(background,alpha)
      material.visible=wasVisible
      material.uniforms.tex.value=target.texture
    }
  })
  w.clean.push(()=>target.dispose())
}
