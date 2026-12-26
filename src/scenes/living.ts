import {wallSide} from '../engine/roomSection'
import type { World } from '../world/world'
import { paint,metal,lit,sticker,repeat } from '../engine/art'
import { TAU,PI,half,smoothstep } from '../engine/math'
import { beam,dust,glow,occluder,aperture } from '../engine/effects'
import { books,clock } from './dressing'
import { bouquet,pot,wreath } from './green'
import { animal } from './animals'
import { drawer,tea } from './homeProps'
import { table,diningChair,displayHutch,cookbookShelf,kitchen,television,musicProgramme,rug,coffeeTable,sofa } from './household'
import { cushion,windowDrapes } from './textiles'

const trim=paint('83553e','wood'),cedar=paint('aa6f45','wood'),wall='f2e9d7'

function shell(w:World){
  const b=w.kit
  // The entry returns around this corner. Keep the full sill width at
  // the sliding leaf but end the boards at the shared wall on its right.
  for(const [x0,x1,z1] of [[-5.698,4.721,4.657],[4.721,5.418,4.447]]){
    const width=x1-x0,depth=z1+4.657,x=(x0+x1)*.5,z=(z1-4.657)*.5
    b.box(x,-.149,z,width,.284,depth,trim)
    b.flat(x,0,z,width,depth,{...repeat('edaa68','floor',width/3.986,depth/3.21,.32),
      rect:[(x0+5.698)/3.986,(4.657-z1)/3.21,1,1]})
  }
  const north=wallSide(w,'Dining: back and photographs','-z',[-2.701,-4.338,5.995,.46,.213,4.27],.24)
  north.part(()=>b.box(-2.701,2.079,-4.338,5.995,4.331,.207,wall))
  const reveal=()=>Math.sin(w.streetYaw)>.168
  // The camera can graze this wall at either end of the hall. Keep
  // picture frames and the clock on the very same partition as its paint.
  const east=b.sight.register({label:'Living: east wall and clock',
    boxes:[[5.36,-1.795,.15,8.238,.331,4.315]],padding:.316,releasePadding:.139,
    open:reveal,partition:true})
  b.sight.part(east,'shell',()=>{
    b.box(5.36,2.323,-1.795,.06,3.984,8.238,wall)
    for(const y of [.105,3.937])b.box(5.327,y,-1.018,.077,.181,6.663,trim)
  })
  // Split at the actual opening. The front nib and door head share a
  // cut, while the clock and back partition stay behind the actor.
  b.section('Family door: near jamb',()=>{
    b.box(5.36,2.323,4.292,.06,3.984,.708,wall)
    b.box(5.36,3.493,3.131,.06,1.656,1.614,wall)
  },{padding:.326,releasePadding:.132,open:()=>Math.cos(w.streetYaw)>.524||Math.sin(w.streetYaw)>.168})
  for(const [z,d] of [[-1.795,8.238],[4.292,.708]]){
    b.box(5.36,.156,z,.06, .31,d,wall)
    b.box(5.36,.311,z,.08,.038,d,trim)
  }
  // The same double-sided slider is visible from both rooms.
  for(let y of [.105,3.937]){
    north.part(()=>b.box(-2.686,y,-4.196,6.011,.188,.073,trim))
  }
  wallSide(w,'Living: west windows','-x',[-5.763,0,1.531,9.09,.25,4.259],.36).part(()=>{
    for(const y of [.105,3.937])b.box(-5.327,y,.022,.077,.181,8.731,trim)
    b.at(-5.431,0,.011,half,()=>{
    b.box(0,3.651,0,9.114,1.003,.204,wall)
    b.box(0,.08,0,9.114,.164,.216,trim)
    for(let [x,u] of [[-4.23,.738],[-1.926,1.171],[3.814,1.531]]){
      b.box(x,1.643,0,u,3.216,.177,wall)
    }
    for(let [x,u] of [[-3.207,1.357],[.859,4.419]]){
      b.box(x,3.115,.043,u+.218,.113,.292,trim)
      for(let s of [-1,1]){
        b.box(x+s*u*.5,1.608,.021,.115,3.056,.227,cedar)
        b.box(x,1.602,s*.058,.047,3.073,.081,metal('dcd5cf'))
      }
      b.noCast(()=>{
        for(const y of [.162,3.045])b.box(x,y,0,u,.046,.236,metal('ae9d8b'))
        b.box(x+.043,1.331,.115,.063,.184,.041,cedar,.006)
        b.at(x,.128,.098,0,()=>windowDrapes(b,u+.192,2.923,true))
      })
    }
    wreath(b,-1.977,1.688,.144,.261)
    b.box(-1.935,2.474,.097,.71,.575,.091,cedar)
    b.face(-1.935,2.474,.145,.625,.497,sticker(14))
    })
  })
  b.sight.part(east,'shell',()=>b.at(5.363,0,.033,-half,()=>{
    clock(b,-1.232,2.816,.073,.316,'56362d',false,13.24)
    wreath(b,.615,2.774,.091,.247,33)
    wreath(b,1.374,2.667,.09,.318,42)
    for(let i=0;i<2;i++){
      b.box(-2.669+i*.648,2.133,.056,.556,.617,.073,trim)
      b.face(-2.669+i*.648,2.133,.097,.489,.561,sticker(9+i))
    }
  }))
  occluder(w,[0,4.051,-.267],[11.232,.151,9.735])
  b.noCast(()=>{
    b.box(0,-.117,4.551,11.476,.363,.188,trim)
    b.box(.714,.166,4.649,8.939,.431,.166,wall)
    b.box(-5.107,.166,4.629,1.382,.573,.169,wall)
    b.box(.944,.397,4.604,9.329,.099,.24,cedar)
    b.box(-4.995,.451,4.585,1.1,.117,.212,cedar)
    b.box(-3.762,.141,4.611,1.669,.291,.121,trim)
    b.box(-3.762,.315,4.611,1.692,.057,.163,cedar,.011)
    b.section('Living: corner palm',()=>pot(b,-2.446,.016,4.142,1.714,'e2d4bf',1),.42)
    b.section('Living: sill fern',()=>pot(b,3.72,.025,4.392,1.077,'c38c61'),{padding:.38,releasePadding:.17})
    b.section('Living: vase',()=>bouquet(b,1.526,.456,4.551,.853,'cd986d'),{padding:.38,releasePadding:.17})
  })
  return north
}

function dining(w:World,north:ReturnType<typeof wallSide>){
  const b=w.kit
  b.foreground(-3.022,.629,-2.334,1.917,()=>{
    b.at(-3.022,0,-2.334,0,()=>table(b,2.729,.983,1.179))
    b.at(-3.021,.991,-2.384,0,()=>{
      b.flat(0,.002,0,.795,1.21,paint('ddba80','cloth'))
      b.cyl(0,.079,0,.174,.128,'b7783f',12,.248)
      for(let i=0;i<4;i++)b.oval(.112*Math.sin(i*half),.176,.104*Math.cos(i*half),.194,.169,.177,i%2?'e46230':'b1b546')
      tea(b,.917,0,.267);tea(b,-.877,0,-.287)
    })
  })
  b.flat(-3.029,.009,-2.342,3.876,2.828,paint('f4d9a5','tatami'))
  for(let s of [-1,1]){
    b.foreground(-3.797,.61,-2.346+s*.872,.926,()=>diningChair(b,-3.797,-2.346+s*.872,s<0?.138:PI-.128))
    b.foreground(-2.425,.61,-2.346+s*.872,.926,()=>diningChair(b,-2.425,-2.346+s*.872,s<0?-.041:PI+.071))
  }
  b.section('Dining: hutch',()=>{
    displayHutch(b,-4.447,-3.926,1.392)
    bouquet(b,-4.724,2.495,-3.855,.671,'f3c990')
  },.405)
  b.section('Dining: sideboard',()=>{
  drawer(b,-2.879,0,-3.813,1.799,1.023,.61,3,'9a674a')
  pot(b,-3.474,1.054,-3.841,1.15,'f9edd9',0)
  books(b,-2.443,1.063,-3.701,.476,823,1.12)
  },.389)
  b.section('Dining: cookbook shelf',()=>b.at(-1.289,0,-3.883,.024,()=>cookbookShelf(b)),.406)
  b.box(-.273,.424,-3.654,.507,.84,.51,'dfd6c9',.048)
  b.box(-.272,.821,-3.616,.53,.113,.597,'f8ead8',.022)
  b.box(-.282,.887,-3.626,.403,.039,.423,'6c6564')
  north.part(()=>{
  b.label(-2.667,2.268,-4.18,1.179,.332,'WELCOME','7e554b','',.094,0,.021,'Georgia')
  b.wire([[-3.251,2.159,-4.178],[-3.366,2.431,-4.178],[-2.653,2.578,-4.178],[-1.961,2.393,-4.178],[-2.073,2.141,-4.178]],.012,cedar,17)
  b.box(-.377,2.421,-4.174,.876,.617,.093,trim)
  b.face(-.377,2.421,-4.12,.793,.553,sticker(12))
  })
  b.section('Dining: pendant',()=>{
  b.cyl(-3.042,3.646,-2.136,.027,.928,metal('67514d'))
  b.oval(-3.042,3.292,-2.136,.323,.381,.325,'483734')
  for(let i=0;i<4;i++){
    const a=TAU*i/4+.4,x=-3.042+Math.sin(a)*.555,z=-2.136+Math.cos(a)*.555
    b.wire([[-3.042,3.303,-2.136],[(x-3.042)*.5,3.444,(z-2.136)*.5],[x,3.304,z]],.025,'584035')
    b.cyl(x,3.294,z,.087,.156,'5c4643')
    b.lathe(x,3.019,z,[[.19,0],[.17,.044],[.121,.18],[.064,.223]],lit('ffe7a9',-1.154))
    b.oval(x,3.044,z,.201,.167,.201,lit('fff4c4',-3.42))
  }
  },.39)
  b.section('Dining: west palm',()=>pot(b,-4.926,.011,-1.63,1.719,'e9d7bc'),.392)
  w.block(-3.054,-2.303,2.888,2.447)
  w.block(-4.961,-1.604,.781,.643)
  w.block(-2.566,-3.931,5.444,.891)
}
export function living(w:World){
  const b=w.kit
  w.entry={x:1.668,z:1.051,dir:7};w.bounds=[-4.991,4.992,-3.609,4.072]
  w.arrivals={genkan:{x:4.646,z:3.118,dir:6}}
  w.camera([.17,1.162,-.227],12.868,23.6,2,{fov:29,followX:.29,followZ:.33,xMin:-.763,xMax:.782,zMin:-1.373,zMax:1.129})
  w.light.span=17.286
  b.noCast(()=>{
    b.box(0,-.416,0,14.24,.33,10.44,'35253a')
  })
  dining(w,shell(w))
  b.section('Living: kitchen',()=>kitchen(b),{padding:.48,releasePadding:.163})
  w.block(2.759,-3.783,5.217,.769)
  w.block(4.647,-2.948,1.139,1.255)
  rug(b)
  b.foreground(-2.092,.789,1.302,2.093,()=>sofa(b,-2.092,1.302,half))
  b.foreground(.238,.537,1.167,1.947,()=>coffeeTable(b))
  cushion(b,-.347,.029,3.027,1.014,.124,.891,'dc91a6',.023)
  // Measure the case, screen and speaker towers rather than the soft
  // shadow mat. The glow and broadcast stay on this same physical set.
  const televisionSlot=b.sight.register({label:'Living: television and stand',
    boxes:[[4.852,.288,.321,4.071,.345,2.431],[4.86,.288,.761,3.222,.064,.594]],
    padding:.336,releasePadding:.164})
  b.sight.part(televisionSlot,'shell',()=>b.at(4.881,0,.288,-half,()=>television(b)))
  b.section('Living: cabinet',()=>b.at(4.858,0,-2.754,-half,()=>{
    drawer(b,0,0,0,1.191,1.431,.762,2,'875943')
    pot(b,.265,1.477,.078,.865,'754e38')
    books(b,-.306,1.489,-.017,.491,431,1.188)
  }),{padding:.412,releasePadding:.176})
  w.block(-2.092,1.302,1.416,3.424)
  w.block(.238,1.167,1.241,2.171)
  w.block(4.861,.253,.817,3.961,.154)
  w.block(-2.433,4.147,.881,.706)
  w.block(3.72,4.392,.57,.548)
  const sis=w.friend(8,-.288,3.034,5,['姐姐的朋友原来真的会来我们家啊！','吉米亨也在等呢。你看它，已经把尾巴摇成一圈了。'])
  sis.seated='mat';sis.lift=.124
  const mom=w.friend(9,1.864,-4.341,0,['家里的盘子好像不够了。','下次带朋友来，告诉妈妈一声。给你们多烤一盘。'])
  mom.lift=.98;mom.contact.visible=false;mom.waiting=true
  const talk=w.spots[w.spots.length-1];talk.anchored=true;talk.z=-3.392;talk.r=1.544;talk.h=2.05
  const dad=w.friend(10,-1.752,.549,1,['那个……吉他借给你已经有一段时间了吧。','弹得比我好多了。以后换了新琴，偶尔也弹一弹它，好吗？'])
  dad.seated='bench';dad.lift=.346;dad.contact.visible=false
  animal(w,0,[[2.97,1.08],[3.118,.23],[2.764,-.036],[1.865,-1.133],[1.287,-.372],[1.154,.63]],'摸摸吉米亨',1.19)
  w.inspect('开饭了',.572,1.52,['留给朋友的披萨被整整齐齐切成了四份。','多出来的那块，被一双小手悄悄拿走了。'],'第四块披萨',1.206)
  w.inspect('全家的留言板',-4.786,1.953,['妈妈写着「吃饭啦」。','下面二里学着姐姐的笔迹添了一句「再练五分钟」。'],undefined,1.113)
  w.restSeat('沙发上歇一下',-1.572,1.92,{r:1.284,seat:[-1.698,1.821],exit:[-.962,1.993],lift:.329,lines:['靠垫比记忆里还要软。心跳慢慢平静下来。']})
  w.inspect('翻开相册',-.217,-3.258,['黄色的沙滩帽，巨大的沙堡，还有同一个姿势的三十二张照片。'],'暑假的相册',1.151)
  const tvLight=w.light.lamp([4.247,1.49,.68],'8cd5ff',0,4.26)
  const tv=w.moving(b=>b.sight.part(televisionSlot,'shell',()=>b.at(4.881,0,.288,-half,()=>{
    b.face(0,1.564,.114,2.705,1.509,musicProgramme(b))
  })))
  const broadcast=aperture(tv)
  let power=false,level=0
  tv.visible=false
  w.frames.push(dt=>{
    level=Math.min(1,Math.max(0,level+dt*(power?2.811:-3.102)))
    const k=broadcast.value=smoothstep(level,0,1)
    tv.visible=k>.001
    tvLight.dim(3.636*k)
  })
  const screen=w.hot('打开电视',4.427,.481,{kind:'listen',r:1.24,stamp:'第一次听见摇滚'})
  screen.effect=()=>{
    power=!power
    screen.title=power?'关掉电视':'打开电视'
    screen.lines=power?['音乐节目开始了。有人在采访里说，小时候最擅长的事就是一个人待着。','吉他前奏响起来。好像连窗外的风都在跟着打拍子。']:['电视安静下来。沙发底下传出一点狗爪刨地的声音。']
    if(power)w.playNote(64,.851,.12)
  }
  livingLights(w)
}

function livingLights(w:World){
  const left=w.light.lamp([-4.714,2.547,.207],'ffeed2',2.197,6.625)
  const far=w.light.lamp([-4.538,2.629,-3.052],'ffedd2',2.461,4.061)
  const work=w.light.lamp([2.599,3.349,-3.164],'fff3c2',2.248,4.11)
  const center=w.light.lamp([.438,3.761,.534],'ffdfb9',1.977,6.381)
  const dinner=w.light.lamp([-2.996,2.958,-2.173],'ffcf7a',3.514,4.512)
  w.light.lamp([2.273,2.519,-5.031],'fff4c3',1.413,3.07)
  const sunbeam=beam(w,[-5.136,2.669,.273],[2.45,-.68,2.196],.63,1.199,'ffe9b7',.137,true)
  const rays=beam(w,[-5.126,2.486,2.316],[2.45,-.68,4.031],.372,.671,'fff4d1',.114,true)
  const haze=glow(w,[-4.771,2.712,-.424],7.115,'ffeec3',.53)
  const bulbs=glow(w,[-3.012,2.934,-1.992],2.761,'ffd596',.458)
  let hazeOp=.774,bulbsOp=.221,beamGain=.141,rayGain=.105
  w.tune(mode=>{
    const day=mode==='day',sun=mode==='sunset',night=mode==='night'
    const sunlight=day?1:sun?.839:night?.045:.354
    w.paint({top:day?'b3c8e4':sun?'968bae':night?'504b76':'8998b0',bottom:day?'ad9088':sun?'815966':'513e59',
      sun:sun?'ffae54':day?'ffedbd':'93b6fb',power:day?2.043:sun?2.267:night?.193:.42,direction:sun?[-9,3,-3.1]:[-8,5.316,-2.273],
      actor:.741,bloom:.207,vignette:.43,falloff:.9,blur:1.309,focus:1.964,lights:night?1:sun?.763:.291,fogNear:22.2,fogFar:34,fog:'eedeb6'})
    left.set(sun?'ffb65e':day?'fff5db':'8bb3ff',sunlight*2.381+.491)
    far.set(sun?'ffb462':day?'ffedd1':'78a6fd',sunlight*2.761+.439)
    work.dim(night?3.367:1.414);center.dim(night?4.186:1.943)
    dinner.dim(night?4.275:1.576)
    hazeOp=sunlight*.774;bulbsOp=night?.697:.221
    beamGain=.141*sunlight;rayGain=.105*sunlight
    haze.material.opacity=hazeOp*w.visibleMix;bulbs.material.opacity=bulbsOp*w.visibleMix
    sunbeam.gain.value=beamGain*w.visibleMix;rays.gain.value=rayGain*w.visibleMix
  })
  w.frames.push(()=>{
    haze.material.opacity=hazeOp*w.visibleMix
    bulbs.material.opacity=bulbsOp*w.visibleMix
    sunbeam.gain.value=beamGain*w.visibleMix
    rays.gain.value=rayGain*w.visibleMix
  })
  dust(w,[.123,1.769,.345],[10.287,3.477,7.887],245,'fff5ce',.723)
}
