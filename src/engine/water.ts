import * as T from 'three'
import type {World} from '../world/world'
import {color,type V2} from './math'
import type {Waterside} from './waterBed'
import {surfaceLight} from './waterLight'

const vertex=`
 varying vec3 P;
 varying vec4 mirrorCoord;
 uniform mat4 reflected;
 void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  mirrorCoord=reflected*p;
  P=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
 }
`
const tones=[
 // Deep bed, sky reflection, solar glint, bottom-light colour, intensity.
 ['0d7488','89d3ec','fffbe3','ffecc9',.742],
 ['60456a','eea078','ffb557','f2aa84',.764],
 ['0a1c41','315481','cae8ff','55659e',.186],
 ['244d67','7da7bb','dcecff','a8becd',.098]
] as const
type Ship={x:number,z:number,yaw:number,s:number}
const docked=new WeakMap<World,Ship[]>()
export function draught(w:World,x:number,z:number,yaw:number,s:number){
  let hulls=docked.get(w)
  if(!hulls){hulls=[];docked.set(w,hulls)}
  hulls.push({x,z,yaw,s})
}
function loadFleet(target:T.Vector4[],w:World){
  const seen=w.reflections||[w]
  const cx=w.player.x,cz=w.player.z
  let n=0
  for(const cell of seen){
    const list=docked.get(cell)
    if(!list||cell!==w&&cell.visibleMix<.391)continue
    const yaw=cell.frame.angle-w.frame.angle
    for(const hull of list){
      const [x,z]=cell.frame.into(w.frame,hull.x,hull.z)
      if((x-cx)**2+(z-cz)**2>47**2)continue
      const a=yaw+hull.yaw
      target[n++].set(x,z,Math.cos(a)/hull.s,Math.sin(a)/hull.s)
      if(n===target.length)return n
    }
  }
  return n
}
export function reflect(group:T.Object3D){
  group.traverse(o=>o.layers.enable(2))
}
/** An isolated HDR mirror for distant shores and vessels. Opaque geometry in
 * front of the viewer never participates, so no extra depth peel is needed. */
export function water(w:World,y:number,z:number,kind:Waterside,extent:V2){
  const reflectedCamera=new T.PerspectiveCamera(),up=new T.Vector3(0,1,0)
  const mirror=new T.PerspectiveCamera()
  mirror.layers.set(2)
  const mvp=new T.Matrix4(),axis=new T.Vector3(),res=new T.Vector2()
  const capture=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:true})
  const l=w.light.common
  const u={
    reflected:{value:mvp},deep:{value:new T.Color()},sky:{value:new T.Color()},flare:{value:new T.Color()},bedLight:{value:new T.Color()},
    festival:{value:Array.from({length:3},()=>new T.Vector4())},
    hulls:{value:Array.from({length:16},()=>new T.Vector4())},hullCount:{value:0},
    reflection:{value:capture.texture},ripple:{value:w.assets.get('ripple')},shoal:{value:w.assets.get('shoal')},
    pixel:{value:new T.Vector2()},weather:{value:0},sunDir:l.sunDir,shadow:l.shadow,shadowMatrix:l.shadowMatrix,shadowStep:l.shadowStep,
    time:{value:0},phase:{value:0},gain:{value:1}
  }
  const mat=new T.ShaderMaterial({defines:{['WATER_'+kind.toUpperCase()]:1},vertexShader:vertex,fragmentShader:surfaceLight,uniforms:u})
  const mesh=new T.Mesh(new T.PlaneGeometry(extent[0],extent[1]),mat)
  mesh.name='water/'+kind
  mesh.rotation.x=-Math.PI/2;mesh.position.set(0,y,z-extent[1]/2)
  mesh.renderOrder=7
  w.scene.add(mesh)
  w.tune(m=>{
    const index=['day','sunset','night','rain'].indexOf(m)
    const [lo,sky,glint,light,intensity]=tones[index]
    const strait=kind==='strait'
    u.deep.value.copy(color(strait?['075f96','364977','071937','214063'][index]:lo))
    u.sky.value.copy(color(strait&&index===0?'74d2f5':sky))
    u.flare.value.copy(color(glint))
    u.bedLight.value.copy(color(light))
    u.gain.value=intensity;u.weather.value=index
  })
  w.frames.push((_,t)=>{
    // Global seconds keep the phase through landmark hand-offs and reloads.
    u.time.value=t*.896
    u.phase.value=t
  })
  w.beforeDraw.push((r,cam)=>{
    // This ocean extends beneath the land for reflections. Its custom
    // shader does not take part in the cutaway pass. Never expose the
    // seabed through a fading pavement or inside the house.
    mesh.visible=!w.homeOpen&&w.visibleMix>=.999
    if(!mesh.visible)return
    u.hullCount.value=loadFleet(u.hulls.value,w)
    r.getDrawingBufferSize(res)
    const scale=[.185,.291,.457][w.light.quality]
    const a=Math.max(2,Math.round(res.x*scale)),b=Math.max(2,Math.round(res.y*scale))
    capture.setSize(a,b);u.pixel.value.set(.5/a,.5/b)
    mirror.projectionMatrix.copy(cam.projectionMatrix)
    mirror.projectionMatrixInverse.copy(cam.projectionMatrixInverse)
    mirror.position.copy(cam.position);mirror.position.y=2*y-mirror.position.y
    cam.getWorldDirection(axis);axis.y=-axis.y
    mirror.lookAt(axis.add(mirror.position))
    mirror.updateMatrixWorld()
    mvp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    const prev=r.getClearAlpha()
    const auto=r.autoClear
    try{
      r.setClearAlpha(0);r.setRenderTarget(capture);r.render(w.scene,mirror)
      if(w.reflections){
        r.autoClear=false
        const flares=w.reflections.find(q=>!q.panel&&q.surf)?.surf
        for(let i=0;i<3;i++){
          if(flares)u.festival.value[i].copy(flares[i])
          else u.festival.value[i].setScalar(0)
        }
        for(const cell of w.reflections){
          if(cell===w||cell.panel||cell.visibleMix<.391)continue
          const c=reflectedCamera
          c.copy(mirror,false)
          c.position.set(...w.frame.point(cell.frame,mirror.position.x,mirror.position.y,mirror.position.z))
          c.rotateOnWorldAxis(up,w.frame.angle-cell.frame.angle)
          c.updateMatrixWorld()
          r.render(cell.scene,c)
        }
      }
    }finally{r.autoClear=auto;r.setClearAlpha(prev)}
  })
  w.clean.push(()=>capture.dispose())
  return mesh
}
