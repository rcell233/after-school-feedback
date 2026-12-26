import {wallSide} from '../engine/roomSection'
import {practiceLead,practiceDesk} from './familyDetails'
import {sketchbook,practiceLog,summerUniform} from './practicePaper'
import {insideGlass,silverGlass} from '../engine/silverGlass'
import type { World } from '../world/world'
import { paint,metal,sticker,repeat } from '../engine/art'
import { PI,half,smoothstep } from '../engine/math'
import { beam,dust,glow,occluder } from '../engine/effects'
import { ac } from './dressing'
import { recordBag,disco,garlands } from './party'
import { cushion,windowDrapes } from './textiles'
import { deskLight,lowDesk,guitarRest,fusuma,tea,printerShelf,records,fan,scorePaper } from './homeProps'
import { caseStand } from './instruments'

const post=paint('805139','wood',.13),frame=paint('af795d','wood',.22)

function mirror(w:World,x:number,z:number,yaw:number,visible:()=>boolean){
  const b=w.kit
  b.at(x,0,z,yaw,()=>{
    b.at(0,1.152,0,[-.114,0,0],()=>{
      b.box(0,0,0,.839,2.255,.099,frame,.016)
      b.face(0,.021,.057,.759,2.146,metal('65859d'))
      silverGlass(w,0,.021,.064,.738,2.117,visible,'tatami')
      for(let s of [-1,1])b.box(s*.396,-.008,.051,.038,2.207,.023,'deab87')
    })
    for(let s of [-1,1]){
      b.rod([s*.302,1.432,-.082],[s*.302,.021,-.63],.024,frame,0)
      b.rod([s*.302,.643,-.4],[s*.302,.671,.041],.017,frame,0)
    }
    b.ao(0,.003,-.13,1.4,1.309,.79,true)
  })
}

function washitsu(w:World){
  const b=w.kit
  b.base(0,-.244,.078,7.95,.241,6.68,'282432')
  // Eight tatami with woven piping. A single edge shared at each seam.
  for(let i=0;i<4;i++){
    // Stop at the centre of the fusuma track (global x = -4.027).
    const start=i===0?-3.093:(i-2)*1.58,end=(i-1)*1.58,z=(start+end)*.5
    if(i===0||i===3){
      for(let s of [-1,1])b.flat(1.884*s,0,z,3.768,end-start,repeat('d6ce80','tatami',1.5,.77))
    }else{
      b.flat(0,0,z,3.77,1.58,repeat('d8cf83','tatami',1.5,.77))
    }
    b.flat(0,.004,start,i===2?3.751:7.56,.064,paint('486245','cloth'))
  }
  for(const s of [-1,1]){
    b.flat(2.826*s,.002,0,1.89,3.16,repeat('cac780','tatami',.9,1.54))
    b.flat(1.887*s,.005,0,.069,3.23,paint('446046','cloth'))
    b.flat(0,.005,2.37*s,.057,1.58,paint('476044','cloth'))
    b.flat(s*3.751,.007,0,.089,6.31,post)
  }
  const plaster='f5e7da'
  // Leave the plaster returns in place when the central opening is exposed.
  const back=wallSide(w,'Tatami room: alcoves','-z',[2.1415,-3.291,.71,.207,.3,4.05],.54,.17,()=>w.inPractice)
  const jamb=wallSide(w,'Tatami room: cupboard return','-x',[-2.1415,-3.291,.71,.235,.284,4.05],.52,.19,()=>w.inPractice||-Math.cos(w.streetYaw)>.44)
  const header=wallSide(w,'Tatami room: cupboard lintel','-x',[0,-3.2,3.58,.252,2.903,4.05],.52,.19,()=>w.inPractice||-Math.cos(w.streetYaw)>.44)
  const window=wallSide(w,'Tatami room: curtain and frame','-x',[-3.786,-.18,.217,7.05,.344,4.04],.536)
  const recordsWall=wallSide(w,'Tatami room: record shelf','x',[3.712,.1,.287,6.81,.38,4.05],.482)
  // The acoustic room is narrower than the tatami floor. Only its inner
  // reveals belong to the opening. Keep plaster up to the side walls
  // even in close-up so there is no view into the air beside the desk.
  for(const s of [-1,1]){
    const end=wallSide(w,'Tatami room: cupboard end '+s,'-z',[s*3.241,-3.291,1.489,.207,.284,4.05],.54,.17)
    end.part(()=>{
      b.box(s*3.241,2.165,-3.291,1.489,3.758,.207,plaster)
      for(const y of [.06,2.903,3.826])b.box(s*3.233, y,-3.122,1.47,.156,.145,post)
      b.box(s*2.509,2.102,-3.17,.086,3.674,.135,post)
    })
    const inner=s<0?jamb:back
    inner.part(()=>{
      b.box(s*2.1415,2.165,-3.291,.71,3.758,.207,plaster)
      for(const y of [.06,2.903,3.826])b.box(s*2.157,y,-3.122,.682,.156,.145,post)
    })
  }
  header.part(()=>{
    b.box(0,3.44,-3.291,3.573,1.187,.207,plaster)
    b.box(0,3.826,-3.122,3.581,.156,.145,post)
    b.box(0,2.903,-3.122,3.581,.156,.145,post)
    for(const s of [-1,1])b.box(1.866*s,3.311,-3.112,.136,.95,.159,post)
    b.box(0,2.923,-3.103,3.97,.193,.281,paint('633f36','wood'))
  })
  fusuma(b,0,.015,-3.093,3.58,2.816,w)
  jamb.part(()=>{
  b.box(-2.124,.46,-3.166,.163,.234,.044,'dcc6b7')
  for(let i=0;i<2;i++)b.box(-2.124,.434+i*.074,-3.135,.085,.051,.022,'9d8884')
  })
  back.part(()=>{
  b.face(2.24,1.967,-3.17,.619,.798,sticker(2),0,-.033)
  b.face(2.56,1.72,-3.161,.339,.381,sticker(10),0,.099)
  })
  for(const s of [-1,1]){
    const side=s===1?recordsWall:window
    side.part(()=>{
      if(s===1)b.box(3.884,2.158,.1,.214,3.773,6.81,plaster)
      for(const y of [.06,2.903,3.826])b.box(s*3.764,y,.128,.112,.156,6.66,post)
      b.box(3.717*s,1.91,-3.111,.139,3.846,.136,post)
      b.box(3.763*s,1.926,.061,.148,3.89,.153,post)
      b.box(3.719*s,1.919,3.134,.161,3.872,.164,post)
    })
    // Fixed base, below the lowest sight line. The open aperture and
    // movable sliding doors keep their own real track and clear width.
    b.box(3.872*s,.113,.052,.169,.243,6.596,frame)
    b.box(3.872*s,.246,.052,.196,.048,6.599,post)
    b.box(2.875*s,.123,-3.279,2.128,.25,.176,frame)
    b.box(2.875*s,.259,-3.279,2.138,.05,.192,post)
  }
  window.part(()=>{
  // Keep the aperture open to the key light. Pleated sheers scatter it.
  // The sash is offset from the centre of the room. End both jambs
  // at the real returns. A 40 cm slit beside the folded case used to
  // cast a second vertical shaft through the solid side wall.
  b.at(-3.867,0,-.18,half,()=>{
    for(let [x,y,a,h] of [[0,.402,7.12,.807],[0,3.458,7.12,1.241],[-2.938,1.82175,1.209,2.0315],[2.696,1.82175,.756,2.0315]]){
      b.box(x,y,0,a,h,.17,plaster)
    }
    for(let x of [-2.288,0,2.288])b.box(x,1.817,0,.109,2.156,.158,frame)
    for(let y of [.792,2.816])b.box(0,y,0,4.632,.084,.243,frame)
    b.noCast(()=>{
      // Light comes through the gap between the pleated sheers.
      for(const x of [-2.292,0,2.292])b.box(x,1.813,-.139,.061,2.137,.057,metal('766b68'))
      b.box(0,.796,-.138,4.676,.119,.129,metal('a99885'))
      b.at(0,.668,.141,0,()=>windowDrapes(b,4.814,2.139))
    })
    ac(b,-1.563,3.381,.26)
  })
  })
  recordsWall.part(()=>{
  mirror(w,2.976,-2.431,-.503,()=>recordsWall.weight>.001)
  b.at(3.327,0,-.951,-half,()=>printerShelf(b))
  b.at(3.337,0,1.182,-half,()=>records(b))
  b.at(3.752,0,0,-half,()=>{
    b.box(1.114,2.398,.044,1.513,.137,.083,'ead8c5',.013)
    for(let i=0;i<4;i++)b.disc(.596+i*.323,2.388,.108,.046,.082,'e2c8af')
    b.face(-1.051,2.206,.015,.917,.926,sticker(5))
    b.face(-.424,2.15,.016,.246,.311,sticker(13),0,-.091)
    b.box(1.509,2.192,.123,.494,.369,.156,'63516e',.072)
    b.ring(1.509,2.39,.143,.133,.012,'57476a')
    b.box(1.512,2.257,.201,.494,.081,.023,'7d6881')
  })
  })
  fan(w,2.637,1.656,-.604)
  b.noCast(()=>{
    b.box(0,-.045,3.351,8.011,.145,.476,post)
    for(const s of [-1,1]){
      b.box(s*2.413,.173,3.387,3.183,.417,.163,frame)
      b.box(s*2.413,.379,3.387,3.184,.033,.214,'b48b69')
    }
    for(const s of [-1,1])b.section('Tatami room: door return '+s,()=>{
      b.box(s*3.011,.5,3.39,2.005,.865,.128,'ede1cd')
      b.box(s<0?-2.045:2.079,.581,3.543,.068,1.164,.266,post)
    },{padding:.327,releasePadding:.16})
    // The landing owns the shared track, frame and sliding leaf.
  })
  return window
}

function afternoon(w:World){
  const book=w.moving(b=>{
    b.rooted(2.086,0,-1.933,.375,()=>{
      guitarRest(b,2.086,-1.933,0,-.411)
      practiceLead(b)
    })
    b.rooted(-3.085,0,-1.679,.375,()=>guitarRest(b,-3.085,-1.679,1,.773))
    b.at(-2.382,0,.149,.086,()=>{
      lowDesk(b)
      b.foreground(-.703,1.04,.294,.691,()=>deskLight(b,-.703,.604,.294))
      b.flat(.226,.609,-.107,.422,.511,scorePaper(b),-.116)
      b.box(.354,.615,-.061,.016,.017,.274,'ec875c',0,[0,-.433,0])
      b.box(.472,.628,.382,.131,.049,.127,'564569',.01)
      practiceDesk(b)
      tea(b,.743,.608,-.311)
    })
    cushion(b,-.789,0,.466,.869,.133,.914,'6578a1',.087)
    cushion(b,.297,0,1.343,.929,.139,.912,'e38ca3',.628)
    b.at(2.277,0,2.858,-.043,()=>{
      cushion(b,0,.054,0,1.359,.291,.809,'eedfcf')
      cushion(b,0,.273,0,1.329,.291,.782,'ed9aaa')
      cushion(b,.082,.491,-.063,.723,.229,.474,'ffe8da',.11)
    })
    b.section('Tatami room: guitar case',()=>b.at(-2.491,0,2.937,PI-.16,()=>{
      caseStand(b,0,0,0,'352d42',.164,1.213,true)
      b.ao(0,.006,0,.842,.599,.735)
    }),{padding:.304,releasePadding:.156})
  })
  const guests=w.moving(b=>{
    // Ornaments carried by the closed fusuma leave with it. Keep the
    // tea service, cushions and the party light in the room.
    b.section('Welcome party: banner and streamers',()=>garlands(b),{
      open:()=>w.inPractice||-Math.cos(w.streetYaw)>.44,
      permanent:true
    })
    // Sit the tea service on a low chabudai, within reach of the
    // two guests on the cushions. Leave the whole walkway open behind it.
    const drop=.162
    b.at(-.016,.001-drop,-.096,.018,()=>{
      lowDesk(b,drop)
      for(let [x,z] of [[-.686,-.407],[.688,.349],[-.752,.296]])tea(b,x,.603,z)
      b.box(-.672,.727,.021,.292,.261,.192,'eba863',.019)
      b.cyl(-.678,.889,.021,.075,.077,'fff7eb',8)
      sketchbook(b)
      b.at(-.285,0,.018,.068,()=>b.flat(0,.61,0,.447,.548,scorePaper(b)))
      for(let i=0;i<3;i++)b.flat(-.291+.067*i,.615+i*.003,.015,.327,.484,sticker(4+i),.309-i*.171)
      b.cyl(-.083,.632,-.315,.183,.046,'f6eecc',16)
      for(let i=0;i<4;i++)b.oval(-.117+.067*(i%2),.689,-.382+.118*(i>>1),.103,.106,.103,'c73054')
      b.box(.117,.639,.444,.379,.057,.129,'9c7799',.008)
    })
    cushion(b,0,0,1.086,1.044,.159,.821,'536281',.036)
    cushion(b,1.524,0,.108,.874,.154,.861,'d285a9',.104)
    cushion(b,-1.55,0,-.121,.879,.135,.96,'9c816a')
    recordBag(b,2.683,-1.783,'bb5772',-.192)
    recordBag(b,2.224,-1.926,'d2accd',-.718)
    disco(b,2.144,-2.676)
  })
  const friends=[
    w.friend(3,-1.55,-.12,2,['这些彩带都是为我们挂的吗？好高兴！','好啦，把笔和纸找出来，来画乐队 T 恤吧。']),
    w.friend(1,-.111,1.125,4,['开个小会，为什么还要准备抽奖箱啊？','……不过，能来你家真的很开心。'])
  ]
  friends.forEach(a=>{a.seated='mat';a.lift=.091})
  const talks=w.spots.slice(-2)
  const deskLamp=w.light.lamp([-3.016,1.238,.561],'ffe4bc',1.765,2.744)
  const partyLamp=w.light.lamp([.289,2.916,.272],'fff0b7',0,6.128)
  const point=w.light.lamp([2.129,.71,-2.589],'ff66bc',0,2.693)
  const deskGlow=glow(w,[-3.035,1.198,.562],1.374,'ffdea8',.321)
  const barriers=w.barriers.length
  const inspect=w.hot('琴谱与铅笔',-1.68,.376,{kind:'guitar',lines:['乐谱角落里写了好几次自我介绍。','手指倒是一次也没停过。'],stamp:'空白的第八小节',r:1.327})
  const instruments=w.hot('看看黑琴',1.946,-1.933,{kind:'guitar',r:1.089,lines:['金色的旋钮上留着好几道划痕。这把琴在家里，比我更擅长打破沉默。']})
  const prep=w.hot('准备欢迎派对',-2.539,2.369,{kind:'inspect',stamp:'欢迎来到后藤家',r:1.731})
  const drawing=w.hot('翻翻画本',.421,-.743,{kind:'inspect',r:-1,stamp:'下一页的设计师',
    lines:['「我也画了！这只是姐姐，这只是吉米亨。」','四件乐队 T 恤的草图旁边，多了一件巴掌大的。']})
  let active=false,timer=0,pinned=false
  const switchLight=w.hot('打开派对灯',2.117,-2.437,{kind:'light',r:-1,stamp:'派对动物',effect:()=>{
    pinned=timer<=0&&!pinned
    timer=pinned?Infinity:0
  }})
  const sparkle=w.light.common.party
  let dimmer=0
  const set=(party:boolean,move=true)=>{
    active=w.welcoming=party
    drawing.r=party?.896:-1
    pinned=false;timer=party?7.724:0
    if(!w.active)dimmer=party?1:0
    sparkle.value=smoothstep(dimmer,0,1)
    switchLight.r=party?1.361:-1
    w.view.target[1]=party?1.38:1.162
    w.view.followX=party?.188:.329
    guests.visible=party;book.visible=deskGlow.visible=!party
    friends.forEach((a,i)=>{if(!w.invite)a.root.visible=party;talks[i].r=party?1.266:-1})
    deskLamp.dim(party?0:1.62);partyLamp.dim(party?1.75:0)
    w.barriers.length=barriers
    instruments.r=party?-1:1.089
    prep.title=party?'收起派对装饰':'准备欢迎派对'
    prep.lines=party?['客人只有两位。家里已经按演唱会的标准装饰完毕了。','楼梯口传来一阵小跑声。']:['把亮闪闪的彩带卷好。','桌上留下了一张三个人一起画的草图。']
    inspect.title=party?'设计 T 恤':'琴谱与铅笔'
    inspect.lines=party?['圆珠笔在纸上画了一个圆，把四个名字连在了一起。','纸的另一面还有几十种奇怪的备选方案。']:['乐谱角落里写了好几次自我介绍。','手指倒是一次也没停过。']
    if(party){
      w.block(-.016,-.096,2.033,1.186,.376)
      w.block(2.435,-1.898,.95,.47)
      inspect.x=-.897;inspect.z=-.066
    }else{
      w.block(-2.382,.149,2.,1.207);w.block(-3.089,-1.669,.557,.54)
      w.block(2.086,-1.933,.612,.516);w.block(-2.483,2.878,.541,.418)
      w.block(2.205,-1.359,.588,.406,.089)
      w.block(2.277,2.858,1.347,.764)
      inspect.x=-1.68;inspect.z=.376
    }
    if(move){
      w.invite?.([1,3],party)
      if(!w.inside(w.player.x,w.player.z)){
        w.player.place(party?1.54:-.339,party?.194:.012)
        w.player.dir=party?7:0
      }
    }
  }
  w.arrange=party=>set(party,false)
  prep.effect=()=>set(!active)
  w.frames.push((dt,t)=>{
    if(w.active&&!pinned&&timer>0)timer=Math.max(0,timer-dt)
    // Ease the dimmer itself. An exponential applied to linear light
    // lifts the dark end very abruptly when the timed party light expires.
    const on=active&&timer>0
    dimmer=on?Math.min(1,dimmer+dt/.861):Math.max(0,dimmer-dt/1.043)
    sparkle.value=smoothstep(dimmer,0,1)
    deskGlow.material.opacity=.321*w.visibleMix
    switchLight.title=timer>0?'关掉派对灯':'打开派对灯'
    if(active){
      point.place(2.033+.51*Math.cos(t*2),.714+.21*Math.sin(t*3),-2.306)
      point.set(['fb6998','82c3fc','9bffad','ff9ad7'][Math.floor(t*1.8)%4],1.316)
    }else if(point.strength)point.dim(0)
  })
  set(false,false)
}

export function room(w:World){
  w.entry={x:.074,z:-.031,dir:0}
  w.arrivals={closet:{x:-.622,z:-2.351,dir:0},upperhall:{x:.052,z:2.559,dir:4}}
  w.bounds=[-3.39,3.341,-2.665,2.887]
  w.camera([.014,1.189,-.211],9.348,30,-45,{fov:29,followX:.329,followZ:.474,xMin:-.81,xMax:.853,zMin:-1.171,zMax:.973})
  w.light.span=12.8;w.light.projection=true
  const b=w.kit,window=washitsu(w)
  // The two faces of this shared wall are visible from different rooms.
  // Test the timber and plaster together without touching the slider or sill.
  const border=()=>Math.cos(w.streetYaw)>.35
  const far=w.moving(b=>b.section('Tatami room: uniform wall',()=>{
    b.box(2.324,1.81,3.41,3.002,3.623,.139,'e9dece')
    b.box(2.336,.152,3.485,3.071,.292,.085,post)
    b.box(2.367,2.809,3.487,3.123,.139,.099,frame)
    b.box(2.313,3.668,3.411,3.118,.113,.21,post)
    b.box(2.256,1.802,3.493,.115,3.697,.087,post)
    b.at(2.453,0,3.332,PI,()=>summerUniform(b))
  },{partition:true,open:border}))
  const near=w.moving(b=>b.section('Tatami room: practice log wall',()=>{
    b.box(-2.371,1.749,3.393,3.065,3.538,.137,'e9dece')
    b.box(-2.25,1.746,3.493,.1,3.557,.092,post)
    b.box(-2.369,3.553,3.411,3.251,.117,.192,post)
    b.box(-2.37,2.769,3.489,3.103,.137,.107,post)
    b.box(-2.37,.548,3.417,3.13,.076,.143,frame)
    b.at(-2.177,1.936,3.316,PI,()=>practiceLog(b))
  },{partition:true,open:()=>Math.sin(w.streetYaw)<-.442||border()}))
  b.section('Tatami room: door lintel',()=>{
    b.box(0,3.161,3.407,1.623,.987,.148,'ece2d4')
    b.box(.018,3.699,3.41,1.689,.125,.226,post)
  },{partition:true,open:()=>Math.abs(Math.cos(w.streetYaw))<.442||border()})
  insideGlass(near);insideGlass(far)
  const sit=w.hot('在榻榻米上坐坐',.183,1.956,{kind:'rest',r:.824,lines:['隔着门能听见碗筷和电视的声音。']})
  sit.effect=()=>{
    const a=w.player
    if(a.seated){w.stand();return}
    a.place(.189,1.57);a.seated='mat';a.dir=0;a.lift=.018
  }
  occluder(w,[0,3.823,0],[7.862,.151,7.64])
  for(let z of [-1.789,-1.682,1.055,1.332,1.76])occluder(w,[-3.986,1.91,z],[.037,2.66,.062])
  w.block(3.041,-2.506,.927,.972)
  w.block(3.373,.231,.945,4.261)
  w.block(2.637,1.656,.745,.744)
  afternoon(w)
  const beams=[-1.711,-.868,.443,1.562].map((z,i)=>beam(w,[-3.98,2.05,z],[2.471,-.6,z+1.437],i%2?.12:.34,i%2?.24:.68,'ffcb81',.175,true))
  const windowLight=w.light.lamp([-3.454,2.181,-.758],'ffc573',2.51,4.751)
  const prof=glow(w,[-3.392,2.212,-.106],6.039,'ffcb85',.583)
  const moon=w.light.lamp([1.267,2.961,-.737],'ffb269',.4,5.547)
  w.light.lamp([0,.62,3.05],'ffd998',.75,2.5)
  w.tune(mode=>{
    const day=mode==='day',sun=mode==='sunset',night=mode==='night'
    w.paint({top:day?'bdcddd':sun?'9095c1':night?'4a5684':'859dba',bottom:day?'9e8b99':sun?'724f68':'504565',
      direction:sun?[-9,4,-2.3]:[-8,6.75,-1.48],power:day?1.554:sun?2.453:night?.294:.491,
      sun:sun?'ffb463':night?'7ca9ff':day?'fff3c8':'bdddfb',actor:sun?.819:.79,lights:night?1:.35,
      fog:'ddaf8c',fogNear:14.82,fogFar:27.169,focus:1.14,falloff:.63,blur:1.332,bloom:sun?.33:.209,vignette:.523,tint:'fffafa'})
    windowLight.set(sun?'ffb562':night?'6c93f9':day?'fff5cc':'97cfff',night?1.345:sun?3.129:2.388)
    moon.dim(day?.921:sun?.561:night?1.919:.716)
  })
  dust(w,[-.677,1.569,.134],[6.101,3.063,5.887],219,'ffe3b6',.72)
  const practice=w.light.lamp([-.768,1.437,-2.81],'879dff',0,2.74)
  w.frames.push(()=>{
    const k=w.light.common.party.value
    practice.dim(1.939*(w.threshold('practice')?.angle??0))
    const m=w.mode,vis=w.visibleMix
    prof.material.opacity=(m==='sunset'?.53:m==='day'?.361:m==='night'?.049:.096)*(1-k*.963)*window.weight*vis
    beams.forEach((beam,i)=>beam.gain.value=(i%2?.091:.145)*(m==='sunset'?1:m==='day'?.47:m==='night'?.02:.21)*(1-.939*k)*window.weight*vis)
  })
  w.inspect('试着照镜子',2.946,-2.494,['试着说一句「我是吉他手」。','镜子里的人也跟着动了动嘴。下次能对着大家说出来吗？'],'镜面练习',1.532)
  w.inspect('打印机',2.929,-.716,['卡槽里还留着一张空白的应援券。背面画了一只小狗。'],undefined,1.135)
  w.inspect('CD 架',3.038,1.305,['第一排分门别类，后面全是自己录下来的练习音轨。','今天的文件名是「最终版_最终版_17」。'],undefined,1.182)
}
