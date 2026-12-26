import {buskingGear} from '../city/hakkeiHarbour'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,PI,damp,smoothstep} from '../engine/math'
import {star,cutaway} from '../engine/effects'
import {outdoor} from './outside'
import {promenade,shoreline} from './marina'
import {manhole,rail} from './road'
import {bicycle} from './sidewalk'
import {tree,verge,hedge} from './green'
import {caseStand} from './instruments'
import {groupPortrait} from './extras'

const dark=metal('46333e',.329),steel=metal('675059',.453),hinge=metal('baa48c',.589),black='231d2b'
const low=-.592,level=-1.156

function practiceAmp(b:Kit,x:number,z:number,bass=false){
  b.at(x,.017,z,bass?-.094:.177,()=>{
    b.box(0,.191,0,.591,.367,.292,paint('332b32','cloth'),.029)
    b.box(0,.178,.149,.532,.246,.029,dark,.014)
    b.face(0,.178,.169,.481,.207,repeat(bass?'edbe75':'c2c4bf','speaker',1.411,.638,.357))
    for(let i=0;i<6;i++){
      b.box(.029+i*.014,.231,.176,.008,.031,.005,bass?'f4d47f':'dad1b3',0,[0,0,-.259])
    }
    b.box(0,.34,.092,.532,.088,.133,metal(bass?'c8a065':'382e39'))
    for(let k=0;k<7;k++){
      const u=-.204+k*.055
      b.disc(u,.348,.174,.019,.033,k===0?black:hinge,9)
      b.disc(u,.348,.194,.011,.009,black,8)
    }
    b.disc(.217,.346,.167,.013,.016,lit('ff671c',2.15),9)
    b.wire([[-.109,.376,.01],[-.085,.43,.01],[.098,.429,.01],[.117,.378,.01]],.017,black,9)
    for(let s of [-1,1]){
      b.box(s*.241,.028,.088,.071,.042,.091,black,.012)
      b.box(s*.256,.344,.148,.066,.061,.022,steel,.01)
    }
    b.ao(0,-.002,0,1.02,.669,.785,true)
  })
}
function liveNotice(b:Kit,x:number,z:number){
  b.at(x,0,z,-.164,()=>{
    for(let s of [-1,1]){
      b.wire([[s*.201,.057,.042],[s*.218,.636,.032],[s*.219,.995,-.074]],.024,dark)
      b.disc(s*.211,.054,.111,.047,.072,black,12)
    }
    b.box(0,.421,0,.553,.684,.297,paint('9c8471','cloth'),.076)
    b.box(0,.451,.136,.491,.611,.057,paint('b29c7c','cloth'),.026)
    b.box(0,.201,.161,.488,.029,.041,'685540')
    b.box(0,.616,.172,.476,.02,.031,'695944')
    b.box(0,.899,0,.597,.469,.048,paint('fbf0d9','cloth'),.012,[-.086,0,0])
    b.label(0,1.039,.034,.567,.102,'スペシャルライブ','674444','',.087,0,-.031,'KaiTi',32)
    b.label(0,.924,.047,.545,.131,'チケット  販売','3e3436','',.057,0,.056,'KaiTi',34)
    b.label(0,.817,.053,.458,.083,'１枚  1,500 円 ～','532c38','',.07,0,-.046,'KaiTi',29)
    b.label(0,.747,.058,.546,.084,'下北沢  STARRY','362536','',.061,0,.06,'KaiTi',31)
    b.box(.217,1.099,.034,.191,.04,.013,'f9ddac',0,[0,0,-.191])
    b.ao(0,.01,.061,1.028,.774,.669,true)
  })
}
function busk(w:World){
  const b=w.kit
  const {guitarAmp,bassAmp,bassCase,guitarCase,tickets}=buskingGear
  practiceAmp(b,guitarAmp[0],guitarAmp[1])
  practiceAmp(b,bassAmp[0],bassAmp[1],true)
  const [bx,bz]=bassCase,[gx,gz]=guitarCase
  b.foreground(bx,.651,bz,.95,()=>caseStand(b,bx,.033,bz,'292034',-.047,1.088))
  b.foreground(gx,.641,gz,.95,()=>caseStand(b,gx,.013,gz,'211e2b',.176,1.082))
  // The ticket stand is against the quay railing. Keep the lane from the
  // steps to the amps clear, including the view of the person walking by.
  b.section('Busking ticket board',()=>liveNotice(b,tickets[0],tickets[1]),.301)
  b.wire([[-2.313,.362,.209],[-2.289,.037,.412],[-2.341,.024,.59],[-1.882,.022,.69],[-1.836,.022,.394],[-2.094,.024,.469],[-1.708,.026,.743],[-.588,.026,.739],[-.716,.026,.157],[-.991,.027,-.287]],.015,black,44,5)
  b.wire([[1.693,.362,.198],[1.806,.05,.349],[1.686,.022,.579],[1.012,.022,.327],[1.206,.023,.03],[1.404,.024,.33],[.679,.024,.186],[.528,.021,-1.648]],.013,black,31,5)
  b.box(.816,.03,.368,.24,.035,.119,'f3dbba',0,[0,.379,0])
  b.box(.833,.051,.368,.173,.009,.081,'e48582',0,[0,.375,0])
  b.cyl(1.282,.111,-.61,.06,.201,metal('ecdec4'),13)
  b.cyl(1.282,.136,-.61,.061,.066,'ab3046',13)
  b.wire([[1.282,.217,-.608],[1.293,.289,-.6],[1.264,.315,-.602]],.006,'f28882')
  for(const [x,z,wid,depth] of Object.values(buskingGear))w.block(x,z,wid,depth)
}

function plaza(w:World){
  const b=w.kit
  if(!w.city){
    promenade(b,-13.52,22.78,0,-2.562)
    b.box(4.63,low-.172,4.932,36.3,.335,5.071,repeat('dcb788','pavement',17.379,2.691,.137))
  }
  for(let x of [-7.926,-6.399,-1.27,.784,5.722,7.179]){
    b.foreground(x,.244,-2.111,.688,()=>{
      b.box(x,.222,-2.111,.808,.452,.682,paint('c1ada2','concrete'),.059)
      b.box(x,.436,-2.11,.831,.071,.693,paint('cec0b4','concrete',.175),.042)
      b.ao(x,.008,-2.094,1.389,1.276,.734,true)
    })
    w.block(x,-2.108,.843,.676,.127)
  }
}

function harbour(w:World){
  if(!w.city)shoreline(w,level,-22.611)
}
function audience(w:World){
  const a=w.friend(14,-.726,3.481,4,['刚才那段独奏，太帅了！','我们两个都想买票。到时候，一定要在台上找到我们喔。'])
  const c=w.friend(15,.39,3.573,4,['在海边听见吉他的声音，就和朋友过来了。','这张票我会收好的。下次见！'])
  a.scale=.928;c.scale=.925
  for(let [id,x,z,dir] of [[13,2.471,3.222,5],[12,3.384,3.732,5],[11,-4.297,3.571,3],[7,-3.384,3.415,4]]){
    const q=w.actor(id,x,z,dir,.954)
    q.solid=false
  }
}
export function bay(w:World){
  w.entry={x:-.923,z:-.418,dir:0}
  w.camera([.114,1.014,.13],11.582,25.152,0,{fov:23.78,followX:.803,followZ:.647,xMin:-10.543,xMax:10.491,zMin:-1.26,zMax:14.268})
  outdoor(w,{span:36.322,center:[0,1.678,-1.961],sea:true,evening:[2.351,4.774,-9.63],sun:[4.53,8.772,-5.938],
    focus:2.016,blur:1.176,falloff:1.479,fog:[24.527,52.241],horizon:.629,
    look:m=>({farBlur:.268,bloom:m==='sunset'?.203:.245,power:m==='sunset'?2.197:m==='day'?1.808:m==='rain'?.46:.573,
      top:m==='sunset'?'c38d9e':m==='night'?'495889':m==='rain'?'899ab4':'bcdcf7',fog:m==='sunset'?'ffbf96':m==='night'?'343967':m==='rain'?'9faec5':'cce9f4'})})
  plaza(w);harbour(w);busk(w);audience(w);boulevard(w);elevated(w)
    const light=w.light.lamp([.875,3.601,1.479],'ffac69',3.426,5.889)
  w.tune(m=>light.dim(m==='night'?3.51:m==='rain'?1.622:.168))
  const bass=w.friend(6,.536,-1.691,0,['听见了吗？刚才弹错那一下，船上的人都没发现。','别光盯着自己的手嘛。抬头，看一眼来听的人。'])
    bass.seated='mat';bass.play=true
  w.band=true;w.tempo=108
  w.groupSpots.set(0,[-.923,-.418]);w.groupSpots.set(6,[.536,-1.691])
  w.hot('和菊里合奏',-.941,-.381,{kind:'play',r:1.045})
  const {guitarAmp,tickets}=buskingGear
  w.hot('试一试便携音箱',guitarAmp[0],guitarAmp[1],{kind:'guitar',stamp:'街边的小音箱',r:1.229,lines:['只有这么小的音箱。拨弦的第一下，却一直传到了对岸。'],effect:()=>{
    for(let [j,n] of [40,47,52,56,59,64].entries())w.pluck(n,1.667,.151,.037*j,0,0,-.236)
  }})
  w.inspect('手写售票牌',tickets[0],tickets[1],['「特别演出，门票发售中。」字挤得很紧，右下角留着一个小小的星号。','旁边的纸条上写着，目标五张。'],'五张票的指标',1.327)
  w.hot('和海风留影',-3.769,-1.359,{kind:'snap',r:1.354,stamp:'海风合奏',effect:()=>{
    groupPortrait(w,[[-.923,-.418],[ -2.957,-.362],[-2.911,-.35],[-2.903,-.34]],{target:[.033,1.031,-.078],pitch:17.69,yaw:-2.75,width:10.283})
    w.player.play=true
  }})
  w.restSeat('听一会儿潮声',5.66,-1.807,{r:1.296,stamp:'潮汐',seat:[5.716,-1.687],exit:[5.742,-1.132],lift:.049})
  w.inspect('双头路灯',-6.398,5.661,['从这里回头，能看见海岸边的灯一盏盏亮起来。像是很远很远的观众席。'],'沿海的灯',1.373)
  w.inspect('停着的自行车',9.174,5.061,['铃铛上落了一点海盐。车篮里有一把折伞，压着一张刚买到的演出票。'],undefined,1.393)
  w.onArrival=from=>{if(!from)w.player.play=true}
  w.frames.push(()=>{
    if(!w.show&&!w.endPhoto)w.player.play=!w.player.moving&&!w.player.seated&&Math.hypot(w.player.x+.923,w.player.z+.418)<.591
  })
  w.frames.push(dt=>{
    const v=w.view,p=w.player,k=smoothstep(p.z,4.185,9.41),d=smoothstep(Math.abs(p.x),4.194,10.772)
    v.width=damp(v.width,10.949+3.262*k+d*1.768,4.336,dt)
    v.pitch=damp(v.pitch,18.082+7.084*k+3.91*d,5.157,dt)
    v.target[2]=.13+k*2.116
    v.followZ=.647+k*.22;v.followX=.803+d*.11
  })
}

function pathLight(w:World,x:number,z:number,y=low){
  const b=w.kit
  const post=b.section('Harbour lamp '+x,()=>{
    b.at(x,y,z,0,()=>{
      b.cyl(0,.339,0,.144,.709,steel,12,.119)
      for(let s of [-1,1]){
        b.cyl(s*.076,1.964,0,.043,3.863,steel,9)
        b.wire([[s*.077,3.861,0],[s*.132,4.289,0],[s*.348,4.556,0],[s*.706,4.689,0]],.044,steel,12,8)
        b.cyl(s*.713,4.681,0,.044,.578,steel,10)
        b.cyl(s*.713,4.922,0,.154,.089,steel,12,.177)
        b.oval(s*.713,5.122,0,.512,.486,.512,lit('ffe9bd',-2.766),14)
        for(let h of [-.093,.116])b.ring(s*.713,5.122+h,0,.24,.016,dark,[half,0,0],16)
        for(let k=0;k<3;k++)b.ring(s*.713,5.122,0,.255,.01,dark,[0,k*PI/3,0],16)
        b.cyl(s*.713,5.369,0,.097,.055,steel,9)
        const f=star(w,b.point(s*.713,5.131,.167),'ffd789',2.623,.516)
        w.frames.push(()=>f((.036+w.look.lights*.584)*b.sight.slots[post].weight))
        b.ao(s*.076,.005,0,.679,.543,.577)
      }
      for(let i=0;i<6;i++)b.box(0,.477+i*.613,0,.143,.049,.045,steel)
    })
  },0.19)
  const l=w.light.lamp([x,y+4.749,z],'ffc678',3.09,7.737)
  w.tune(()=>l.dim(.26+w.look.lights*5.597))
  w.block(x,z,.337,.337,.149)
}

function boulevard(w:World){
  const b=w.kit
  for(let s of [-1,1]){
    const x=s>0?6.233:-6.712,d=s>0?4.68:5.682
    pathLight(w,s>0?4.981:-6.398,5.661)
    if(s>0)pathLight(w,s*12.72,3.283)
    else pathLight(w,-13.156,5.323)
    b.box(x,low+.173,6.536,d-.008,.359,1.32,repeat('b49981','brick',4.156,.368))
    hedge(b,x,low+.361,6.557,d-.161,.775,true,40+s,1.142)
    verge(b,x,low+.341,6.556,d-.148,1.301,99,471+s)
    w.block(x,6.531,d,1.327)
    const crown=w.moving(b=>b.section('Harbour tree '+s,()=>tree(b,s>0?7.684:-8.623,low+.312,6.794,2.229,57+s,0,1.043),.283))
    if(!w.city)cutaway(w,crown,()=>1-smoothstep(w.player.x*s,s>0?4.024:6.456,s>0?5.811:8.236))
    for(let j=0;j<4;j++){
      const u=(.611+j*1.884)*s
      b.cyl(u,low+.396,7.107,.079,.82,steel,12)
      b.cyl(u,low+.061,7.107,.127,.161,dark,12)
      b.oval(u,low+.821,7.107,.187,.205,.187,metal('885850'),10)
      b.cyl(u,low+.726,7.107,.082,.041,'f7d49e',10)
      b.ao(u,low+.013,7.107,.554,.463,.719)
    }
    if(s>0)rail(b,s*15.716,low,6.873,6.119,'6a5350',4,.773)
  }
  b.section('Bay silver cycle',()=>{
    bicycle(b,8.923,low,5.224,.016,'567492')
  },0.293)
  w.block(8.974,5.228,2.12,.645)
  b.section('Bay red cycle',()=>{
    bicycle(b,6.695,low,5.255,-.139,'9c5f63')
  },0.293)
  w.block(6.775,5.215,1.856,.616)
  manhole(b,-6.866,low+.012,4.869,.365)
  manhole(b,5.653,low+.012,3.693,.355)
}
function elevated(w:World){
  const b=w.kit
  b.at(15.471,0,.331,0,()=>{
    b.section('East shore poplar',()=>tree(b,0,0,0,6.539,29,0,1.263),.28)
    b.section('East shore sapling',()=>tree(b,2.074,0,-1.611,5.983,17),.28)
    hedge(b,0,0,.65,3.138,.932,false)
  })
  const viaduct=w.light.lamp([-10.401,3.25,-.729],'ffd598',1.635,6.517)
  w.tune(()=>viaduct.dim(1.169+3.165*w.look.lights))
}
