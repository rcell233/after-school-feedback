import {Actor} from '../world/actors'
import type {World} from '../world/world'

type Pose=[who:number,x:number,z:number,dir:number,seat?:Actor['seated'],lift?:number,clothes?:Actor['costume']]
type Frame=Pick<World['view'],'target'|'pitch'|'width'|'yaw'>

/** A photo reconstructs a past gathering. It never swaps the lead, takes a
 * slot in the roaming party or teleports somebody out of the live house. */
export function memory(w:World,title:string,x:number,z:number,r:number,stamp:string,frame:Frame,poses:Pose[]){
  let active=false
  const staged:Actor[]=[]
  const previous=new Map<Actor,boolean>()
  function hideVisitors(){
    for(const room of [w,...w.neighbours]){
      if(room.panel)continue
      for(const a of room.actors){
        if(a!==room.player&&a.who>=7)continue
        if(!previous.has(a))previous.set(a,a.root.visible)
        a.root.visible=false
      }
    }
  }
  w.frames.push((_dt,time,beat)=>{
    if(!active)return
    hideVisitors()
    for(const a of staged)a.update(time,w.streetYaw,w.streetPitch,beat,0)
  })
  w.hot(title,x,z,{kind:'snap',r,stamp,effect:()=>{
    w.endPhoto?.()
    if(!staged.length)for(const [who,u,v,dir,seat=false,lift=0,clothes=''] of poses){
      const a=new Actor(w.light,who,u,v,dir)
      a.indoor=!w.city
      a.ground=w.terrain(u,v);a.lift=lift;a.seated=seat
      a.contact.visible=!seat
      a.wear(clothes)
      w.scene.add(a.root);staged.push(a)
    }
    const view=w.view
    w.view={...view,...frame,followX:0,followZ:0,xMin:-200,xMax:200,zMin:-200,zMax:200}
    hideVisitors()
    for(const a of staged)a.root.visible=true
    active=true
    w.endPhoto=()=>{
      active=false
      for(const a of staged)a.root.visible=false
      for(const [actor,visible] of previous)actor.root.visible=visible
      previous.clear()
      w.view=view;w.endPhoto=undefined
    }
  }})
}
