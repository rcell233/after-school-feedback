import type {World} from '../world/world'
import type {Lamp} from '../engine/lighting'
import type {Vector3,WebGLRenderer,WebGLRenderTarget} from 'three'

interface Point { x:number;y:number;z:number;lamp:Lamp;score:number;u:number;v:number }
/** A single moving light frustum and light list are re-expressed in every
 * rigid coordinate frame. A fence casts onto the asphalt and a shop window
 * illuminates a passing actor even if those three have different owners. */
export function urbanLight(layers:World[],main:World,aim:Vector3,r:WebGLRenderer,target:WebGLRenderTarget,clip:import('../engine/streetClip').StreetClip,throughWindow:boolean){
  const [x,z]=main.frame.global(aim.x,aim.z),h=aim.y+main.frame.y
  const lights:Point[]=[]
  for(const cell of layers){
    const f=cell.frame
    for(const l of cell.light.lamps){
      if(l.strength<=.0001)continue
      const [a,b]=f.global(l.p.x,l.p.z),y=l.p.y+f.y
      const d=(x-a)**2+(h-y)**2+(z-b)**2
      if(d>(13+l.p.w)**2)continue
      const m=l.target
      const score=(1.26+d)/Math.max(.2,l.p.w*l.strength**.413)
      lights.push({x:a,y,z:b,lamp:l,score,u:f.c*m.x+f.s*m.z,v:f.c*m.z-f.s*m.x})
    }
  }
  lights.sort((a,b)=>a.score-b.score)
  const span=34.164
  // Quantise the light's origin in the shadow-camera plane, so traversing
  // a long road doesn't make telephone wires flicker across texel edges.
  const first=layers[0],s=first.light.common.sunDir.value,f=first.frame
  const dx=f.c*s.x+f.s*s.z,dz=f.c*s.z-f.s*s.x,k=Math.hypot(dx,dz)||1
  const a=dz/k,b=-dx/k,u=b*s.y,v=-a*s.y
  const texel=span/target.width
  const error=(x:number)=>Math.round(x/texel)*texel-x
  const one=error(a*x+b*z),two=error(u*x+v*z+k*h)
  const cx=x+one*a+two*u,cy=h+two*k,cz=z+one*b+two*v
  const auto=r.autoClear
  try{
    r.autoClear=true
    for(const world of layers){
      const rig=world.light,w=rig.window(),f=world.frame
      const [mx,mz]=f.local(cx,cz)
      rig.span=span
      rig.center.set(mx,cy-f.y,mz)
      for(let i=0;i<w.source.length;i++){
        const p=lights[i]
        if(!p){w.source[i].w=0;continue}
        const [x,z]=f.local(p.x,p.z)
        w.source[i].set(x,p.y-f.y,z,p.lamp.p.w)
        w.power[i].copy(p.lamp.power)
        w.target[i].set(f.c*p.u-f.s*p.v,p.lamp.target.y,f.s*p.u+f.c*p.v,p.lamp.target.w)
      }
      // Outdoors the water also samples this shadow map from its own
      // reflected camera. Limit it only to the light's actual frustum.
      if(throughWindow)clip.receivers(world.followCamera,rig.common.sunDir.value,-3.8-f.y)
      rig.cast(r,world.scene,target,clip)
      r.autoClear=false
    }
  }finally{r.autoClear=auto}
}
