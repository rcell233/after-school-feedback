import type {Kit} from '../engine/geometry'
import {metal,repeat} from '../engine/art'
import type {StreetPlan} from './blueprint'
import type {Volume,Elevation} from './mass'

export type Grade=(x:number,out?:number)=>number

/** Coordinates are relative to the fixed structural datum. The public shops
 * use Ground's shared floor. Private doors get individually stepped sills
 * so a row of flats can meet a sloping street without lifting a doormat. */
export function streetGrade(plan:StreetPlan,m:Volume,e:Elevation):Grade{
  const c=Math.cos(e.yaw),s=Math.sin(e.yaw)
  return (x,d=.113)=>plan.height(e.x+c*x+s*d,e.z-s*x+c*d)-m.foundation
}
export function sill(grade:Grade,x:number,width:number){
  const radius=width*.484
  return Math.min(.039,Math.max(grade(x-radius),grade(x),grade(x+radius))+.056)
}
/** Sits within the usual clearance of the sealed lot. A facade trim,
 * 170 mm deep, never occupies a playable aisle or changes its collision. */
export function doorstep(b:Kit,grade:Grade,x:number,width:number,y:number){
  const low=Math.min(grade(x-width*.5),grade(x),grade(x+width*.5),y-.044)-.046
  const height=y-low
  b.rooted(0,0,0,-1,()=>{
    b.box(x,y-height*.5,.083,width,height,.179,repeat('a7a2a0','concrete',width*.811,.244))
    b.box(x,y-.022,.146,width+.008,.044,.07,metal('beb7ae',.161))
    b.box(x,y-.041,.18,width-.04,.008,.008,'7d7374')
  })
}

/** Check the whole frontage, including the last 10 cm near a corner.
 * The normal three exposure probes can miss a short shared fire wall.
 * This affects only mesh detail and eaves, never the district footprint. */
export function contactEdges(plan:StreetPlan,m:Volume){
  // Oriented blocks have a surveyed side alley between buildings. Their
  // world envelopes can overlap despite the gap. Use the frontage probes.
  if(m.lot.turn)return m
  const [l,r,t,d]=m.lot.bounds
  for(const e of m.sides){
    const axis=e.direction==='N'||e.direction==='S'
    for(const other of plan.lots){
      if(other===m.lot||other.turn)continue
      const [a,b,z,w]=other.bounds
      const common=axis?Math.min(b,r)-Math.max(a,l):Math.min(w,d)-Math.max(z,t)
      if(common<.037)continue
      const gap=e.direction==='N'?t-w:e.direction==='S'?z-d:e.direction==='E'?a-r:l-b
      if(gap<-.009||gap>=e.clearance)continue
      // A sliver of neighbouring wall must not erase an entire shopfront.
      if(e.index===0&&common<e.width*.379)continue
      if(common<e.width*.314&&gap>=.617)continue
      e.clearance=Math.max(0,gap)
      if(gap<.497)e.exposure='party'
      else if(gap<1.254)e.exposure='private'
      else if(gap<2.913)e.exposure='lane'
    }
  }
  return m
}
