import {rainbow,garland,programme} from './festivalPaper'
import {wallSide} from '../engine/roomSection'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {half,damp,clamp,smoothstep} from '../engine/math'
import {cutaway,beam,glow} from '../engine/effects'
import {campusWindow,campusLight} from './campus'
import {schoolArrow,bunting,rosette,aluminium,ink,ivory} from './schoolTrim'

const wall=paint('f2e8d4','stucco'),rail=paint('8c4737','wood',.233),oak=paint('a46852','wood',.373),steel=metal('939598')
const rise=.183,run=.306,landing=1.338,lower=.62,per=12
const halfHigh=per*rise,halfRun=per*run,upper=lower+halfRun+landing,high=halfHigh*2
const exit=10.295
export function flightGround(z:number){
  return (clamp(Math.ceil((z-lower)/run),0,per)+clamp(Math.ceil((z-upper)/run),0,per))*rise
}
function treads(b:Kit){
  for(let i=0;i<2;i++){
    const h=i*halfHigh,origin=i===1?upper:lower
    const mid=origin+halfRun*.5
    b.box(0,h+halfHigh*.5-.134,mid,3.538,.298,Math.hypot(halfRun,halfHigh)+.044,wall,0,[-Math.atan2(rise,run),0,0])
    // The brackets and rail belong to each run. Leave the nosings and
    // solid stringers intact at grazing reverse angles.
    const rails=[-1,1].map(s=>b.section('School handrail '+i+'/'+s,()=>{
      const x=s*1.492
      garland(b,x,h+.876,origin,halfRun,halfHigh,2*i+s+2)
      rosette(b,x,h+halfHigh+1.036,origin+halfRun,.169,i?s>0?'f1a7cc':'ce6381':s>0?'f7cd58':'7ac8bf')
      b.line([[x,h+1.01,origin-.598],[x,h+1.01,origin],[x,h+halfHigh+1.01,origin+halfRun],[x,h+halfHigh+1.01,origin+halfRun+.716]],.045,rail,9)
      b.line([[x,h+.907,origin-.594],[x,h+.907,origin],[x,h+halfHigh+.907,origin+halfRun],[x,h+halfHigh+.907,origin+halfRun+.717]],.022,steel)
      for(let z of [origin,origin+halfRun])b.cyl(x,h+(origin===z?1.012:1.012+halfHigh),z,.049,.086,steel,9)
    },{padding:.423,releasePadding:.213}))
    for(let j=0;j<per;j++){
      const y=h+(j+1)*rise,z=origin+(j+.5)*run
      const cap=.029,body=rise-cap*.5
      b.box(0,y-rise+body*.5,z,3.478,body,run,repeat('9c5847','wood',2,.414,.274))
      b.box(0,y-cap*.5,z-.008,3.494,cap,run+.016,repeat('b8755f','wood',2.287,.361,.338))
      b.box(0,y-.008,z-run*.471,3.501,.027,.054,metal('a79583'))
      b.box(0,y+.006,z-run*.356,3.496,.007,.018,paint('543f3d','cloth'))
      b.ao(0,y+.004,z+.147,4.955,.136,.621,true)
      for(let s of [-1,1]){
        b.box(s*1.618,y+.061,z,.139,.171,run+.026,wall)
        if(j%3===1)b.sight.part(rails[s>0?1:0],'shell',()=>b.line([[s*1.712,y+.734,z],[s*1.49,y+.734,z],[s*1.49,y+.89,z]],.019,steel))
        b.box(s*1.551,y+.139,z,.021,.084,run+.012,rail)
      }
    }
  }
  // The foyer tiles end 35.5 mm into the shaft. Upstairs the corridor
  // boards start 165.5 mm before the portal. Meet them edge to edge,
  // letting only the subfloor continue under both openings.
  for(const [a,c,h] of [[.0355,lower,0],[lower+halfRun,upper,halfHigh],[upper+halfRun,exit-.1655,high]]){
    const z=(a+c)*.5,width=c-a
    b.box(0,h-.149,z,3.464,.282,width+.021,paint('846151','wood'))
    b.flat(0,h,z,3.495,width,repeat('ad7959','floor',1.485,width*.794,.372))
  }
  for(let x of [-1.518,1.521])b.box(x,.329,.344,.086,.717,.087,steel)
  b.flat(.022,.016,.416,1.561,.35,b.art.label('1F    昇降口 ↑',ivory,'975956',.158,4.578,25))
}
function spans(w:World){
  const solid=wallSide(w,'Stair well: hydrant and landing','-x',[-1.713,5.132,.575,10.33,.264,8.441],.404,.491)
  const glazing=wallSide(w,'Stair well: east windows','x',[1.859,5.132,.461,10.316,.171,8.439],.404,.47)
  const b=w.kit

  // Permanent sloped dado walls keep both stairwell edges crisp and solid
  // without sticking up into the camera near-field DoF blur zone.
  for(let i=0;i<5;i++){
    const z=1.053+i*2.039
    const h=i*.772+1.265
    solid.part(()=>{
      b.box(-1.841,h-.68,z,.242,2.45,2.06,repeat('e9dcc7','stucco',1.4,.55))
      b.box(-1.71,h+.52,z,.06,.11,2.06,oak)
    })
    glazing.part(()=>{
      b.box(1.862,h-.95,z,.236,1.92,2.112,wall)
      b.box(1.74,h+.043,z,.14,.074,2.04,trim)
    })
    const bay=w.moving(b=>{
      solid.part(()=>{
        b.box(-1.841,h+2.05,z,.242,3.15,2.06,repeat('e9dcc7','stucco',1.4,.75))
        // A bay and its attachments have identical lifetime and opacity.
        // An upper poster cannot be left hovering over the entrance below.
        if(i===2)b.at(-1.722,0,5.126,half,()=>{
          b.box(.032,3.471,.052,1.479,2.569,.107,'c6b4a7')
          b.box(.024,3.499,.116,1.393,2.538,.069,metal('b7ad9e'))
          b.box(.038,3.498,.194,1.319,2.476,.059,metal('c7c3b9'))
          b.disc(.361,4.359,.247,.127,.083,metal('ad2731'),12)
          b.disc(.363,4.361,.294,.082,.049,lit('ff694b',1.937))
          b.label(-.008,3.784,.225,1.034,.212,'消　火　栓','9e3936','',.116)
          b.box(-.294,3.094,.244,.187,.342,.036,metal('655852'))
          b.label(.019,4.157,.23,.44,.129,'２Ｆ','933b3c','',.224)
          for(let j=0;j<7;j++)b.box(.29,2.728+.054*j,.242,.458,.017,.021,'685c5f')
        })
        if(i===1||i===3){
          const low=i===1
          b.at(-1.684,low?3.532:5.522,low?2.416:7.684,half,()=>{
            const c=low?'9d625c':'3c756f'
            b.label(0,.148,.005,1.049,.774,low?'１Ｆ':'２Ｆ',c,'',.11)
            schoolArrow(b,0,-.402,.041,0,low?'中庭　↑':'教室　↓',c,1.412)
          })
          b.at(-1.703,low?2.142:6.214,low?2.841:7.327,half,()=>{
            if(low){
              b.face(.331,.087,.033,.641,.847,programme(b),0,-.024)
              for(const s of [-1,1])b.box(.331+s*.223,.485,.054,.106,.045,.01,'dac390',0,[0,0,.18*s])
              b.face(-.443,.228,.032,.552,.707,sticker(4,.105),0,.037)
            }else{
              for(let k=0;k<4;k++)b.face(.231+(k-2)*.414,.24,.03,.392,.593,sticker(k*3+1,.112),0,k%2?.016:-.007)
            }
          })
        }
      })
      glazing.part(()=>{
        b.at(1.862,0,z,-half,()=>{
          b.box(0,h+3.02,0,2.121,.96,.237,wall)
          b.box(1.028,h+1.256,.024,.197,3.08,.251,wall)
          campusWindow(b,0,h,.054,1.819,2.511,2,false,z-5.12)
          b.box(0,h+.043,.219,2.008,.074,.317,trim)
          b.box(0,h+.946,.214,2.018,.066,.082,aluminium)
          b.box(0,h+1.817,.241,2.021,.057,.094,ink)
        })
      })
    })
    cutaway(w,bay,()=>smoothstep(w.player.z-z,-1.45,-.72))
  }
  b.section('School stair: entrance pier',()=>b.box(1.816,4.107,.068,.423,8.449,.286,wall),.536)
  const cap=w.moving(b=>b.section('Stair: return at second floor',()=>{
    b.box(1.847,5.823,10.173,.451,4.8,.345,wall)
  },.543))
  cutaway(w,cap,()=>smoothstep(w.player.z,7.85,8.85))
  // North-facing clerestory above the floor below. Seen in reverse on
  // the approach from 2F, leaving the steps open at head height.
  const window=w.moving(b=>{
    b.section('Stair: upper window',()=>{
      b.box(0,4.731,3.823,3.781,.776,.273,wall)
      b.box(0,7.743,3.824,3.788,.872,.273,wall)
      for(let i of [-1,1])b.box(i*1.717,6.199,3.891,.357,2.384,.428,wall)
      b.box(0,5.098,4.097,3.43,.076,.622,trim)
      b.at(0,0,3.983,0,()=>campusWindow(b,0,5.096,0,3.071,2.292,3,false))
      rainbow(b)
      bunting(b,[-1.714,7.424,4.157],[1.705,7.438,4.167],13,.4,3)
      for(const s of [-1,1])rosette(b,1.677*s,7.437,4.161,.238,s>0?'f1879f':'f7cb65')
    },0.536)
  })
  cutaway(w,window,()=>smoothstep(w.player.z,2.3,3.6))
  b.ao(0,halfHigh+.022,4.403,3.629,.711,.44,true)
  w.inspect('楼梯间的手写海报',-1.151,2.476,['十月二日，体育馆。演出时间表上「结束乐队」的前面多了一颗红色的星星。'],'红色的星星',1.259)
  w.inspect('午后的窗子',1.33,5.096,['中庭有人把气球放跑了。','一时间，所有人都仰起了头。'],'平分的阳光',1.231)
  w.tune(m=>w.paint({falloff:1.08,focus:2.38,blur:1.02,lights:m==='night'?.992:.508}))
  for(let t of [0,1]){
    const h=t*2.211,z=2.748+t*5.044
    const lamp=w.light.lamp([-.848,4.343+h,z],'fff3ce',2.16,4.723)
    w.tune(m=>lamp.dim(m==='night'?3.324:1.244))
  }
}
const trim=metal('cbc5bd')
export function flight(w:World){
  w.entry={x:-.357,z:4.914,dir:2}
  w.bounds=[-1.364,1.364,0,exit]
  w.height=(_,z)=>flightGround(z)
  w.camera([-.174,3.542,4.803],10.849,31.112,90,{followX:.476,followZ:.981,xMin:-1.21,xMax:.94,zMin:.061,zMax:10.256,fov:27.71})
  campusLight(w,1.882,[],10.515,3.715,[0,3.916,5.103])
  for(let j=0;j<3;j++){
    const h=2.468+j*1.531,z=1.291+j*3.667
    const ray=beam(w,[1.724,h,z],[-1.487,h-2.243,z+.462],.72,1.02,'ffe6ab',.14,true)
    const haze=glow(w,[1.684,h+.579,z],2.25,'ffde8e',.22)
    const side=w.light.lamp([1.437,h,z],'ffd0a4',1.657,5.142)
    let modeGain=.663
    w.tune(m=>{
      const night=m==='night',k=night?.094:m==='sunset'?1:m==='day'?.663:.224
      modeGain=k
      side.set(night?'8fb1e8':m==='sunset'?'ffc26a':'fff6d2',night?1.451:k*2.173)
    })
    w.frames.push(()=>{
      const vis=smoothstep(w.player.z-z,-1.35,-.35)
      ray.gain.value=modeGain*.13*vis
      haze.material.opacity=modeGain*.24*vis
    })
  }
  treads(w.kit);spans(w)
  w.frames.push(dt=>{
    const p=w.player
    w.view.target[1]=damp(w.view.target[1],3.523+.401*(p.ground-halfHigh),9.891,dt)
  })
}
