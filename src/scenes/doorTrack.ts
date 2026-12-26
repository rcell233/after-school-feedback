import type {World} from '../world/world'

/** Keep only the contact shade under the sliding leaf. The floor in the
 * opening receives the room's existing window and lamp light. Local +Z is
 * the front post and the leading stile retracts along -Z. */
export function doorTrack(w:World,id:'practice'|'family'|'tatami',
    x:number,y:number,z:number,yaw:number,length:number,partition?:number){
  const runner=w.piece()
  runner.name=id+' threshold'
  runner.position.set(x,y,z)
  runner.rotation.y=yaw
  const shade=w.moving(b=>{
    b.ao(0,.008,-length/2,.97,length*1.087,.61,true)
    b.ao(0,.009,-length/2,.438,length*1.032,.52,true)
  },runner)
  w.frames.push(()=>{
    const t=w.threshold(id)?.angle??0
    shade.visible=t<.995&&(partition===undefined||w.light.sight.visibility(partition)>.5)
    shade.position.z=-t*length
    shade.scale.z=Math.max(.001,1-t)
  })
}
