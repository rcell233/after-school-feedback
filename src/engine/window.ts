import * as T from 'three'
import type {World} from '../world/world'

/** An oblique reflection for a shop window along +X. The pane is transparent
 * so flower stands and the lighted counter remain behind the street image. */
export function windowGlass(w:World,x:number,cy:number,cz:number,height:number,length:number,visibility=()=>1,backing?:T.Group){
  const mirror=new T.PerspectiveCamera()
  const viewPlane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4()
  const mvp=new T.Matrix4(),resolution=new T.Vector2(),dir=new T.Vector3(),up=new T.Vector3()
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType})
  const uniforms={modelToMirror:{value:mvp},shine:{value:target.texture},opacity:{value:.61},
    grain:{value:w.assets.get('grain')},fog:{value:new T.Color('#d9f0fe')}}
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.FrontSide,
    vertexShader:`
      uniform mat4 modelToMirror;
      varying vec4 M;
      varying vec3 D;
      varying vec2 U;
      void main(){
        vec4 point=modelMatrix*vec4(position,1.);
        M=modelToMirror*point;
        U=uv; D=point.xyz-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*point;
      }
    `,
    fragmentShader:`
      varying vec4 M;
      varying vec3 D;
      varying vec2 U;
      uniform sampler2D shine,grain;
      uniform float opacity;
      uniform vec3 fog;
      void main(){
        vec2 location=.5+.5*M.xy/M.w;
        vec4 sample0=texture2D(shine,location);
        float edge=1.-abs(normalize(D).x);
        float t=texture2D(grain,U*vec2(1.84,.843)).r;
        float line=U.x*.838+U.y*.29;
        float bloom=.157*step(.741,line)*step(line,.761)+.05*step(.774,line)*step(line,.919);
        float light=.011+t*.015+.021*edge+bloom;
        vec3 c=mix(fog*.737,sample0.rgb,clamp(sample0.a,0.,1.))*vec3(.713,.787,.838)+fog*light;
        gl_FragColor=vec4(c,opacity+edge*.188);
      }
    `
  })
  const plane=new T.Mesh(new T.PlaneGeometry(length,height),material)
  plane.position.set(x,cy,cz)
  plane.rotation.y=-Math.PI/2
  plane.renderOrder=3
  w.scene.add(plane)
  w.tune(m=>uniforms.fog.value.set(m==='night'?'#626998':m==='sunset'?'#f0bd9d':'#b2d6f2'))
  const pv=new T.Vector3(-1,0,0),cameraFrustum=new T.Frustum()
  const pane=new T.Box3().setFromCenterAndSize(plane.position,new T.Vector3(.01,height,length))
  w.beforeDraw.push((r,cam)=>{
    const section=visibility()
    plane.visible=section>.015&&cam.position.x<x-.1&&w.visibleMix>.14&&Math.abs(w.player.z-cz)<length/2+7.98
    if(!plane.visible)return
    cameraFrustum.setFromProjectionMatrix(mvp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    if(!cameraFrustum.intersectsBox(pane)){plane.visible=false;return}
    uniforms.opacity.value=(w.endPhoto?.744:.486)*w.visibleMix*section
    r.getDrawingBufferSize(resolution)
    const scale=[.29,.443,.677][w.light.quality]
    target.setSize(Math.floor(resolution.x*scale),Math.floor(resolution.y*scale))
    mirror.projectionMatrix.copy(cam.projectionMatrix)
    mirror.position.copy(cam.position)
    mirror.position.x=2*x-mirror.position.x
    cam.getWorldDirection(dir);dir.x*=-1
    up.set(0,1,0).applyQuaternion(cam.quaternion);up.x*=-1
    mirror.up.copy(up)
    mirror.lookAt(dir.add(mirror.position))
    mirror.updateMatrixWorld()
    viewPlane.setFromNormalAndCoplanarPoint(pv,plane.position).applyMatrix4(mirror.matrixWorldInverse)
    clip.set(viewPlane.normal.x,viewPlane.normal.y,viewPlane.normal.z,viewPlane.constant-.018)
    q.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(cam.projectionMatrixInverse)
    clip.multiplyScalar(2/clip.dot(q))
    const e=mirror.projectionMatrix.elements
    e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
    mvp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    const actors=w.actors.filter(a=>a.root.visible)
    const old=actors.map(a=>({r:a.root.rotation.y,uv:a.body.material.uniforms.region.value.clone()}))
    const clear=r.getClearAlpha(),wasVisible=backing?.visible,previous=r.getRenderTarget()
    try{
      plane.visible=false
      // The back of the shop always lies behind the oblique clipping plane.
      // Exclude it before submission, even when the facade is a single batch.
      if(backing)backing.visible=false
      for(const [i,a] of actors.entries()){
        a.root.rotation.y=-old[i].r
        // Directions on the billboard are camera-relative. Re-project into
        // the mirrored view and honour packed and horizontally flipped frames.
        const d=(a.dir+Math.round(8*old[i].r/Math.PI)+24)%8
        a.reflection(a.body.material.uniforms.region.value,d)
      }
      r.setClearAlpha(0)
      r.setRenderTarget(target)
      r.render(w.scene,mirror)
    }finally{
      actors.forEach((a,i)=>{
        a.root.rotation.y=old[i].r
        a.body.material.uniforms.region.value.copy(old[i].uv)
        a.root.updateMatrixWorld(true)
      })
      if(backing)backing.visible=wasVisible!
      r.setRenderTarget(previous)
      r.setClearAlpha(clear)
      plane.visible=true
    }
  })
  w.clean.push(()=>target.dispose())
}
