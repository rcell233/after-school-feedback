import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {half,PI,TAU,clamp,damp,smoothstep,rng,type V3} from '../engine/math'
import {beam,dust,glow,aperture} from '../engine/effects'
import {panorama} from './outside'
import {rallyPoster} from './sidewalk'
import {apartments} from './city'
import {tree} from './green'
import {gable,pane} from './architecture'
import {groupPortrait} from './extras'
import {railViews} from './railViews'
import {rollingStock,TRAIN_BASE,createLinePainter} from './rollingStock'
import {carSection,type CarSection} from './carSection'
import {railState,currentPart,doorXs} from '../world/network'

// Between a pair of longitudinal benches the walkable centre of the
// body must clear both knee lines. The wide vestibules remain open from
// one platform door to the other. Keep the seat a separate, parked pose.
export function carriageAisle(w:World,seatX:number,perched:number){
  const lo=-.129,hi=.221
  w.restrict=(x,z)=>z>=lo&&z<=hi||doorXs.some(d=>Math.abs(x-d)<.612)||
    (!!w.player?.seated&&Math.abs(x-seatX)<.25&&Math.abs(z-perched)<.115)
  w.slide=(x,z,dx,dz)=>{
    if(z>=lo&&z<=hi||Math.abs(dx)<1.37*Math.abs(dz)||Math.abs(z)>.619)return
    // Follow the rounded end of the adjacent bench when walking along
    // the car. Never drag a deliberate boarding step out of its doorway.
    if(!doorXs.some(d=>Math.abs(x-d)<.612&&Math.abs(x+dx-d)>=.612))return
    return [0,-Math.sign(z)*Math.min(Math.abs(dx),Math.abs(z))]
  }
}

const frame=metal('a59a90'),chrome=metal('c8c4bf',.706),putty=metal('dcd1c1',.206),plast='f3e8d8',lining=metal('e4d5c3',.269)
const dark=metal('4e4550'),rubber='423946',step=6.416
const rack=metal('c4bab6',.684)
function splitFrame(b:Kit,x:number){
  // Curved fibreglass cheeks. The stainless rail follows the shoulder cut.
  b.at(x,0,-1.522,-half,()=>{
    b.shape(0,0,0,[[0,.354],[.689,.354],[.796,.41],[.777,.627],[.597,1.352],[.526,1.454],[.396,1.553],[0,1.739]],.054,plast,.031)
    b.wire([[.028,1.743,0],[.405,1.563,0],[.576,1.418,0],[.68,1.002,0],[.81,.441,0],[.704,.343,0],[.013,.341,0]],.024,chrome,21,7)
    b.wire([[.283,1.534,0],[.283,1.887,0],[.37,2.037,0],[.569,2.136,0],[.749,2.381,0]],.022,chrome,16,7)
  })
}
function splitCheeks(b:Kit,x:number){
  const cheek=metal(TRAIN_BASE.cheek,.22)
  b.at(x,0,-1.522,-half,()=>{
    b.shape(0,0,.051,[[.063,.711],[.608,.712],[.468,1.358],[.394,1.429],[.069,1.597]],.008,cheek,.012)
    b.shape(0,0,-.051,[[.063,.711],[.608,.712],[.468,1.358],[.394,1.429],[.069,1.597]],.008,cheek,.012)
  })
}
function window(b:Kit){
  b.box(0,.845,-1.619,4.833,.711,.132,lining)
  b.box(0,2.397,-1.619,4.837,.49,.146,lining)
  for(let s of [-1,1]){
    b.box(s*2.046,1.664,-1.613,.736,1.372,.142,lining)
    b.box(s*1.698,1.684,-1.552,.086,1.005,.054,rubber)
    for(let v of [1.208,2.127]){
      const dir=v<2?1:-1
      b.wire([[s*1.481,v,-1.549],[s*1.622,v,-1.549],[s*1.693,v+dir*.073,-1.549],[s*1.699,v+dir*.236,-1.549]],.035,frame)
    }
  }
  for(let v of [1.207,2.146]){
    b.box(0,v,-1.551,3.279,.07,.057,rubber)
    b.box(0,v+.029,-1.524,3.274,.026,.037,chrome)
  }
  b.box(0,1.248,-1.535,3.37,.034,.079,chrome)
  b.box(0,1.916,-1.573,3.374,.029,.067,frame)
  b.box(.064,1.674,-1.585,.056,.926,.081,chrome)
  b.box(.093,1.678,-1.546,.014,.915,.022,dark)
  // Enamel stripes on the top window and sun bleached safety film.
  for(let s of [-1,1]){
    b.box(s*.881,1.964,-1.609,1.529,.043,.023,lit('faf6d9',.454))
    b.box(s*1.612,1.698,-1.566,.052,.832,.053,frame)
  }
  b.box(0,1.163,-1.538,3.431,.095,.094,frame)
  b.box(0,1.123,-1.508,3.764,.039,.122,chrome)
}
function seatBaseFrame(b:Kit){
  b.box(0,.271,-1.338,4.644,.413,.424,metal('786860',.225))
  for(let j=0;j<4;j++){
    const y=.11+j*.056
    for(let i=0;i<11;i++)b.box((i-5)*.411,y,-1.124,.36,.026,.026,'433742')
  }
  b.box(0,.354,-1.192,4.683,.114,.66,putty,.047)
  b.ao(0,0,-1.061,5.898,1.237,.721,true)
}
function seatBaseCushions(b:Kit,priorityIdx=-1){
  for(let j=0;j<5;j++){
    const u=(j-2)*.904
    const col=j===priorityIdx?TRAIN_BASE.priority:TRAIN_BASE.seat
    b.box(u,.471,-1.117,.912,.172,.668,paint(col,'cloth',.103),.054)
    b.box(u,.464,-.781,.886,.022,.027,TRAIN_BASE.piping)
  }
}
function seatBackCushions(b:Kit,priorityIdx=-1){
  for(let j=0;j<5;j++){
    const u=(j-2)*.904
    const col=j===priorityIdx?TRAIN_BASE.priority:TRAIN_BASE.back
    b.box(u,.839,-1.412,.912,.681,.17,paint(col,'cloth',.096),.082,[-.126,0,0])
    b.box(u,1.161,-1.427,.858,.031,.037,TRAIN_BASE.piping)
  }
}
function routeStrip(b:Kit){
  // Subtle continuous interior enamel route strip aligned with door header trim
  b.box(0,2.156,-1.538,4.78,.042,.018,metal(TRAIN_BASE.strip,.34))
  for(let k=-1;k<=1;k++){
    const col=k===0?TRAIN_BASE.strip3:TRAIN_BASE.strip2
    b.box(k*1.58,2.126,-1.538,1.56,.018,.016,metal(col,.3))
  }
  for(let s of [-1,1]){
    b.box(s*2.024,1.466,-1.536,.59,.028,.014,metal(TRAIN_BASE.strip,.34))
    b.box(s*2.024,1.442,-1.536,.59,.014,.012,metal(TRAIN_BASE.strip2,.3))
  }
}
function strap(b:Kit,x:number,len=.332,priority=false){
  const ringCol=priority?TRAIN_BASE.strapPriority:TRAIN_BASE.strapRing
  b.at(x,0,0,0,()=>{
    b.bar(0,-len*.5,0,len,.059,.022,TRAIN_BASE.strapBelt,.007,[0,0,half])
    b.ring(0,0,0,.045,.014,'e7c89b',[0,half,0],10)
    b.disc(0,-len+.062,.018,.012,.011,'e5dace',7)
    b.cyl(0,-len,.001,.024,.104,ringCol,8,.024,[0,0,half])
    b.wire([[-.04,-len,0],[-.129,-len-.15,0],[-.117,-len-.177,0],[0,-len-.179,0],[.117,-len-.177,0],[.131,-len-.152,0],[.04,-len,0]],.017,ringCol,12,6)
  })
}

function rackAndAds(b:Kit,num:number){
  for(let j=0;j<6;j++)b.rod([-2.324,2.118,-1.525+j*.095],[2.325,2.118,-1.525+j*.095],.015,rack,6)
  b.rod([-2.353,2.118,-.931],[2.353,2.118,-.931],.032,rack,9)
  b.rod([-3.215,2.381,-.744],[3.216,2.381,-.744],.029,rack,9)
  for(let s of [-1,1]){
    b.rod([s*1.727,2.133,-1.595],[s*1.727,2.133,-.943],.021,chrome)
    b.rod([s*1.738,2.102,-.927],[s*1.738,2.536,-.711],.017,frame)
    b.box(s*2.024,1.805,-1.522,.592,.523,.034,'806e60')
    b.box(s*2.024,1.805,-1.5,.561,.492,.013,'e4ddd2')
    if(num===1&&s===1){
      b.face(2.028,1.809,-1.487,.485,.453,rallyPoster(b))
      b.box(2.259,1.809,-1.474,.056,.454,.018,'99b257')
    }else{
      b.face(s*2.024,1.803,-1.483,.491,.437,sticker(3+num+s,.126))
    }
    b.box(s*1.198,2.358,-1.399,2.36,.355,.052,frame,.011,[-.312,0,0])
    for(let k=0;k<3;k++)b.face(s*1.198+(k-1)*.772,2.366,-1.359,.752,.328,sticker(num*5+k+(s>0?6:2),.087),0,0,-.312)
  }
  for(let j=0;j<2;j++){
    const x=(j-.5)*2.857,c=['597683','a74654','678953','5d5287'][(num+j)%4]
    b.rod([x-.887,2.591,.114],[x+.883,2.591,.114],.018,frame)
    b.box(x,2.397,.119,1.758,.378,.012,lit('f0ead9',.253))
    b.face(x-.638,2.392,.13,.457,.34,sticker(11+num*2+j,.082))
    b.label(x+.179,2.451,.138,1.109,.194,['朝のコーヒー','江ノ島へ。','音楽の夏','週末の旅'][(num+j)%4],c,'',.087,0,0,'serif')
    b.box(x+.219,2.278,.136,1.226,.043,.012,c)
    b.rod([x-.886,2.194,.119],[x+.881,2.194,.119],.014,chrome)
  }
}
function inside(w:World,section:CarSection){
  const b=w.kit,theme=createLinePainter()
  b.box(0,-.126,.001,23.106,.247,3.226,repeat('826b5b','steel',9.8,1.62,.096))
  b.box(0,-.169,.001,21.68,.328,3.277,repeat('c5ab8b','steel',18.067,4.579,.139))
  for(let s of [-1,1]){
    b.box(0,.002,s*.764,21.02,.009,.013,'59484a')
    b.box(0,-.089,s*1.732,20.971,.216,.121,'55464b')
    b.box(0,.002,s*1.623,20.945,.029,.076,chrome)
  }
  // A handspan of clear floor between the bench ends and both edges
  // of a door, including the inset cushion seam and the upright grip.
  const bench:V3=[.931,1,1]
  const dividers:{slot:number,x:number,side:number}[]=[]
  for(let j=0;j<3;j++){
    const x=step*(j-1)
    b.at(x,0,0,0,()=>seatBaseFrame(b),bench)
    b.at(x,0,.094,PI,()=>seatBaseFrame(b),bench)
    section.flank(-1,()=>b.at(x,0,0,0,()=>window(b)))
    section.overhead(-1,()=>b.at(x,0,0,0,()=>rackAndAds(b,j)))
    for(const side of [-1,1])for(const end of [-1,1]){
      const u=x+end*2.294*bench[0],slot=section.partition(u,side)
      dividers.push({slot,x:u,side})
      b.sight.part(slot,'shell',()=>{
        b.at(u,0,side>0?.094:0,side>0?PI:0,()=>splitFrame(b,0))
        if(side===1){
          b.cyl(u,1.223,.746,.034,2.46,rack,9)
          b.cyl(u,.1,.749,.053,.219,frame,9)
          b.cyl(u,2.34,.746,.056,.113,frame,9)
          b.ao(u,.003,.75,.281,.356,.63)
        }
      })
    }
    for(let s of [-1,1]){
      const rail=theme.add(w.moving(b=>section.overhead(s,()=>{
        for(let k=0;k<10;k++){
          const prio=(j===0&&k<2)||(j===2&&k>7)
          strap(b,(k-4.5)*.449,k%5===0?.369:.305,prio)
        }
      })))
      rail.position.set(x,s>0?2.625:2.388,s*.738)
      const phase=.108*j+.143*s
      w.frames.push((_,t)=>{
        rail.rotation.z=.008*Math.sin(t*4.589+phase)
        rail.rotation.x=.141*Math.sin(t*2.841+phase)+.041*Math.cos(t*3.254)+.053*Math.sin(t*1.115)
      })
      if(s===1)section.overhead(s,()=>{
        b.rod([x-3.213,2.625,.739],[x+3.21,2.625,.739],.028,rack)
      })
    }
  }
  // Single merged group for all per-line upholstery, cheeks & interior route strips
  theme.add(w.moving(tb=>{
    for(const {slot,x,side} of dividers)tb.sight.part(slot,'shell',()=>
      tb.at(x,0,side>0?.094:0,side>0?PI:0,()=>splitCheeks(tb,0)))
    for(let j=0;j<3;j++){
      const x=step*(j-1)
      const farPrio=j===0?0:j===2?4:-1
      const nearPrio=j===0?4:j===2?0:-1
      tb.at(x,0,0,0,()=>seatBaseCushions(tb,farPrio),bench)
      tb.at(x,0,.094,PI,()=>seatBaseCushions(tb,nearPrio),bench)
      section.flank(-1,()=>tb.at(x,0,0,0,()=>{tb.at(0,0,0,0,()=>seatBackCushions(tb,farPrio),bench);routeStrip(tb)}))
      section.flank(1,()=>tb.at(x,0,.094,PI,()=>{tb.at(0,0,0,0,()=>seatBackCushions(tb,nearPrio),bench);routeStrip(tb)}))
    }
    for(const s of [-1,1]){
      tb.at(s*10.456,.003,0,s>0?0:PI,()=>{
        for(const side of [-1,1]){
          tb.box(3.623,.398,side*1.228,3.96,.128,.683,paint(TRAIN_BASE.priority,'cloth',.1),.063)
          for(let j=0;j<5;j++)tb.box(2.213+j*.697,.462,side*1.23,.012,.008,.534,TRAIN_BASE.piping)
        }
      })
      section.flank(-1,()=>tb.at(s*10.456,0,0,s>0?0:PI,()=>{
        tb.at(3.617,0,0,s>0?0:PI,()=>{
          seatBackCushions(tb,-1)
          for(const end of [-1,1])splitCheeks(tb,end*2.294)
        })
      }))
    }
  }))
  rollingStock(w,section,g=>theme.add(g))
  const repaint=()=>{
    const q=railState(w)
    theme.apply(q&&currentPart(q.leg,q.progress).part.route.line)
  }
  repaint()
  w.frames.push(repaint)
  b.box(0,-.442,0,31.263,.527,3.126,'45394a')
  section.overhead(-1,()=>{
    b.box(0,3.488,-1.679,22.142,1.883,.163,repeat('c5b7a9','steel',11,1.697))
  b.box(0,2.954,-1.138,21.228,.787,1.106,lining,.106)
  b.box(0,3.35,-1.254,23.121,.436,1.312,repeat('7b7471','blinds',16,2))
  b.box(0,2.795,-.569,21.371,.262,.056,repeat('9c9188','blinds',14,1))
  b.box(0,2.571,-1.014,21.121,.169,.637,lining)
  b.box(0,2.504,-.929,20.948,.059,.274,lit('fffbea',.913))
  })
  for(const s of [-1,1]){
    b.box(s*13.598,-.172,0,6.359,.324,3.336,repeat('887562','steel',4,4))
    // The connector is also a walkable-looking piece of rolling stock
    // when the near end is sectioned. Its floor has two thresholds,
    // a sprung gangway, a toe rail, a service hatch and bench plinths.
    b.at(s*10.456,.003,0,s>0?0:PI,()=>{
      b.box(.517,.018,0,1.014,.049,2.516,repeat('736e79','blinds',2.11,4.33))
      for(let i=0;i<13;i++)b.box(i*.074+.074,.048,0,.029,.012,2.438,frame)
      b.box(3.616,.005,0,5.142,.042,3.264,repeat('947e6c','paver',4.684,2.667))
      for(const side of [-1,1]){
        b.box(3.697,.093,side*1.592,5.202,.21,.083,rubber)
        b.box(3.697,.198,side*1.592,5.202,.045,.094,chrome)
        b.box(3.623,.192,side*1.228,3.928,.368,.601,frame,.076)
      }
      for(const x of [1.192,6.131]){
        b.box(x,.052,0,.193,.056,3.193,chrome)
        b.box(x,.082,0,.049,.012,3.105,'ebbe60')
      }
      b.box(3.68,.029,0,1.136,.015,1.048,rubber)
      b.box(3.68,.042,0,1.098,.015,1.007,repeat('907969','steel',1.637,1.4))
      b.box(3.68,.051,.321,.21,.015,.046,frame)
    })
    // The adjoining car is sectioned like this one. The gangway can
    // yield at the end doors without deleting the far wall and benches.
    b.at(s*10.456,0,0,s>0?0:PI,()=>{
      section.end(s,()=>{
      b.box(.496,1.321,0,.955,2.697,2.476,'534d55')
      for(let k=0;k<10;k++){
        b.box(k*.098+.046,1.373,0,.043,2.759,2.571,k%2?'6f6770':'807a81')
        b.box(k*.098+.043,.059,0,.042,.072,3.072,'4a4751')
      }
      for(let t of [-1,1]){
        b.box(.976,1.348,1.419*t,.164,2.714,.39,frame)
        b.cyl(.213,1.327,t*1.307,.042,2.683,chrome,9)
      }
      b.box(1.041,1.221,0,.326,2.74,3.397,lining)
      })
      section.roof(()=>{
        b.box(3.512,2.771,0,5.576,.266,3.367,metal('9d999f'),.098)
        b.box(3.529,2.986,0,3.918,.208,2.594,frame,.079)
        for(const side of [-1,1])for(let k=0;k<6;k++)
          b.box(2.168+k*.546,3.096,.629*side,.317,.023,.924,repeat('4d4a55','blinds',1,1))
      })
      for(const side of [-1,1])section.flank(side*s,()=>{
        const z=side*1.614
        b.box(3.612,2.361,z,5.186,.57,.132,frame)
        b.box(3.612,.541,z,5.186,1.045,.129,frame)
        b.box(3.612,.819,z+.066*side,5.113,.094,.041,rack)
        for(const i of [1.177,3.599,6.022])b.box(i,1.573,z,.157,1.132,.153,frame)
        for(const i of [2.381,4.821]){
          b.box(i,1.591,z,2.26,1.031,.087,paint('3c4659','glass',.271,-.137))
          b.box(i,1.871,z+.048*side,2.323,.049,.041,chrome)
        }
      })
      section.end(s,()=>{
        b.box(6.216,1.334,0,.239,2.666,3.282,frame,.1)
        b.box(6.338,1.702,0,.087,1.628,3.123,paint('303a53','glass',.481,-.106),.034)
        for(const z of [-1.15,1.15]){
          b.box(6.361,.531,z,.115,.16,.358,lit('ff8268',-.972),.04)
          b.box(6.364,.756,z,.121,.103,.367,lit('fff4df',-1.915),.031)
        }
      })
      section.flank(-1,()=>b.at(3.617,0,0,s>0?0:PI,()=>{for(let u of [-1,1])splitFrame(b,u*2.294);rackAndAds(b,0)}))
    })
    section.end(s,()=>{
    b.at(s*10.389,0,0,-s*half,()=>{
      b.box(0,1.296,0,3.383,2.596,.151,lining)
      b.box(0,1.061,.097,1.131,2.155,.166,dark,.033)
      b.box(.011,1.067,.185,.997,2.056,.052,frame,.018)
      b.box(.012,1.425,.217,.796,.817,.047,rubber,.022)
      b.face(.012,1.423,.247,.746,.762,paint('988876','glass',.282,-.231))
      b.box(-.424,1.001,.24,.041,.291,.077,rack)
      b.box(.921,.576,.091,.523,.838,.064,'796b65')
      b.face(.919,.578,.134,.463,.766,repeat('534847','blinds',1,3))
      b.face(-.972,1.549,.089,.597,.872,sticker(s===1?4:12))
    })
    })
  }
}

function scenery(w:World,section:CarSection){
  panorama(w,true,.495,0)
  const rand=rng(552)
  const distant=w.moving(b=>b.noCast(()=>{
    for(let i=0;i<5;i++){
      const x=i*10-25.1
      b.at(x,-4.41,-22.3,0,()=>apartments(b,0,0,7.4+rand(),2+(i%2),311+i,0,i%2?'d4c7b7':'e7ebdd',false))
    }
    b.box(0,-2.157,-21.551,52,3.173,9,repeat('77afbc','concrete',6,1,.296))
  }))
  const middle=w.moving(b=>b.noCast(()=>{
    // Side street at the foot of the houses. Move the curb, garden
    // walls and tree pits with the homes, without sliding at the roots.
    b.box(0,-2.354,-7.131,38.4,.294,5.993,repeat('736c70','road',23,4))
    b.box(0,-2.177,-6.889,38.4,.158,1.893,repeat('b4a398','paver',15,1))
    b.flat(0,-2.198,-4.466,38.4,.076,'e3d5b1')
    for(let i=0;i<6;i++){
      const x=(i-2.5)*6.4
      b.box(x,-2.064,-5.949,6.362,.177,.192,'c4b5a7')
      b.flat(x-1.94,-2.198,-5.729,.68,.25,repeat('524a52','blinds',1,.472))
      b.box(x+.742,-1.756,-7.133,3.914,.714,.131,repeat('928985','brick',2,.41))
      b.box(x+.742,-1.384,-7.129,4.073,.095,.224,'b6aba5')
      if(i===4)continue
      const y=-4.47-rand()*1.4
      b.at(x,y,-7.719,0,()=>{
        gable(b,0,0,5.423,3.041,5.1,1.476,['eee9d3','e4b69c','e8dcd6'][i%3],['898faf','be6946','7b929a'][i%3])
        for(let j of [-1,1])pane(b,1.4*j,3.795,.029,1.678,1.517,2,'a19c9a',i%2?.317:.726)
        b.disc(0,5.39,.057,.311,.057,'8a746b',14)
        b.disc(0,5.39,.096,.257,.044,metal('87bccc'),14)
        b.box(0,5.381,.124,.513,.043,.033,'f2e1c6')
        b.box(0,5.381,.127,.031,.574,.043,'f2d4ab')
      })
      if(i%2===1){
        b.box(x+2.509,-1.958,-6.489,1.096,.324,.817,repeat('97725f','brick',1,.162))
        b.box(x+2.509,-1.787,-6.489,.967,.028,.681,'554236')
        tree(b,x+2.509,-1.783,-6.489,3.764,4+i,0,.739)
      }else for(let j=0;j<4;j++){
        b.oval(x+j*.514-.716,-1.654,-7.429,.744,.947,.739,paint(j%2?'81904e':'607e43','concrete'),5)
      }
    }
  }))
  const near=w.moving(b=>{
    for(let i=0;i<4;i++){
      const x=13.992*(i-1.5)
      b.cyl(x,1.858,-3.724,.114,8.562,paint('997e72','concrete'),9,.073)
      b.box(x,-1.697,-3.723,.558,.312,.553,'67606a')
      b.box(x,.667,-3.689,.321,.437,.189,'625767')
      b.box(x,2.19,-3.684,.747,.094,.167,frame)
      for(let j=0;j<3;j++){
        b.cyl(x,2.159+j*.156,-3.724,.151,.066,frame)
        b.rod([x-7.04,2.159+j*.156,-3.727],[x+7.04,2.159+j*.156,-3.727],.017,dark,4)
      }
      for(let j=-2;j<=2;j++)b.box(x+j*2.798,-.686,-3.321,.087,2.453,.095,j%2?frame:chrome)
      b.box(x,-.083,-3.311,14.011,.082,.077,chrome)
      b.rod([x-7.01,.534,-3.321],[x+7.01,.534,-3.321],.05,'798686',6)
    }
  })
  const surfaces=[distant,middle,near]
  const layers=surfaces.map(group=>aperture(group))
  const loops=surfaces.map(g=>{const h=g.clone();w.scene.add(h);return h})
  const drops=dust(w,[0,2,-3.171],[27.426,6.325,2.229],1393,'cbdcfd',.652,true)
  const dusting=dust(w,[0,1.117,-.212],[21.366,2.741,2.289],211,'fff1ac',.426)
  const lights=Array.from({length:3},(_,i)=>{
    const x=(i-1)*step
    const l=w.light.lamp([x,2.56,.004],'fff3d3',1.41,4.17)
    const edge=w.light.lamp([x-.187,1.707,-1.743],'ffb56c',1.401,3.267)
    const haze=glow(w,[x,1.987,-1.662],3.771,'fff4cb',.121)
    const shaft=beam(w,[x-.477,2.143,-1.551],[x+1.313,.071,1.776],.734,1.29,'ffe791',.111)
    return {l,edge,haze,shaft}
  })
  w.light.span=23.721;w.light.center.set(0,1.242,-.41)
  w.tune(m=>{
    const night=m==='night',dusk=m==='sunset',rain=m==='rain'
    w.paint({
      top:night?'7784ab':dusk?'b4a6c2':rain?'95a9cc':'c3d0ea',
      bottom:night?'634f65':dusk?'896985':'968093',
      sun:dusk?'ff9749':rain?'bddcff':night?'698cd9':'fff0b9',
      direction:dusk?[-5,2.652,-8.77]:[-4.556,4.125,-8.22],
      power:dusk?2.92:rain?.51:night?.36:1.844,
      fog:dusk?'ffb69a':rain?'a5b7d3':night?'4d5691':'bde6fb',fogNear:10.846,fogFar:33.629,
      actor:.816,lights:night?1:rain?.79:dusk?.371:.065,rain:0,bloom:dusk?.282:.212,exposure:1.042,vignette:.426,
      focus:1.219,falloff:1.029,blur:1.364,tint:dusk?'fff4ef':'fffaf8'
    })
    drops.visible=rain;dusting.visible=!rain
    lights.forEach(({l,edge,haze,shaft})=>{
      l.set(night?'ffe4be':'ffeccd',night?3.591:rain?2.293:1.176)
      edge.set(rain?'bcd3ff':dusk?'ffab60':night?'7795ff':'ffedc3',dusk?1.592:night?.83:.504)
      haze.material.opacity=night?.025:dusk?.218:.116
      shaft.gain.value=night?.012:dusk?.159:rain?.029:.09
    })
  })
  const vista=railViews(w,section)
  let dist=0
  const spans=[50,38.4,55.968]
  w.frames.push((dt,t)=>{
    const data=railState(w)
    if(data)dist=-data.distance
    else dist+=dt*(8.631+1.881*Math.sin(t*.394))
    const k=data?data.away:1
    const {dim,flash,base}=vista(data,dist,dt)
    if(w.sky){
      w.skyExposure=1-dim
      w.sky.visible=w.active&&w.skyExposure>.001
    }
    const m=w.light.common.mist.value
    m.set(23.687-12.841*k,48.024-14.395*k)
    drops.visible=w.mode==='rain'&&k>.5&&dim<.257
    dusting.visible=w.mode!=='rain'&&w.active
    for(let j=0;j<3;j++){
      const length=spans[j]
      const x=((dist*[.225,.589,1][j]+length*.5)%length+length)%length-length*.5
      layers[j].value=base[j]
      surfaces[j].visible=loops[j].visible=base[j]>.001
      surfaces[j].position.x=x
      loops[j].position.x=x+(x>0?-length:length)
    }
    lights.forEach(({l,edge,haze,shaft},i)=>{
      const dusk=w.mode==='sunset',night=w.mode==='night',rain=w.mode==='rain'
      const base=night?3.591:rain?2.293:1.176
      l.dim(base+(2.841-base)*dim)
      haze.material.opacity=(night?.025:dusk?.218:.116)*(1-dim*.926)+flash*.077
      shaft.gain.value=(night?.012:dusk?.159:rain?.029:.09)*(1-dim*.988)+flash*.036
      haze.visible=shaft.o.visible=w.active&&w.light.common.sectionTop.value>2.12
      const angle=(dist*.354-i*1.84)%TAU
      edge.dim(((dusk?1.592:night?.83:.504)*(1-dim*.934)+.346*dim+flash*.858)*(.921+.079*Math.cos(angle*2)))
      haze.position.y=1.992+Math.sin(angle)*.038
    })
  })
}

export function train(w:World){
  w.outing=w.active
  const back=w.arrivalsFrom==='katase'||w.arrivalsFrom==='island'||w.arrivalsFrom==='bay'
  const seats=[1.428,.439,-.519,-1.463]
  const restore=[-1.428,.518,1.486,-.459]
  const seat=(who:number)=>back?restore[who]:seats[who]
  w.entry={x:back?-1.461:1.461,z:-.074,dir:7}
  w.bounds=[-10.081,10.081,-1.29,1.291]
  const perched=-.583
  carriageAisle(w,seat(0),perched)
  w.camera([back?-.132:.132,1.143,-.307],6.927,15.05,-13.291,{fov:27.5,followX:.923,followZ:.247,xMin:-7.473,xMax:7.619,zMin:-.939,zMax:-.119})
  const section=carSection(w)
  inside(w,section);scenery(w,section)
  w.withCast=()=>{for(const rider of w.actors)rider.benchTop=.471+.172/2}
  const sit=()=>w.sit(seat(0),perched,back?1:7,[seat(0),-.105],.111)
  for(let i=1;i<4;i++){
    const line=[
      [],['说好四个人一起过暑假，我把空闲的日子全圈起来了。','翻到八月的最后一页，才发现今天已经三十一号。'],
      ['我在听车轮经过接缝的声音。','咔哒，咔哒。要是把中间那个空拍也弹出来，就不好听了。'],
      ['靠过来一点，一里同学。四个人刚好能坐下。','下车以后想先去看海，还是去吃那种超大的章鱼仙贝？']
    ][i]
    w.coachSeats.set(i,[seat(i),-.691])
    const buddy=w.friend(i,seat(i),-.691,back&&i===3?7:i===1?0:1,line)
    buddy.solid=false;buddy.resting=back&&i!==3;buddy.seated='bench';buddy.contact.visible=false;buddy.lift=.111
  }
  for(let [x,who] of [[-7.689,11],[-6.021,12],[6.278,13],[7.632,7]]){
    const a=w.actor(who,x,-.684,who%2?0:1)
    a.solid=false;a.contact.visible=false;a.seated='bench';a.lift=.114
  }
  // The seat, passenger and feet stay together on every view of the aisle.
  w.onArrival=()=>{if(w.active)sit()}
  const benchSpot=w.hot('坐回同伴旁边',seat(0),-.755,{kind:'rest',r:1.074,effect:()=>{if(w.player.seated)w.stand();else sit()}})
  const photo=w.hot('四人并排留影',-.724,.557,{kind:'snap',stamp:'夏天的最后一天',r:.788,effect:()=>groupPortrait(w,
    seats.map((_,i)=>[seat(i),-.679,i===0?(back?1:7):back&&i===3?7:i===3?1:0,'bench',.111]),
    {target:[.034,1.068,-.872],width:back?5.113:5.896,pitch:back?5.42:7.316,yaw:back?-4.497:38.173})})
  w.hot('企鹅集章广告',2.023,-1.091,{kind:'inspect',stamp:'企鹅乘车券',r:1.188,lines:['从商店街旗子上一路追来的那只企鹅，又出现在车厢里。','小字的最后一行写着「和朋友同行，可以再盖一枚」。']})
  w.inspect('沿线换乘图',-5.071,-.874,['车门上方的灯牌指着马上会到的站。','停稳后，沿亮起的绿线下车。四扇门都通向这一站。'],'一日乘车券',1.078)
  w.inspect('街景掠过车窗',5.006,-.856,['有一瞬间，四个人的影子和屋顶上的天线叠到了一起。','窗外的街道还在往后跑。下一站，快到了。'],undefined,1.044)
  w.frames.push((dt,t)=>{
    if(w.endPhoto)return
    const v=w.view
    const run=railState(w)
    const near=1-clamp((Math.abs(w.player.x)-1.47)*.582,0,1)
    const sign=w.player.x< -3.016?1:-1
    const nearPlatform=run?.side===-1?1-smoothstep(run.away,.15,.85):0
    v.target[0]=damp(v.target[0],(back?-1:1)*(w.player.seated?1.46-1.36*near:1.392),5.741,dt)
    v.target[1]=damp(v.target[1],1.133+.013*(run?.speed??1)*Math.sin(t*3.151),3.485,dt)
    v.yaw=damp(v.yaw,-12.1-1.16*near+4.72*(1-near)*sign,4.519,dt)
    v.pitch=damp(v.pitch,17.178-2.753*near+4.5*nearPlatform+.156*Math.sin(t*2.231),4.935,dt)
    const together=w.partners.filter(n=>n.actor.root.visible).length===3
    photo.suppressed=!together
    benchSpot.title=w.player.seated?'站起来走走':together?'坐回同伴旁边':'坐在窗边'
  })
}
