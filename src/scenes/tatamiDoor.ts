import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {half,PI} from '../engine/math'
import {paint,metal,lit} from '../engine/art'
import type {Brick} from '../engine/sight'
import {doorTrack} from './doorTrack'
import {paperSeal} from './practicePaper'

const cedar=paint('936041','wood',.185),ink=paint('583633','wood',.114),pale=paint('c28d5e','wood',.163)
const brass=metal('d4a160',.471)
const plane=-1.468,centre=-.742,travel=1.495

// The landing and the tatami floor are perpendicular modelling frames.
// Both see the same face, pull and moving bottom rail. The landing stays
// loaded together with the bedroom regardless of the leaf position.
export function tatamiDoor(w:World,partition:number){
  const b=w.kit
  // Reading from the tatami, the timber uprights still frame the
  // moving leaf. The lintel alone would cut directly across her face.
  const whenNear=()=>Math.abs(Math.cos(w.streetYaw))>.8
  const panel:Brick=[plane+.062,centre,.116,1.54,.42,2.606]
  const slide=b.sight.register({label:'Landing: sliding paper door',boxes:[panel],
    attachedTo:partition,leaf:true,delay:.156,minOpacity:.42,hold:.066,supporting:()=>{
      const door=w.threshold('tatami')
      return !!door&&(door.shove>0||door.target===1&&door.angle<1)&&Math.sin(w.streetYaw)>.42
    }})
  b.at(plane,0,centre,half,()=>{
    b.box(0,.041,0,1.76,.036,.272,pale,.007)
    for(const sign of [-1,1]){
      b.box(0,.061,sign*.042,1.582,.008,.016,ink)
      b.box(0,.059,sign*.122,1.714,.009,.017,brass)
      b.box(.837*sign,.247,0,.12,.483,.206,cedar,.009)
      b.box(.837*sign,.079,0,.141,.148,.241,ink,.006)
      b.section('Tatami door: low jamb '+sign,()=>{
        b.box(.837*sign,.695,0,.117,.433,.205,cedar,.007)
        b.box(.837*sign,.909,0,.128,.039,.217,pale,.005)
        for(const face of [-1,1]){
          b.box(sign*.857,.728,face*.105,.049,.176,.009,ink)
          b.disc(sign*.857,.771,face*.113,.014,.011,brass,6)
        }
      },{attachedTo:partition,padding:.382,releasePadding:.151})
    }
    for(const s of [-1,1]){
      b.section('Landing: tatami jamb '+s,()=>{
        b.box(s*.837,1.812,0,.119,1.78,.207,cedar,.007)
        b.box(s*.803,1.782,.109,.054,1.741,.028,ink)
      },{attachedTo:partition,partition:true,open:whenNear})
    }
    b.section('Landing: tatami head',()=>{
      b.box(0,2.677,0,1.886,.133,.239,cedar,.009)
      b.box(0,2.74,0,1.911,.033,.246,pale)
      b.box(0,2.611,.002,1.581,.036,.111,ink)
      b.box(0,2.589,.073,1.549,.016,.017,lit('ffdf9a',.331))
    },{attachedTo:partition,partition:true,open:()=>whenNear()||Math.sin(w.streetYaw)>.42})
  })
  doorTrack(w,'tatami',panel[0],.004,centre+.78,0,1.556,partition)
  // Leave the fixed track and feet of the jambs on the floor. The
  // moving panel, including its lower paper strip, follows the wall.
  const door=w.moving(b=>b.sight.part(partition,'shell',()=>{
    b.box(0,.234,0,1.537,.339,.054,paint('fff0c5','cloth'))
    b.box(0,.109,0,1.536,.089,.086,ink)
    b.box(0,.404,0,1.537,.052,.091,cedar,.004)
    for(const s of [-1,1]){
      b.box(.737*s,.236,0,.061,.34,.087,ink)
      b.at(0,0,.032*s,s===1?0:PI,()=>{
        for(let i=-2;i<=2;i++)b.box(i*.233,.266,0,.016,.231,.014,pale)
        b.box(0,.188,0,1.412,.014,.011,cedar)
        b.box(0,.159,.001,1.414,.008,.012,brass)
      })
    }
    b.sight.part(slide,'shell',()=>leaf(b))
  }))
  const seal=w.moving(b=>b.sight.part(slide,'shell',()=>paperSeal(b)),door)
  seal.visible=false
  door.name='Tatami door'
  door.rotation.y=half
  door.position.set(panel[0],0,centre)
  w.frames.push(()=>{
    const exit=w.exits.find(e=>e.id==='tatami')
    seal.visible=!!exit?.mate.world.welcoming
    const angle=exit?.passage.angle??0
    door.position.z=panel[1]=centre-travel*angle
  })
}

function leaf(b:Kit){
  b.box(0,1.513,0,1.537,2.172,.066,paint('f3e6cf','cloth'))
  // The leading stile, wood grain and brass finger plate travel together
  // and stay legible when the track runs away from the camera.
  b.box(-.762,1.511,0,.076,2.188,.17,cedar,.008)
  b.box(-.803,1.509,0,.009,2.162,.061,pale)
  b.box(-.811,1.092,0,.014,.314,.083,brass,.006)
  b.box(-.82,1.092,0,.009,.231,.047,ink)
  b.box(0,2.605,0,1.59,.056,.119,pale,.005)
  for(const s of [-1,1]){
    b.box(.737*s,1.518,0,.061,2.185,.084,ink)
    b.at(0,0,.029*s,s===1?0:PI,()=>{
      b.box(0,2.352,0,1.414,.031,.022,cedar)
      b.box(0,2.384,0,1.414,.009,.023,pale)
      b.box(0,2.57,0,1.439,.066,.026,ink)
      b.disc(-.607*s,1.091,.008,.084,.017,metal('46312d'),16)
      b.ring(-.607*s,1.091,.018,.074,.01,brass,[0,0,0],16)
      b.disc(-.607*s,1.091,.018,.052,.006,metal('352434'),16)
    })
  }
}
