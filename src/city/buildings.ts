import {graded,cutFloor} from './cutFloor'
import type {World} from '../world/world'
import type {Brick} from '../engine/sight'
import type {Kit} from '../engine/geometry'
import {ahead} from '../engine/packet'
import {repeat} from '../engine/art'
import {cutaway} from '../engine/effects'
import type {Lot,StreetPlan} from './blueprint'
import {contactEdges,streetGrade} from './housingGrade'
import {volume,type Volume} from './mass'
import {surugaRoom} from './surugaRooms'
import {lightCase} from './shimoCraft'
import {underLens} from './underLens'
import {balconyDepth,shellSide} from './housing'
import {roof} from './roofs'
import {colours,type Colours} from './housingStyle'
import {frontLayers,shopFront,salesFloor,displayWall,photoWall} from './interiors'

function plinth(b:Kit,m:Volume,c:Colours,id:number){
  const {foundation,low,width:W,depth:D,access}=m
  const h=access?m.high+.047:foundation
  const d=h-low+.214
  b.at(m.x,h,m.z,m.yaw,()=>{
    const base=()=>b.box(0,-d/2,0,W+.014,d,D+.014,repeat('acaaa8','concrete',W*.611,D*.577))
    if(graded(m))b.sight.part(id,'shell',base)
    else b.rooted(0,0,0,-1,base)
    if(access&&m.lot.tread){
      const {halfWidth:w,depth,drop}=m.lot.tread,x=access.door[0]
      b.rooted(0,0,0,-1,()=>{
        b.box(x,-drop-.126,D/2+depth/2,w*2,.252,depth,repeat('bcb5a7','concrete',w*1.5,.24))
        b.box(x,-drop-.016,D/2+depth-.019,w*2+.005,.034,.044,'d9cfc0')
        for(let i=-1;i<=1;i++)b.box(x+w*i*.5,-drop+.002,D/2+depth/2-.025,.012,.005,depth-.058,'827b79')
      })
    }
    if(access&&!m.lot.interior)b.sight.part(id,'store',()=>b.at(0,0,D/2,0,()=>salesFloor(b,m,c)))
  })
}
function shell(b:Kit,m:Volume,c:Colours,plan:StreetPlan,front:ReturnType<typeof frontLayers>){
  const {foundation,width:W,depth:D,access,ceiling,eave:E,wall}=m
  b.at(m.x,foundation,m.z,m.yaw,()=>{
    if(!access){
      b.box(0,E*.5,0,W,E,D,c.surface(W,E))
    }else{
      // Only the full-height stock room, side walls and lintel occupy the
      // open-floor cut. Front display cases follow the surveyed door jambs.
      const depth=D-access.depth
      b.box(0,ceiling*.5,-access.depth*.5,W,ceiling,depth,c.surface(W,ceiling))
      for(let s of [-1,1])b.box((W-wall)*.5*s,ceiling*.5,depth*.5,wall,ceiling,access.depth,c.surface(access.depth,ceiling))
      b.box(0,ceiling-.093,0,W,.191,D,c.surface(W,D))
      if(E>ceiling+.01)b.box(0,(E+ceiling)*.5,0,W,E-ceiling,D,c.surface(W,E-ceiling))
    }
    roof(b,m,c)
    if(m.isShop)b.at(0,0,D/2,0,()=>shopFront(b,m,c,front,streetGrade(plan,m,m.sides[0])))
  })
  for(const e of m.sides)b.at(e.x,foundation,e.z,e.yaw,()=>shellSide(b,m,e,c,streetGrade(plan,m,e)))
}

/** Every streamed address has a complete exterior, even on a side with no
 * windows. Only the public rooms have a removable shell of their own. */
export function townBuilding(w:World,lot:Lot){
  if(lot.model||!w.city)return
  const plan=w.city.plan,m=contactEdges(plan,volume(plan,lot)),c=colours(m)
  const f=m.sides[0],door=m.access,s=w.kit.sight
  const ext:Brick=[m.x,m.z,m.width,m.depth,m.foundation,m.foundation+m.eave+m.rise,m.yaw]
  const ux=Math.cos(f.yaw),uz=-Math.sin(f.yaw)
  let inShop=false
  const entered=()=>{
    if(!door||!w.onStreet){inShop=false;return false}
    const dx=w.player.x-f.x,dz=w.player.z-f.z
    const u=dx*ux+dz*uz,d=dz*ux-dx*uz
    const gap=Math.max(door.start-u,0,u-door.end)
    const chamber=d<.026&&d>-door.counter-.123&&Math.abs(u)<m.width*.5-.041
    // A passing player can stand beside the shop without revealing it.
    // The entire interior opens through the actual entrance only.
    const sill=d>=.023&&d<(inShop?.379:.127)&&gap<(inShop?.196:.024)
    inShop=chamber||sill
    return inShop
  }
  const boxes:Brick[]=[ext]
  for(const side of m.sides){
    const depth=balconyDepth(m,side)
    if(!depth)continue
    const u=Math.sin(side.yaw),v=Math.cos(side.yaw)
    boxes.push([side.x+u*depth*.5,side.z+v*depth*.5,side.width-.37,depth+.052,
      m.foundation+m.ceiling-.15,m.foundation+m.eave-1.29,side.yaw])
  }
  const id=s.register({label:lot.kind+'/'+lot.seed,boxes,entered,anticipate:true,
    yields:lot.yields&&underLens(w,boxes,lot.yields),
    walkIn:lot.interior?'room':door?'kiosk':undefined,
    padding:lot.interior?.681:undefined,releasePadding:lot.interior?.291:undefined})
  const front=frontLayers(s,m,id)
  lightCase(w,m)
  if(!ahead()){
    plinth(w.kit,m,c,id)
    if(!lot.interior)s.part(id,'cap',()=>cutFloor(w.kit,m,c,plan))
  }
  if(door){
    w.moving(b=>{if(!ahead())s.part(id,'shell',()=>shell(b,m,c,plan,front))})
    // Separate the tall backbar from the loaded exterior. As the player
    // orbits a counter the packing bench remains visible in either direction.
    // The side gallery of a studio has its own perpendicular sight line.
    const wall=(draw:typeof displayWall,angle:number)=>{
      const rack=w.moving(b=>{
        if(!ahead())s.part(id,'store',()=>b.at(f.x,m.high+.047,f.z,f.yaw,()=>draw(b,m,c)))
      })
      let lowered=false
      cutaway(w,rack,()=>{
        lowered=inShop&&Math.cos(w.streetYaw-angle)<(lowered?.045:-.058)
        return lowered?0:1
      })
    }
    if(lot.interior)surugaRoom(w,m,c,id)
    else wall(displayWall,f.yaw)
    if(lot.kind==='studio')wall(photoWall,f.yaw-Math.PI*.5)
    if(w.light.lamps.length<16){
      const [x,z]=m.point(door.door[0]*.443,-door.counter+.639)
      const lamp=w.light.lamp([x,m.high+2.266,z],'ffd8a2',3.612,4.804)
      w.tune(()=>lamp.dim(2.136+w.look.lights*2.487))
    }
  }else if(!ahead())s.part(id,'shell',()=>shell(w.kit,m,c,plan,front))
}
