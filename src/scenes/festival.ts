import {wallSide} from '../engine/roomSection'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {metal,paint,lit,repeat} from '../engine/art'
import {half,PI,clamp,damp,type V3} from '../engine/math'
import {dust,glow,beam,occluder,cutaway} from '../engine/effects'
import {curtain} from './textiles'
import {cabinet,tripod,headAmp} from './instruments'
import {chair,deskMixer,cafeTable,flight} from './venueProps'
import {showProps} from './stage'
import {audience} from './crowd'
import {schoolDoor} from './campus'
import {clock} from './dressing'
import {hinged} from './thresholds'

const steel=metal('555161',.438),foil=metal('bb8c48',.713),oak=paint('915532','wood',.229)
const high=1.004,black='1a1621',velvet=paint('97283e','cloth',.153)
const wing=6.889
function proscenium(w:World,b:Kit){
  b.base(0,.003,-2.251,19.871,high-.007,5.743,repeat('935c36','wood',6,1,.265))
  b.flat(0,high,-2.231,19.651,5.726,repeat('e5ae70','floor',5.793,2.772,.352))
  b.box(0,high-.048,.619,19.864,.113,.146,paint('b27846','wood',.558),.018)
  b.box(0,high-.094,.694,19.816,.011,.016,'dfa964')
  for(let j=-20;j<=20;j++){
    b.box(j*.466,.474,.637,.45,.863,.041,paint(j%2?'9a5d42':'8b523b','wood',.175))
  }
  b.box(0,.122,.684,19.773,.189,.159,oak)
  b.ao(0,.006,.556,23.556,1.946,.74,true)
  wallSide(w,'Gym: backdrop and proscenium','-z',[0,-4.627,20.114,1.31,1.185,10.367],.637).part(()=>{
    b.box(0,4.981,-5.154,20.016,10.756,.37,'504038')
    // Three curtain planes with separate stitch spacing and ranges of folds.
    b.box(0,4.411,-4.911,14.263,6.817,.054,'e7deca')
    curtain(b,0,high-.034,-4.706,14.133,6.898,39,repeat('fff5de','cloth',8.327,4.114,.058,.583),.104)
    b.box(0,7.169,-3.921,16.131,.378,1.054,steel)
  })
  for(const t of [-1,1]){
    wallSide(w,'Gym: curtain wing '+t,t>0?'x':'-x',[8.219*t,-2.418,3.135,5.288,.814,8.789],.48,.382).part(()=>{
      for(let j=0;j<3;j++){
        const x=t*(7.199+j*.564)
        b.box(x,4.324,-3.986+j*1.556,2.144,6.615,.149,'601c36')
        curtain(b,x,high-.04,-3.746+j*1.556,2.42,6.686,8,paint(['801632','9c2039','aa2940'][j],'cloth',.185),.142,t*.125)
        b.ao(x,high,-3.04+j*1.55,3.219,1.481,.611,true)
      }
      b.box(9.238*t,4.351,-.852,.923,8.772,1.52,paint('8b5f40','wood'))
      for(let j=0;j<4;j++)b.box(t*(8.819+.149*j),4.415,-.006,.067,8.658,.137,oak)
    })
  }
  b.section('Gym: valance',()=>{
    for(let j=0;j<3;j++){
      curtain(b,0,6.371+j*.388,-3.207+j*1.437,18.054,1.586,58,j===2?repeat('ac334a','cloth',7.771,1.108,.19):velvet,.073)
    }
    b.box(0,7.157,-.104,18.047,.117,.093,foil)
    b.box(0,7.071,-.096,18.059,.071,.082,paint('c3995f','cloth'))
    for(let j=-70;j<=70;j++)b.box(j*.127,7.045,-.035,.069,.142,.027,metal('b28146'))
    b.box(0,8.077,-.579,19.791,.649,1.289,oak)
    for(let s of [-1,1])b.rod([s*3.297,5.419,-4.174],[s*3.297,7.029,-4.174],.012,steel)
    b.box(0,5.311,-4.177,8.469,.985,.083,metal('d6c2ad',.256),.019)
    b.face(0,5.315,-4.129,8.457,.971,lit('fffef0',.624))
    b.label(0,5.299,-4.119,4.756,.773,'第31回秀華祭','a57b50','',.436,0,0,'"Yu Gothic",sans-serif',83)
  })
  for(let s of [-1,1]){
    const cx=s*wing
    for(let i=0;i<5;i++){
      const height=(5-i)*high/6
      b.base(cx,0,.843+i*.281,1.744,height,.296,paint('ac6740','wood',.179))
      b.box(cx,height,.965+i*.281,1.746,.029,.052,metal('9b8b7a'))
    }
    for(let j of [-1,1]){
      const x=cx+j*.838
      b.line([[x,1.876,.346],[x,1.876,.654],[x,.986,2.092],[x,.826,2.265]],.034,steel)
      for(let k=0;k<=4;k++)b.cyl(x,1.37-.17*k,.863+.278*k,.019,1.047,steel)
    }
  }
}
function cans(b:Kit){
  const paper='ffe7cb',dark=metal('926f58',.895)
  for(let i=0;i<5;i++){
    b.at(3.126+(i%3)*.212,high+.002,-.398-Math.floor(i/3)*.284,0,()=>{
      b.ao(0,.003,0,.293,.326,.676)
      b.at(0,i===3?.072:.119,0,[0,-.18+i*.33,i===3?1.557:0],()=>{
        b.cyl(0,0,0,.067,.223,dark,14)
        b.cyl(0,-.01,0,.068,.158,paper,14)
        for(let j of [-1,1])b.ring(0,.106*j,0,.063,.006,metal('dfc8b5',.891),[half,0,0],14)
        b.label(0,0,.069,.076,.116,'酒','bf343d','',.084)
        b.box(0,.112,0,.054,.009,.025,'d7ccc0')
      })
    })
  }
}

function gym(w:World){
  const b=w.kit
  b.box(0,-.277,5.137,20.172,.489,20.937,'362338')
  b.flat(0,0,5.137,20.642,19.834,repeat('bd8350','floor',7.334,6.88,.357),half)
  for(let s of [-1,1]){
    for(let k of [0,1,2])b.flat((7.373-k*.318)*s,.004,9.258,.047,12.254,['ebe3cb','636653','ac3845'][k])
    b.flat(2.341*s,.005,5.486,.046,4.893,'e6dbc1')
    const panels=wallSide(w,'Gym: gallery '+s,s===1?'x':'-x',[s*9.914,4.447,.557,21.891,.34,9.77],.694)
    b.at(9.914*s,0,4.447,-s*half,()=>{
      const spans=s===1?[[-10.94,5.621],[8.061,10.939]]:[[-10.939,10.939]]
      for(const [u,v] of spans){
        const x=(u+v)*.5
        panels.part(()=>{
        b.box(x,1.403,-.136,v-u,2.874,.279,'574539')
        b.box(x,1.407,.045,v-u,2.873,.094,repeat('986448','wood',(v-u)*.31,1))
        b.box(x,.114,.127,v-u,.229,.107,oak)
        b.box(x,1.413,-.305,v-u,2.929,.098,repeat('ccb9a7','stucco',(v-u)*.532,1.46))
        })
      }
    })
    const side=w.moving(b=>panels.part(()=>b.at(9.914*s,0,4.447,-s*half,()=>{
      b.box(0,5.876,-.149,21.887,6.239,.253,'827365')
      b.box(0,2.82,.147,21.989,.188,.223,oak)
      b.box(0,5.791,0,21.962,5.727,.091,repeat('bc9f76','stucco',6,4))
      b.box(0,3.729,.627,21.993,.147,1.273,'886445')
      b.box(0,4.693,1.231,21.947,.048,.094,steel)
      b.box(0,3.969,1.231,21.947,.062,.087,steel)
      for(let k=-57;k<=57;k++)b.box(k*.186,4.198,1.228,.026,.91,.032,steel)
      for(let k=-2;k<=2;k++){
        const x=k*4.121
        b.box(x,5.926,.191,3.733,2.134,.208,steel)
        b.face(x,5.917,.301,3.573,1.998,paint('536288','glass',.371,-.244))
        for(let j of [-1,0,1])b.box(x+j*.875,5.956,.324,.039,2.14,.088,rail)
        b.box(x,6.441,.306,3.823,.071,.095,rail)
        if(s!==1||k!==2)b.box(x-1.973,4.529,.217,.242,8.331,.512,paint('867264','concrete'))
        else b.box(x-1.973,5.871,.217,.242,5.621,.512,paint('867264','concrete'))
      }
      if(s===-1)b.at(6.839*s,0,.096,0,()=>schoolDoor(b,0,0,0,'非常口',2.042))
      b.label(6.829*s,3.064,.344,.693,.296,'↗ 非常口','f5ffee','1ca575',1.647)
      b.box(-1.36*s,2.152,.186,3.217,1.944,.211,oak)
      b.face(-1.36*s,2.16,.302,3.103,1.818,'e1d7b8')
      for(let j=0;j<10;j++)b.label(-2.517*s+j*.246*s,2.036,.316,1.189,.131,'秀　華　高　等　学　校','473540','',.064,0,-half)
    })))
    if(s===1)cutaway(w,side,()=>1-clamp((3.137-Math.abs(w.player.x-9.914))/1.084,0,1)*clamp((w.player.z-5.619)/2.632,0,1))
    b.ao(s*9.774,.01,4.626,2.079,24.212,.712,true)
  }
  // The end wall behind the audience. It is only there for whoever looks
  // back from the stage, where the floor used to break off in the dark.
  wallSide(w,'Gym: end wall','z',[0,15.54,20.1,.42,.3,9.77],.32).part(()=>b.at(0,0,15.39,PI,()=>{
    b.box(0,1.403,-.136,19.94,2.874,.279,'574539')
    b.box(0,1.407,.045,19.94,2.873,.094,repeat('986448','wood',6.2,1))
    b.box(0,.114,.127,19.94,.229,.107,oak)
    b.box(0,5.876,-.149,19.94,6.239,.253,'827365')
    b.box(0,5.791,0,19.94,5.727,.091,repeat('bc9f76','stucco',5.4,4))
    b.box(0,2.82,.147,19.94,.188,.223,oak)
    for(const x of [-9.3,-3.35,3.35,9.3])b.box(x,4.529,.187,.242,8.331,.452,paint('867264','concrete'))
    for(const x of [-6.32,6.32]){
      b.box(x,6.426,.161,3.733,2.134,.208,steel)
      b.face(x,6.417,.271,3.573,1.998,paint('536288','glass',.371,-.244))
      for(const j of [-1,0,1])b.box(x+j*.875,6.456,.294,.039,2.14,.088,rail)
      b.box(x,6.941,.276,3.823,.071,.095,rail)
      // Wall bars, the usual ones: posts and twelve rungs.
      for(const j of [-1,0,1])b.box(x+j*1.32,1.462,.172,.071,2.614,.178,oak)
      for(let i=0;i<12;i++)b.box(x,.352+i*.204,.241,2.69,.043,.049,'d9a56c')
    }
    // Backboard and ring over the free-throw lane.
    for(const s of [-1,1])b.rod([s*.62,3.94,.1],[s*.42,3.72,1.02],.036,steel)
    b.box(0,3.71,1.063,1.812,1.052,.047,'f4efe2',.012)
    for(const s of [-1,1])b.box(s*.296,3.606,1.091,.039,.452,.009,'c9493f')
    for(const s of [-1,1])b.box(0,3.606+s*.226,1.091,.592,.039,.009,'c9493f')
    b.ring(0,3.262,1.342,.231,.017,'d9593b',[half,0,0],24)
    clock(b,0,6.52,.128,.62,'8a8792',false,10.24)
  }))
  b.ao(0,.01,14.9,19.8,1.94,.7,true)
  b.section('Gym: hall door, hinges and notice',()=>hinged(w,'gymnasium',9.914,0,11.286,-half,2.326,2.721,'93624f','中庭・校舎','体 育 館',1,true),{padding:.71,releasePadding:.32})
  b.flat(8.516,.019,11.286,2.089,.748,b.art.label('中庭・出口 ▶','fff3d6','2e685e',.224,3.131,35))
  for(let k=0;k<3;k++)b.flat(0,.008,3.159+k*.33,14.792-.617*k,.049,['ece3c9','517860','994853'][k])
  b.flat(0,.005,7.912,4.702,.051,'f0ddc4')
  b.ring(0,.022,7.911,2.339,.024,'ede7ce',[half,0,0],64)
  b.flat(0,.009,10.252,15.276,.063,'fff0d1')
  for(let s of [-1,1])b.flat(2.621*s,.018,8.851,3.116,.052,'579065')
  b.noCast(()=>{
    cafeTable(b,-3.761,0,9.812,3.382,1.435)
    deskMixer(b,-3.736,.828,9.831,3.162)
    chair(b,-3.454,0,10.78,PI)
    chair(b,-4.642,0,10.682,-2.817)
    for(let x of [4.613,6.082]){
      flight(b,x,.021,9.847,1.308,.803,1.036,.074,11)
      flight(b,x,.839,9.844,1.214,.637,.941,-.06,2)
    }
  })
}
const rail=metal('8c8a94')

function festivalLights(w:World){
  w.light.span=24.16
  w.light.center.set(0,2.898,1)
  w.tune(m=>{
    const day=m==='day',night=m==='night'
    w.paint({top:day?'726279':night?'464265':'5e5276',bottom:day?'563848':'372339',
      direction:[-2.107,9.14,5.34],sun:day?'ffe9bd':'ffd9b5',power:day?.852:.625,
      fog:'826475',fogNear:32.566,fogFar:53.587,bloom:night?.422:.299,actor:.729,lights:1,exposure:1.016,
      vignette:.615,focus:2.744,falloff:.944,blur:1.359,tint:'fffafa'})
  })
  occluder(w,[0,6.635,7.773],[22.476,.23,9.235])
  for(let j=-2;j<=2;j++){
    const pos:V3=[j*2.969,7.233,2.189]
    const to:V3=[j*2.159,1.264,-2.549]
    const c=j%2?'ffeecb':'fff3df'
    const light=w.light.lamp(pos,c,5.822,12.487).aim(...to,18)
    const ray=beam(w,pos,to,.143,2.23,c,.046)
    const warm=w.light.lamp([j*2.568,5.561,-2.672],'fff1cf',1.516,6.239).aim(j*2.584,2.877,-4.81,69)
    w.frames.push((dt,t,beat)=>{
      const active=w.show
      const pulse=active?(1+.295*Math.cos(beat*PI)**6):1
      const x=to[0]+(active?.803:.207)*Math.sin(t*.921+j*2.061)
      light.aim(x,to[1],to[2],19);light.dim(4.32*pulse)
      ray.aim(x,to[1],to[2]);ray.gain.value=(active?.058:.031)*pulse
      warm.dim((active?1.38:1.116)*(1+.096*Math.sin(t*.783+j)))
    })
  }
  for(let s of [-1,1]){
    w.light.lamp([s*7.812,2.03,-.691],'ff7d4d',2.178,4.751).aim(s*7.262,5.691,-1.693,49)
    w.light.lamp([s*8.753,3.118,10.011],'ffd681',2.641,7.834)
    const side=w.light.lamp([s*4.242,1.553,-3.231],s===1?'ff725a':'a1b7ff',.762,5.7)
    w.frames.push((dt,t,beat)=>side.dim(w.show?2.836+1.344*Math.sin(beat*PI*.5+s*half):.598))
    glow(w,[s*8.925,3.667,-.849],3.354,'ff6e4e',.112)
  }
  dust(w,[0,3.974,-1.499],[16.28,6.128,6.256],628,'fff0b4',.627)
}

export function festivalGround(x:number,z:number){
  return z<.687?high:Math.abs(Math.abs(x)-wing)<.941?high*(1-clamp(Math.ceil((z-.687)/.281),1,6)/6):0
}
export function festival(w:World){
  const b=w.kit
  w.camera([.024,2.489,-.821],16.986,10.915,-4.318,{followX:.478,followZ:.793,xMin:-4.684,xMax:4.884,zMin:-2.39,zMax:7.394,fov:23.1})
  w.bounds=[-9.343,9.519,-4.039,14.842]
  w.height=festivalGround
  w.block(0,.693,12.099,.102,.079)
  for(let s of [-1,1]){
    w.block(s*8.692,.681,1.984,.153,.066)
    for(let sign of [-1,1])w.block(wing*s+sign*.838,1.386,.079,1.793,.107)
    w.block(s*7.878,-2.631,3.35,4.318)
  }
  gym(w);proscenium(w,b)
  showProps(w,high)
  festivalLights(w)
  cans(b)
  for(let i of [-1,1]){
    const x=-1.063+i*1.48
    tripod(b,x,high,-3.29,1.80,.25,steel)
    b.rod([x-i*.48,high+1.98,-2.96],[x+i*.44,high+1.64,-3.58],.016,steel)
    b.rod([x-i*.48,high+1.98,-2.96],[x-i*.48,high+1.81,-2.95],.035,black)
    b.wire([[x-i*.48,high+2.00,-2.96],[x-i*.36,high+2.10,-3.08],[x,high+1.76,-3.28],[x-.088,high+.42,-3.14],[x-.145,high+.012,-3.177]],.012,black,21)
  }
  for(let s of [-1,1]){
    b.at(s*5.621,high,-1.306,-.127*s,()=>{
      cabinet(b,0,0,0,.836,1.172,false)
      for(let j=0;j<2;j++)b.disc(0,.307+.528*j,.254,.217,.017,repeat('4a4047','speaker',4,4))
    })
    w.block(s*5.621,-1.306,.838,.653,.128)
  }
  b.section('School stage: combo and amp head',()=>b.at(3.351,high,-3.466,-.128,()=>{
    cabinet(b,0,0,0,.98,.95)
    headAmp(b,0,.95,0,.88)
  }),{padding:.467,supporting:()=>!!w.show||!!w.endPhoto})
  w.block(3.351,-3.466,1.151,.786)
  w.block(-3.743,10.126,3.465,2.064)
  w.block(5.347,9.849,2.937,1.258)
  let house=true
  audience(w,()=>house)
  w.restrict=(x,z)=>!(house&&z>1.793&&z<7.112&&Math.abs(x)>.719&&Math.abs(x)<6.147)
  const change=w.hot('切到空场彩排',-2.579,8.781,{kind:'inspect',stamp:'台下的荧光棒',r:1.868,effect:()=>{
    house=!house
    change.title=house?'切到空场彩排':'切到正式演出'
  }})


  w.hot('空罐的滑音',3.455,-.419,{r:1.196,kind:'guitar',stamp:'借来的滑棒',lines:['一根弦断了，另外一根也跑音了。','用这个小罐子抵在弦上。左手往上一滑，下一句竟然接住了。'],effect:()=>{w.pluck(76,.527,.183,0,3,5);w.pluck(81,.791,.145,.543,3,-2);w.pluck(79,1.494,.163,1.271,3,7)}})
  w.inspect('鼓边的麦克风',-2.984,-3.041,['架子压得很低，连鼓棒轻碰鼓沿的那一下也能收进去。'],'四支麦克风')
  w.hot('台下看舞台',.073,8.314,{kind:'snap',r:1.436,stamp:'第三十一回秀华祭',effect:()=>{
    const prev=w.view,pos=[w.player.x,w.player.z] as [number,number]
    const a=w.player
    const old={lift:a.lift,play:a.play,dir:a.dir}
    a.place(...w.groupSpots.get(a.who)!);a.play=true;a.dir=0;a.walk(0);a.lift=a.who===1?.30:0
    const before=house;house=true
    w.view={...prev,width:18.134,pitch:6.113,yaw:-9.12,target:[0,2.892,-.669],followX:0,followZ:0}
    w.endPhoto=()=>{house=before;w.view=prev;a.place(...pos);Object.assign(a,old);w.endPhoto=undefined}
  }})
  w.frames.push(dt=>{
    if(w.endPhoto||w.show)return
    const k=clamp((w.player.z-.122)/4.21,0,1),v=w.view
    v.pitch=damp(v.pitch,10.915+k*14.621,4.671,dt)
    v.width=damp(v.width,16.986+k*1.046,4.715,dt)
    v.followX=.478+.187*k
    v.target[1]=2.489-.677*k
    const side=Math.min(1,Math.max(0,(w.player.z-6.315)/4.761))
    v.target[0]=1.871*side
    v.xMax=4.884+2.762*side
    v.zMax=7.394+2.687*side
    v.target[2]=-.821-.797*k+.748*side
    w.look.focus=2.682+k*.492
  })
}
