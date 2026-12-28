import {seasidePiers,seasideZ,parked,seasideBed,buffers,trackPitch} from '../city/seasideCourse'
import {bridgeOrigin,bridgePosts} from '../city/westPassSite'
import {westPass} from '../city/westPass'
import {landmark} from '../city/landmarkShell'
import {shopReturns} from '../city/landmarks'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {half,PI,TAU,smoothstep,damp,sample} from '../engine/math'
import {cutaway,glow} from '../engine/effects'
import {tree,hedge} from './green'
import {outdoor,lampPool} from './outside'
import {manhole,rail} from './road'
import {vent} from './architecture'
import {bicycle,vending} from './sidewalk'
import {leadPortrait,passer} from './extras'
import {timeline} from './seto'
import {clock} from './dressing'
import {parapet,pier,deck,treads,icGate,fareMachine,diagram,outdoorSign,signBar} from './railworks'

const silver=metal('9897a4',.581),blue=metal('333447',.421),dark=metal('42435a',.431)
const cap=metal('66627a',.349),steel=metal('36374c'),white=lit('f6f8ec',-1.453),ruby='c42747'

function cityBus(b:Kit){
  const linen=paint('eee5cf','steel',.46),glass=paint('597084','glass',.624,.153)
  b.at(0,0,0,-half,()=>{
    b.box(0,1.76,0,9.662,2.577,2.478,linen,.147)
    b.box(-.936,3.034,0,4.878,.436,2.193,silver,.081)
    b.flat(-.765,3.255,0,4.099,2.073,repeat('94909a','blinds',3.831,1.793))
    b.box(.155,.813,0,8.133,.386,2.032,'222236')
    for(let s of [-1,1]){
      b.at(0,0,s*1.239,s>0?0:PI,()=>{
        b.box(0,1.06,.001,9.527,.213,.021,metal('d05546'))
        b.box(0,.872,.003,9.549,.085,.022,metal('62aabc'))
        b.box(0,2.264,.007,9.372,1.349,.019,'193040')
        for(let j=0;j<7;j++){
          const x=(j-3)*1.321
          if((j===2||j===6)&&s>0){
            b.box(x,1.718,.018,1.264,2.407,.031,dark,.016)
            for(let t of [-1,1])b.box(x+t*.309,1.891,.041,.528,1.961,.022,glass,.016)
            b.box(x,.536,.042,1.214,.084,.071,'d58d26')
          }else{
            b.box(x,2.237,.036,1.211,1.101,.024,glass,.014)
            b.box(x,2.419,.061,1.261,.041,.019,steel)
            b.box(x,2.731,.053,1.167,.065,.023,white)
          }
        }
        for(let j of [-1,1]){
          const x=(j*2.904+.296)*s
          b.disc(x,.508,.052,.546,.241,'2f2b36',20)
          b.disc(x,.508,.181,.297,.039,silver,20)
          b.disc(x,.508,.213,.189,.069,dark,12)
          for(let k=0;k<7;k++)b.disc(x+.236*Math.sin(k*TAU/7),.508+.236*Math.cos(k*TAU/7),.21,.031,.033,cap,6)
        }
        b.label(.122,1.344,.038,1.776,.176,'KEIKYU  BUS','2475a2','',.118)
      })
      b.at(s*4.815,0,0,s*half,()=>{
        b.box(0,2.204,.024,2.247,1.493,.042,'212538',.021)
        b.box(0,2.024,.051,2.149,1.043,.017,glass)
        b.label(0,2.738,.071,1.988,.234,'八 21　三信住宅','ffce74','22203a',1.067)
        b.box(0,1.069,.031,2.416,.236,.027,'ba3943')
        b.box(0,.837,.028,2.401,.093,.023,'41919f')
        for(let j of [-1,1]){
          b.box(.892*j,.845,.054,.347,.179,.032,lit(s>0?'fff9bc':'ea6358',1.586))
          b.rod([.48*j,1.55,.093],[.157*j,2.063,.088],.017,'202136',5)
          if(s>0){
            b.rod([j*1.008,2.633,.061],[j*1.475,2.37,.445],.034,cap,6)
            b.box(j*1.444,2.23,.441,.155,.297,.117,'2b313e',.028)
          }
        }
        b.label(0,.732,.063,.489,.21,'27  10','dddcca','134b4b')
      })
    }
    b.ao(0,.021,0,11.116,3.832,.852,true)
  })
}
function structure(w:World){
  const b=w.kit
  // The adjacent station deck and railbed are resident at plaza level.
  // These interior piers are shared with the bridge above.
  {
    const x=-7.868
    b.section('Plaza landing pier',()=>{
      pier(b,x,.011,-10.329,5.755,.524)
      pier(b,x,0,-13.783,5.755,.327)
      b.box(x,5.432,-11.943,.563,.536,4.901,dark)
      b.box(x,5.181,-11.943,.719,.094,4.938,cap)
    },.51)
  }
  // The old enclosed box occupied the running line. Keep a clear throat
  // all the way to the buffer. Here local +Z faces the bus rotary.
  const bay=bridgeOrigin[1]-seasideZ,along=parked-bridgeOrigin[0],length=buffers*2
  // Looking south the lens hangs right behind the terminal. Its roof would
  // lie across half the square there, even with the walker in plain view.
  const north=()=>Math.sin(w.streetYaw)>.42&&w.player.x<5.2
  // Above the Keikyu platform it hangs right over the end of the line.
  const lens=()=>north()||(w.observer==='kk50'||w.observer==='train')&&Math.cos(w.streetYaw)>.5
  b.at(bay,seasideBed,along,-half,()=>{
    const platform=1.043
    b.section('Seaside Line elevated platform',()=>{
      deck(b,0,platform,3.429,length,4.586)
      b.box(0,platform-.243,1.19,length,.459,.113,'e2e2d7')
      b.flat(0,platform+.012,1.563,length-.228,.299,repeat('deb649','paver',length*2.91,1))
      for(const u of [-trackPitch,0,trackPitch]){
        b.flat(u,platform+.015,1.571,1.622,.322,'e3e0cf')
        b.box(u,platform+.475,5.642,trackPitch-.068,.955,.137,repeat('55637a','blinds',5,1))
      }
      for(const post of seasidePiers)if(post.station){
        b.box(post.x-parked,.13,3.123,.769,1.045,4.676,dark)
        b.box(post.x-parked,-.282,3.123,.877,.113,4.691,silver)
      }
      for(const s of [-1,1])b.at(s*(buffers-.144),0,3.369,half,()=>{
        rail(b,0,platform,.015,4.316,'6a646d',6,1.12)
        b.box(0,platform+.644,0,2.47,.336,.091,dark)
        b.label(0,platform+.648,.051,2.303,.243,'金 沢 八 景','f0f1dc','',.213)
      })
    },{below:seasideBed+.352,padding:.411,open:lens})
    b.section('Seaside Line train shed',()=>{
      const sill=platform+.916,soffit=4.02
      b.box(0,soffit+.146,1.261,length+.291,.293,9.721,silver)
      b.box(0,soffit+.307,1.235,length,.039,9.35,repeat('989ead','steel',10.344,5.221))
      b.box(0,2.203,-3.156,length,3.594,.245,repeat('445065','blinds',11.337,3.552))
      b.box(0,.319,-2.514,length,.439,1.588,dark)
      b.box(0,soffit-.293,5.843,length+.107,.606,.227,metal('3a4a67'))
      b.box(0,soffit-.637,5.836,length,.104,.23,'61b5b4')
      b.label(0,soffit-.279,5.964,4.71,.429,'横浜シーサイドライン','edf4df','',.514)
      for(let i=-5;i<=5;i++){
        const x=i*(length-.217)*.1
        b.box(x,2.507,5.62,.107,3.051,.147,silver)
        b.box(x,3.875,1.251,.113,.203,8.932,cap)
        if(i<5)b.box(x+.895,(sill+3.313)/2,5.627,1.698,3.313-sill,.042,paint('bccfe4','glass',.477,.136))
      }
      for(const x of [-trackPitch,0,trackPitch]){
        b.box(x,3.746,2.176,3.079,.095,.144,white)
        for(const end of [-1,1])b.box(x+end*1.372,3.888,2.176,.037,.277,.045,silver)
        b.box(x,4.412,.516,2.269,.344,1.766,cap,.041)
        b.box(x,4.59,.516,2.058,.043,1.528,repeat('5d6571','blinds',3.105,2))
      }
    },{open:lens})
  })
  // Escalator canopy over the upper deck, in the far layer.
  const gable=w.moving(b=>{
  b.section('Keikyu: ridge at east plaza',()=>{
    for(let i=0;i<3;i++){
      b.box(2.512,6.093+i*.433,-14.144,3.781,.394,.123,paint('adc1cc','steel',.372,-.634))
      for(let s of [-1,1])b.box(2.512+s*.576,6.101+i*.433,-14.009,.048,.427,.137,dark)
    }
    b.box(2.512,6.283,-14.296,3.837,3.578,.174,repeat('3b4455','blinds',3.761,4.658))
    b.box(1.279,4.581,-14.087,6.448,.379,.42,dark)
    b.box(3.818,4.776,-13.575,.226,1.513,.217,silver)
    for(let j=0;j<6;j++)b.box(-1.179+j*.982,5.303,-14.017,.882,.876,.103,paint('687f91','steel',.284,-.26))
    b.box(-.801,4.061,-14.136,8.213,.536,.171,dark)
    b.box(0,8.441,-15.134,8.361,2.483,1.631,repeat('989aa2','siding',3.883,1.412))
    b.box(-.059,9.596,-14.814,8.668,.274,2.796,steel)
    for(let i=0;i<6;i++){
      const x=-3.484+i*1.367
      b.box(x,8.886,-14.287,1.336,.945,.121,paint('c9daf1','glass',.513,.681))
      b.box(x+.658,8.894,-14.182,.052,.974,.088,cap)
    }
  },0.351)
  })
  cutaway(w,gable,()=>1-smoothstep(w.player.ground,2.711,5.062))
}

function redCone(b:Kit,x:number,z:number,y=0){
  b.box(x,y+.025,z,.418,.051,.419,'4d404b',.018)
  b.cyl(x,y+.381,z,.179,.687,'bc392c',14,.055)
  b.cyl(x,y+.428,z,.115,.116,'faf3d7',14,.093)
  b.cyl(x,y+.281,z,.145,.072,'fff4e9',14,.129)
}
function pavement(w:World){
  const b=w.kit
  b.box(0,-.283,-7.337,29.216,.447,14.674,repeat('857d82','concrete',12,6))
  b.box(-4.733,-.107,-7.131,19.883,.186,14.262,repeat('bdb8b5','paver',12,9,.178))
  const choice=['c8c4c1','cecbc6','d0cac4','d4cdc7','c7c0c0','c2beb9']
  b.noCast(()=>{
    for(let i=0;i<19;i++){
      const x=-12.655+i*.962
      for(let j=0;j<15;j++)b.box(x,-.016,-.469-.927*j,.951,.034,.914,paint(sample(choice,w.rng()),'pavement',.142))
    }
  })
  for(let j of [-1.912,-6.713,-11.52]){
    b.flat(j,.005,-6.961,.331,13.872,repeat('9c999a','concrete',.324,7.161))
    b.flat(j-.181,.007,-6.961,.019,13.889,'6d666e')
  }
  for(let z of [-3.738,-8.323]){
    b.flat(-3.658,.007,z,17.514,.161,repeat('97989a','steel',14,1))
    b.flat(-3.658,.011,z+.112,17.514,.027,'877a79')
  }
  b.box(13.451,-.233,-7.314,16.733,.366,15.269,repeat('897d76','road',9.417,9.724,.163))
  b.box(5.131,-.092,-5.941,.324,.229,11.886,repeat('cdc8b7','concrete',.327,7))
  b.flat(5.569,-.041,-6.286,.116,12.369,'dcdacb')
  for(let i=0;i<4;i++)b.flat(10.544,-.042,-1.438-i*3.254,.14,2.286,'eeebcb')
  // The eight-21 crosses the pedestrian route to the florist. Brake at
  // the crossing and hold the timetable while someone is on the road.
  const body:[number,number,number,number,number,number]=[7.31,-8.416,2.91,10.112,.046,3.211]
  const slot=b.sight.register({label:'Hakkei 21 bus',boxes:[body],padding:.839})
  const bus=w.moving(b=>b.sight.part(slot,'shell',()=>cityBus(b)))
  bus.position.set(body[0],-.062,body[1])
  let phase=16
  const at=(u:number)=>-5.882+(u>23.6?-.68*Math.max(0,35-u)**2:.55*Math.max(0,u-8.36)**2)
  w.frames.push(dt=>{
    const p=w.player,atStop=at(phase)
    const next=(phase+dt)%57
    const gap=p.z-atStop-5.16
    const crossing=Math.abs(p.x-body[0])<3.26&&p.ground<1.13&&gap>-.118
    const rate=crossing?smoothstep(gap,.294,4.234):1
    if(rate===1||at(next)===atStop)phase=next
    else phase=(phase+dt*rate)%57
    bus.position.z=body[1]=at(phase)
    bus.visible=body[1]<21&&body[1]>-27
  })
  manhole(b,-2.773,.012,-5.423,.402)
  b.at(1.119,0,-.173,0,()=>{
    b.box(3.771,1.475,-7.331,.922,2.327,.067,silver,.013)
  b.box(3.771,1.498,-7.286,.862,2.237,.021,lit('ebe5d2',-.38))
  b.face(3.771,.941,-7.258,.801,1.119,sticker(4))
  b.box(3.771,1.586,-7.256,.862,.172,.016,ruby)
  b.label(3.771,2.331,-7.254,.823,.353,'八 21','e3eae2','295483',.33)
  b.label(3.771,1.915,-7.254,.818,.234,'三信住宅','262545','fff0da',.17)
  b.box(3.771,.171,-7.305,1.016,.337,.458,'767380',.041)
  b.ao(3.769,.02,-7.355,1.99,1.417,.493,true)
  })
  w.block(4.893,-7.511,1.028,.458)
  // A two-sided hanging clock, readable from both the alley and the
  // stairs. The dial keeps the time in the reverse shot. The original
  // single face pointed into the ticket offices, edge-on to the square.
  b.section('Rotary clock and bracket',()=>{
    b.cyl(3.879,2.199,-3.296,.063,4.398,silver,12,.041)
    b.cyl(3.879,.178,-3.296,.186,.349,paint('847677','concrete'),12,.098)
    const x=4.113,z=-2.628,turn=-half+.337
    b.rod([3.879,4.359,-3.296],[x,4.359,z],.048,dark,8)
    b.rod([3.879,3.99,-3.296],[3.993,4.359,-2.971],.031,dark,7)
    b.cyl(x,4.279,z,.066,.217,dark,10)
    for(const a of [turn,turn+2*half])
      b.at(x,3.79,z,a,()=>clock(b,0,0,.05,.459,'39435b',false,19+17/60))
    b.ao(3.882,.014,-3.285,.848,.931,.69)
  },.578)
  w.block(3.883,-3.293,.177,.174)
  rail(b,4.812,.024,-6.075,3.439,'505064',3,.742,half)
  rail(b,4.812,.024,-1.459,2.817,'505064',2,.744,half)
  for(let i=0;i<3;i++){
    const x=3.289+i*.674
    b.wire([[x,.02,-.4],[x,.65,-.4],[x+.073,.785,-.4],[x+.418,.785,-.4],[x+.513,.65,-.4],[x+.513,.023,-.4]],.037,silver,15,7)
  }
  redCone(b,1.976,-.713)
  redCone(b,4.673,-1.337)
  b.box(2.135,.137,-.377,1.696,.289,.694,paint('a99b8a','concrete'))
  hedge(b,2.184,.21,-.307,1.501,.541,false,60,.612)
  b.box(1.737,.339,-.11,.171,.686,.194,dark)
  b.box(-5.308,.155,-.339,7.594,.323,.63,paint('c1b6a9','concrete'))
  hedge(b,-5.354,.266,-.347,7.49,.592,false,121,.539)
  rail(b,-5.138,.022,-.692,7.719,'3b3844',7,.772)
  for(let s of [-1,1]){
    const x=-.103+s*1.652
    b.box(x,.395,-.517,.099,.787,.09,dark)
    b.box(x,.79,-.478,.137,.091,.167,cap)
  }
  timeline(b,-.103,.011,-.124,half,10)
  timeline(b,-.423,.013,-3.084,PI,16)
  timeline(b,-5.657,.014,-3.416,half,19)
  timeline(b,-5.657,.014,-9.648,0,1,true)
  timeline(b,-5.329,.014,-9.648,0,2)
  timeline(b,-4.673,.014,-8.992,half,6,true)
  for(let x of [-4.032,-11.619]){
    rail(b,x,.013,-13.851,5.081,'4b5065',9,1.22)
  }
  b.ao(-2.013,.024,-10.511,13.004,6.145,.73,true)
  b.ao(-5.351,.016,-13.642,15.417,2.441,.755,true)
  b.ao(1.784,.018,-9.391,6.891,3.583,.436)
  // Newspaper kiosk and illuminated bus information provide a reverse landmark.
  b.at(-9.595,0,-6.642,half,()=>{
    landmark(w,b,'Wing Kitchen: bus loop',[[0,-3.254,10.813,6.508,0,5.976]],()=>{
      shopReturns(b,10.813,6.508,4.906,71)
      b.box(0,2.453,-3.273,10.813,4.906,6.471,repeat('b3bcc2','siding',8,3))
      for(let j=0;j<7;j++){
        const x=(j-3)*1.442
        b.box(x,1.464,.009,1.446,2.786,.133,cap)
        b.box(x,1.527,.098,1.364,2.591,.031,paint('6c899a','glass',.51,.393))
        b.box(x,1.083,.142,1.409,.075,.041,'3d739d')
        if(!(j%2))b.face(x,1.728,.148,.681,.978,sticker(j+8))
      }
      b.box(0,3.193,.192,10.613,.482,.517,lit('e8e9d7',-.943))
      b.label(.217,3.208,.472,4.421,.341,'ウィングキッチン','204e73','',.32)
      for(let j=0;j<3;j++)vent(b,(j-1)*2.358,4.104,.087,1.512,.612)
      b.box(0,4.729,.297,11.11,.467,1.036,dark)
    },.634,.461)
  })
  vending(w,-8.633,0,-5.168,-half,'c74345',193,'TEA')
  for(let j=0;j<3;j++)bicycle(b,-8.595,.011,-2.321+j*.607,1.312,['6280a4','e1c9b5','483c55'][j])
  b.section('Rotary plane tree',()=>tree(b,-7.672,.149,-.278,6.467,106,1,.981),.31)
}

function easternStairs(w:World){
  const b=w.kit
  treads(b,-4.18,0,-9.78,18,5.22,3.12,2.641)
  // Only trim the upper return when the lead is still below its landing.
  b.section('Bus loop return stair',()=>treads(b,-4.18,6.24,-12.42,18,5.22,-3.12,2.641),
    {below:2.85,padding:.742})
  deck(b,2.477,3.12,-11.1,2.877,5.29)
  parapet(b,3.916,3.12,-8.456,5.282,0,half)
  parapet(b,1.04,3.12,-13.743,2.874)
  b.section('Bus loop outer rail',()=>parapet(b,-4.18,6.24,-13.743,5.22,-3.12),.599)
  b.section('Bus loop lower rail',()=>{
    parapet(b,-4.18,0,-8.467,5.22,3.12)
    parapet(b,1.04,3.12,-8.467,2.88)
  },.49)
  b.section('Bus loop return handrail',()=>{
    parapet(b,-4.18,6.24,-11.11,5.22,-3.12)
    parapet(b,-4.18,0,-11.101,5.22,3.12)
  },.668)
  pier(b,3.354,.014,-9.041,2.669,.321)
  pier(b,3.354,.014,-13.069,2.669,.336)
  b.box(1.863,2.386,-10.988,.218,.163,4.995,cap)
  b.rod([1.874,2.434,-9.356],[3.333,1.71,-9.079],.052,steel,8)
  b.cyl(1.878,2.599,-9.204,.059,.45,cap)
  b.cyl(1.878,2.304,-9.204,.151,.171,dark,12,.099)
  b.cyl(1.878,2.211,-9.204,.126,.072,lit('fff1d0',3.316))
  for(let j=0;j<6;j++){
    const x=1.041+j*.544
    b.box(x,2.622,-11.151,.086,.162,4.88,cap)
  }
  b.box(.934,2.407,-11.069,.201,.243,5.278,steel)
  b.box(1.217,1.063,-11.322,.206,2.14,.176,dark)
  for(let i=0;i<6;i++)b.box(-2.424+i*.812,.789,-8.715,.063,1.57,.067,dark)
  for(let j=0;j<24;j++)b.box(-2.424+j*.182,.786,-8.705,.031,1.528,.043,steel)
  for(let h of [.168,1.553])b.box(-.322,h,-8.709,4.313,.067,.07,cap)
  b.box(-1.697,1.169,-8.646,.384,.478,.044,'535c3d')
  b.label(-1.694,1.189,-8.613,.318,.172,'立入禁止','e8e890')
  b.section('East stair wayfinding',()=>b.at(-4.497,0,-8.263,-half,()=>{
    b.box(0,.884,.026,.169,1.726,.181,dark,.045)
    b.box(0,1.977,.038,1.074,.59,.157,metal('153351'),.027)
    b.label(0,2.069,.127,.948,.296,'↑　京 急','fffbe8','',1.16)
    b.label(.069,1.824,.13,.761,.111,'KEIKYU LINE','feceb9','',.791)
    b.box(-.472,1.812,.128,.089,.191,.032,ruby)
  }),.422)
  w.block(-4.476,-8.243,.183,.183)
  lampPool(w,[1.878,2.133,-9.204],[1.726,.086,-6.081],'ebf6f4',6.965,7.205,2.168)
  lampPool(w,[-5.748,5.178,-9.437],[-5.366,.095,-7.922],'e3f3ff',8.041,6.21,2.073)
  lampPool(w,[5.329,5.496,-7.78],[4.257,.159,-5.301],'cbd9ff',8.077,4.471,1.883)
  const pearl=w.light.lamp([-2.371,3.15,-5.924],'b6e3f7',2.21,6.674)
  const pearl2=w.light.lamp([.702,5.217,-9.315],'aecde4',1.721,5.113)
  const pool=w.light.lamp([.25,2.25,-3.25],'ffd898',3.4,6.4)
  const clockLight=w.light.lamp([3.218,4.45,-2.75],'ffe0a6',2.3,4.8)
  const gleam=glow(w,[-6.818,5.132,-8.893],5.331,'addeff',.268)
  w.tune(m=>{
    const k=m==='night'?1:m==='day'?.071:.436
    gleam.material.opacity=k*.332
    pool.dim(1.45*k);clockLight.dim(1.15*k);pearl.dim(1.547*k);pearl2.dim(1.345*k)
  })
}
function faceAtNight(w:World){
  w.hot('在桥下等一个人',.928,-1.172,{r:1.768,kind:'snap',stamp:'车站前的约定',effect:()=>{
    leadPortrait(w,[.663,-1.836,4],[[-.392,-2.068,3],[1.731,-1.519,5],[-1.457,-2.538,4]],{
      target:[-.336,2.727,-5.234],width:14.716,pitch:.768,yaw:-21.862
    })
  }})
  w.inspect('抬头看钟',3.746,-3.24,['六点过去很久了。今天卖出去的票里，有两张来自穿浴衣的女孩子。','我好像……没有想象中那么讨厌在人前弹琴了。'],'回家的时间',1.337)
  w.inspect('站前的路线图',4.588,-7.327,['沿黄色盲道到左边的楼梯。上桥进京急检票口，下到 3、4 号站台去横滨。','身后的花店沿路出去，过国道见到高架就是海边了。'],undefined,1.318)
  passer(w,12,[[-7,-5.281,2,1],[-1.491,-3.697],[3.872,-6.28,2.834,4],[2.542,-5.713],[-5.131,-6.741]],.877,.976)
  // From the vending machine to the bus stop. No stationary commuters
  // on the tactile turn, and no route through the fenced underside.
  passer(w,11,[[-7.462,-5.229,1.599,4],[-6.495,-4.69],[-3.776,-5.511],[.47,-4.146],[4.261,-4.278,5.874,3],[-3.857,-4.784]],1.152,1.032)
  w.actor(7,3.917,-7.632,3,.977)
  w.actor(13,.183,-7.764,6,.942)
  w.actor(11,1.686,-8.053,5,.999)
}
export function rotary(w:World){
  w.entry={x:-.55,z:-3.65,dir:4}
  w.camera([-.32,2.427,-4.117],15.752,25.288,2.184,{fov:30.315,followX:.866,followZ:.804,xMin:-6.312,xMax:3.651,zMin:-13.27,zMax:-2.311})
  outdoor(w,{center:[-.441,4.155,-8.224],span:35.629,focus:2.462,falloff:.863,blur:1.312,fog:[25.371,56.117],
    look:m=>m==='night'?{top:'495f86',bottom:'2d3652',sun:'8ab5d4',fog:'3c5275',actor:.76,bloom:.31,power:.36,exposure:1.09,farBlur:.344,lights:.88,tint:'f2f6ff'}:{farBlur:.671}})
  pavement(w);structure(w);easternStairs(w);faceAtNight(w)
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const p=w.player,v=w.view,a=smoothstep(-p.z,2.09,7.93),k=smoothstep(p.ground,2.211,3.761)
    v.target[0]=damp(v.target[0],-.32+1.51*a,5,dt)
    v.target[1]=damp(v.target[1],2.213-1.008*a+p.ground*.345,6.59,dt)
    v.target[2]=damp(v.target[2],-4.117+1.224*a-.433*k,6.56,dt)
    v.pitch=damp(v.pitch,25.288+1.897*a+4.323*k,5.468,dt)
    v.yaw=damp(v.yaw,2.184+a*(13.273-26.607*smoothstep(p.x,-5.214,-.653)+16.334*k),5,dt)
    v.width=damp(v.width,15.752-4.926*a,5.106,dt)
  })
}

function eastEntrance(w:World){
  const b=w.kit
  const apron=b.section('East station square landing',()=>deck(b,-6.475,0,-11.762,4.589,4.710),{below:-.18,padding:.83})
  const promenade=b.section('East station square breezeway',()=>deck(b,-6.454,0,-22.981,4.659,17.784),{below:-.18,padding:.83})
  // Split the platform opening at the two beams. Cut only the near
  // return of this slab when the eye is on the stair, never the deck
  // supporting the concourse or its far lip. Same rule on the way up.
  b.section('Platform 3 passage',()=>deck(b,-2.947,0,-19.0985,2.479,10.014),{below:-.18,padding:.83})
  b.section('Track 3 south stringer',()=>deck(b,-2.947,0,-26.304,2.479,4.397),{below:-.18,padding:.85})
  b.section('Track 3 north stringer',()=>deck(b,-2.947,0,-31.502,2.479,.874),{below:-.18,padding:.85})
  // The east return flight rises through this bay from the bus plaza.
  // The landing ends at x=-4.18. No level slab crosses its top steps.
  b.section('Top landing step and corner',()=>{
    deck(b,-2.947,0,-13.93,2.479,.338)
    deck(b,1.083,0,-15.285,5.668,2.348)
    b.box(2.972,-.257,-15.126,2.092,.503,3.094,dark)
    b.box(2.33,.148,-15.124,3.073,.326,1.856,repeat('bfb7aa','pavement',2,1.2))
    for(let i=0;i<3;i++)b.box(-.712+.307*i,.058+i*.089,-15.081,.314,.108+i*.178,1.984,paint('bcbab5','concrete'))
  },{below:-.16,padding:.841})
  b.section('East deck return',()=>parapet(b,-4.18,0,-9.415,1.686,0,half),.74)
  b.section('East deck parapet',()=>parapet(b,-8.762,.007,-9.445,4.582))
  b.section('Top landing side rails',()=>{
    parapet(b,-4.18,0,-13.755,2.419)
    parapet(b,-1.749,0,-13.769,2.016,0,half)
    parapet(b,-1.723,0,-16.86,7.641,0,half)
  },.653)
  b.section('Track 3 guard',()=>parapet(b,-1.733,.001,-27.516,1.121,0,half))
  b.sight.part(promenade,'shell',()=>b.box(-5.384,-.084,-14.112,6.302,.177,.113,silver))
  // In the walking view the bridge is an open architectural section.
  // Keep a waist-high parapet on the near side and the glazed north wall.
  // The glazed roof is visible from the square below.
  const bridgeInterior=()=>!w.endPhoto&&(w.observer==='skywalk'||w.observer==='kk50'||
    w.observer==='train'||w.observer==='rotary'&&w.player.ground>2.1)
  // Open, backlit clerestory facing the railway.
  for(let s of [-1,1]){
    const x=-5.384+3.487*s
    if(s<0){
      for(let j=0;j<5;j++){
        const z=-20.672+(j-2)*1.566
        b.box(x,.323,z,.114,.635,1.563,repeat('abb3ba','steel',.7,.64))
        b.box(x,.659,z,.144,.054,1.568,silver)
        b.box(x,.503,z,.123,.079,1.56,ruby)
      }
      continue
    }
    b.section('Clerestory '+s,()=>b.at(x,0,-20.672,-half*s,()=>{
      for(let j=0;j<5;j++){
        const u=(j-2)*1.566
        b.box(u,.394,0,1.553,.788,.077,repeat('c4c6c0','steel',.914,.77))
        for(let h of [.124,.718,.957,2.736,3.213])b.box(u,h,.056,1.583,.076,.134,metal('938e93'))
        b.box(u+.748,1.637,.053,.101,3.274,.121,metal('8f8f99'))
        if(j%3===1)b.box(u,3.011,.054,1.514,.344,.057,paint('3c7086','glass',.48,.29))
      }
      b.rod([-3.869,1.121,.184],[3.882,1.121,.181],.041,silver)
      for(let j=0;j<5;j++)b.rod([j*1.772-3.551,.18,.184],[j*1.772-3.551,1.132,.182],.036,dark)
    }))
  }
  b.section('Hakkei bridge roof',()=>{
    b.box(-6.593,3.523,-17.875,10.826,.211,16.907,repeat('788089','steel',5.731,7.401))
    b.box(-6.636,3.388,-9.879,11.129,.281,.397,steel)
    for(let j=0;j<7;j++){
      const z=-10.112-j*2.532
      b.box(-5.277,3.266,z,7.307,.191,.136,cap)
      b.box(-5.277,3.158,z,7.308,.036,.26,steel)
      if(j%2===0){
        b.box(-5.271,3.099,z-.15,3.996,.082,.124,white)
        for(let i=0;i<4;i++)b.box(-7.648+1.664*i,3.301,z-1.148,.032,.019,2.455,silver)
      }
    }
  },{open:bridgeInterior})
  b.section('East entrance fascia',()=>{
    outdoorSign(b,-6.745,-1.089,-9.207,3.845,'金 沢 八 景 駅','Kanazawa-hakkei Station')
  },.573)
  for(const [u,v] of bridgePosts){
    b.section('Skywalk column '+u+' / '+v,()=>{
      b.box(u,1.631,v,.224,3.262,.266,silver,.017)
      b.box(u,.217,v,.292,.434,.317,dark)
      b.box(u,.439,v,.309,.058,.324,cap)
    },.362)
  }
  // The machines face the unpaid landing. Their backs sit in the
  // equipment bay behind the east guard, not in front of the west stair.
  b.section('IC card machines',()=>b.at(-6.576,0,-10.784,PI,()=>{
    b.box(0,1.575,-.721,2.524,3.148,.306,repeat('bdb7ad','siding',2.062,1.122))
    for(let j=0;j<2;j++)fareMachine(b,.613-j*1.226,.005,0,0,j?'b84144':'2c6a84',j)
    b.box(0,2.672,-.298,2.503,.794,.594,dark)
    b.box(0,3.123,-.182,2.627,.147,1.109,cap,.026)
    diagram(b,0,2.653,.018,2.354,.755,'c64658')
    b.box(0,3.052,.226,2.261,.036,.093,lit('dfedfe',.941))
    for(const s of [-1,1])b.at(s*1.237,0,-.251,s*half,()=>{
      b.box(0,1.532,0,1.081,3.059,.084,repeat('5a646e','steel',.777,2.064))
      for(const y of [.303,.375,2.839])b.box(0,y,.044,1.041,.041,.036,ruby)
      b.label(0,2.493,.051,1.012,.511,'きっぷ','fff6e5','a82346',.66)
      b.label(0,2.134,.051,1.009,.222,'Tickets','f7eee5','282b42',.69)
      b.face(0,1.242,.052,.856,1.114,sticker(9,.17))
      b.box(0,.451,.061,1.018,.127,.133,dark)
    })
  }))
  // Put the staffed window against the far wall. From the street side
  // there must be a view through the gates, including both approaches.
  b.section('Keikyu ticket office',()=>b.at(-2.559,0,-18.182,PI,()=>{
    b.box(0,.523,0,.936,1.047,2.761,cap)
    b.box(-.328,1.868,0,.238,1.617,2.683,repeat('4e5d6e','blinds',.7,2.733))
    for(const s of [-1,1]){
      b.box(.44,1.863,s*1.347,.076,1.604,.074,silver)
      b.box(0,1.866,s*1.349,.819,1.634,.054,paint('89a8bd','glass',.491,.172))
      b.box(.439,1.871,s*.933,.055,1.601,.768,paint('94acb8','glass',.52,.203))
    }
    b.box(.073,1.284,.729,.137,.382,.619,steel,.019)
    b.box(.147,1.285,.729,.017,.308,.562,lit('b5d3cc',-.607))
    b.box(.37,2.513,0,.115,.058,2.589,white)
    b.box(.454,2.149,0,.029,.641,1.137,paint('b2c5cd','glass',.37,.094))
    b.box(.511,1.131,-.276,.226,.043,.311,'526398')
    b.box(0,2.723,0,1.076,.262,2.808,dark)
    b.box(.479,1.051,0,.407,.076,2.754,silver)
    b.label(.546,2.716,0,1.442,.164,'ご 案 内','fff8ef','',.768,half)
    for(const s of [-1,1])b.label(0,2.719,s*1.417,.885,.147,'改札窓口','faf4d1','',.672,s>0?0:PI)
  }))
  b.box(-2.627,.516,-16.473,1.408,1.027,.121,silver)
  b.box(-7.934,.516,-16.473,.716,1.027,.141,silver)
  icGate(w,-5.498,-16.473,0,3,1.46,0,ruby)
  b.section('Keikyu fare gate signs',()=>b.at(-2.197,0,-21.886,-half,()=>{
    signBar(b,0,2.459,0,4.319,'← 横浜・品川方面','Keikyu   /   Yokohama','ee7282','3 4')
  }))
  b.section('Hakkei timetable',()=>{
  b.box(-2.789,1.563,-15.559,.138,3.126,1.738,dark)
  b.at(-2.897,0,-15.53,-half,()=>{
    b.box(0,1.604,.043,1.612,2.441,.075,silver)
    b.face(0,1.603,.083,1.566,2.386,sticker(9,.197))
  })
  b.box(-2.617,.129,-15.566,.322,.258,1.973,steel,.043)
  })
  // Across the platforms, the route bends towards track 3 and 4.
  b.section('Hakkei landing posters',()=>b.at(0,0,-2.934,0,()=>{
  b.box(-5.239,1.643,-28.767,7.193,3.297,.219,repeat('cac7c1','siding',3.766,2.446))
  b.box(-5.212,2.973,-28.644,7.016,.519,.09,blue)
  b.box(-5.216,.174,-28.65,7.177,.328,.061,silver)
  for(let i=0;i<5;i++){
    const x=-8.043+i*1.435
    b.box(x,1.417,-28.553,1.234,1.939,.17,silver)
    b.box(x,1.433,-28.441,1.151,1.873,.053,lit('f1e8d2',.414))
    b.face(x,1.436,-28.401,1.078,1.747,sticker([3,5,15,12,17][i],.158))
  }
  b.label(-5.241,2.981,-28.588,5.014,.279,'金 沢 八 景　　KANAZAWA-HAKKEI','fff7d7','',.86)
  }))
  b.section('Track 3-4 arrow',()=>b.at(-2.006,0,-26.318,-half,()=>{
    signBar(b,0,2.49,0,3.538,'← 横浜・品川','Platform   /   Yokohama','9ddaed','3 4')
    b.box(0,1.194,0,3.466,1.418,.087,repeat('c4c6c0','steel',2,1.1))
    b.label(0,1.395,.056,3.13,.477,'東 口   ▶   バス','232435','f3c15d',.26)
    b.label(0,.998,.058,3.13,.249,'East exit    /    Buses','ede6da','363849',.35)
  }))
  b.sight.part(apron,'shell',()=>{
    timeline(b,-4.611,.009,-11.599,half,6,true)
    timeline(b,-5.498,.012,-12.422,half,6)
  })
  b.sight.part(promenade,'shell',()=>{
    b.box(-5.383,.014,-14.602,.729,.022,.076,silver)
    timeline(b,-5.498,.012,-14.39,half,48)
    timeline(b,-5.511,.011,-29.864,0,4)
    timeline(b,-4.594,.012,-29.039,half,6,true)
  })
  b.section('Hakkei platform stair roof',()=>{
    b.at(0,0,-2.934,0,()=>{for(let j=0;j<4;j++){
    const x=-7.988+j*1.701
    b.box(x,2.969,-28.088,.176,.121,.896,cap)
    b.rod([x,3.022,-28.51],[x,3.117,-27.142],.033,silver)
    b.box(x,3.111,-27.519,1.501,.052,.112,lit('fff6dc',.942))
    }})
    for(let j=0;j<6;j++){
      const z=-18.711-j*2.43
      b.box(-5.355,3.386,z,6.933,.176,.142,dark)
      b.box(-5.355,3.278,z,6.939,.059,.191,cap)
      b.box(-5.356,3.249,z+.098,3.677,.031,.074,lit('fefff2',1.526))
    }
    b.box(-5.313,3.642,-27.978,7.312,.381,8.075,repeat('566073','blinds',5.491,4.672))
    for(let s of [-1,1])b.box(-5.381+s*3.416,3.121,-25.043,.176,.22,13.721,silver)
  },{open:bridgeInterior})
  // The near edge is the railway parapet. The posters are on the
  // clerestory behind the tactile route instead of a second blind wall.
  for(let i=0;i<3;i++){
    const z=-20.392-i*1.367
    b.box(-2.097,1.335,z,.081,1.491,1.181,dark)
    b.at(-2.145,0,z,-half,()=>b.face(0,1.336,.007,1.089,1.395,sticker(9+i,.137)))
  }
  b.box(-8.143,.174,-18.986,.183,.348,5.169,repeat('a9a39d','concrete',1,4))
  parapet(b,-8.629,0,-9.446,4.384,0,half,true,true)
  b.box(-8.144,.446,-18.986,.104,.071,5.188,ruby)
  for(let i=0;i<=4;i++)b.box(-8.144,.543,-16.428-i*1.279,.061,.429,.069,steel)
  b.box(-8.144,.756,-18.986,.082,.069,5.184,silver)
  b.ao(-7.683,.011,-16.414,2.846,9.911,.514,true)
  b.ao(-2.03,.009,-20.732,2.411,8.871,.453,true)
  for(let v of [-11.373,-17.623,-22.871,-25.019]){
    b.flat(-5.449,.015,v,6.843,.038,'858391')
    for(let x of [-7.618,-4.134,-3.221])b.flat(x,.017,v,.134,.089,silver)
  }
  const blueLights=[-12.232,-16.666,-20.154,-25.96].map(z=>w.light.lamp([-5.312,3.166,z],'eff8ff',3.968,6.117))
  w.tune(m=>blueLights.forEach((l,j)=>l.set(j===1?'fff4e1':'e6f5ff',m==='night'?3.443:m==='day'?1.252:2.742)))
}

export function skywalk(w:World){
  w.entry={x:-5.498,z:-13.247,dir:4}
  w.camera([-5.117,1.327,-14.262],10.462,24.154,9.744,{fov:26.656,followX:.748,followZ:.972,xMin:-6.24,xMax:-3.847,zMin:-30.569,zMax:-10.129})
  outdoor(w,{span:39.082,center:[-2.17,0,-18.017],focus:1.688,falloff:.973,blur:1.256,fog:[22.872,51.6],
    look:m=>({power:m==='day'?.922:m==='sunset'?1.382:.256,lights:m==='night'?.875:m==='day'?.162:.551,actor:.777,bloom:.26,exposure:1.034})})
  eastEntrance(w);westPass(w)
  w.inspect('给交通卡充值',-6.573,-11.82,['小小的屏幕上亮着余额。今天只想买一张能把路费赚回来的演出票。','沿黄色盲道向西过闸。尽头的 3・4 号站台有开往横滨的列车。'],'滴，学生票',1.424)
  w.inspect('沿线换乘表',-2.785,-15.421,['到横滨改乘 JR 湘南新宿线。去下北泽的话，在涩谷换京王井之头线。','去学校坐到新宿，再换丸之内线。回程认准「京急线 金泽八景」。'],undefined,1.49)
  w.inspect('音乐节海报',-6.724,-31.276,['宣传海报挂得很高。站到最靠近墙的地方，正好能看清最下面那行小小的招募说明。'],undefined,1.342)
  passer(w,12,[[-4.061,-14.57,5.263,2],[-4.039,-18.274],[-5.437,-23.766],[-7.029,-27.372,3.585,4],[-4.05,-21.614],[-4.039,-18.274]],1.016,.972)
  w.frames.push((dt,t)=>{
    const v=w.view
    const k=smoothstep(-w.player.z,17.492,24.43)
    v.yaw=damp(v.yaw,9.744-20.237*k,4.767,dt)
    v.pitch=damp(v.pitch,24.154+4.351*k,5.687,dt)
  })
}
