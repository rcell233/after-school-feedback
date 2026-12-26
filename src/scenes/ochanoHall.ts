import {wallSide} from '../engine/roomSection'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {paint,repeat,lit,metal} from '../engine/art'
import {dust,glow} from '../engine/effects'
import {half,clamp} from '../engine/math'
import {ahead} from '../engine/packet'
import {chrome,cocoa,copper,dark,honey,paper} from '../city/ochanoStock'

const start=5.376,stop=11.138,landing=8.257,flight=.28*9,u=2.992,width=1.53
const rise=3.264/18,brass=metal('eec68e',.638),wall=paint('9d6743','wood',.21)
const walnut=paint('664332','wood',.213)
function stairwell(b:Kit,upper:boolean,rails:number[]){
  const d=upper?stop-flight:start,low=upper?-1.632:0
  // The landing is one cast slab split in the middle. There is no extra
  // riser, teleported root or duplicate deck across the coordinate change.
  b.stair(0,0,0,()=>{
    b.box(u,low+(upper?0:1.632)-.131,-landing+(upper?-.1805:.1805),width,.261,.361,walnut)
    b.flat(u,low+(upper?0:1.632),-landing+(upper?-.1805:.1805),width,.361,honey)
    // Each riser ends inside its tread. Align the back of the oak with
    // the next riser, including the last one at the landing.
    const tread=.28,lip=.012,cap=.042,body=rise-cap*.5
    for(let j=0;j<9;j++){
      const y=low+(j+1)*rise,z=-d-(j+.5)*tread
      b.box(u,y-rise+body*.5,z,width,body,tread,wall)
      b.box(u,y-cap*.5,z+lip*.5,width+.022,cap,tread+lip,honey)
      b.box(u,y-.002,z+.112,width-.061,.006,.028,brass)
      b.box(u,y-.052,z+.145,width-.039,.023,.011,dark)
    }
  })
  for(const s of [-1,1]){
    const x=u+s*.744
    b.sight.part(rails[+(s>0)],'shell',()=>{
      b.rod([x,low-.073,-d+.012],[x,low+1.565,-d-flight-.012],.117,walnut,0,.049)
      b.line([[x,low+.938,-d+.071],[x,low+2.571,-d-flight+.066],[x,low+2.61,-d-flight-.035]],.032,cocoa)
      if(upper)b.rod([x,low+.938,-d+.071],[x,low+.938,-landing],.032,cocoa)
      else b.rod([x,low+2.61,-d-flight-.035],[x,low+2.57,-landing],.032,cocoa)
      for(let i=0;i<10;i++){
        const h=low+i*rise,z=-d-.28*i
        b.cyl(x,h+.464,z,.018,.934,chrome,6)
        if(i%4===0)b.cyl(x,h+.909,z,.043,.061,copper,8)
      }
    })
  }
}
/** The masonry, rails, suspended lamps and their hanging instruments
 * belong to one wall. Allocate addresses even on worker packet replay. */
export function musicWalls(w:World){
  const left=wallSide(w,'Showroom left bay','-x',[-4, -6.811,.67,13.55,.25,3.29])
  const right=wallSide(w,'Showroom right bay','x',[4,-6.811,.67,13.55,.25,3.29])
  const rear=wallSide(w,'Showroom rear rack','-z',[0,-13.416,8.5,.535,.24,3.317])
  return {left,right,rear,side:(s:number)=>s<0?left:right}
}
export type MusicWalls=ReturnType<typeof musicWalls>
function deck(b:Kit,upper:boolean,walls:MusicWalls){
  function panel(l:number,r:number,n:number,s:number){
    const x=(l+r)*.5,z=(n+s)*.5
    b.rooted(0,0,0,-1,()=>{
      b.box(x,-.095,z,r-l,.19,s-n,repeat(upper?'a57556':'b38d68','wood',(r-l)*.467,(s-n)*.563,.283))
      for(let i=0;i<Math.floor((r-l)/.296);i++){
        b.flat(l+i*.296,.0006,z,.0049,s-n,'694836')
      }
    })
  }
  if(upper){
    panel(-4.267,u-width/2,-13.596,-.171)
    // The thin strip along the outside wall carries no walking surface
    // across the stairwell. Cut the outer skirting with the wall itself.
    panel(u+width/2,4.267,-13.596,-stop)
    panel(u+width/2,4.267,-start,-.171)
    panel(u-width/2,u+width/2,-13.596,-stop)
    panel(u-width/2,u+width/2,-start,-.171)
    // Low guard at the upper landing keeps the sightline along the stairs.
    b.box(2.172,.134,-8.245,.132,.268,5.818,walnut)
    walls.right.part(()=>b.box(4.005,.01,-8.257,.496,.399,stop-start,walnut))
    b.box(3.132,.122,-5.332,1.942,.244,.079,walnut)
    for(let i=0;i<7;i++)b.cyl(2.174+i*.31,.542,-5.332,.023,.84,chrome,6)
    b.box(3.14,.956,-5.332,1.981,.07,.068,cocoa)
    b.box(0,.295,-.171,8.544,.587,.134,walnut)
    for(let i=-3;i<4;i++)b.box(i*1.36,.597,-.171,.041,.188,.186,chrome)
  }else{
    panel(-4.267,4.267,-13.596,-.034)
    b.rooted(0,0,0,-1,()=>b.flat(0,.004,-.766,2.172,1.369,paint('8e2921','cloth',.073)))
    for(let s of [-1,1]){
      b.rooted(0,0,0,-1,()=>{
        b.flat(1.064*s,.005,-.762,.018,1.363,'ce9356')
        b.flat(0,.005,-.766+s*.632,2.121,.018,'ce9356')
      })
      b.box(s*2.588,.235,-.169,2.913,.461,.112,cocoa)
    }
    b.rooted(0,0,0,-1,()=>b.box(0,.009,-.044,2.199,.018,.083,chrome))
    // Tall doors and the exterior merch are on the town's glass facade.
    // No duplicate leaves on this side of the frame.
    b.box(2.986,.828,-9.595,1.558,1.658,3.396,walnut)
    b.box(2.939,1.395,-12.351,2.498,2.793,2.489,repeat('765140','wood',2,1))
    b.box(2.943,2.756,-11.073,2.133,.276,.137,walnut)
    b.label(2.941,2.747,-10.993,1.236,.165,'2F　エレキギター',paper,'',.486)
  }
  walls.rear.part(()=>{
    b.box(0,1.63,-13.638,8.51,3.256,.149,repeat('79503d','wood',3,1,.162))
  })
  for(const side of [-1,1]){
    walls.side(side).part(()=>{
      b.at(side*4.234,0,-6.862,-side*half,()=>{
        b.box(0,1.619,-.019,13.496,3.234,.092,repeat(upper?'865539':'ae815c','wood',4.7,1,.197))
        b.box(0,.097,.041,13.495,.193,.073,walnut)
        b.box(0,2.867,.057,13.511,.204,.086,walnut)
        b.ao(0,0,.063,13.684,.789,.764,true)
        for(let j=-6;j<=6;j++)b.face(j,1.531,.039,.021,2.67,'714938')
      })
    })
  }
  walls.rear.part(()=>{
    b.ao(0,0,-13.493,8.732,.982,.816,true)
    b.box(0,3.091,-13.339,8.511,.332,.418,walnut)
    b.box(0,2.899,-13.122,8.318,.049,.062,lit('ffdfa6',1.827))
    for(let j=-5;j<=5;j++){
      const x=j*.757
      b.box(x,2.877,-13.219,.034,.36,.091,chrome)
      b.cyl(x,2.732,-13.136,.085,.164,paper,8,.067)
      b.cyl(x,2.65,-13.136,.079,.014,lit('ffe7b4',2.371),8)
    }
  })
}
function track(b:Kit,sign:number,upper:boolean){
  const n=!upper&&sign>0?6:15
  const len=n*.793,mid=-.533-len/2
  b.box(sign*3.528,3.037,mid,.056,.06,len,chrome)
  b.box(sign*3.896,3.047,mid,.163,.054,len,lit('ffe6c1',1.927))
  for(let j=0;j<n;j++){
    const z=-.927-j*.793
    b.box(sign*3.526,2.968,z,.045,.136,.04,chrome)
    b.at(sign*3.541,2.861,z,[0,0,sign*.31],()=>{
      b.cyl(0,0,0,.069,.137,paper,8,.053)
      b.cyl(0,-.067,0,.066,.015,lit('fff3ca',2.19),8)
    })
  }
}
function layout(w:World,upper:boolean){
  w.entry=upper?{x:.367,z:-10.658,dir:0}:{x:.158,z:-2.072,dir:4}
  w.bounds=[-4.029,4.03,-13.338,upper?-.486:-.186]
  w.restrict=(x,z)=>{
    if(!upper&&z>-.375&&Math.abs(x)>.922)return false
    if(z> -start+.061)return true
    if(x<=1.921)return true
    if(upper&&z<=-stop-.012)return true
    if(x<2.349||x>3.62)return false
    return upper?z<=-landing:z>=-landing
  }
  w.height=(x,z)=>{
    if(x<2.127||x>3.839)return 0
    if(upper&&z> -start+.061)return 0
    const k=(-z-(upper?stop-flight:start))/.28
    return rise*(clamp(Math.floor(k+.083)+1,0,9)-(upper?9:0))
  }
  w.camera(upper?[.298,1.283,-8.769]:[.047,1.397,-3.98],upper?9.762:9.324,
    upper?21.307:21.874,upper?6.731:7.514,{followX:.76,followZ:.934,fov:27.3,
      xMin:-2.397,xMax:3.328,zMin:-11.87,zMax:-2.875})
}
export function hall(w:World,upper:boolean){
  layout(w,upper)
  const walls=musicWalls(w)
  const rails=[-1,1].map(s=>{
    const d=upper?stop-flight:start,low=upper?-1.632:0
    return w.light.sight.register({label:'Guitar showroom: stair handrail '+s,padding:.472,releasePadding:.21,
      boxes:[[u+s*.744,-d-flight*.5,.149,flight+.34,low-.182,low+2.666]]})
  })
  if(!ahead()){deck(w.kit,upper,walls);stairwell(w.kit,upper,rails)}
  if(upper)w.kit.section('Guitar showroom · top landing rail',()=>{
    if(ahead())return
    const b=w.kit
    for(let i=0;i<=11;i++)b.cyl(2.167,.599,-5.423-i*.516,.016,.7,chrome,6)
    b.box(2.166,.948,-8.276,.076,.052,5.722,honey)
  },.416)
  for(const s of [-1,1]){
    if(!ahead())walls.side(s).part(()=>track(w.kit,s,upper))
  }
  w.light.center.set(0,2.15,-6.97);w.light.span=20.92
  const glass=w.light.lamp([.129,2.019,-.929],'abdfff',1.76,5.42)
  for(const s of [-1,1]){
    for(const z of [-2.639,-6.887,-10.414]){
      const y=(!upper&&s>0&&z< -5)?3.581:2.642
      w.light.lamp([s*2.949,y,z],s<0?'ffe7cc':'fff1d2',3.091,5.783).aim(s*4.02,.904,z-.393,53)
      glow(w,[s*3.424,2.786,z],1.125,'ffe4b5',.171)
    }
  }
  for(const x of [-2.423,.019,2.522])w.light.lamp([x,2.637,-12.312],'ffe5c5',2.319,4.746).aim(x,1,-13.319,51)
  w.light.lamp([-.723,2.662,-5.316],'ffd89e',1.782,5.672)
  w.light.lamp([2.953,upper?.57:3.103,-8.221],'ffbf73',1.842,4.12)
  dust(w,[0,1.467,-4.988],[7.746,3.31,10.194],90,'f7cf91',.38)
  w.tune(mode=>{
    const day=mode==='day',sun=mode==='sunset'
    glass.set(sun?'ffc375':day?'feead7':'8dd4ff',sun?3.278:day?2.442:mode==='night'?.686:1.307)
    w.paint({top:'aba3a8',bottom:'655469',sun:'ffe6cb',power:.465,actor:.715,
      direction:[-2.141,5.136,3.259],fogNear:15.978,fogFar:37.219,fog:'917887',
      focus:1.279,falloff:.734,blur:1.287,vignette:.428,bloom:.321,exposure:1.079,tint:'fffaf7'})
  })
  return walls
}
