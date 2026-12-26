import * as T from 'three'
import {Signs,type Assets} from './art'
import {color,rad,type V3} from './math'
import {Sight} from './sight'
import {fragment,vertex} from './lightShaders'
export interface Look {
  top:string
  bottom:string
  sun:string
  power:number
  direction:V3
  fog:string
  fogNear:number
  fogFar:number
  actor:number
  lights:number
  rain:number
  exposure:number
  bloom:number
  vignette:number
  focus:number
  blur:number
    falloff:number
  farBlur?:number
  tint:string
}
export const studio:Look={
  top:'e4e9ff',bottom:'9783a3',sun:'fff1d1',power:1.32,direction:[-7,8,3],
  fog:'b7a2b6',fogNear:26,fogFar:49,actor:.85,lights:.55,rain:0,
  exposure:1.08,bloom:.22,vignette:.26,focus:2.25,blur:.95,falloff:1,tint:'fffafb'
}
const MAX=16
const slots=()=>Array.from({length:MAX},()=>new T.Vector4(0,0,0,0))
const vec3=()=>({value:new T.Vector3()})
const col=()=>({value:new T.Color()})
export class Lamp {
  strength=0
  fixed=new T.Color()
  constructor(public p:T.Vector4,public power:T.Vector4,public target:T.Vector4){}
  place(x:number,y:number,z:number,radius=this.p.w){this.p.set(x,y,z,radius);return this}
  aim(x:number,y:number,z:number,opening=34){
    this.target.set(x-this.p.x,y-this.p.y,z-this.p.z,0).normalize()
    this.target.w=Math.cos(rad(opening))
    return this
  }
  set(hex:string,gain:number){this.fixed.copy(color(hex));return this.dim(gain)}
  dim(gain:number){
    this.strength=gain
    this.power.set(this.fixed.r*gain,this.fixed.g*gain,this.fixed.b*gain,0)
    return this
  }
}
export class Lighting {
  signs=new Signs()
  mats=new Map<string,T.ShaderMaterial>()
  lamps:Lamp[]=[]
  // Moving lighting window. Lamp instances keep references to their own
  // source vectors even when the uniforms point at the shared selection.
  private localWindow?:{source:T.Vector4[],power:T.Vector4[],target:T.Vector4[]}
  window(){
    const buffer=this.localWindow??={source:slots(),power:slots(),target:slots()}
    const u=this.common
    u.lamps.value=buffer.source
    u.powers.value=buffer.power
    u.targets.value=buffer.target
    return buffer
  }
  shadowCam=new T.OrthographicCamera(-10,10,10,-10,.3,76)
  center=new T.Vector3()
  span=22
  projection=false
  sight=new Sight()
  common={
    address:{value:this.sight.texture},firstExposure:{value:null as T.Texture|null},
    party:{value:0},shopView:{value:0},surfacePass:{value:0},sectionTop:{value:999},
    floorPlane:{value:new T.Vector4()},shaft:{value:new T.Vector4()},
    setAlpha:{value:1},floorY:{value:0},
    shadowPass:{value:false},multisample:{value:false},clock:{value:0},wet:{value:0},neon:{value:1},
    upper:col(),lower:col(),solar:col(),sunDir:vec3(),haze:col(),
    actorLight:{value:1},mist:{value:new T.Vector2()},shadowStep:{value:new T.Vector2()},
    lamps:{value:slots()},powers:{value:slots()},targets:{value:slots()},
    shadowMatrix:{value:new T.Matrix4()},shadow:{value:null as T.DepthTexture|null},
    grain:{value:null as T.Texture|null}
  }
  constructor(readonly assets:Assets,public quality:number){
    this.common.grain.value=assets.get('grain')
    this.shadowCam.layers.set(1)
    this.set(studio)
  }
  lamp(p:V3,c:string,strength:number,radius:number){
    const i=this.lamps.length
    const a=this.common
    const light=i<MAX&&!this.localWindow?new Lamp(a.lamps.value[i],a.powers.value[i],a.targets.value[i]):
      new Lamp(new T.Vector4(),new T.Vector4(),new T.Vector4(0,0,0,0))
    this.lamps.push(light)
    return light.place(...p,radius).set(c,strength)
  }
  /** The ceiling tubes of a long underground island can outnumber shader
   * slots. Select the lights near the actual viewer, not the first 16 built. */
  select(x:number,y:number,z:number){
    if(this.lamps.length<=MAX)return
    const a=this.window()
    const score=(l:Lamp)=>{
      const q=l.p
      if(l.strength<.001)return Infinity
      return (1+(q.x-x)**2+(q.z-z)**2+(q.y-y)**2)/(q.w*l.strength**.413)
    }
    const list=this.lamps.slice().sort((a,b)=>score(a)-score(b))
    for(let j=0;j<MAX;j++){
      const l=list[j]
      a.source[j].copy(l.p);a.power[j].copy(l.power);a.target[j].copy(l.target)
    }
  }
  set(look:Look){
    const u=this.common
    u.upper.value.copy(color(look.top));u.lower.value.copy(color(look.bottom))
    u.solar.value.copy(color(look.sun)).multiplyScalar(look.power)
    u.haze.value.copy(color(look.fog))
    u.sunDir.value.set(...look.direction).normalize()
    u.actorLight.value=look.actor
    u.mist.value.set(look.fogNear,look.fogFar)
    u.wet.value=look.rain;u.neon.value=look.lights
  }
  material(tile:string,blend=false,sprite=''){
    const key=[tile,blend,sprite].join('/')
    let m=this.mats.get(key)
    if(m)return m
    const tex=tile==='signs'?this.signs.atlas:this.assets.get(tile==='silver'?'plain':tile)
    const flags:Record<string,number>={LIGHTS:MAX,LIGHTQUALITY:this.quality}
    if(this.projection)flags.MIRROR_BALL=1
    if(sprite)flags.ACTOR=1
    if(tile==='signs')flags.SIGN_MAP=1
    if(tile==='glass')flags.GLASS=1
    if(tile==='blinds'||tile==='tread'||tile==='steelTread'||tile==='siding')flags.BANDED=1
    if(tile==='silver')flags.SILVER_PANE=1
    if(tile==='crowns'||tile==='tuft')flags.LEAF=1
    if(blend)flags.BLENDED=1
    m=new T.ShaderMaterial({
      name:key,defines:flags,
      vertexShader:vertex,fragmentShader:fragment,
      uniforms:{...this.common,tex:{value:tex},region:{value:new T.Vector4()},tint:{value:new T.Color('white')},
        ...(sprite?{coverage:{value:1},sillBase:{value:new T.Vector4(0,0,0,0)},sillTop:{value:new T.Vector4(0,0,0,0)}}:{})},
      transparent:blend,depthWrite:!blend,side:T.DoubleSide,forceSinglePass:true,
      alphaToCoverage:!!flags.LEAF&&!blend,
      polygonOffset:blend,polygonOffsetFactor:-1,polygonOffsetUnits:-2
    })
    Object.assign(m.defaultAttributeValues,{footing:[0,0,0,0]})
    this.mats.set(key,m)
    return m
  }
  cast(renderer:T.WebGLRenderer,scene:T.Scene,shadow:T.WebGLRenderTarget,
       clip?:import('./streetClip').StreetClip,room?:import('./roomShadows').RoomShadows){
    const u=this.common,c=this.shadowCam,s=this.span/2
    c.left=c.bottom=-s;c.right=c.top=s;c.updateProjectionMatrix()
    c.position.copy(this.center).addScaledVector(u.sunDir.value,34)
    c.lookAt(this.center);c.updateMatrixWorld()
    u.shadowMatrix.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
    u.shadowStep.value.setScalar((this.quality===2?1.05:.92)/shadow.width)
    u.shadowPass.value=true;u.shadow.value=null
    try{
      const crop=room?.begin(shadow,scene,c,u.shadowMatrix.value)
      if(crop===null)return
      renderer.setRenderTarget(shadow)
      if(crop)clip?.collect(scene,c,false,crop)
      else if(!room)clip?.collect(scene,c)
      renderer.render(scene,c)
    }catch(e){
      room?.invalidate(shadow)
      throw e
    }finally{
      room?.end(shadow)
      clip?.reset()
      u.shadowPass.value=false;u.shadow.value=shadow.depthTexture
    }
  }
  dispose(){
    this.sight.dispose()
    this.signs.dispose()
    this.mats.forEach(m=>m.dispose())
  }
}
