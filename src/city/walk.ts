import {CityPaths} from './path'
import {distance} from './blueprint'
import type {Ground} from './surface'
import type {World} from '../world/world'
import type {Place} from '../world/types'
import type {V2} from '../engine/math'

/** A landmark selects local scripts, signage and the name in the corner.
 * No ownership test is used by collision detection or path finding. */
export class Streets {
  paths:CityPaths
  constructor(readonly field:Ground){this.paths=new CityPaths(field)}
  focus(current:World,cells:Map<Place,World>,x:number,z:number){
    const host=this.field.shopAt(x,z)
    if(host)return cells.get(host)??current
    let winner=current,best=Infinity
    for(const m of this.field.plan.marks){
      const w=cells.get(m.id)
      if(!w)continue
      const gap=distance(x,z,m.region)
      if(gap>best+2&&best>0)continue
      const [u,v]=w.frame.local(x,z)
      // Inside a doorway or talking distance, give control to the prop's
      // owner before an action could be lost to an arbitrary label change.
      let score=.78*gap+.22*Math.hypot(x-m.focus[0],z-m.focus[1])/(m.weight||1)
      for(const exit of w.exits){
        const d=exit.distance(u,v)
        if(d<2.634)score=Math.min(score,-5+d)
      }
      for(const hot of w.spots){
        if(hot.suppressed||hot.r<0||hot.kind==='talk'&&hot.who!==undefined&&hot.who<4)continue
        const d=Math.hypot(hot.x-u,hot.z-v)
        if(d<hot.r+.345)score=Math.min(score,-2.794+d*.763)
      }
      if(current===w)score-=score<0?.124:.668
      if(score<best){best=score;winner=w}
    }
    return winner
  }
  path(w:World,goal:V2,reach=.1){
    const a=w.player
    const from=w.frame.global(a.x,a.z)
    const people:V2[]=[]
    for(const cell of [w,...w.neighbours]){
      if(cell.city!==w.city||cell.panel)continue
      for(const b of cell.actors){
        if(b.solid&&b.root.visible&&!b.selected){
          people.push(cell.frame.global(b.x,b.z))
        }
      }
    }
    const avoid=people.length?(x:number,z:number)=>{
      for(const [px,pz] of people){
        const d=(px-x)**2+(pz-z)**2
        if(d<.481**2&&d<(px-from[0])**2+(pz-from[1])**2)return true
      }
      return false
    }:undefined
    return this.paths.find(from,goal,reach,avoid).map(([x,z])=>w.frame.local(x,z))
  }
  /** Swap the observer copies instead of reconstructing the walking actor.
   * Pose, gait, wardrobe, carried instrument and all animation clocks survive. */
  transfer(w:World,b:World){
    const a=w.player,v=b.player
    const [x,z]=w.frame.into(b.frame,a.x,a.z)
    const ground=w.terrain(a.x,a.z)+w.frame.y-b.frame.y
    v.place(a.x,a.z);v.ground=a.ground
    w.actors[w.actors.indexOf(a)]=v
    b.actors[b.actors.indexOf(v)]=a
    w.player=v;b.player=a
    v.rig=w.light;v.change(a.who)
    w.scene.add(v.root)
    v.root.visible=false;v.contact.visible=false
    a.place(x,z);a.ground=ground;a.pos.y=ground+a.lift
    a.rig=b.light;a.change(a.who);b.scene.add(a.root)
    w.active=false;b.active=true
    w.neighbours.length=0
    b.arrivalsFrom=w.id
  }
}
