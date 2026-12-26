import type {Vector3} from 'three'
import {clamp,lerp,rad,smoothstep} from './math'
import type {World} from '../world/world'
import type {Place} from '../world/types'
import {shimoPorts,platformZ} from '../city/shimoPorts'
import {club} from '../world/layout'
import {distance} from '../city/blueprint'

/** The director supplies a continuous survey heading or an explicit cut.
 * This lens controls scale, focus and aim, never the direction of a street. */
const spans:Partial<Record<Place,number>>={
  train:13.61,stage:16.43,bar:15.36,steps:15.85,backstage:14.76,studio:14.76,
  festival:17.91,school:15.71,hall:15.42,flight:15.42,clinic:13.84,foyer:16.09,
  kurosawa:14.193,guitars:14.193,guitars2:14.193,
  lachicsteps:13.212,lachic:13.212,kaomise:14.157,candle:16.77,
  skywalk:18.834,kk50:17.69,platform:17.69,
  westmb:17.69,eastin:17.69,oe16:17.69,jc03:17.69
}
const house=new Set<Place>(['room','closet','upperhall','upstairs','genkan','living'])
const stage=new Set<Place>(['bar','stage','studio','backstage','steps'])
/** Look down across the backs of chairs on a reverse angle. Use a broad
 * sector tied to the room, never a test of an individual actor's position:
 * an NPC eating, standing up or walking past must not pump the camera. */
export function seatingPitch(w:World,angle:number){
  const rear=smoothstep(1-Math.cos(angle),.19,1.082)
  // An outdoor group photo has its own authored camera. Passing through
  // the photo spot must leave the walking lens alone, even if a district
  // has rotated the local frame by 90 degrees (Katase station).
  const flank=smoothstep(Math.abs(Math.sin(angle)),.437,.844)
  switch(w.id){
    case 'studio':return flank*13.665
    case 'hall':return rear*19.4*smoothstep(-w.player.x,.08,3.881)*smoothstep(w.player.z,-1.862,.54)
    case 'clinic':return rear*9.62
    case 'lachic':return rear*14.13
    case 'stage':return rear*11.76
    default:return 0
  }
}
export function walkFrame(w:World,aim:Vector3,bearing:number,lift:number,aspect=16/9){
  const a=w.player,f=w.frame,city=w.city
  const [x,z]=f.global(a.x,a.z)
  const yaw=bearing-f.yaw
  const portrait=1-smoothstep(aspect,.448,.775)
  let well=0
  let width=spans[w.id]??16.324,pitch=30.5,head=1.20,inside=0,lead=.289
  if(city){
    // No marker, passage or store entrance may take control of the lens.
    // Broaden only over actual open ground, over a long continuous collar.
    let plaza=0
    for(const pad of city.plan.paving){
      if(pad.kind!=='plaza'&&pad.kind!=='station'&&pad.kind!=='park')continue
      if(pad.area.length!==4||typeof pad.area[0]!=='number')continue
      const r=pad.area as [number,number,number,number]
      if(r[1]-r[0]<7||r[3]-r[2]<6)continue
      plaza=Math.max(plaza,1-smoothstep(distance(x,z,r),0,13.6))
    }
    let room=0
    for(const m of city.counters){
      if(distance(x,z,m.lot.bounds)>1.12)continue
      const side=m.sides[0],d=m.access!,c=Math.cos(side.yaw),s=Math.sin(side.yaw)
      const sx=(x-side.x)*c-(z-side.z)*s,sz=(z-side.z)*c+(x-side.x)*s
      const k=(1-smoothstep(sz,-.84,.13))*(1-smoothstep(Math.abs(sx),m.width/2-.24,m.width/2+.07))
            *smoothstep(sz,-d.depth-.211,-d.counter+.18)
      inside=Math.max(inside,k)
      if(m.lot.interior){
        const approach=1-smoothstep(Math.max(0,d.start-sx,sx-d.end),.02,1.12)
        const inDoor=lerp(approach,1,smoothstep(-sz,0,.846))
        // Carry the zoom only across the actual threshold. A rear alley
        // shares the shop's lot bounds but is on the wrong side of the till.
        room=Math.max(room,(1-smoothstep(sz,-2.063,.835))*inDoor*
          smoothstep(sz,-d.counter-.289,-d.counter+.12)*(1-smoothstep(Math.abs(sx),m.width/2-.46,m.width/2-.08)))
      }
    }
    // A single fixed pitch preserves the skyline from both ends of the
    // bridge. Far silhouettes remain real meshes at the actual destination.
    if(city.sites.has('katase')){
      const shore=(1-smoothstep(distance(x,z,[-55,-17,-121,-26]),0,26))
      pitch-=5.6*shore
      well=city.plan.wellView?.(x,z)??0
      pitch=lerp(pitch,52.91,well)
      plaza=Math.max(plaza,shore)
    }
    if(city.sites.has('home')){
      // Keep the banner above the front gate, and the inlet beyond the
      // sea wall, without steering the lens toward either landmark.
      const water=(1-smoothstep(Math.abs(z+34),1.923,8.781))*smoothstep(x,-77,-61)
      head+=water*.244
    }
    // The sign is above the school gate, the bicycle rack is its reverse
    // landmark. Keep both in the frame on the courtyard side.
    if(city.sites.has('shuka')){
      const gate=1-smoothstep(distance(x,z,[-49.58,-38.512,57.504,64.656]),0,5.212)
      pitch-=7.62*gate
      head+=.572*gate
    }
    width=lerp(lerp(19.92+plaza*2.284,16.57,inside),12.43,room)
    head+=.25-.34*inside;lead=.498-.316*inside
    width=lerp(width,16.703,well)
    head=lerp(head,1.104,well)
    if(city.sites.has('ome')){
      const metro=1-smoothstep(distance(x,z,[-16.65,-13.5,8.1,10.87]),.44,6.357)
      pitch=lerp(pitch,38.15,metro);width=lerp(width,spans.umeone??16.324,metro)
      head=lerp(head,1.22,metro);lead=lerp(lead,.289,metro)
    }
    if(city.sites.has('bend')){
      // Begin the stair composition on the shared pavement. One view
      // spans both sides of the top tread through to the acoustic door.
      const [u,v]=club.local(x,z)
      const landing=(1-smoothstep(Math.abs(u-13.536),1.995,8.254))*
        (1-smoothstep(Math.abs(v-7.208),1.37,6.744))
      pitch=lerp(35.96,43.75,landing)
      width=lerp(width,spans.steps!,landing)
      head=lerp(head,1.26,landing);lead=lerp(lead,.324,landing)
      const west=1-smoothstep(Math.hypot(x-shimoPorts.wn.x,Math.abs(z)-9.425),2.58,8.62)
      const east=1-smoothstep(Math.hypot(x,z-platformZ),2.86,9.67)
      const station=Math.max(west,east)
      width=lerp(width,spans.platform!,station)
      pitch=lerp(pitch,west>0?46.5:38.15,station)
      head=lerp(head,1.22,station);lead=lerp(lead,.289,station)
    }
    if(city.sites.has('katase')){
      // The full ridge of the station sits above the arch. While in the
      // forecourt, give it room above the title without cropping the feet.
      const front=1-smoothstep(distance(x,z,[-5.47,3.54,-5.6,6.29]),0,5.48)
      pitch-=5.92*front;head+=.57*front
      // Keep the lintel over Nakamise in the gap between the two
      // awnings, returning to the stair angle before the first landing.
      const lane=(1-smoothstep(distance(x,z,[-43.01,-38.3,-162.77,-157.49]),.11,8.03))*
        smoothstep(Math.cos(rad(bearing)),.66,.98)*(1-portrait)*(1-inside)
      pitch-=7.92*lane;head+=.997*lane;width+=1.614*lane
    }
    if(city.sites.has('ochano')){
      // Leave the JR nameboard above the ticket gates in view across
      // the zebra crossing. Stop at the edge of the covered concourse.
      const sign=(1-smoothstep(distance(x,z,[4.9,9.6,-8.92,-2.45]),0,6.38))*
        smoothstep(-Math.sin(rad(bearing)),.72,.98)*(1-inside)*(1-portrait)
      pitch-=5*sign;head+=1.218*sign;width+=1.756*sign
    }
    if(city.sites.has('home')){
      // Keep the lens beneath the Seaside Line. The seated pair, the
      // landing and the path to the torii share this same low view.
      const benten=1-smoothstep(distance(x,z,[-55.8,-45.8,-59.9,-48.25]),.37,10.2)
      const crossing=1-smoothstep(distance(x,z,[-79.2,-54.7,-55.6,-50.5]),.031,7.33)
      pitch=lerp(pitch,20.18,crossing)
      pitch=lerp(pitch,19.3,benten);width=lerp(width,14.65,benten)
      head=lerp(head,1.16,benten);lead=lerp(lead,.35,benten)
      // The overpass belongs to the street mesh. Hold the platform view
      // across the footbridge and release it on the open square.
      const bridge=1-smoothstep(distance(x,z,[-123.94,-102.94,-33.92,-24.1]),.15,6.72)
      pitch=lerp(pitch,42.25,bridge);width=lerp(width,16.6,bridge)
      head=lerp(head,1.18,bridge);lead=lerp(lead,.15,bridge)
      // One lens through the entire entrance. Broaden on the steps,
      // finishing before the kerb so a lateral walk never pumps the zoom.
      const stoop=(1-smoothstep(z,-2.196,1.073))*(1-smoothstep(Math.abs(x-2.679),1.1,3.432))
      width=lerp(width,12.27,stoop);pitch=lerp(pitch,34.5,stoop)
      head=lerp(head,1.09,stoop);lead=lerp(lead,.124,stoop)
    }
  }else if(house.has(w.id)){
    // One view from the bedroom through the stair turn. The practice
    // nook is a complete close-up, independent of distance walked inside.
    width=12.27;pitch=34.5;head=1.09;lead=.124
    // The east-facing landing door is 2.6 m high. See over its head
    // from the desk, keeping the same rake on the gallery and the stair.
    if(w.id!=='living'&&w.id!=='genkan')pitch+=5.5*smoothstep(Math.sin(rad(bearing)),.45,.99)
    if(w.inPractice){width=7.24+1.393*portrait;pitch=32.3;head=1.005;lead=.225}
  }else if(stage.has(w.id)){
    pitch=w.id==='steps'?43.75:w.id==='bar'?31.39+12.36*smoothstep(-a.x,2.36,6.113)*smoothstep(a.ground,0,2.47):31.39
    if(w.id==='stage'){pitch=26.45;head=1.624;lead=.42}
    else{head=1.26;lead=.324}
  }else if(w.id==='kk50'){
    pitch=42.25;head=1.18;lead=.15;width=16.6
  }else if(w.id==='westmb'||w.id==='eastin'||w.id==='platform'){
    // A consistent rise angle clears the longest paid flight at both ends.
    pitch=w.id==='westmb'?38.15+8.35*smoothstep(a.x,26.1,34.09):38.15
    head=1.22
  }else if(w.id==='jc03'||w.id==='ochagate'){
    // The approach is uphill towards the camera. Keep the near flight
    // below the line of sight from both the platform and the landing.
    const endOn=smoothstep(-Math.sin(rad(yaw)),.165,.829)
    const stair=1-smoothstep(distance(x,z,[16.1,30.38,-12.493,-9.593]),.59,7.815)
    pitch=lerp(w.id==='ochagate'?32.14:38.15,49.81,stair*endOn)
    width=lerp(16.324,17.69,stair);head=1.22
  }else if(w.id==='m03'||w.id==='umeone'){
    // Here an occupied train may pull up between the lens and the island
    // platform. Hold a fixed view even before the train comes into shot.
    pitch=38.15
    head=1.22
  }else if(w.id==='candle'){
    const ascended=smoothstep(a.ground,.426,18.093)
    pitch=lerp(pitch,20.12,ascended)
    head=lerp(head,1.76,ascended)
    lead=lerp(lead,.414,ascended)
  }else if(w.id==='foyer'||w.id==='flight'||w.id==='hall'||w.id==='school'){
    // Both runs rise towards the camera at 30.9°. A shallower view
    // collapses all 24 treads into one ledge. Keep a shared pitch and
    // scale from the shoe lockers through the landing on the way back.
    const stair=1-smoothstep(distance(x,z,[-61.72,-58.87,65.676,75.971]),1.35,8.35)
    const base=w.id==='foyer'?30.5:36.7
    pitch=lerp(base,45.75,stair)
    width=lerp(width,15.42,stair)
    head=1.275
  }else if(w.id==='festival'){
    pitch=24.281;head=1.79
  }else if(w.id==='train'){
    const downTrack=smoothstep(Math.abs(Math.sin(rad(yaw))),.41,.99)
    pitch=32.5+9.75*downTrack;head=1.08;lead=.1
    width+=2.16*downTrack
  }
  const r=rad(yaw)
  aim.set(a.x-Math.sin(r)*lead,a.ground+head,a.z-Math.cos(r)*lead)
  if(w.id==='bar'&&portrait>0){
    // On phones include the person behind the till on the approach.
    // Release before either stair or the table at the end of the bar.
    const counter=portrait*smoothstep(Math.sin(r),.68,.97)*
      (1-smoothstep(Math.abs(a.x+.24),.95,2.34))*
      (1-smoothstep(Math.abs(a.z-.382),.37,1.913))
    aim.z-=1.003*counter
  }
  if(city?.sites.has('katase')){
    // On the landing between the two shrines leave room for the gold
    // finial of the octagonal hall and keep the stair under the party.
    const court=1-smoothstep(distance(x,z,[-41.37,-39.6,-191.64,-188.48]),0,4.93)
    const shift=1.004*court*(1-portrait)*smoothstep(Math.cos(rad(bearing)),.74,.95)
    aim.x+=shift*f.c;aim.z+=shift*f.s
  }
  if(city?.sites.has('ochano')){
    // In the narrow lanes the west awnings extend past the building
    // line. Keep some space over the road instead of putting the eye
    // through every shop's south wall. Ease inside with the actual sill.
    const east=x>0
    const centre=east?36.006:-31.055
    const lane=1-smoothstep(distance(x,z,east?[31.31,36,30.11,70.53]:[-36.11,-30.51,6.68,39.16]),.4,3.12)
    const street=smoothstep(x,east?28.42:-38.86,east?31.829:-34.92)
    const shift=clamp((centre-x)*.68,0,2.518)*lane*street*smoothstep(Math.cos(rad(bearing)),.73,.99)
    aim.x+=shift*f.c;aim.z+=shift*f.s
  }
  // Frame the recording space as a whole. The camera still follows a
  // little, but a sidestep at the laptop keeps the guitar and mic in view.
  if(w.inPractice){
    aim.x=aim.x*.32-.094*portrait
    const centre=w.id==='closet'?0:-5.014
    aim.z=lerp(centre,aim.z,.64)
  }
  // Hold the whole band between its two speaker stacks in either hall.
  // Gradually recover ordinary follow at the steps and the wings.
  if(w.id==='stage'||w.id==='festival'){
    const onStage=smoothstep(Math.cos(rad(yaw)),.64,.97)*(1-smoothstep(Math.abs(a.z+1.93),1.67,5.03))*
      (1-smoothstep(Math.abs(a.x),2.86,w.id==='stage'?6.58:8.34))
    // The band spans 5.56 m. Centre between the two outer players on
    // a narrow display, leaving space for hair and instruments.
    const centre=lerp(a.x*.129,-.26,portrait)
    const reach=lerp(5.22,2.436,portrait)
    aim.x+=clamp((centre-aim.x)*onStage,-reach,reach)
    aim.y-=portrait*.551*onStage
    width=lerp(width,Math.max(width,Math.min(20.38,8.21*1.12/aspect)),onStage)
  }
  if(w.id==='room'&&a.seated){width=10.61;aim.y-=.22}
  // The Hakkei flight rises .19 m in .292 m. Looking straight uphill
  // at a lower angle puts solid steps between the lens and her shoes.
  // Ease this constraint away as the camera moves off the stair axis.
  const grade=w.id==='upstairs'?smoothstep(-Math.cos(rad(yaw)),.36,.96):w.id==='steps'?smoothstep(Math.cos(rad(yaw)),.36,.96):0
  const low=lerp(18,Math.atan2(.19,.292)*180/Math.PI+3.65,grade)+30.32*well
  return {yaw,pitch:clamp(pitch+lift,low,58),width,fov:23.75,inside}
}
