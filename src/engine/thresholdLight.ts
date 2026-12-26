import {MathUtils,Vector4} from 'three'
import type {World} from '../world/world'
import type {End} from '../world/seam'

// A sprite transfers between two local lighting rigs in one tick. Evaluate
// the two ends of a small vertical light probe on *both* sides of an open
// doorway. In the opening the two cameras now produce the same irradiance,
// including the current dimmers and cone attenuation. Away from the sill
// sprite normals, shadows and rim highlights are entirely local again.
function addIncident(w:World,x:number,y:number,z:number,v:Vector4,weight:number){
  const u=w.light.common
  const hi=u.upper.value,lo=u.lower.value,key=u.solar.value,fill=u.actorLight.value
  // The lintel screens direct sun. A little scattered daylight and the
  // local practical lamps can still reach the two faces of the opening.
  v.x+=weight*(hi.r*.383+lo.r*.187+fill*.76+key.r*.084)
  v.y+=weight*(hi.g*.383+lo.g*.187+fill*.71+key.g*.084)
  v.z+=weight*(hi.b*.383+lo.b*.187+fill*.78+key.b*.084)
  const yaw=w.streetYaw,pitch=w.streetPitch
  const nx=Math.sin(yaw)*Math.cos(pitch),ny=Math.sin(pitch),nz=Math.cos(yaw)*Math.cos(pitch)
  const lamps=u.lamps.value
  for(let i=0;i<lamps.length;i++){
    const p=lamps[i]
    if(p.w<=0)continue
    const dx=p.x-x,dy=p.y-y,dz=p.z-z
    const d2=dx*dx+dy*dy+dz*dz,r=d2/(p.w*p.w)
    if(r>=1)continue
    const range=1/Math.sqrt(Math.max(.0001,d2)),t=u.targets.value[i],flux=u.powers.value[i]
    let power=weight*(1-r)*(1-r)/(1+4.5*r)
    if(t.w>0)power*=MathUtils.smoothstep(-(dx*t.x+dy*t.y+dz*t.z)*range,t.w,Math.min(1,t.w+.1))
    power*=.08+.37*Math.max(0,(dx*nx+dy*ny+dz*nz)*range)
    v.x+=flux.x*power;v.y+=flux.y*power;v.z+=flux.z*power
  }
}

function sample(v:Vector4,w:World,x:number,y:number,z:number,b:World,bx:number,bz:number,amount:number,near:number){
  v.set(0,0,0,amount)
  addIncident(w,x,y,z,v,near)
  addIncident(b,bx,y+w.frame.y-b.frame.y,bz,v,1-near)
}

export function lightAtThreshold(w:World){
  for(const actor of w.actors){
    if(!actor.root.visible||!actor.body.layers.isEnabled(0))continue
    const uniforms=actor.body.material.uniforms
    const top:Vector4=uniforms.sillTop.value,base:Vector4=uniforms.sillBase.value
    top.w=base.w=0
    if(!w.exits.length||w.endPhoto||w.show)continue
    const {x,z}=actor
    let best:End|undefined,distance=1.045
    for(const e of w.exits){
      const mate=e.mate?.world
      if(!mate||mate.visibleMix<.002||!mate.scene.visible||e.passage.spec.type==='rail'||
        w.city&&mate.city||Math.abs(e.level-actor.ground)>.49)continue
      const gap=e.distance(x,z)
      if(gap<distance&&e.passage.angle>.04){distance=gap;best=e}
    }
    if(!best)continue
    const b=best.mate.world,[bx,bz]=best.into(x,z)
    const mix=(1-MathUtils.smoothstep(distance,.054,1.045))*MathUtils.smoothstep(best.passage.angle,.04,.64)
    const near=.5+.5*MathUtils.smoothstep(distance,.012,.956)
    sample(top,w,x,actor.pos.y+1.193,z,b,bx,bz,mix,near)
    sample(base,w,x,actor.pos.y+.271,z,b,bx,bz,mix,near)
    base.w=actor.pos.y
  }
}
