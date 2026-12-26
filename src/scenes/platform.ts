import type {World} from '../world/world'
import {half} from '../engine/math'
import {metal,repeat} from '../engine/art'
import {outdoor} from './outside'
import {stationBench} from './boarding'
import {diagram,parapet,outdoorSign} from './railworks'
import {platformFloor,aluminium,body,iron,tube} from './interlevel'
import {groupPortrait} from './extras'
import {floorGuide} from './platformFixtures'
import {eastRise,westRise} from './keio'

/** The platform and both stairs share a single, level tactile route. The
 * bearings are real directions in the town: west on the left, central on
 * the right. Every door is reached from that route without crossing tracks. */
export function platform(w:World){
  const b=w.kit,l=10-westRise.b,r=eastRise.b
  w.entry={x:3.208,z:.126,dir:4}
  w.bounds=[l-.004,r+.004,-2.118,2.118]
  w.restrict=(x,z)=>(x>l+.351||Math.abs(z)<.769)&&(x<r-.352||Math.abs(z)<1.105)
  w.camera([3.208,1.411,.224],14.26,26.72,-4.1,
    {followX:1,followZ:.723,xMin:l,xMax:r,zMin:-1.631,zMax:1.28,fov:26.271})
  outdoor(w,{span:43.27,center:[1.36,1.287,0],focus:1.658,falloff:1.224,blur:1.219,fog:[21.34,68.56],
    look:m=>({power:m==='day'?1.504:m==='sunset'?2.211:.597,exposure:1.053,actor:.859,bloom:.269})})
  const violet='615993',pink='be2d66',z=2.433
  platformFloor(w,'platform',l,r,[],violet)
  const mk=metal('726b79')
  b.box((l+r)/2,.016,0,r-l,.012,.251,repeat('e4b84d','blinds',48,.256))
  // Glossy glazed station nameboards on the rear parapet, on the far side
  // of the running track. No header across a walking or boarding line.
  for(const x of [-10.9,3.91]){
    b.section('Inokashira nameplate '+x,()=>{
      for(const s of [-1,1])b.box(x+s*1.473,1.052,-9.831,.088,3.843,.104,mk)
      outdoorSign(b,x,2.116,-9.751,3.991,'下 北 沢','Shimo-kitazawa',violet,'IN 05',.914)
      b.box(x,2.631,-9.846,4.179,.121,.349,metal('9e9895'))
      b.box(x,2.565,-9.68,4.122,.044,.094,tube)
    })
  }
  for(const s of [-1,1]){
    const x=s===1?r:l,entry=s===1?eastRise:westRise,inside=entry.d/2+.144
    for(const j of [-1,1]){
      const back=s>0?x-1.917:x
      b.section('Platform return '+s+'/'+j,()=>{
        parapet(b,x,0,j*z,z-inside,0,j*half,true,true)
        parapet(b,back,0,j*z,1.917,0,0,true,true)
      })
      b.box(x-s*.165,.019,j*1.801,.326,.025,1.072,'e3ae39')
    }
    b.flat(x-s*.429,.027,0,.506,entry.d-.077,repeat('f1c150','paver',2,5))
    floorGuide(b,x-s*1.719,.036,0,s>0?'中央口 →':'← 西口',s>0?violet:'23766b',1.981)
  }
  for(const x of [-6.416,6.416]){
    floorGuide(b,x,.035,.057,'← 西口   中央口 →','344363',3.062)
  }
  // A low rail and a few seats on the unserved side. Keep their bases
  // visible so the passenger can tell exactly where the walkable edge is.
  for(const [x,len] of [[-14.04,13.45],[.89,10.05]]){
    b.section('South safety rail '+x,()=>parapet(b,x,0,2.265,len,0,0,true,true))
  }
  stationBench(w,-6.241,1.472,'916885',-1)
  b.section('Inokashira timetable',()=>{
    diagram(b,-.289,1.15,1.886,2.491,1.225,violet)
    for(const v of [-1.308,.741])b.box(v,.667,1.821,.077,1.327,.104,aluminium)
    b.box(-.289,1.814,1.852,2.633,.103,.201,iron)
    b.box(-.289,.161,1.828,2.504,.323,.246,body)
    b.box(-.289,.368,1.828,2.556,.092,.264,pink)
  })
  w.block(-.289,1.841,2.49,.243)
  const fan=w.friend(7,4.941,1.533,4,['去看演出？中央口在右手边。','出票口贴了一张乐队的传单，吉他手的脸只露了一半。'])
  fan.solid=false
  w.inspect('时刻表',-.295,1.03,['同一张时刻表，去程和回程读起来完全不同。','回去的那一栏，最后一班车被人用红笔圈了出来。'],'末班车',1.289)
  w.hot('站台尽头留影',-12.83,.947,{kind:'snap',r:1.198,stamp:'背着琴的人',effect:()=>groupPortrait(w,[
    [-13.36,.821,1],[-12.57,.881,0],[-12.166,.221,0],[-11.664,.782,6]],{target:[-12.57,1.147,.591],width:7.271,pitch:9.472,yaw:-7.01})})
  w.frames.push(()=>{w.light.center.x=w.player.x})
}
