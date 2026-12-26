import {intersects,type Brick} from '../engine/sight'
import type {Place} from './types'
import type {World} from './world'

/**
 * One clock per physical set, shared by both directions of travel. A distance
 * is a vote to show/hide a whole set. It is never the alpha of a wall or floor.
 * A projection made while stitching cells (dt=0) must not advance or reset it.
 */
export class Section {
  private open?:boolean
  private phase=0
  constructor(private reveal=.22,private conceal=.29){}
  update(vote:number,dt:number,snap=false){
    if(snap||this.open===undefined){
      this.open=vote>=.5
      return this.phase=this.open?1:0
    }
    if(vote>=.64)this.open=true
    if(vote<=.36)this.open=false
    const t=this.phase=this.open?Math.min(1,this.phase+dt/this.reveal):Math.max(0,this.phase-dt/this.conceal)
    return t*t*(3-2*t)
  }
}

export class Sections {
  private states=new Map<Place,Section>()
  forget(id:Place){this.states.delete(id)}
  reset(){this.states.clear()}
  update(id:Place,vote:number,dt:number,occupied=false){
    let state=this.states.get(id)
    // The top floor occupies most of the view on a return stair. Let
    // the eye follow the descent while the floor behind it changes.
    if(!state){
      const gallery=id==='room'||id==='closet'||id==='upperhall'
      this.states.set(id,state=gallery?new Section(.328,.378):new Section())
    }
    return state.update(occupied?1:vote,dt,occupied)
  }
}

export const houseRooms=new Set<Place>(['room','closet','upperhall','upstairs','living','genkan'])
export const clubRooms=new Set<Place>(['stage','bar','backstage','studio','steps'])
export const campusRooms=new Set<Place>(['school','foyer','flight','hall','clinic','fair','gallery','festival','yard','rooftop'])

// In the stair basis the gallery is to the left. A descending character
// can still be above the reveal mark and completely behind this slab at
// side bearings. Test the slab, not the adjacent room or a screen circle.
const gallery:Brick=[-.293,-2.072,2.35,8.41,3.03,3.23]
function galleryView(w:World){
  // Two landings, two commit points. Keep the current floor through
  // the middle of the flight. A short reversal never redraws the rooms.
  // Section changes state at .36/.64. Leave enough run for the new
  // floor to finish settling before a sprint reaches either end.
  const p=w.player,high=.5+(-p.z-2.464)*.14
  const dx=Math.sin(w.streetYaw),dz=Math.cos(w.streetYaw)
  // From the east the entire gallery is *behind* the stair. Keep that
  // backdrop through the long descent. Release only on the short return
  // where the view starts to look through the slab towards the entrance.
  if(dx>.56){
    // During the climb wait until the east setup is facing upstairs.
    // Otherwise the gallery can open on its reverse section and have
    // to rebuild all its walls a second time during the same pan.
    if(dx<.95&&p.z>-.729)return .5
    return p.x>.939?1:p.x>.426?.5:0
  }
  if(high<=.36||p.ground>=3.23-.001)return high
  if(dx>-.035)return high
  const slope=Math.max(.15,Math.tan(w.streetPitch))
  const hides=(margin:number)=>intersects(gallery,p.x,p.ground,p.z,dx,dz,slope,8,margin)
  return hides(.46)?0:hides(.61)?Math.min(.5,high):high
}

// The two wings meet at one return stair. Keep both faces of an open doorway
// connected even when the observer is one room further away. In particular,
// a still-open fusuma must never reveal the renderer clear colour from the hall.
export function houseView(a:World){
  const id=a.id
  const onStair=id==='upstairs'
  const upper=id==='upperhall'||id==='room'||id==='closet'
  const high=onStair?galleryView(a):upper?1:0
  // The street is a continuous backing, independent of the door handle.
  return {
    room:high,
    closet:high,
    upperhall:high,
    upstairs:1,
    // The lower hall is the physical backing for the gallery. Keep it in
    // opaque depth for the full climb. Two simultaneous dissolves would
    // compete for one front depth texel, exposing sky on the last frame.
    genkan:1,
    // The kitchen wing extends beyond the upper end wall. It remains
    // visible from the bedroom threshold when looking along the landing.
    living:1,
    home:1,
  } satisfies Partial<Record<Place,number>>
}
