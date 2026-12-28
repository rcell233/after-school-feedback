import type {Kit} from '../engine/geometry'
import type {World} from '../world/world'
import {lit,metal,repeat} from '../engine/art'
import {serviceRun} from '../scenes/road'
import {koenjiY} from './koenjiTerrain.ts'
import {places,schoolMasts,parkMasts} from './koenjiSurvey.ts'
import {signsPlaced} from './koenjiFittings.ts'
import {avenueTraffic} from './koenjiTraffic.ts'
import {campusExterior} from './koenjiCampus.ts'
import {bays} from './koenjiSites.ts'
import {koenjiPaving} from './koenjiPaving.ts'

function directionSigns(b:Kit){
  for(const {point:[x,z],a,c,b:second} of signsPlaced.map(q=>({...q,c:q.b.includes('高校')||q.a.includes('学校')?'a3424c':'356657'}))){
    b.at(x,koenjiY(x,z),z,0,()=>{
      b.cyl(0,1.318,0,.051,2.671,metal('6d757e'),8)
      b.cyl(0,.168,0,.098,.347,'878789',8)
      b.section('Koenji · street sign '+a,()=>{
        b.box(0,2.322,0,1.746,.839,.09,metal('656f79'),.032)
        for(const s of [0,Math.PI])b.at(0,0,0,s,()=>{
          b.label(0,2.501,.057,1.669,.356,a,'fffbe0','305575',.283)
          b.label(0,2.115,.057,1.669,.345,second,'fff6d6',c,.296)
        })
        b.box(0,2.756,0,1.823,.042,.158,'69646a')
      },0.621)
      b.box(0,.822,.063,.19,.327,.032,'335970')
      b.label(0,.834,.081,.168,.281,'杉','fff7de','',.15)
    })
  }
}
function roadWorks(b:Kit){
  const [x,z]=places.WExit,y=koenjiY(x+1.086,z)
  b.at(x,y,z,Math.PI/2,()=>{
    for(let j=0;j<4;j++){
      const u=(j-1.5)*1.963
      b.at(u,koenjiY(x+1.388,z-u)-y,1.388,0,()=>{
        for(const s of [-1,1]){
          b.box(.862*s,.468,0,.074,.937,.066,'dc754f')
          b.box(.862*s,.075,0,.422,.138,.413,'52494c')
        }
        b.box(0,.729,0,1.912,.262,.074,'efba4e')
        for(let i=-3;i<=3;i++)b.box(i*.257,.737,.04,.109,.251,.018,'2b2b3c',0,[0,0,-.338])
        b.oval(.863,.989,.01,.132,.123,.137,lit('ff5629',1.459),7)
      })
    }
    b.box(0,1.361,1.086,3.26,.811,.105,'314164')
    b.label(0,1.357,1.158,3.147,.674,'舗装工事　迂回路','ffedc4','23466f',.385)
    b.box(0,.842,1.072,.109,1.596,.104,'636063')
  })
}
/** Wheel stops and the board of the car park on the garden lane. */
function carPark(b:Kit){
  for(const x of bays.x)for(const s of [-1,1]){
    const u=x+s*.61
    b.box(u,koenjiY(u,55.18)+.061,55.18,.617,.121,.161,repeat('c9c3b6','concrete',.4,.1),.017)
  }
  const [x,z]=[-39.58,50.16]
  b.at(x,koenjiY(x,z),z,0,()=>{
    b.cyl(0,1.083,0,.041,2.167,metal('7b8287'),8)
    b.cyl(0,.061,0,.109,.123,'a39c93',8)
    b.box(0,1.713,0,1.013,.887,.053,'f3ecdd',.013)
    for(const s of [0,Math.PI])b.at(0,0,0,s,()=>{
      b.label(0,1.961,.029,.937,.257,'月極 駐車場','fff6e0','326a96',.09)
      b.label(0,1.687,.029,.937,.189,'空きあり','c2413c','',.09)
      b.label(0,1.451,.029,.937,.141,'松ノ木不動産','4a525d','',.09)
    })
  })
}
function cabling(b:Kit){
  serviceRun(b,schoolMasts,32,.514,2,false,koenjiY)
  serviceRun(b,parkMasts,376,.488,1,false,koenjiY)
}
export function koenjiFabric(w:World){
  const b=w.kit
  koenjiPaving(w.city!.plan).upload(b)
  directionSigns(b)
  roadWorks(b)
  carPark(b)
  cabling(b)
  avenueTraffic(w)
  campusExterior(w)
}
