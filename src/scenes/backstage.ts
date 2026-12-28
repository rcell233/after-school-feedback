import {wallSide} from '../engine/roomSection'
import {hinged} from './thresholds'
import {Kit} from '../engine/geometry'
import {half,rng,sample} from '../engine/math'
import {lit,metal,repeat,sticker,paint} from '../engine/art'
import {beam,star,dust} from '../engine/effects'
import type {World} from '../world/world'
import {kitDrums,cabinet,headAmp,microphone,pedalboard,guitar,caseStand} from './instruments'
import {flight,mango,bottle,chair,deskMixer} from './venueProps'
import {clock,posters,door,bin,duct,wallLamp,lampStrip,books,ac} from './dressing'

const steel=metal('b5b0a9'),blue='283e60',dark='161522',white='f3e8d2'
function rack(b:Kit,x:number,z:number,sign=1){
  b.at(x,0,z,sign*-.18,()=>{
    b.ao(0,0,0,3,1,.8,true)
    for(let s of [-1,1])for(let t of [-1,1])b.cyl(s*1.201,1.49,t*.314,.027,2.946,steel)
    for(let i=0;i<5;i++){
      const y=.205+i*.643
      for(let s of [-1,1]){
        b.box(0,y,.316*s,2.433,.071,.039,steel)
        b.box(1.196*s,y,0,.03,.058,.668,steel)
      }
      for(let j=-1;j<=1;j++)b.box(0,y,.132*j,2.406,.023,.055,steel)
      for(let j=0;j<18;j++)b.box(-1.134+.132*j,y+.01,0,.017,.021,.641,steel)
      if(i===1||i===2){
        b.box(.624,y+.292,0,.792,.519,.543,i===1?'c48d62':'cda970',.014)
        b.box(.624,y+.561,0,.792,.015,.157,'eed799')
        b.label(.631,y+.27,.287,.553,.13,i===1?'ケーブル':'物　販','483545','efd8a1')
        if(i===1)for(let j=0;j<6;j++)b.box(-.51,y+.082+.068*j,0,.945,.066,.475,j%2?'323042':'1e1e2f',.024)
        else books(b,-.509,y+.051,.018,1.193,3,1.36)
      }else if(i===0){
        flight(b,-.561,y+.04,0,1.095,.469,.461,0,14)
        for(let j=0;j<5;j++)b.ring(.487,.14+y+.045*j,0,.25,.021,dark,[half,0,0],18)
      }else if(i===3){
        for(let j=0;j<4;j++){
          const dx=-.837+j*.551
          b.box(dx,y+.217,0,.456,.356,.465,j%3?'5c5359':'94745a',.019)
          b.box(dx,y+.412,0,.48,.057,.492,j%2?'b5a29a':'8a715d')
          b.label(dx,y+.233,.245,.268,.118,['1','2','PA','予 備'][j],'393048','f5dfb7')
        }
      }
    }
  })
}
function board(b:Kit,x:number,y:number,z:number,width:number,h:number){
  const r=rng(341)
  b.at(x,y,z,0,()=>{
    b.box(0,0,0,width+.086,h+.076,.053,metal('ae8b62'))
    b.face(0,0,.028,width,h,repeat('b48667','cloth',1,1))
    for(let i=0;i<20;i++){
      const x=(r()-.5)*(width-.4),y=(r()-.5)*(h-.37),tilt=(r()-.5)*.38
      const zp=i*.003+.043
      if(i%5===0)b.face(x,y,zp,.331,.458,sticker(i%18),0,tilt)
      else{
        const note=b.art.make('memo'+i,42,59,d=>{
          d.fillStyle=sample(['#fff4ce','#f1eec8','#badad6','#ffe2dc','#e0ecbd'],r());d.fillRect(0,0,42,59)
          d.fillStyle=i%3?'#604655':'#d04447';d.fillRect(6,8,27,3)
          for(let t=0;t<7;t++)d.fillRect(6,17+5*t,8+r()*23,2)
        },.08)
        b.face(x,y,zp,.238,.336,note,0,tilt)
      }
      b.disc(x,y+.114,zp+.006,.019,.01,i%2?'a53c46':'6690b8',8)
    }
  })
}
export function backstage(w:World){
  const b=w.kit
  w.entry={x:-.37,z:.463,dir:0}
  w.camera([0,1.17,-.287],10.48,23.4,11,{followX:.39,followZ:.45,xMin:-1.16,xMax:1.16,zMin:-1.42,zMax:1.64})
  w.bounds=[-4.237,4.23,-2.356,2.372]
  w.arrivals.studio={x:3.318,z:1.83,dir:6}
  w.light.span=12
  w.tune(mode=>{
    const on=mode==='day'||mode==='sunset'
    w.paint({top:on?'9a9eae':'646c87',bottom:'482e42',direction:[3,8,1.5],sun:on?'fff1c9':'bebcff',power:on?.63:.394,
        fog:'40334b',fogNear:18,fogFar:31,actor:.79,bloom:.26,vignette:.56,focus:1.07,blur:1.63,exposure:1.025})
  })
  // The floor carries the long counter in front, half of which hung over
  // its edge, and ends at a wall that is there for whoever looks back.
  b.base(0,-.21,.32,9.6,.204,7.64,'251d2d')
  b.flat(0,0,.32,9.6,7.64,repeat('d4c6af','check',4.83,3.69,.16))
  const front=wallSide(w,w.id+' front wall','z',[0,4.2,9.74,.24,.1,3.82],-.3)
  front.part(()=>{
    b.box(0,1.81,4.21,9.75,3.66,.17,paint(blue,'cloth'))
    b.box(0,.111,4.09,9.4,.233,.09,dark)
    b.box(0,2.99,4.09,9.4,.103,.08,steel)
    for(const s of [-1,1]){
      b.box(s*4.756,1.87,3.63,.135,3.741,1.11,paint('b39b8b','concrete'))
      b.box(s*4.608,.111,3.63,.13,.233,1.11,dark)
    }
    b.at(0,0,4.12,Math.PI,()=>{
      posters(b,-2.63,1.93,.006,5,3,.59,6)
      posters(b,2.87,2.04,.006,3,2,.62,14)
    })
  })
  const rear=wallSide(w,w.id+' back wall','-z',[0,-3.022,9.74,.21,.334,3.82],.673)
  // A leaf, its jamb and the return wall share the same sight slot. Start
  // clearing it before the sprite reaches the door, also on the way out.
  const left=wallSide(w,w.id+' left wall','-x',[-4.753,.041,.206,6.49,.324,3.839],.677,.89)
  const right=wallSide(w,w.id+' right wall','x',[4.753,.041,.206,6.49,.324,3.839],.677,.89)
  rear.part(()=>{
    b.box(0,1.81,-3.16,9.75,3.66,.23,paint(blue,'cloth'))
  })
  for(const s of [-1,1]){
    const z=s===1?1.864:.754,l=s===1?.636:.671
    const masonry=paint('b39b8b','concrete')
    const side=s<0?left:right
    side.part(()=>{
      for(const [start,end] of [[-3.104,z-l],[z+l,3.073]]){
        b.box(s*4.756,1.87,(end+start)/2,.135,3.741,end-start,masonry)
        b.box(s*4.608,.111,(end+start)/2,.13,.233,end-start,dark)
      }
      b.box(s*4.756,3.13,z,.135,1.222,l*2,masonry)
      b.box(s*4.626,2.908,0,.137,.087,6.12,'66555e')
    })
  }
  b.box(0,.154,-2.989,9.33,.276,.1,dark)
  rear.part(()=>{
    b.box(0,2.99,-2.93,9.56,.103,.154,steel)
  })
  left.part(()=>{
    b.at(-4.619,0,-1.544,half,()=>posters(b,0,1.951,.052,4,3,.57,10))
    hinged(w,'wing',-4.8,0,.754,-half,1.342,2.519,'5f3744','楽屋','STAGE',-1,false)
  })
  right.part(()=>{
    hinged(w,'rehearsal',4.8,0,1.864,-half,1.272,2.519,'405069','STUDIO','楽屋',-1)
  })
  const r=rng(34)
  rear.part(()=>{
    for(let i=0;i<70;i++){
      const x=-4.374+r()*6.189,y=.421+r()*2.427
      if(x<1.109&&x>-.993&&y>1.246)continue
      b.face(x,y,-3.013+i*.0006,.09+r()*.289,.081+r()*.243,sticker(i%18,.14),0,(r()-.5)*.53)
    }
    board(b,.133,1.989,-2.931,2.15,1.29)
    b.label(-2.329,1.964,-2.914,.87,1.186,'','302e43','ffefd2')
    for(let i=0;i<7;i++)b.label(-2.33,2.375-i*.139,-2.891,.73,.106,['NOTICE','本日 17:30 集合','結束バンド','① 音合わせ','② リハーサル','③ 写真撮影','忘れ物注意！'][i],i%3?'202238':'a3384a')
    b.cyl(-3.588,1.772,-2.257,.349,3.627,paint('b58c64','wood'),18)
    for(let i=0;i<20;i++){
      const a=(r()-.5)*2.6
      b.face(-3.588+.356*Math.sin(a),.37+r()*2.658,-2.257+.356*Math.cos(a),.146+r()*.203,.094+r()*.12,sticker(i%18),a,(r()-.5)*.61)
    }
  })
  bin(b,-2.917,-2.18);bin(b,-2.092,-2.18,1)
  b.box(0,.52,-2.456,2.981,.146,.735,paint('b99261','wood'),.026)
  b.box(0,.79,-2.786,2.983,.48,.093,paint('89644c','wood'))
  b.ao(0,0,-2.444,3.86,1.33,.76,true)
  for(let i of [-1,1])b.box(i*1.272,.235,-2.462,.119,.482,.706,'4d424a')
  bottle(b,-.96,.602,-2.46,'87b6d5')
  b.flat(1.024,.602,-2.383,.458,.388,sticker(12),-.33)
  caseStand(b,-1.552,.03,-1.939,'212039',-.124,1.14)
  rear.part(()=>{
    rack(b,2.881,-2.363)
  })
  right.part(()=>{
    b.at(4.296,0,-.236,-half,()=>{
      rack(b,0,0,0)
      caseStand(b,-.491,.02,.496,'2b2334',-.148,1.267)
    })
  })
  b.noCast(()=>{
    rear.part(()=>{
      duct(b,[-4.638,3.458,-2.286],[4.59,3.458,-2.286],.214)
      for(let i=0;i<3;i++)b.wire([[-4.46,3.315,-2.7],[-2.41,2.87-i*.083,-2.896],[.631,3.19,-2.976],[2.56,3.073,-2.915],[3.783,3.271,-2.902]],.018,dark)
    })
    left.part(()=>duct(b,[-4.12,3.471,-2.2],[-4.12,3.471,2.815],.173))
    b.section('Dressing room: cable trunk',()=>{
    caseStand(b,-3.742,.531,3.32,'24223a',.104,1.446)
    flight(b,-3.21,.01,2.307,1.317,.945,.864,-.164,11)
    flight(b,-3.24,.964,2.29,1.16,.526,.847,-.095,2)
    for(let i=0;i<6;i++)b.ring(-3.24,1.53+i*.033,2.21,.367-i*.008,.019,dark,[half,0,0])
    },{padding:.88,releasePadding:.29})
    b.section('Dressing room: box',()=>mango(b,-1.611,.011,2.796,-.116,.85),.74)
    b.section('Dressing room: guitar cases',()=>{
    // Knee-high, with the coil lying on it: the door of the studio is right
    // behind, and a tall case hid whoever came through it.
    for(let i=0;i<4;i++)b.ring(3.174,.727+i*.059,3.27,.43-i*.013,.037,dark,[half,0,0])
    flight(b,3.01,.01,3.216,1.59,.667,.798,.172,5)
    caseStand(b,4.429,.03,3.265,'302b3f',.23,1.316)
    },{padding:.86,releasePadding:.31})
  })
  lampStrip(w,.082,3.359,-1.431,2.096)
  rear.part(()=>wallLamp(w,-4.026,2.694,-2.833,'ffc477',.779))
  b.section('Dressing room: fruit cartons',()=>{
    mango(b,1.857,0,-.885,-.254,.85)
    mango(b,1.916,.805,-.912,.05,.76)
  },.78)
  w.block(-2.837,-2.258,2.396,.938,.178);w.block(0,-2.458,3.47,.966)
  w.block(2.895,-2.42,2.635,1.01);w.block(4.075,-.185,1.035,2.713)
  w.block(1.854,-.881,1.112,.94);w.block(-3.221,2.303,1.362,.898);w.block(-1.613,2.8,1.095,.98)
  w.light.lamp([-.061,3.052,-1.386],'fff2c9',4.88,4.82)
  w.light.lamp([3.39,2.204,.498],'f9b857',2.09,3.72)
  w.light.lamp([-3.391,1.54,.734],'fa6b8f',2.916,3.785)
  w.light.lamp([.991,2.517,3.312],'849bff',2.491,4.196)
  w.light.lamp([1.355,3.008,1.441],'fff4d0',3.12,4.62).aim(-.67,.48,-.06,27)
  beam(w,[1.355,3.41,1.441],[-1.239,-.17,-.28],.085,1.87,'fff2da',.083)
  b.noCast(()=>{
    b.box(.47,.313,3.757,5.78,.628,.623,'302b3c',.05)
    b.box(.47,.632,3.758,5.831,.12,.666,paint('6c524d','wood'),.024)
    b.flat(1.118,.713,3.613,.421,.648,sticker(8),-.434)
    bottle(b,-.53,.72,3.74,'85caca','efb0c6',1.26)
  })
  for(let i=0;i<3;i++){
    const x=-.286+i*.4
    b.box(x,.093,-2.419,.38,.187,.437,i===2?'684441':'9b825c',.012)
    b.label(x,.091,-2.189,.261,.091,['DI','CABLE','STAFF'][i],'392638','ead7a7',.13)
  }
  for(let i=0;i<9;i++)b.flat(-2.745+i*.043,.002+i*.001,.748+i*.077,.218,.311,sticker(i+1),r()*3.1)
  dust(w,[0,1.964,0],[8.2,4,5.338],162,'fff4cd',.63)
  w.friend(5,-2.684,-.414,1,['线先从这里绕半圈，下一圈反过来。','下次拿出来，整根就能一下抖开了。'])
  w.hot('躲进完熟芒果',1.844,-.65,{kind:'box',r:1.56,stamp:'纸箱吉他手'})
  w.inspect('贴满的留言板',.209,-2.227,['排班表底下压了一张纸，上面写着「第一次演出，辛苦了」。','角落还有一个画歪的芒果。'],'后台便签',1.481)
  w.door('登上舞台',-4.153,-1.936,'stage',1.21)
  w.door('到排练室',4.01,1.888,'studio',1.147)
  w.inspect('瓶与罐',-2.367,-1.733,['可燃垃圾、瓶罐，还有一位暂时不想被分类的吉他手。'],'紧急避难所',1.13)
}
export function studio(w:World){
  const b=w.kit
  w.entry={x:-.847,z:.388,dir:0};w.bounds=[-4.21,4.108,-2.28,2.288]
  w.arrivals={bar:{x:-2.913,z:-1.531,dir:1},backstage:{x:-3.854,z:1.4,dir:2}}
  w.camera([0,1.179,-.28],10.186,23,-10,{followX:.41,followZ:.38,xMin:-1.22,xMax:1.17,zMin:-1.472,zMax:1.138})
  w.light.span=12
  w.tune(mode=>{
    const hot=mode==='day'||mode==='sunset'
    w.paint({top:hot?'9cacbf':'807a9b',bottom:'53435a',sun:'fff4ea',direction:[-4,7,-2],power:hot?.89:.47,
      fog:'726975',fogNear:17,fogFar:35,actor:.781,bloom:.31,vignette:.54,focus:1.14,blur:1.56})
  })
  // Meeting of the red and blue acoustic walls, oak rub rails around all three sides.
  // The floor reaches under the shelf and the cases in front, which stood
  // half over its edge, and up to the wall behind the lens.
  b.base(0,-.224,.33,9.6,.22,7.374,dark)
  b.flat(0,0,.33,7.365,9.6,repeat('c28a5e','floor',2.39,3.25,.23),half)
  const wall=(x:number,z:number,yaw:number,width:number,c:string)=>{
    b.at(x,0,z,yaw,()=>{
      b.box(0,1.937,0,width,4.118,.148,repeat(c,'cloth',2,1.6))
      for(let i=-width/2+.666;i<=width/2;i+=.82)b.box(i,1.928,.078,.017,3.897,.009,paint(c==='445d7d'?'334968':'953541','cloth'))
      b.box(0,.115,.14,width,.234,.114,paint('684343','wood'))
      for(let h of [1.165,1.369]){
        b.box(0,h,.116,width,.107,.102,paint('ae7959','wood'),.009)
        b.box(0,h+.037,.166,width,.016,.014,'f7c285')
      }
      for(let t=0;t<4;t++){
        let x=(t-1.5)*width*.211
        b.box(x,.471,.081,.162,.216,.043,'d6b79a')
        for(let i of [-1,1])b.box(x+i*.031,.503,.108,.016,.066,.003,dark)
      }
      b.box(0,3.83,.116,width,.244,.163,paint('352c3c','cloth'))
    })
  }
  const rear=wallSide(w,w.id+' back wall','-z',[0,-2.672,9.74,1.132,.144,4.218],.357,.576)
  const left=wallSide(w,w.id+' left wall','-x',[-4.753,.041,.206,6.49,.324,3.839],.677,.89)
  const right=wallSide(w,w.id+' right wall','x',[4.753,.041,.206,6.49,.324,3.839],.677,.66)
  rear.part(()=>{
    wall(-2.891,-2.919,0,3.998,'445d7d')
    wall(2.009,-2.918,0,5.939,'bc4449')
  })
  // Only for whoever looks back at it: the usual lens is outside of it.
  wallSide(w,w.id+' front wall','z',[0,4.03,9.74,.24,.144,4.218],-.3).part(()=>{
    wall(-2.891,4.01,Math.PI,3.998,'445d7d')
    wall(2.009,4.01,Math.PI,5.939,'bc4449')
    for(const s of [-1,1])b.box(s*4.735,1.937,3.8,.148,4.118,.36,repeat(s<0?'445d7d':'aa3344','cloth',.12,1.6))
    b.at(1.9,0,3.93,Math.PI,()=>posters(b,0,2.18,.004,4,2,.58,9))
  })
  left.part(()=>{
    wall(-4.735,-.872,half,4.2,'445d7d')
    wall(-4.735,3.096,half,1.192,'445d7d')
    b.box(-4.735,3.26,1.864,.148,1.48,1.272,paint('445d7d','cloth'))
  })
  right.part(()=>{
    wall(4.741,.36,-half,6.616,'aa3344')
  })
  rear.part(()=>{
    door(b,-3.128,0,-2.624,'edb429','機材庫',1.275,true,false,2.508)
    b.box(-2.304,2.313,-2.713,.187,.209,.15,'ece3d5')
    b.disc(-2.304,2.315,-2.593,.058,.075,lit('d13844',.7))
    clock(b,-1.687,2.724,-2.647,.342,'b9afa3',false,16.11)
    ac(b,1.373,3.045,-2.616)
  })
  rear.part(()=>{
    for(let s of [-1,1]){
      b.at(4.26*s,2.802,-2.054,[.24,-s*.747,0],()=>{
        b.box(0,0,0,.724,.956,.502,'201c28',.042)
        b.face(0,0,.264,.667,.877,repeat('312936','speaker',6,9,.04))
        b.disc(0,-.075,.278,.268,.043,'1a1725')
        b.ring(0,-.078,.311,.25,.012,steel)
        b.disc(0,-.074,.313,.069,.031,metal('53465a'))
      })
      b.rod([s*4.286,2.975,-2.046],[s*4.286,3.951,-2.046],.049,'242132')
      b.wire([[s*4.35,2.627,-2.13],[s*4.46,2.493,-2.136],[s*4.559,3.153,-2.291],[s*4.53,3.61,-2.61]],.016,dark)
    }
  })
  b.at(-3.944,0,-.338,.955,()=>{
    b.ao(0,0,0,2.2,1.61,.81,true)
    b.base(0,0,0,1.589,1.043,.863,repeat('ae6a34','wood',1,2),.022)
    for(let i=0;i<4;i++){
      b.box(0,.216+.204*i,.442,1.363,.154,.113,'292333')
      for(let j=0;j<10;j++)b.disc(-.563+j*.117,.216+.204*i,.511,.022,.042,j%4?steel:lit('fbb471',1.06),8)
    }
    deskMixer(b,0,1.135,-.037,1.433)
    for(let j=0;j<4;j++)b.ring(-.857,.799,.299,.291+j*.023,.016,dark,[0,half,0])
  })
  w.block(-3.961,-.383,1.58,1.65)
  b.at(3.708,0,-1.912,-.43,()=>{
    cabinet(b,0,.04,0,1.06,1.00)
    headAmp(b,0,1.05,0,.91)
    cabinet(b,0,.02,1.10,.95,.66,false)
  })
  w.block(3.447,-1.292,1.842,2.251)
  kitDrums(b,1.206,.021,-1.91)
  w.block(1.182,-1.889,2.02,1.42)
  microphone(b,-.624,0,-1.354,1,.94)
  b.at(-1.532,0,-2.074,.18,()=>{
    caseStand(b,-.399,0,-.059,'28253a',.11)
    guitar(b,.15,0,.217,'5dbbc4',1,-.21,1.14)
    b.ao(0,0,0,1.146,.682,.74)
  })
  w.block(-1.638,-2.081,1.272,.652)
  chair(b,-2.192,0,1.034,1.244)
  chair(b,1.022,0,1.418,-2.516)
  for(let x of [-2.192,1.022])w.block(x,x<0?1.034:1.418,.492,.46)
  pedalboard(b,.111,.012,.914,.238)
  b.wire([[-3.361,.014,-.441],[-3.072,.013,.057],[-1.54,.01,.17],[-1.236,.012,.914],[-.655,.011,1.31],[-.271,.015,.888]],.013,dark,32)
  b.wire([[3.316,.014,-.63],[2.55,.012,-.13],[1.491,.017,-.413],[.272,.016,.082],[.522,.03,.766]],.012,dark,22)
  b.noCast(()=>{
    b.section('Studio: stack',()=>{
    cabinet(b,3.797,0,2.241,1.32,1.16)
    headAmp(b,3.812,1.17,2.278,1.16)
    caseStand(b,2.689,.02,2.64,'12151e',-.226,1.354)
    },.82)
    b.section('Studio: entrance cases',()=>{
      // Park the road case beside the cabinet, square to the wall.
      // The previous angled case crossed the cabinet and the door return.
      flight(b,-2.981,.02,2.958,1.345,.863,.783,.036,2)
      // A low one: a tall cabinet hid whoever came in through the door.
      cabinet(b,-4.139,.012,2.981,.857,.742,false)
    },.94)
    b.section('Studio: front shelf',()=>{
    b.box(-.58,.464,3.425,2.819,.87,.97,'311f33',.045)
    b.box(-.582,.91,3.421,2.916,.125,.978,paint('af7e55','wood'),.026)
    bottle(b,-1.159,.988,3.364,'8dd1e2',white,1.3)
    b.flat(-.36,.983,3.283,.637,.489,sticker(14),-.231)
    },.72)
  })
  w.block(3.56,2.251,2.18,1.215)
  w.block(-4.139,2.981,.857,.495)
  w.block(-2.981,2.958,1.384,.841)
  for(const s of [-1,1]){
    const lamps:((v:number)=>void)[]=[]
    const bar=b.section('Rehearsal spot rail '+s,()=>{
      b.rod([2.872*s,3.78,-2.588],[2.872*s,3.78,2.017],.03,dark)
      for(let j=0;j<3;j++){
        const x=2.872*s,z=-1.786+j*1.426
        b.cyl(x,3.599,z,.126,.315,'211d2f',12,.102)
        b.cyl(x,3.429,z,.114,.024,lit('fffff8',3.121))
        lamps.push(star(w,[x,3.369,z],'fff2bc',.938,.76))
        w.light.lamp([x,3.291,z],j===0?'fff0bc':'fcfdff',3.463,4.47).aim(x*.63,0,z-.25,28)
      }
    },.65)
    w.beforeDraw.push(()=>{for(const glow of lamps)glow(b.sight.visibility(bar))})
  }
  w.light.lamp([1.602,2.052,-1.477],'ffba87',.987,3.815)
  w.light.lamp([-2.888,2.365,-1.529],'a5d7ff',1.79,3.51)
  w.friend(2,-1.692,-1.288,1,['要录小样？把话筒往音箱边上偏一点。','靠得太近，就只剩下毛刺了。']).play=true
  dust(w,[0,1.865,.135],[8.8,3.77,5.186],139,'ffeac1')
  w.friend(3,.52,.244,7,['这个和弦要让小指再往下挪一点……这样吗？','刚才响了！再弹一次。我得记住这种感觉！'])
  w.friend(1,2.376,.542,6,['把节拍器调慢一些，先别急着跟原速。','练完了去吧台喝点什么？今天我请。'])
  w.inspect('器材库',-3.081,-2.395,['备用琴弦、折叠谱架，还有一张借用单。','贝斯手的名字一连出现了三次。'],undefined,1.286)
  w.door('去后台',-4.028,1.213,'backstage',1.288)
  w.inspect('调音设备',-3.127,-.322,['四根线，四条音轨。旁边贴着一张「结束时记得归零」的便签。'],'归零的推子',1.161)
  w.hot('试一试踏板',.062,.854,{kind:'guitar',r:1.027,lines:['踩下开关，和弦的尾音在墙上绕了三圈。','喜多掏出了笔记本。'],stamp:'第一个和弦'})
  w.hot('试鼓',1.182,-1.169,{kind:'guitar',r:1.142,lines:['咚。咚咚。远处传来隔壁排练室的回应。']})
}
