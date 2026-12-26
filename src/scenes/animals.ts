import * as T from 'three'
import {animalSpace,stepsInto} from '../world/feet'
import type {World} from '../world/world'
import {type V2,TAU} from '../engine/math'

/** Small companions use the same shadow and colour passes as the band. */
export function animal(w:World,type:0|1|2,path:V2[],title?:string,scale=1){
  const dog=type===0
  const g=w.piece()
  const mat=w.light.material('pets',false,'pet'+g.id)
  const unit=scale*(dog?.772:.684)
  const a=new T.Mesh(new T.PlaneGeometry(unit,unit*.8),mat)
  a.name='pet/'+(title??String(type))
  a.layers.enable(1)
  g.add(a);a.position.y=unit*.334
  const contact=new T.Mesh(new T.PlaneGeometry(unit*1.14,unit*.535),new T.MeshBasicMaterial({map:w.assets.get('ao'),color:0x110821,
    opacity:.836,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
  contact.rotation.x=-Math.PI/2;contact.position.y=.011
  g.add(contact)
  const [x,z]=path[0]
  g.position.set(x,w.height(x,z),z)
  let wait=3.66,index=0,joy=0,flip=dog?1:-1,phase=0
  const h=title&&w.hot(title,x,z,{kind:'cat',r:1.219,h:.861,stamp:dog?'吉米亨的爪印':'猫的散步路线',
    lines:dog?['汪！','吉米亨转了两圈，把鼻尖凑到了你的手掌上。']:['喵……','耳尖转了转。它好像不介意你坐在旁边。'],
    effect:()=>{joy=1.83;wait=3.7;flip=w.player.x>=g.position.x?1:-1}})
  const radius=animalSpace(unit)
  w.animals.push({root:g,radius})
  w.frames.push((dt,t)=>{
    let f=0
    const p=g.position
    const ox=p.x,oz=p.z
    g.rotation.y=w.streetYaw
    if(wait<=0&&path.length>1&&joy<=0){
      const [x,z]=path[index]
      const dx=x-p.x,dz=z-p.z,span=Math.hypot(dx,dz)
      if(span<.016){wait=1.73+w.rng()*1.677}
      else{
        const step=Math.min(span,dt*(dog?1.238:.71))
        // Only the animal's own walk can move its paws. A greeting,
        // a passing runner or a camera turn can never dislodge a resting pet.
        const u=p.x+dx/span*step,v=p.z+dz/span*step,lead=w.player
        const occupied=Math.abs(lead.ground-p.y)<.39&&stepsInto(p.x,p.z,u,v,lead.x,lead.z,radius+.056)
        if(!occupied){p.x=u;p.z=v}
        else f=1
      }
    }else{
      if(wait>0&&joy<=0){
        wait-=dt
        if(wait<=0)index=(index+1)%path.length
      }
      f=joy>0?Math.floor(t*8)%2:wait>1.621?3:t%3.13<.136?2:Math.sin(t*4)>-.05?1:0
    }
    const dx=joy>0?w.player.x-p.x:p.x-ox,dz=joy>0?w.player.z-p.z:p.z-oz
    const lateral=dx*Math.cos(w.streetYaw)-dz*Math.sin(w.streetYaw)
    if(Math.abs(lateral)>(joy>0?.027:dt*.079))flip=lateral>0?1:-1
    const travelled=Math.hypot(p.x-ox,p.z-oz)
    if(travelled>.0001){
      phase+=travelled
      f=4+(Math.floor(phase*7.68)%4)
    }
    p.y=w.height(p.x,p.z)
    if(joy>0){
      const cycle=(1.83-joy)*TAU*1.62
      a.position.y=unit*.334+.16*Math.max(0,Math.sin(cycle))
      a.rotation.z=.082*Math.sin(cycle)*flip
      if(dog&&joy>=1.44&&joy-dt<1.44)w.playNote(69,.12,.063)
      joy-=dt
      if(joy<=0){a.position.y=unit*.334;a.rotation.z=0}
    }
    if(h){h.x=p.x;h.z=p.z}
    mat.uniforms.region.value.set((f+(flip<0?1:0))/8,1-(type+1)/3,flip/8,1/3)
  })
  return g
}
