import type {World} from '../world/world'
import {singleFrame} from '../world/layout'
import {apron,sheets} from './pages'
import {middle} from './blueprint'
import {outdoor} from '../scenes/outside'
import {streetFabric} from './fabric'
import {shimoFabric,shimoTown} from './shimo'
import {ochanoFabric,ochanoTown} from './ochano'
import {koenjiTown,koenjiFabric} from './koenji'
import {inokashira} from './inokashira'
import {horizon} from './skyline'
import {enoshimaFabric} from './enoshima'
import {islandTown} from './enoshimaSite'
import {terraceGarden} from './terraceGarden'
import {divider} from './edges'
import {townBuilding} from './buildings'
import {streetFurniture} from './furniture'
import {utilityGrid} from './serviceRun'
import {wiresPlaced} from './koenjiFittings'
import {wires} from '../scenes/road'
import {ahead} from '../engine/packet'

function powerLines(w:World){
  // Replayed geometry still needs the same visibility slots as the worker.
  const baked=ahead()
  const {poles,spans}=utilityGrid(w.city!.plan,wiresPlaced),b=w.kit
  if(!baked)for(const p of poles)streetFurniture(w,p)
  b.noCast(()=>{
    for(const {a,b:end,sag,count,overHouse} of spans){
      if(!overHouse){
        if(!baked)wires(b,a,end,sag,count)
        continue
      }
      // Only the feeder directly above the open house shares the roof cut.
      const feeder=b.sight.register({label:'Coast service line 6–7',permanent:true,
        open:()=>w.homeOpen,hold:0,boxes:[[(a[0]+end[0])/2,(a[2]+end[2])/2,
          Math.hypot(end[0]-a[0],end[2]-a[2]),.838,5.231,8.526,Math.atan2(a[2]-end[2],end[0]-a[0])]]})
      if(!baked)b.sight.part(feeder,'shell',()=>wires(b,a,end,sag,count))
    }
  })
}

export function streetSheet(w:World,tag:string){
  const plan=w.city!.plan
  w.panel=tag
  w.frame=singleFrame
  w.active=false
  const sheet=sheets(plan).get(tag)
  if(sheet){
    w.footprint=sheet.cover
    const [x,z]=middle(sheet.cover)
    w.entry={x,z}
    outdoor(w,{span:30,center:[x,2,z]})
    for(const e of sheet.walls)divider(w,e)
    for(const [area,seed] of sheet.gardens)terraceGarden(w,area,seed)
    for(const lot of sheet.lots)townBuilding(w,lot)
    for(const prop of sheet.street){
      const {x,z,style,size}=prop
      const narrow=style==='lamp'||style==='mirror'||style==='twin'
      const upright=style==='parkBoard'||style==='guide'||style==='phone'||style==='lockers'||style==='drink'||style==='shade'||style==='stack'||style==='photo'
      const radius=(style==='tree'?.957:narrow?.178:.482)*size
      const low=style==='bench'||style==='pot'||style==='bollard'||style==='loadingBay'||style==='seedlings'||style==='handcart'||style==='mooring'
      // A whole canopy can cover a sprite even when the trunk misses it.
      // Include the actual baked leaves and hanging sign in the test.
      const draw=()=>streetFurniture(w,prop)
      if(style==='zelkovaSeat'||style==='leafLitter')draw()
      else if(!low&&w.light.sight.slots.length<250&&(style==='tree'||narrow||upright)){
        // Ordinary edges and low furniture remain opaque. A solid canopy
        // or sign that actually masks the face can become translucent as
        // one object. Keep a recognizable foreground and the original depth.
        w.kit.section('Street: '+style+' @ '+x+','+z,draw,{
          minOpacity:style==='tree'?.29:.32,hold:.176,releasePadding:.106
        })
      }else w.kit.rooted(x,plan.height(x,z),z,low?-1:Math.max(.12,radius),draw)
    }
  }else if(tag===apron){
    outdoor(w,{span:39,center:[0,2.28,0]})
    if(plan===shimoTown){shimoFabric(w);inokashira(w);horizon(w)}
    else if(plan===ochanoTown){ochanoFabric(w);horizon(w)}
    else if(plan===koenjiTown){koenjiFabric(w);horizon(w)}
    else if(plan===islandTown){enoshimaFabric(w);horizon(w)}
    else streetFabric(w)
    powerLines(w)
  }else throw new Error('No sheet '+tag)
}
