import {landmark} from '../city/landmarkShell'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {PI,half} from '../engine/math'
import {lit,metal,paint,repeat,type Paint} from '../engine/art'
import {bronzeGate,gateGardens,islandBlocks,outerApproach,quayY,streetY,enoshimaY} from '../city/enoshimaSite'
import {store} from './shops'
import {passer} from './extras'
import {hedge} from './green'
const bronze=metal('698b7a',.341),bronzeDark=metal('436859',.469),brass=metal('dfa954',.529)
const steel=metal('969ca3',.464),stone=paint('968f87','sandstone',.122)

/** Blue-green copper is deliberately distinct from the vermilion shrine
 * torii higher up the shopping street. The pair of lanterns stands ahead of
 * it on the quay and provides a familiar silhouette on the way back. */
import {fishingDistrict} from './enoshimaEast'

function seido(w:World){
  const b=w.kit,y=quayY-streetY,x=bronzeGate.x+40,z=bronzeGate.z+163.4
  const lampZ=bronzeGate.lanternZ+163.4
  for(const [i,[l,r,n,s]] of gateGardens.entries()){
    const span=s-n
    b.at((l+r)/2+40,y,(s+n)/2+163.4,half,()=>{
      b.ao(0,.003,0,span+.426,.969,.527,true)
      b.box(0,.168,0,span,.351,r-l,repeat('9b8985','sandstone',span/2,.29))
      b.box(0,.341,0,span+.018,.064,r-l+.015,stone)
      b.box(0,.376,0,span-.099,.021,r-l-.126,'584037')
      hedge(b,0,.377,0,span-.094,i%2?.657:.457,true,144+i,r-l-.052)
    })
  }
  for(const s of [-1,1]){
    b.at(x,y,z,0,()=>{
      const u=bronzeGate.pier*s
      b.rod([u,.276,0],[s*2.547,6.258,0],.327,bronze,18,.231)
      b.lathe(u,0,0,[[.467,-.034],[.467,.217],[.428,.281],[.372,.319],[.368,.412],[.333,.464]],stone,14)
      b.lathe(u,.387,0,[[.357,0],[.357,.161],[.374,.19],[.367,.283],[.339,.294],[.328,.621]],bronzeDark,14)
      for(const h of [.608,1.01,2.143,3.874,5.227,5.922]){
        const t=h/6.258
        b.cyl(u-.346*t*s,h,0,.341-.077*t,.043,bronzeDark,16)
      }
      b.cyl(s*2.573,5.988,0,.387,.16,bronzeDark,16)
      b.cyl(s*2.569,6.086,0,.453,.108,brass,16)
      b.box(s*2.47,5.192,0,.468,.091,.411,bronzeDark,.021,[0,0,s*.061])
      b.ao(u,.004,0,1.911,1.297,.714)
    })
    b.at(x+s*bronzeGate.pier,y,lampZ,0,()=>{
      b.box(0,.218,0,.433,.446,.428,stone,.031)
      b.lathe(0,.415,0,[[.196,0],[.183,.171],[.113,.204],[.102,1.619],[.214,1.721],[.202,1.842]],bronze,9)
      b.box(0,2.276,0,.534,.071,.536,bronzeDark)
      b.box(0,2.512,0,.42,.397,.424,lit('ffe8ac',-2.379))
      for(const a of [-1,1])for(const c of [-1,1])b.box(.206*a,2.522,.206*c,.03,.44,.03,bronze)
      b.cyl(0,2.811,0,.423,.219,bronzeDark,4,.118,[0,PI/4,0])
      b.cyl(0,2.984,0,.086,.227,bronze,6,.008)
    })
    const lamp=w.light.lamp([x+s*bronzeGate.pier,y+2.582,lampZ-.107],'ffe9bb',2.166,5.362)
    w.tune(()=>lamp.dim(.163+4.749*w.look.lights))
  }
  // Walking under the lintel is not a reason to cut it when the
  // player is looking back toward the quay.
  b.section('青銅鳥居 · 笠木',()=>b.at(x,y,z,0,()=>{
    b.box(0,4.942,0,7.728,.292,.342,bronze,.023)
    b.box(0,5.543,0,.557,.991,.36,bronzeDark)
    b.shape(0,6.145,0,[[-4.231,.228],[-2.364,.003],[0,-.073],[2.364,.003],[4.231,.228],[4.447,.582],[2.493,.343],[.013,.269],[-2.493,.343],[-4.447,.582]],.806,bronze,.039)
    b.shape(0,6.469,0,[[-4.339,.211],[-2.364,-.003],[0,-.088],[2.364,-.003],[4.339,.211],[4.612,.476],[2.436,.231],[0,.138],[-2.436,.231],[-4.612,.476]],1.079,bronzeDark,.034)
    b.box(0,5.616,.304,.867,1.179,.163,brass,.024)
    b.box(0,5.614,.392,.736,1.073,.084,bronzeDark)
    for(let j=0;j<5;j++)b.label(0,6-j*.194,.442,.218,.217,'江島大明神'[j],'ffda87','',.217,0,0,'KaiTi')
  }),{overhead:true,hold:.32})
  w.inspect('青铜鸟居',x+bronzeGate.plaque[0],z+bronzeGate.plaque[1],['从桥上往山里看，先看见铜绿，后看见朱红。','抬起头，匾上写着「江島大明神」。'],'参道的铜绿',1.344)
}
const wingRise=(d:number)=>Math.min(1.137,d*.247)
/** Two pitches of slate over a block that stands behind its own front.
 * The ridge follows the street, like those of the shops before it. */
function gable(b:Kit,w:number,d:number,y:number,rise:number,wall:Paint){
  const run=d*.5+.217,k=Math.atan2(rise,run),slate=repeat('6b6466','shingle',w*.47,run*.73,.109)
  b.shape(0,y,-d*.5,[[-d*.5,0],[d*.5,0],[0,rise-.053]],w-.013,wall,0,[0,half,0])
  for(const s of [-1,1]){
    b.box(0,y+rise*.5+.029,-d*.5+s*run*.5,w+.187,.113,Math.hypot(run,rise)+.047,slate,0,[s*k,0,0])
    b.box(0,y+.019,-d*.5+s*(run-.011),w+.197,.089,.077,'8b7f78')
  }
  b.box(0,y+rise+.073,-d*.5,w+.211,.127,.207,'5b5a62')
}
/** A whole block behind the counter, with a service door and tiled eave.
 * The lower plinth absorbs the rise of the shopping street. */
function wing(b:Kit,w:number,d:number,h:number,seed:number){
  const col=['d7cdc0','d2c7b7','d6d8cf','c6b596'][seed%4]
  const tile=repeat(col,'stucco',w*.361,d*.331,.147)
  b.box(0,1.899,-d*.5,w,3.941,d,tile)
  b.box(0,h*.392+.426,-d*.5,w-.119,h*.891,d-.047,tile)
  b.box(0,.412,-d*.5,w+.016,.931,d+.028,repeat('837970','concrete',w*.471,d*.373))
  gable(b,w,d,h-.043,wingRise(d),paint(col,'stucco'))
  b.at(0,0,-d-.012,PI,()=>{
    b.box(-w*.244,1.087,0,1.132,2.134,.085,'716c70')
    b.box(-w*.244,1.082,.074,.949,2.021,.072,repeat('a5a3a1','steel',1,2))
    b.box(-w*.244,1.641,.112,.661,.494,.025,paint('656978','glass',.429))
    b.box(-w*.244+.316,1.014,.137,.037,.183,.052,steel)
    b.box(-w*.244,2.316,.121,1.392,.094,.551,'837875')
    b.cyl(-w*.411,1.851,.097,.056,3.713,steel,8)
    b.box(w*.171,1.799,.031,1.799,.911,.118,steel)
    b.face(w*.171,1.812,.096,1.675,.806,paint('556c84','glass',.432,.114))
    for(const j of [-1,0,1])b.box(w*.171+j*.516,1.805,.101,.024,.886,.029,'716f72')
    b.box(w*.211,.612,.025,.984,.626,.137,steel,.026)
    b.disc(w*.18,.621,.103,.258,.024,'4a5563')
    for(let j=-4;j<=4;j++)b.box(w*.18,.613+j*.046,.131,.492,.014,.018,'eef2e9')
  })
  for(const s of [-1,1])for(let j=0;j<Math.floor(d/1.912);j++){
    b.at(s*(w*.5-.021),0,-.878-j*1.887,s*half,()=>{
      b.box(0,2.122,0,.886,.984,.114,steel)
      b.face(0,2.132,.063,.797,.881,paint('4e6576','glass',.288,-.368))
      b.box(0,2.619,.054,1.066,.117,.317,'756f6d')
      b.box(0,2.128,.067,.027,.92,.03,steel)
    })
  }
}

export function openingStreet(w:World){
  const b=w.kit
  seido(w)
  fishingDistrict(w)
  for(const [i,[[l,r,n,s],title,accent]] of islandBlocks.entries()){
    const east=i<2,d=r-l-.692,width=s-n,sign=east?1:-1
    const x=(east?r:l)+40,z=(n+s)/2+163.4
    const y=enoshimaY(x-40,z-163.4)-streetY
    b.at(x-sign*.692,y,z,sign*half,()=>{
      b.box(0,-.459,-d/2,width,1.014,d,repeat('958677','sandstone',4,2))
      landmark(w,b,title,[[0,-d/2,width-.036,d,0,7.624]],()=>{
      b.at(0,.044,0,0,()=>store(b,width-.073,{
        title,style:[8,4,7,10][i],accent,trim:'573d39',wall:i%2?'e8dfca':'e2c69c',shade:accent,
        symbol:['江ノ島細工','生しらす','夫婦饅頭','湘南銘菓'][i],seed:[189,254,633,516][i],storeys:1,logotype:'KaiTi',pitched:true
      }))
      b.at(0,.008,-4.301,0,()=>wing(b,width-.038,d-4.301,4.814+i*.241,238+i))
      },.834,.315)
      b.box(0,.023,.037,width-.041,.161,.141,'76685b')
      b.box(0,.019,.114,width-.1,.039,.032,'e5c89b')
      b.box(0,-.168,.048,width,.396,.089,'8e8178')
      b.ao(0,.005,.089,width+.147,.788,.382,true)
    })
    w.inspect(title+'的招牌',x+sign*.842,z,i===0?['小小的贝壳上画着灯塔。','把它和远处真的灯塔摆在一条线上，咔嚓。']:i===1?['银鱼在米饭上铺成一座白色的小山。']:i===2?['一对现蒸的馒头，一白一褐。','掰开以后，热气挡住了相机镜头。']:['蓝底白字的纸盒上，印着湘南海岸。'],undefined,1.112)
  }
  for(const [i,[l,r,n,s]] of outerApproach.entries()){
    const east=i%2===0,front=east?r:l,d=r-l,width=s-n
    b.at(front+40,0,(n+s)/2+163.4,east?half:-half,()=>{
      const depth=Math.max(.47,d-4.103)
      b.at(0,0,-d+depth,0,()=>landmark(w,b,'仲見世裏 '+i,[[0,-depth/2,width-.017,depth,0,(i%3===0?4.377:5.828)+wingRise(depth)+.147]],
        ()=>wing(b,width-.017,depth,i%3===0?4.377:5.828,611+i),.782,.193))
    })
  }
  passer(w,7,[[-.931,24.437,1.137,3],[-.148,16.894],[1.128,12.118,3.311,1],[.271,18.573],[-.379,30.941],[-1.112,39.144,1.917,0]],1.052)
  // Wait on the promenade, then cross between the ends of the two
  // bronze lanterns. Never wait in the middle of the port road.
  passer(w,12,[[-2.642,43.49,3.411,4],[-2.531,37.136],[-2.119,30.617,1.477,4],
    [-1.318,20.528],[.742,15.362,2.156,6],[-.174,29.188],[-.561,37.051],[-.56,43.502]],1.138)
}
