import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,repeat,sticker} from '../engine/art'
import {half,rng} from '../engine/math'
import {changeAt,railNames,carOffset} from '../world/network'
import {passer} from './extras'
import {timeline} from './seto'
import {openTrack,highCanopy,stationBench} from './boarding'

export const dark=metal('39394b',.231),silver=metal('c4c3b9',.546),steel=metal('75798a',.349)
const tube=lit('fff6db',1.309),white='fffae7'

export function posterBox(b:Kit,x:number,y:number,z:number,w:number,h:number,i:number,yaw=0){
  b.at(x,y,z,yaw,()=>{
    b.box(0,0,0,w+.162,h+.165,.185,dark,.018)
    b.box(0,0,.094,w+.081,h+.087,.067,lit(white,-.782))
    b.face(0,0,.133,w,h,sticker(i,.174))
    b.box(0,h*.5+.11,.048,w+.212,.07,.341,silver)
    b.box(0,h*.5+.065,.183,w,.037,.097,tube)
  })
}

export function lineTraffic(w:World,n=0){
  const r=rng(59+n)
  passer(w,n%2?13:11,[[8.438,.997,2,3],[3.793,1.189,3.75,4],[-6.298,1.277,2.633,4],[-10.383,1.136,1.137,6]],1.135+.136*r(),.987)
  passer(w,n%2?7:12,[[-7.251,-1.18,3.574,4],[-2.197,-.971,1.72,1],[9.437,-1.342,1.71,4],[-6.973,-.976]],.923+.124*r(),.965)
  const w1=w.actor(n%3===1?11:13,n%2===0?-4.566:5.348,.364,4,.978)
  w1.solid=false
}

export function terminalStation(w:World,id:'oe16',caption:string,seat='8e7497'){
  const b=w.kit,[jp,cn,english]=railNames[id]
  w.entry={x:-9.687,z:1.173,dir:3}
  w.bounds=[-12.5,12.252,-2.119,2.119]
  w.camera([-9.317,1.361,.213],11.288,18.23,8.434,{fov:26.276,followX:.918,followZ:.352,xMin:-12.423,xMax:10.294,zMin:-1.669,zMax:1.719})
  openTrack(w,id)
  highCanopy(w,id)
  stationBench(w,1.395,.063,seat)
  timeline(b,-12.218,.012,.016,0,13)
  timeline(b,-9.618,.014,1.43,half,9,true)
  for(let s of [-1,1]){
    const z=s*carOffset
    b.box(-12.913,-.46,z,1,.831,3.361,repeat('948895','concrete',1.831,1.224))
    b.rod([-12.418,-.886,z-.66],[-11.307,.342,z-.662],.094,dark,6)
    b.rod([-12.427,-.896,z+.66],[-11.305,.342,z+.662],.094,dark,6)
    b.box(-11.949,.147,z,.129,.182,1.786,dark)
    b.box(-11.88,.177,z,.043,.167,.891,'f3ecde')
    for(let j of [-1,1])b.cyl(-11.852,.249,z+j*.491,.109,.083,lit('f93941',1.717),10,.109,[0,0,half])
    b.section('Buffer stop rail '+s,()=>{
      b.box(-12.375,.594,s*2.505,.12,1.228,.12,silver)
      b.rod([-12.393,1.18,s*2.511],[-11.132,1.181,s*2.511],.058,silver)
      b.rod([-12.393,.717,s*2.511],[-11.132,.718,s*2.511],.058,steel)
    },.554)
  }
  lineTraffic(w,jp.length)
  w.inspect('站台方向牌',-6.212,.457,[caption,changeAt[id]??english],cn+'站的印章',1.364)
  // The next bay is the ticket gate. Its double-sided header is the
  // exit sign for this platform.
}
export function stationAmbience(w:World,center:[number,number,number],span:number,accent='e7eeff'){
  w.light.center.set(...center);w.light.span=span
  w.tune(m=>w.paint({top:'ccd2e3',bottom:'796b7c',sun:accent,power:.695,direction:[-4.353,8.789,-4.62],
    lights:.787,actor:.814,fog:'9798b0',fogNear:18.561,fogFar:38.533,bloom:.249,exposure:1.085,
    vignette:.371,falloff:1.097,focus:1.536,blur:1.318}))
}
