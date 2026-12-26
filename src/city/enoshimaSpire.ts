import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {metal,lit,paint,repeat} from '../engine/art'
import {half,PI,TAU,type V3} from '../engine/math'
import {star,cutaway} from '../engine/effects'
import {reflect} from '../engine/water'
import {tower,towerFloor,gardenY,blend} from './enoshimaSite'

export const obsY=towerFloor-gardenY,ringRadius=5.266
const chalk=metal('edece4',.496),rail=metal('c0d7dc',.823),frame=metal('8c9da3',.593)
const seaGlass=paint('87c2d7','glass',.593,-.941)
const [tx,tz]=tower
const rib=(yaw:number,r:number,h:number):V3=>[Math.sin(yaw)*r,h,Math.cos(yaw)*r]
/** Anechoic lower cylinder and the ribbed observation head are different
 * diameters. Each brace terminates on a loaded ring. The lobby is open at
 * the east door, including behind its fascia and below the entrance slab. */
function plinth(b:Kit,w:World){
  const atDoor=()=>w.observer==='candle'||Math.hypot(w.player.x-tx+6.78,w.player.z-tz)<2.31
  b.cyl(0,-.23,0,6.684,.429,paint('697e87','sandstone',.143),24)
  for(let j=0;j<24;j++){
    if(j===18)continue
    const a=j*TAU/24
    const panel=()=>b.at(0,0,0,a,()=>{
      b.box(0,1.461,6.532,1.696,2.975,.124,j%6?seaGlass:paint('a8a09e','concrete'))
      b.box(0,.278,6.513,1.756,.514,.287,paint('969c9c','sandstone',.181))
      b.box(0,2.833,6.531,1.761,.351,.332,'d6d7c9')
      b.box(.851,1.403,6.477,.156,2.875,.29,frame)
      b.box(0,1.114,6.595,1.697,.084,.069,chalk)
      b.box(0,2.416,6.593,1.697,.047,.068,frame)
      b.box(.027,2.997,6.823,1.808,.047,.232,lit('fff5d5',-1.472))
    })
    // Cut on a mullion, never through the centre of a curved bay.
    // The two returns of the lobby door face opposite sides of the axis.
    b.section('Sea Candle glass '+j,panel,{padding:.533,
      open:()=>atDoor()&&Math.cos(w.streetYaw-a)>.047})
  }
  // The physical threshold at x=-7.0 stays clear of glazing and signs.
  b.at(-6.784,0,0,-half,()=>{
    for(const s of [-1,1]){
      b.section('Sea Candle jamb '+s,()=>{
        b.box(s*1.332,1.296,.015,.297,2.61,.616,frame,.028)
        b.box(s*1.332,.214,.016,.31,.431,.647,'6e797f')
        b.box(s*1.332,1.357,.366,.195,1.333,.062,lit('ffe7c1',-1.539))
      },{padding:.841,open:()=>atDoor()&&s*Math.cos(w.streetYaw)>.032})
    }
    b.section('Sea Candle porch',()=>{
      b.box(0,2.716,.044,3.728,.647,.888,'34526b',.046)
      b.label(0,2.714,.499,3.348,.411,'江の島シーキャンドル','fbf6e7','',-.971)
      b.box(0,3.119,.318,4.359,.183,1.854,chalk,.033)
      b.box(0,2.369,.306,2.436,.047,.296,lit('ddf6ff',-1.891))
    },0.617)
    b.flat(0,-.004,.043,2.377,.867,repeat('7d898c','steel',2,1))
  })
}
// The exposed lower frame stays complete when the enclosed observation
// room replaces the opaque outside glazing. Both use this same mesh.
export function observationFrame(b:Kit,riding=false){
  b.cyl(0,3.197,0,7.016,.378,paint('dadbcf','stucco',.267),24,6.674)
  b.ring(0,3.342,0,6.744,.092,chalk,[half,0,0],36)
  b.cyl(0,3.801,0,4.811,.884,'91a29f',20,4.376)
  // The distant tower has an enclosed service core. Inside, the moving
  // glass car owns the shaft and its floor. Neither a cap across the
  // well nor a solid cylinder may intersect that car.
  if(!riding)b.cyl(0,(obsY+3.682)*.5,0,1.679,obsY-3.486,paint('869197','steel',.421),16,1.564)
  for(let j=0;j<16;j++){
    const a=j*TAU/16
    b.rod(rib(a,1.676,3.978),rib(a,1.575,obsY),.079,chalk,5)
  }
  for(let i=0;i<6;i++){
    const y=3.856+i*2.502
    b.ring(0,y,0,3.212+i*.362,.109,chalk,[half,0,0],24)
    b.ring(0,y-.047,0,3.066+i*.362,.05,lit('cfedff',-1.011),[half,0,0],24)
  }
  // One six-turn external spiral behind the load-bearing lattice.
  let prev:V3|undefined
  for(let i=0;i<=(riding?86:94);i++){
    const a=i*TAU*6/94,y=3.751+i*.151,r=1.903+i*.0068
    b.at(0,0,0,a,()=>{
      b.box(0,y,r,.82,.086,1.46,frame)
      b.box(0,y-.037,r+.658,.844,.136,.118,'d4d7cd')
      b.cyl(0,y+.45,r+.683,.023,.906,chalk,5)
    })
    const p=rib(a,r+.683,y+.906)
    if(prev)b.rod(prev,p,.023,chalk,5)
    prev=p
  }
  for(let j=0;j<12;j++){
    const a=j*TAU/12
    b.rod(rib(a,3.127,3.387),rib(a,5.375,obsY+.016),.174,lit('f7fcf8',-.673),8,.133)
    for(let k=0;k<5;k++){
      const h=3.856+k*2.502,r=3.212+k*.362
      b.rod(rib(a,r,h),rib(a+PI/6,r+.362,h+2.502),.067,chalk,6)
      b.rod(rib(a+PI/6,r,h),rib(a,r+.362,h+2.502),.051,frame,6)
      b.cyl(...rib(a,r,h),.212,.144,rail,7)
    }
  }
  b.lathe(0,obsY,0,[[1.633,-2.312],[3.981,-2.027],[5.189,-1.412],[5.647,-.543],[5.612,-.156],[riding?2.03:0,-.135]],paint('e0e4de','steel',.384,-.183),36)
  b.lathe(0,obsY,0,[[5.677,-.804],[5.677,-.518]],lit('6fbbdd',-1.973),36)
}
function skeleton(b:Kit){
  observationFrame(b)
  b.cyl(0,obsY+1.361,0,ringRadius,3.031,paint('91c5d1','glass',.768,-1.437),24,5.466)
  b.cyl(0,obsY+3.056,0,5.733,.603,chalk,36)
  for(let i=0;i<24;i++){
    const a=TAU*i/24
    b.rod(rib(a,ringRadius,obsY-.103),rib(a,5.518,obsY+2.943),.036,rail,7)
    if(i%2===0)b.rod(rib(a,5.294,obsY-.34),rib(a+.113,5.662,obsY+3.147),.122,chalk,7)
    b.rod(rib(a,4.949,obsY+3.169),rib(a,4.977,obsY+4.416),.051,chalk,6)
  }
  b.ring(0,obsY+4.379,0,4.957,.074,rail,[half,0,0],32)
  b.ring(0,obsY+3.297,0,5.688,.078,lit('cceaff',-.997),[half,0,0],32)
  b.cyl(0,obsY+3.748,0,2.354,1.558,paint('e2dfd3','tile',.241),18)
  b.cyl(0,obsY+4.799,0,2.054,.646,frame,18,1.557)
  b.cyl(0,obsY+5.548,0,1.494,.977,lit('fffadb',-3.105),20)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    b.rod(rib(a,1.514,obsY+5.002),rib(a,1.499,obsY+6.063),.071,frame,6)
  }
  b.cyl(0,obsY+6.164,0,1.771,.331,chalk,24,1.667)
  b.cyl(0,obsY+6.555,0,1.594,.467,'d6d8d3',24,.637)
  b.cyl(0,obsY+7.639,0,.072,2.175,rail,7,.027)
  b.oval(0,obsY+8.814,0,.156,.199,.156,lit('fc5450',-2.986),7)
}
export function candleShell(w:World){
  const sight=w.light.sight
  const spire=sight.register({label:'Sea Candle lighthouse',boxes:[
    [tx,tz,7.736,7.736,gardenY+3.211,towerFloor],
    [tx,tz,11.46,11.46,towerFloor-1.21,towerFloor+5.61]
  ],padding:.432})
  const shell=w.moving(b=>sight.part(spire,'shell',()=>b.at(tx,gardenY,tz,0,()=>skeleton(b))))
  // One set of jambs and glass mullions spans the lobby and the garden.
  // A duplicate on the active floor used to return during the handoff.
  w.moving(b=>b.at(tx,gardenY,tz,0,()=>plinth(b,w)))
  reflect(shell)
  const beacon=star(w,[tx,towerFloor+5.572,tz],'b9f7ff',7.611,.561)
  const dist=()=>Math.hypot(w.player.x-tx,w.player.z-tz)
  const inside=()=>!w.onStreet&&dist()<8.643
  cutaway(w,shell,()=>inside()?0:blend((dist()-6.459)/3.023))
  w.frames.push((_,t)=>{
    beacon(inside()?0:sight.slots[spire].weight*w.look.lights*(.281+1.163*Math.pow(.5+.5*Math.cos(t*1.683),8)))
  })
}
