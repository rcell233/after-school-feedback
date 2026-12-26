import {photoClub,programme} from './festivalPaper'
import {wallSide} from '../engine/roomSection'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {paint,metal,lit,repeat} from '../engine/art'
import {half,PI,clamp,damp,type V2} from '../engine/math'
import {cutaway,glow,beam,occluder} from '../engine/effects'
import {caseStand} from './instruments'
import {notice,campusWindow,campusLight,campusFacade,classroomPartition,schoolDoor} from './campus'
import {chair,bottle} from './venueProps'
import {desk,satchel} from './education'
import {scorePaper} from './homeProps'
import {passer} from './extras'
import {schoolArrow,schoolSlide,bunting,rosette} from './schoolTrim'

const cream='f6efdd',wood=paint('a26a4d','wood',.273),rail=metal('989397',.594),grip=paint('895641','wood',.221),trim=metal('ccc4b6',.361)
const level=1.281
export function recycle(b:Kit,x:number,y:number,z:number,yaw:number){
  b.at(x,y,z,yaw,()=>{
    for(let j=-1;j<=1;j++){
      const u=j*.492,c=['5388b3','d76374','e3b655'][j+1]
      b.box(u,.449,0,.464,.873,.436,metal('dbd6c9',.174),.039)
      b.box(u,.914,0,.484,.114,.451,'f2eee0',.023)
      b.box(u,1.015,-.049,.483,.233,.361,cream,.062,[-.287,0,0])
      b.box(u,1.032,.143,.41,.09,.023,'4e4551',.018,[-.278,0,0])
      b.box(u,.503,.222,.385,.541,.015,c)
      b.label(u,.648,.233,.364,.121,['容 器','可 燃','ペット'][j+1],'fff6e1')
      b.disc(u,.401,.24,.103,.023,cream,13)
      if(j===1)b.box(u,.509,.239,.084,.089,.025,cream)
    }
    b.ao(0,.008,.054,2.051,.976,.614,true)
  })
}
function folding(b:Kit,x:number,z:number,yaw:number){
  b.at(x,0,z,[.142,yaw,.041],()=>{
    for(let s of [-1,1]){
      b.cyl(s*.238,.538,0,.016,1.07,rail)
      b.cyl(s*.215,.434,.058,.018,.861,ray())
      b.cyl(s*.239,.045,0,.024,.072,'494456')
    }
    b.wire([[-.239,1.071,0],[-.211,1.196,0],[-.103,1.273,0],[.109,1.273,0],[.209,1.196,0],[.237,1.071,0]],.019,rail,17)
    b.box(0,.504,0,.422,.471,.068,paint('645177','cloth'),.033)
    b.box(0,.956,0,.416,.259,.076,paint('655077','cloth'),.033)
    b.box(0,.303,.054,.437,.041,.036,rail)
    b.box(0,1.151,0,.385,.094,.023,'dedbd0',.019)
    b.ao(0,.014,0,.931,.482,.392)
  })
}
function ray(){return metal('aba4a5',.81)}

function corridor(w:World){
  const b=w.kit
  b.box(1.917,-.179,-2.828,4.516,.338,30.614,'835e50')
  // Quarter-turn the boards, retaining the slab's 4.534 m width.
  b.flat(1.919,0,-2.836,30.575,4.534,repeat('a67556','floor',11.83,2.462,.394),half)
  const glazing=wallSide(w,'Hall: yard windows','x',[4.131,3.986,.283,16.942,.20,4.436],.472,.514)
  glazing.part(()=>{
    b.box(4.144,.501,3.98,.193,1,16.891,cream)
    b.box(4.144,3.791,3.975,.241,1.267,16.914,cream)
  })
  b.box(4.029,.101,3.993,.113,.208,16.857,'805d52')
  const zs=[]
  for(let i=0;i<5;i++){
    const z=10.56-i*3.375
    glazing.part(()=>{
      b.at(4.131,0,z,-half,()=>{
        campusWindow(b,0,.996,0,3.113,2.169,3,false,z-3.81)
        b.box(1.689,2.072,0,.216,4.172,.248,cream)
        b.box(0,1.007,.134,3.402,.069,.259,trim)
        b.box(0,3.394,.143,3.429,.233,.386,cream)
        b.ao(0,.011,.091,4.383,.987,.439,true)
      })
    })
    if(i%2===0)zs.push(z)
  }
  // The same wall carries both room doors and both faces of each leaf.
  // The middle bay looks down onto the courtyard. North of the window
  // return the corridor is double loaded.
  const divider=rightSide(w)
  campusLight(w,4.133,zs,30.557,11.734,[-1.63,2.236,-2.784],()=>glazing.weight)
  // Recessed sliding doors along one side. The lintels retract before the lens.
  function wall(b:Kit,z:number,d:number){
    b.at(-.257,0,z,half,()=>{
      b.box(0,2.302,0,d,4.164,.176,paint('f0e7d3','stucco'))
      b.box(0,3.542,.071,d,.348,.224,'ece0ce')
      b.ao(0,.004,.092,d*1.342,.964,.613,true)
      for(let i=-d*.5+.555;i<d*.5-.394;i+=1.182){
        b.box(i,2.997,.095,1.157,.502,.107,trim)
        b.face(i,2.997,.159,1.059,.418,paint('93969f','glass',.229,-.49))
        b.box(i,2.837,.167,.084,.069,.038,rail)
      }
    })
  }
  const doors=wallSide(w,'Hall: English classroom','-x',[-.21,-11.236,.625,13.94,.01,4.396],.43,.319)
  doors.part(()=>{
      wall(b,-11.236,13.94)
      schoolDoor(b,-.128,-6.157,half,'英語準備室',1.728)
      schoolDoor(b,-.128,-11.653,half,'１年　１組',1.736)
      schoolDoor(b,-.128,-15.523,half,'生徒会室')
      noticeSide(b,-8.894)
      b.at(-.116,0,-4.577,half,()=>wallEdge(b))
  })
  w.tune(m=>w.paint({fogNear:14.283,fogFar:39.438,bloom:m==='sunset'?.263:.242}))
  for(const [z,length] of [[-11.236,13.94],[4.534,1.511],[9.731,5.411]]){
    b.box(-.257,.108,z,.213,.218,length,'714f46')
    b.box(-.257,.219,z,.287,.036,length,'ad8168')
  }
  const clinic=b.section('Hall: clinic return',()=>{
    wall(b,4.534,1.511)
    wall(b,9.731,5.411)
    b.box(-.257,3.712,6.164,.154,1.432,1.911,cream)
    b.at(-.128,0,10.072,half,()=>photoClub(b))
    b.at(-.076,0,4.247,half,()=>wallEdge(b))
    b.at(-.128,0,7.93,half,()=>recycle(b,0,0,.326,0))
  },{padding:.561,releasePadding:.259})
  schoolSlide(w,'sickbay',-.257,6.164,half,1.65,'保健室','廊　下',false,clinic)
  for(let s of [-1,1]){
    b.section('Hall: exit post '+s,()=>{
      b.box(1.946+s*1.874,2.171,-17.948,.837,4.358,.241,cream)
      b.box(1.946+s*1.771,1.024,-17.759,.084,1.982,.172,trim)
    },.52)
  }
  b.flat(1.946,.015,-16.892,2.373,.557,b.art.label('↑  昇降口・体育館','fff5da','a24e56',.224,4.34,27))
  doors.part(()=>schoolArrow(b,.045,2.264,-16.563,half,'1 F  ↑','3d777d',.961))
  // The corridor has a closed end. Return the waist rail into the
  // courtyard windows, keeping its base when the end elevation lifts.
  wallSide(w,'Hall: garden return','z',[1.919,11.951,4.543,.413,.235,4.438],.454,.492)
    .part(()=>b.at(1.919,0,11.953,PI,()=>{
      b.box(0,.596,0,4.412,.731,.176,cream)
      b.box(0,3.855,0,4.414,1.182,.217,cream)
      for(const s of [-1,1])b.box(s*2.056,2.097,0,.31,2.339,.209,cream)
      campusWindow(b,0,.961,0,3.692,2.279,4,false,1.919,false)
      b.box(0,.936,.124,4.066,.073,.293,wood)
      b.flat(.139,.978,.209,.23,.103,'f0cc9b',-.132)
      for(let j=0;j<3;j++)b.flat(.172-j*.061,.983,.187+.017*j,.047,.062,j===1?'50a6bd':'76c9e2',.319*j)
      b.box(0,3.368,.129,4.066,.135,.231,trim)
      bunting(b,[-1.91,3.341,.218],[1.898,3.341,.218],12,.369,5)
    }))
  b.box(1.928,.115,11.885,4.523,.23,.176,grip)
  b.box(1.927,.235,11.885,4.558,.033,.185,rail)
  for(let i=0;i<8;i++){
    const z=9.421-i*3.672
    // The truss spans two load-bearing walls. Never leave a bright bar
    // hanging across a cut, even when looking diagonally into the stair.
    const east=z<-4?divider:glazing
    b.section('Corridor light truss '+i,()=>{
      b.box(1.947,4.117,z,4.314,.565,.422,'e1d9c6')
      b.box(1.882,3.875,z-.531,.287,.13,1.888,trim)
      for(let j of [-1,1])b.box(1.882+j*.066,3.798,z-.529,.047,.039,1.773,lit('f9f0d7',-1.976))
    },{padding:.762,open:()=>east.weight<.999||
      (z<-4?doors.weight:z>3.78?w.light.sight.visibility(clinic):1)<.999||
      (w.player.z-z)*Math.cos(w.streetYaw)<1.671||Math.abs(Math.sin(w.streetYaw))>.445})
    if(i%2===0){
      const light=w.light.lamp([1.884,3.367,z-.682],'ffe5c4',1,6.912)
      w.tune(m=>light.dim((m==='day'?.341:m==='night'?2.487:m==='rain'?1.768:.652)*(z<-4?1.7:1)))
    }
  }
  w.block(.204,7.804,.731,1.471)
  w.block(.274,-13.911,.714,1.137)
  // Council box. A folded submission disappears through the actual slot.
  const ballot=b.section('Hall: festival ballot',()=>{
    b.at(.263,0,-13.94,half,()=>{
      for(let i of [-1,1])b.box(i*.362,.407,0,.069,.814,.451,trim)
      b.box(0,.842,0,1.038,.074,.612,wood,.015)
      b.box(0,1.146,0,.749,.546,.452,'b57f4e',.008)
      b.box(0,1.433,0,.779,.044,.472,'d39856')
      b.box(0,1.459,0,.47,.009,.044,'493742')
      b.label(0,1.143,.229,.697,.277,'応募箱','4a3c44','ffead2',.124)
      b.label(0,1.309,.232,.425,.085,'秀　華　祭','97344c','fff4d8')
      b.ao(0,.006,0,1.611,1.147,.713,true)
    })
  },.55)
  const paper=w.moving(b=>b.sight.part(ballot,'shell',()=>b.face(0,0,0,.323,.421,scorePaper(b),half)))
  let drop=-1
  paper.visible=false
  w.frames.push(dt=>{
    if(drop<0)return
    drop+=dt
    paper.visible=drop<1.257
    paper.position.set(.255,1.698-.453*Math.min(1,drop**2),-13.94)
    if(!paper.visible)drop=-1
  })
  w.hot('投递演出申请表',.813,-13.915,{r:1.459,stamp:'想站上那个舞台',lines:['乐队名，结束乐队。负责人，后藤一里。','纸从指尖滑下去。这一次，写在上面的名字不会被橡皮擦掉了。'],effect:()=>{drop=0;w.playNote(84,.511,.04)}})
  w.inspect('摄影部的放学后',.622,9.932,['第一张是日落时的港口，第二张是三点的校舍。','第三张只拍到了话筒。相片下面的标题是「初舞台」。','还好，没有拍到我。……也有一点可惜。'],'放学后的小展览',1.084)
  w.inspect('走廊尽头的窗台',1.831,10.968,['双面胶下面粘着一点蓝色的纸屑。','窗外的操场上，有人正拿粉笔把歪掉的排队线描直。'],'蓝色的纸屑',1.321)
  w.inspect('保健室外的垃圾桶',.722,7.982,['一张揉成团的演出申请表。','纸上有几道很深的折痕，已经有人把它重新摊平了。'],'心意的折痕')
  w.inspect('隔壁的教室',.184,-11.633,['隔着门，喜多同学的笑声传过来。','手放到把手上，又缩了回来。'])
}
function wallEdge(b:Kit){
  b.box(0,1.619,.036,.266,.411,.074,'d7d0c2')
  b.label(0,1.686,.08,.206,.143,'２Ｆ','5f5964')
  b.disc(0,1.538,.099,.057,.037,metal('b04445'))
}
function noticeSide(b:Kit,z:number){
  b.at(-.159,0,z,half,()=>notice(b,0,1.744,.03,2.041,1.273,16,'556e64'))
}

const run=.393,rise=level/7,start=-.52
function stair(w:World){
  const b=w.kit
  b.box(-3.776,-.169,-.188,7.232,.322,8.236,'574849')
  b.flat(-3.764,-.002,-.193,7.198,8.221,repeat('957059','floor',3,3,.201))
  // West stairwell wall split around the rooftop doorway (local x = -7.317, z = -2.329, w = 1.72, y = level..level+2.52).
  // Nothing protrudes into x < -7.317 so rooftop's bulkhead trim sits flush.
  const jamb=(z:number,span:number,edge:number)=>{
    b.box(-7.317,.096,z,.188,.249,span,'a58363')
    b.section('Roof access · hall reveal '+z,()=>{
      b.box(-7.317,2.618,z,.188,4.799,span,'e0d2b9')
      b.box(-7.26,level+1.26,edge,.11,2.52,.11,metal('767880',.44))
    },.439)
  }
  jamb(-3.775,1.172,-3.2)
  jamb(1.198,5.334,-1.458)
  b.box(-7.317,level*.5,-2.329,.188,level,1.72,'e0d2b9')
  b.box(-5.256,level/2,-2.504,4.032,level,3.394,wood)
  b.flat(-5.263,level+.002,-2.504,4.02,3.388,repeat('a57552','floor',2.091,1.857,.374))
  for(let i=0;i<7;i++){
    const x=start-(i+.5)*run,h=rise*(i+1)
    b.base(x,-.016,-2.501,run+.013,h+.016,3.407,paint('8d5243','wood',.361))
    b.box(x,h-.016,-2.498,run+.023,.039,3.418,paint('ac7350','wood',.223))
    b.box(x+run*.469,h+.006,-2.498,.045,.014,3.408,rail)
    b.ao(x,.003+h,-2.501,run*1.37,4.762,.457,true)
  }
  for(let v of [-4.016,-.883]){
    b.section('Hall: stair rail '+v,()=>{
      for(let i=0;i<7;i++){
        const x=start-(i+.5)*run,h=rise*(i+1)
        b.rod([x,h,v],[x,h+.918,v],.022,trim)
      }
      b.line([[-.257,1.067,v],[-.622,1.064,v],[-3.334,2.304,v],[-6.951,2.304,v]],.048,grip)
      b.line([[-.257,.981,v],[-.642,.982,v],[-3.378,2.214,v],[-6.987,2.214,v]],.036,trim)
      for(let j=0;j<11;j++)b.cyl(-3.261-.354*j,level+.491,v,.021,.982,trim)
    },{padding:.475,releasePadding:.177})
  }
  b.section('Hall: return board',()=>{
    b.box(-5.117,1.968,-.782,4.23,.069,.094,trim)
    b.box(-5.063,.651,-.699,4.346,1.303,.158,paint('b08650','stucco'))
  },.631)
  b.box(-3.748,.091,-4.283,7.276,.235,.194,'a58363')
  const windowSlot=b.section('Hall: landing windows',()=>{
    b.box(-3.748,2.535,-4.283,7.276,4.646,.194,cream)
    b.box(-5.352,level+.104,-4.14,4.417,.213,.087,'a07d6d')
    b.at(-4.983,0,-4.268,0,()=>{
      campusWindow(b,0,1.942,.249,3.061,1.806,3,false,-4.983,false)
      b.box(0,1.917,.334,3.341,.061,.351,wood)
      b.box(0,3.881,.27,3.247,.137,.25,cream)
    })
    b.face(-2.071,2.143,-4.162,.831,1.082,programme(b),0,.023)
  },{padding:.657,releasePadding:.225})
  const lamp=w.light.lamp([-5.263,3.317,-3.669],'ffc783',3.4,5.427)
  const sun=beam(w,[-5.551,3.443,-3.946],[-2.848,.978,.036],.553,1.469,'ffe6a0',.233,true)
  const haze=glow(w,[-5.147,3.231,-3.887],5.94,'ffd58c',.442)
  let radiance=0
  w.tune(m=>{
    const day=m==='day',night=m==='night',rain=m==='rain'
    const level=night?.071:rain?.217:day?.719:1
    lamp.set(day?'fff5d2':night?'9dbeff':'ffc973',level*4.91+.814)
    radiance=level
  })
  w.frames.push(()=>{
    const light=radiance*b.sight.visibility(windowSlot)
    haze.material.opacity=.571*light
    sun.gain.value=.193*light
  })
  b.section('Hall: recycling bins',()=>recycle(b,-5.384,level,-3.561,0),.515)
  w.block(-5.387,-3.617,1.684,.605)
  w.block(-3.773,-.736,7.254,.214,.089)
  w.block(-3.821,-4.047,7.326,.154,.109)
  // Rooftop steel bulkhead door (portal id 'roofdoor', swings east into hall, flush at x = -7.317)
  const steelFrame=metal('767880',.44)
  b.box(-7.26,level+.02,-2.329,.11,.04,1.82,'999390')
  b.section('Roof access · hall lintel',()=>{
    b.box(-7.317,4.41,-2.329,.188,1.22,1.72,'e0d2b9')
    b.box(-7.26,level+2.52,-2.329,.11,.12,1.85,steelFrame)
    b.at(-7.205,level+2.74,-2.329,half,()=>{
      b.box(0,0,0,.96,.26,.08,steelFrame)
      b.label(0,0,.048,.9,.21,'屋　上','313646','f9f2df',.19)
    })
  },.426)
  const panel:[number,number,number,number,number,number,number]=[-7.215,-2.33,.19,1.66,level,level+2.47,0]
  const leaf=b.sight.register({label:'Roof access · door',padding:.332,releasePadding:.14,boxes:[panel]})
  const roofLeaf=w.moving(b=>b.sight.part(leaf,'shell',()=>{
    b.box(.035,1.23,.8,.07,2.44,1.62,metal('cfd2d4',.26),.012)
    b.box(.072,1.62,1.02,.04,1.12,.38,steelFrame)
    b.face(.096,1.62,1.02,.32,1.04,lit('dff1fa',.56),half)
    b.box(.078,.12,.8,.02,.18,1.56,'9ea0a4')
    b.box(.095,1.12,1.42,.05,.24,.09,metal('5c5f68',.5))
    b.rod([.12,1.12,1.42],[.12,1.12,1.28],.018,rail,6)
  }))
  roofLeaf.position.set(-7.25,level,-3.13)
  w.frames.push(()=>{
    const open=w.threshold('roofdoor')?.angle??0
    const angle=roofLeaf.rotation.y=open*1.45
    panel[0]=-7.25+.80*Math.sin(angle)+.035*Math.cos(angle)
    panel[1]=-3.13+.80*Math.cos(angle)-.035*Math.sin(angle)
    panel[6]=angle
  })
  w.inspect('三色分类箱',-5.287,-3.246,['蓝色、红色、黄色。各有各的位置。','旁边的小纸箱里躺着一根断掉的鼓棒。'],'楼梯拐角')
  w.inspect('屋顶的门',-6.48,-1.28,['门锁今天开着，风从铁门缝里钻进来。','门边的墙上贴着一张乐谱，末尾画了四个人。后面那个小圆圈好像是鼓。'],'没有人来过的地方',1.279)
}

function nook(w:World){
  const b=w.kit
  b.box(-3.673,.104,3.887,7.166,.213,.125,'d8c7ab')
  const sep=w.moving(b=>{
    b.section('Hall: storeroom partition',()=>{
      b.box(-3.811,1.377,-.536,6.85,2.773,.141,paint('c6a565','stucco'))
      b.box(-3.811,.083,-.426,6.817,.166,.094,'724f3d')
      b.box(-5.631,1.267,-.451,1.428,2.513,.141,paint('623831','wood'))
      b.box(-5.631,1.239,-.376,1.296,2.436,.073,paint('845242','wood'))
      b.box(-6.113,1.078,-.31,.091,.193,.046,rail)
      b.line([[-6.111,1.108,-.29],[-6.111,1.108,-.241],[-5.931,1.108,-.241]],.021,rail)
      b.label(-5.616,2.019,-.33,.59,.143,'倉　庫','3d3342','ae8f66',.064)
      b.box(-.379,1.498,-.462,.218,3.004,.321,trim)
      b.box(-.471,1.332,-.281,.163,.248,.063,'d9c4a6')
      b.box(-.471,1.343,-.244,.116,.078,.026,grip)
      b.ao(-3.716,.003,-.388,8.697,1.684,.742,true)
    },{padding:.598,releasePadding:.26})
  })
  // Keep the steps legible as the camera crosses the gap.
  cutaway(w,sep,()=>clamp((w.player.z+1.746)*.986+Math.max(0,w.player.x)/3,0,1))
  const cap=w.moving(b=>{
    b.section('Hall: return flight over alcove',()=>{
      b.box(-5.869,2.945,1.546,2.931,.396,4.116,'d1bea7')
      for(let j=0;j<10;j++){
        const x=-4.243+.401*j,y=3.071+.173*j
        b.box(x,y-.157,1.576,.408,.326,4.109,wood)
        b.box(x-.171,y,1.552,.051,.02,4.092,rail)
        b.cyl(x,y+.491,.011,.022,.982,trim)
        b.cyl(x,y+.491,3.493,.022,.982,trim)
      }
      // Finish the cut at a real landing. The handrail returns to a
      // newel on both sides, with a visible tread all the way to the beam.
      b.box(-.3,4.398,1.555,.689,.407,4.123,cream)
      b.box(-.206,4.621,1.554,.517,.065,4.128,wood)
      b.box(.06,4.356,1.551,.108,.516,4.151,trim)
      for(const j of [.011,3.488]){
        b.rod([-4.291,4.023,j],[-.312,5.746,j],.061,grip)
        b.rod([-.318,5.746,j],[-.104,5.746,j],.061,grip)
        b.box(-.126,5.164,j,.127,1.247,.132,trim)
        b.box(-.126,5.796,j,.153,.081,.154,grip)
        b.rod([-6.96,4.025,j],[-4.291,4.025,j],.061,grip)
        for(let i=0;i<7;i++)b.box(-6.934+i*.389,3.563,j,.046,.892,.046,trim)
      }
      b.label(.122,4.381,1.574,1.133,.268,'３ Ｆ   ↑','fff4d8','487475',.17,half)
      b.box(-2.454,3.47,1.527,4.489,.341,4.186,cream,0,[0,0,.405])
      b.box(-.509,2.165,3.403,.419,4.365,.427,cream)
      b.box(-.503,2.926,3.631,1.326,.397,.08,rail)
      b.label(-.503,2.926,3.679,1.296,.354,'階 段 ↑','36584a','efeacf',.083)
    },{padding:.705,releasePadding:.251})
  })
  cutaway(w,cap,()=>clamp((w.player.x-.91)*.944,0,1))
  // Shadow of the second flight stays even when the camera removes the top.
  occluder(w,[-3.964,2.836,1.57],[6.189,.277,4.138],[0,0,.211])
  b.flat(-3.713,.001,1.698,6.966,4.226,repeat('b09b99','cloth',3,2))
  b.box(-7.128,.114,1.688,.141,.224,4.357,grip)
  b.ao(-7.119,.005,1.636,1.571,5.071,.711,true)
  b.section('Hall: alcove cabinet',()=>{
    b.at(-7.099,0,1.927,half,()=>{
      b.box(0,1.286,.072,2.432,2.412,.214,'967763')
      b.box(0,1.304,.198,2.317,2.302,.118,paint('80533e','wood'))
      b.box(0,1.274,.272,.017,2.335,.019,'50372e')
      for(let j of [-1,1])b.box(j*.087,1.232,.286,.061,.181,.031,rail)
    })
  },.539)
  b.section('Hall: club chair',()=>chair(b,-6.052,0,.896,1.037),{padding:.497,supporting:()=>!!w.player?.seated})
  b.foreground(-4.332,.507,.879,.819,()=>chair(b,-4.332,0,.879,-.898))
  b.foreground(-6.601,.613,.212,.914,()=>caseStand(b,-6.601,0,.212,'262132',-.111,1.07))
  b.foreground(-3.726,.634,.058,.924,()=>caseStand(b,-3.726,.002,.058,'905a4b',.221,1.097))
  b.ao(-5.396,.017,.77,3.889,1.354,.711)
  for(let i=0;i<3;i++)b.foreground(-3.056+i*.556,.64,-.174,.843,()=>folding(b,-3.056+i*.556,-.174,-.091))
  b.section('Hall: spare seat',()=>b.at(-1.008,0,.113,.219,()=>desk(b,0,.632,43)),.46)
  for(let i=0;i<2;i++)b.section('Hall stacked desks '+i,()=>b.at(-2.835-i*3.681,0,3.086,.041*i,()=>{
    desk(b,0,0,44+i)
    b.at(0,1.531,0,[PI,0,0],()=>desk(b,0,0,418))
  }))
  satchel(b,-3.265,.021,2.171,.076,'333451',true)
  b.flat(-3.542,.021,1.133,.267,.382,scorePaper(b),-.521)
  b.flat(-3.298,.021,1.29,.272,.384,scorePaper(b),.177)
  bottle(b,-6.293,0,1.602,'aa6036','fffadc',1.47)
  w.block(-2.372,.078,3.839,.848,.121)
  w.block(-6.052,.868,.507,.544,.13)
  w.block(-4.332,.866,.507,.544,.13)
  for(let x of [-2.835,-6.516])w.block(x,2.986,1.044,1.221,.131)
  w.block(-6.472,.169,.579,.467)
  w.block(-3.374,2.191,.621,.302,.135)
  let play=-1,index=0
  const duetExit:V2=[-5.631,1.683]
  const partner=w.friend(3,-4.331,.918,7,['这里不会有人经过，能再教我按一下大横按吗？','换和弦的时候别抬起食指……嗯！这次没有杂音了！'])
  partner.seated='bench';partner.lift=.133;partner.contact.visible=false
  w.spots.at(-1)!.r=1.145
  w.hot('两个人的练习',-6.091,1.267,{kind:'guitar',r:1.31,stamp:'楼梯下的和弦',effect:()=>{
    w.sit(-6.031,.937,1,duetExit,.134)
    play=0;index=0
  }})
  const lamp=w.light.lamp([-3.582,2.253,1.763],'ffbe7c',2.286,5.841)
  const second=w.light.lamp([-5.981,2.414,.889],'eed4ae',1.499,3.123)
  w.tune(m=>{second.dim(m==='night'?.986:.663);lamp.dim(m==='sunset'?1.259:m==='night'?1.046:.969)})
  const chords=[[50,57,62,66,69],[47,54,59,62,66],[43,50,55,62,67],[45,52,57,61,64]]
  const melody=[74,73,69,66,69,71,73,69,71,66,62,66,71,69,66,62,67,71,74,78,76,74,71,67,69,73,76,73,71,69,66,69]
  w.frames.push(dt=>{
    const a=w.player
    if(play<0)return
    if(w.seatExit!==duetExit){
      partner.play=false;play=-1;return
    }
    a.play=partner.play=true
    play+=dt
    const time=.213
    if(play>time*index){
      const j=index%32
      if(j%8===0||j%8===5)chords[j>>3].forEach((m,k)=>w.pluck(m,1.033,.056,k*.021))
      w.pluck(melody[j],.492,j%4?.112:.157)
      index++
    }
    if(index===32){play=-1;partner.play=a.play=false}
  })
}

function classroomExterior(w:World){
  // Carry the actual second-floor footprint to grade, independent of
  // which classroom is active. Leave the running stair to the north open.
  const b=w.kit
  b.noCast(()=>{
    const wall=repeat('dfd5c6','stucco',3,2)
    b.box(1.946,-2.352,-2.932,4.424,4.109,30.29,wall)
    b.box(-3.792,-2.367,-.194,7.059,4.113,8.079,wall)
    b.box(9.825,-2.362,-10.007,11.365,4.116,11.521,wall)
    campusFacade(b,1.946,12.213,0,4.426,2)
    campusFacade(b,4.158,3.969,half,16.425,5)
    campusFacade(b,9.825,-4.246,0,11.355,4)
    campusFacade(b,15.507,-10.007,half,11.511,4)
  })
  const shell=w.moving(b=>b.noCast(()=>{
    b.box(9.82,2.15,-10.0,11.2,4.4,11.2,'e6decb')
    campusFacade(b,9.82,-4.4,0,11.2,4,0)
    campusFacade(b,15.42,-10,half,11.2,4,0)
    b.flat(9.82,4.36,-10.0,11.2,11.2,'b6b1a8')
    b.box(9.82,4.46,-4.45,11.3,.22,.24,trim)
  }))
  cutaway(w,shell,()=>w.observer!=='school'&&w.player.z> -1.517?1:0)
}

export function hall(w:World){
  // Arrive beside the folding chairs, with the practice partners in
  // view and a clear path back to the corridor. Walking between floors
  // still uses the landing at the far end of the windows.
  w.entry={x:-2.683,z:1.537,dir:6}
  w.bounds=[-7.32,3.747,-17.958,11.322]
  w.restrict=(x,z)=>{
    if(z<-17.622)return Math.abs(x-1.946)<1.388
    if(x<-6.717)return Math.abs(z+2.329)<.78
    return x>.317||(z>-3.888&&z<3.373)
  }
  w.height=(x,z)=>z<-.597?clamp(Math.ceil((start-x)/run),0,7)*rise:0
  w.camera([1.866,1.047,3.558],6.89,12.723,-.561,{fov:26,followX:.945,followZ:.954,xMin:-5.227,xMax:2.201,zMin:-16.871,zMax:11.21})
  corridor(w);stair(w);nook(w);classroomExterior(w)
  passer(w,7,[[2.836,-8.817,1.746,0],[2.893,9.691],[2.961,10.679,4,4],[3.04,-12.292],[2.485,-12.329,1.9,4]],1.223)
  w.frames.push(dt=>{
    const a=w.player,v=w.view
    const near=clamp(Math.min(6.021-a.z,a.z+6.186)/2.38,0,1)
    const branch=clamp((1.98-a.x)*.38,0,1)*near
    const nook=clamp(-a.x*.277,0,1)*clamp(a.z+.67,0,1)
    const seated=!!a.seated&&nook>0
    v.width=damp(v.width,seated?5.854:6.892+.963*near+branch*2.792-1.857*nook,5.432,dt)
    v.pitch=damp(v.pitch,(seated?13.94:12.723+near*4.04+branch*12.184-5.948*nook),6.071,dt)
    v.yaw=damp(v.yaw,-.561+branch*11.387+nook*4.012,5.773,dt)
    v.fov=damp(v.fov,26-branch*3.513,4.947,dt)
    w.look.focus=damp(w.look.focus,seated?.546:nook>.3?1.147:1.867,4.91,dt)
    w.look.falloff=damp(w.look.falloff,seated?1.679:.944,5.522,dt)
    v.target[0]=damp(v.target[0],1.861-branch*.638-near*.642,5.039,dt)
    v.target[1]=damp(v.target[1],seated?1.096:1.046+.392*branch-.445*nook,5.833,dt)
    v.target[2]=damp(v.target[2],3.552-branch*.288+nook*.152,5.733,dt)
  })
}

const thresholdZ=[-13.857,-6.157]
function rightSide(w:World){
  const b=w.kit,plaster=paint('efe7cd','stucco')
  // 4.131 m in the gallery, -5.69 m in the classroom.
  const findRoom=()=>w.exits.find(e=>e.id==='rear')?.mate.world
  const fair=w.hot('布置一年二班咖啡店',3.907,-10.194,{r:1.413,stamp:'一年二班的菜单',effect:()=>{
    const room=findRoom()
    room?.openCafe?.(!room.cafeOpen)
  }})
  // Both sides of the partition use the same surveyed seam. The door
  // furniture and bulletin case retract along with the concrete return.
  const divider=classroomPartition(w)
  const placard=w.moving(b=>divider.part(()=>b.at(3.872,0,-10.028,-half,()=>{
      b.box(0,1.762,.122,1.733,1.023,.044,'fff3da')
      b.label(0,1.926,.157,1.571,.408,'メイド喫茶','de3177','fff0d9',.245)
      b.label(0,1.463,.161,1.62,.301,'♥　営 業 中　♥','fff7e9','c9426c',.286)
      b.box(0,2.242,.148,1.776,.096,.114,trim)
      for(let i=-4;i<=4;i++){
        const tint=i%2?'ffd6e0':'da4670'
        b.box(i*.192,2.18,.229,.196,.167,.065,tint)
        b.disc(i*.192,2.107,.229,.095,.064,tint,10)
      }
      for(const s of [-1,1]){
        b.box(.838*s,1.791,.152,.073,.873,.084,'de7297')
        b.box(.874*s,2.329,.124,.073,.292,.02,'e1bd91',0,[0,0,-.566*s])
      }
    })))
  w.frames.push(()=>{
    const room=findRoom()
    placard.visible=!!room?.cafeOpen
    fair.suppressed=!room
    fair.title=room?.cafeOpen?'收起一年二班的布置':'布置一年二班咖啡店'
  })
  divider.part(()=>{
    for(const [a,c] of [[-18.143,-14.717],[-12.997,-7.017],[-5.297,-4.289]]){
      b.box(4.131,1.869,(a+c)/2,.212,3.756,c-a,plaster)
      for(let s of [-1,1])b.box(4.131+.13*s,.087,(a+c)/2,.066,.164,c-a,'83675b')
    }
    b.box(4.131,3.791,-11.216,.249,1.267,13.863,'e0d5be')
  })
  for(const [a,c] of [[-18.143,-14.717],[-12.997,-7.017],[-5.297,-4.289]]){
    b.box(4.131,.077,(a+c)/2,.243,.148,c-a,'805d52')
  }
  divider.part(()=>{
    for(let i=0;i<2;i++){
      const z=thresholdZ[i]
      b.box(4.131,3.179,z,.177,.417,1.799,plaster)
      schoolSlide(w,i?'front':'rear',4.131,z,-half,1.719,'１年 ２組',i?'前 門':'後 門',false,divider.slot)
    }
    b.at(3.993,0,-10.007,-half,()=>{
      for(let j=-2;j<=2;j++){
        b.box(j*1.161,2.905,0,1.149,.548,.123,trim)
        b.face(j*1.161,2.905,.07,1.093,.412,lit('cfdeeb',.442))
      }
      b.ao(0,.007,.074,12.736,1.031,.621,true)
      notice(b,-.079,1.653,.092,3.211,1.321,34,'6b6d64')
      b.label(-.192,2.466,.147,2.199,.31,'１年２組 ・ 秀華祭','fff8df','b4465b',.217)
      bunting(b,[-2.877,3.226,.15],[.015,3.214,.15],12,.46,2)
      bunting(b,[-.017,3.214,.15],[2.882,3.226,.15],12,.448,1)
      for(let i=-1;i<2;i++)rosette(b,2.814*i,3.229,.157,.201,i===0?'eb607e':'ffc956')
    })
  })
  const light=w.light.lamp([2.428,3.467,-11.914],'ffe6ba',2.071,6.477)
  const next=w.light.lamp([3.739,2.016,-6.285],'ffd47e',1.364,4.738)
  w.frames.push(()=>{
    const k=w.threshold('front')?.angle??0
    const q=w.threshold('rear')?.angle??0
    light.dim((w.mode==='night'?1.671:4.891)+2.162*q)
    next.dim((w.mode==='night'?1.473:2.016)+3.791*k)
  })
  return divider
}
