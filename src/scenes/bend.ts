import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {half,PI} from '../engine/math'
import {lit,metal,paint,repeat,shelf,sticker} from '../engine/art'
import {outdoor} from './outside'
import {theatreSigns} from '../city/shimoSites'
import {smallTheatre,rakuenDoor} from '../city/shimoPorts'
import {landmark,streetFoot} from '../city/landmarkShell'
import {backlot,serviceFace,parapetRoof} from './backlot'
import {pane,spout} from './architecture'
import {lantern,sunshade} from './shops'
import {pot} from './green'

const hard=metal('645d60',.489),steel=metal('adb0af',.61),oak=paint('946140','wood',.142)
const ink='312331'
function crates(b:Kit,x:number,y:number,z:number,yaw:number,n:number){
  b.at(x,y,z,yaw,()=>{
    for(let j=0;j<n;j++)b.at(0,.317*j,0,j%2?.033:-.064,()=>{
      const c=paint(j%2?'a6343e':'cf9a39','cloth',.173)
      b.box(0,.136,0,.621,.272,.424,c,.019)
      for(let s of [-1,1]){
        for(let i=-3;i<=3;i++)b.box(i*.093,.16,s*.217,.027,.241,.014,c)
        b.box(0,.239,s*.225,.211,.069,.011,'432f39',.011)
        b.label(0,.099,s*.233,.442,.119,j%2?'サイダー':'北沢 牛乳','f4e3b4','',.131,s===1?0:PI,0,'sans-serif',24)
      }
      b.box(0,.284,0,.646,.051,.461,c,.01)
      b.flat(0,.312,0,.56,.37,paint('664037','speaker'))
      if(j===n-1)for(let i=0;i<6;i++){
        const x=(i%3-1)*.159,z= i>2?.095:-.096
        b.cyl(x,.334,z,.058,.063,metal('4a6053'),9,.029)
        b.cyl(x,.396,z,.026,.084,'467f65',8)
        b.cyl(x,.441,z,.031,.014,'e0c68a',9)
      }
    })
    b.ao(0,.008,0,1.029,.885,.735,true)
  })
}

/** Loading side of the bakery. Its public sign is visible around the corner. */

/** Both footprints follow the tile-paved lip of the stair shaft, with a
 * second masonry return at the head of the lane. The superstructure is
 * part of the street layer even when no part of the cellar is in view. */
function crown(b:Kit){
  const face=repeat('d6c7bc','mosaic',4.669,5.046,.184)
  const blue=metal('677786',.374)
  // The basement tile lining continues up to the first window sill.
  // Leave its full thickness in the shop plinth instead of building
  // the shutter return through the cheek of the stairs.
  b.base(-5.183,-.087,-3.4065,6.334,1.375,13.787,face)
  b.base(-5.083,1.288,-3.4065,6.534,8.199,13.787,face)
  b.base(1.017,-.087,-7.1065,5.666,9.574,6.387,face)
  b.at(-5.083,0,-3.4065,0,()=>parapetRoof(b,6.534,13.787,9.487,573))
  b.at(1.017,0,-7.1065,0,()=>parapetRoof(b,5.666,6.387,9.487,211))
  b.at(-8.35,0,-3.4065,-half,()=>serviceFace(b,13.787,9.487,214,true))
  b.at(-2.25,0,-10.3,PI,()=>serviceFace(b,12.2,9.487,832,false,true))
  b.at(3.85,0,-7.1065,half,()=>serviceFace(b,6.387,9.487,663,true))
  b.at(-5.083,0,3.487,0,()=>{
    b.box(-.091,1.443,.012,6.228,2.936,.071,repeat('b8a699','brick',5.67,2.73))
    b.box(.114,1.396,.076,4.281,2.73,.094,paint('81868a','blinds',.104))
    for(let u of [-1.969,2.179])b.box(u,1.46,.164,.113,2.928,.142,blue)
    b.box(.101,2.957,.069,4.561,.365,.531,blue)
    b.label(.144,1.26,.13,.849,.206,'駐車禁止','c14843','fff5e4',.15)
    spout(b,-2.772,.161,9.43)
    b.box(2.612,1.666,.132,.62,.841,.151,ink,.017)
    b.face(2.61,1.657,.21,.549,.779,sticker(12))
    for(let j=0;j<2;j++){
      for(let i=-1;i<=1;i++)pane(b,i*1.937,4.533+2.982*j,.011,1.768,1.838,3,'73727b',i===0?.288:.63,true,true)
      b.box(.021,3.28+j*3.126,0,6.491,.125,.298,steel)
    }
    b.ao(0,.023,0,6.815,1.84,.523,true)
  })
  // Frosted light court around the basement lettering. No duplicate face
  // where this return meets the left hand wall of the stairwell.
  for(const s of [0,1]){
    const length=s?7.4:5.666,span=length/4
    b.at(s?-1.816:1.017,0,s?-.213:-3.913,s?half:0,()=>{
      for(let j=0;j<4;j++){
        const x=span*(j-1.5)
        b.box(x,2.706,.011,span-.042,2.786,.106,paint('93b2b5','glass',.437,-.164))
        b.box(x+span*.5-.016,2.725,.078,.056,2.807,.083,steel)
        b.face(x,2.725,.071,span-.11,2.711,{c:'9ca7a9',tile:'wire',rep:[14,22],blend:true,glow:.261})
        pane(b,x,5.364,.011,span-.116,1.95,2,'888586',.726,false)
        b.box(x,7.853,.021,span-.079,1.947,.039,paint('aea9a1','blinds',.124))
      }
      for(const y of [1.288,4.116,6.453,8.953])b.box(0,y,.067,length,.13,.181,steel)
      b.box(0,8.946,.089,length,.048,.21,lit('d0ebe3',-.847))
    })
  }
  b.at(3.118,0,-3.883,0,()=>{
    spout(b,.437,.083,9.384)
    b.box(-.256,1.728,.118,1.016,1.763,.216,metal('5f5451'))
    b.face(-.251,1.713,.238,.913,1.65,sticker(4,.26))
  })
  const frame=metal('74544c',.448)
  b.box(3.215,2.336,.184,.089,4.671,.083,frame)
  b.at(3.262,3.894,.224,half,()=>{
    b.box(0,0,0,1.951,.842,.261,ink,.051)
    for(const sign of [-1,1]){
      b.at(0,0,sign*.136,sign>0?0:PI,()=>{
        b.face(0,0,.008,1.872,.771,lit('50303b',-.296))
        b.label(0,.082,.024,1.694,.409,'STARRY','ffd079','',.826,0,0,'Impact',48)
        b.label(0,-.236,.025,1.574,.142,'LIVE HOUSE    B1F  ↘','fff5d1','',.667)
        for(let j=0;j<13;j++)b.disc((j-6)*.141,.34,.027,.031,.018,lit('ffcb63',-2.347),7)
      })
    }
    for(let k of [-1,1])b.box(k*.671,-.656,0,.054,.574,.097,frame)
  })
  pot(b,3.226,.538,2.463,.919,'b47255',2)
}
function skewer(b:Kit){
  backlot(b,7.9,8.19,8.729,'b2a49a',182,0,.924)
  b.face(0,1.426,-.915,7.632,2.847,shelf(2,.647))
  b.box(0,2.736,-.516,7.714,.327,.94,oak)
  for(let j=0;j<8;j++){
    const x=.944*(j-3.5)
    b.box(x,1.272,-.47,.063,2.562,.13,oak)
    b.box(x+.461,.392,-.418,.903,.812,.058,paint('604239','wood'))
    b.box(x+.461,1.692,-.436,.899,1.741,.016,lit('b07047',-.231))
    for(let k=0;k<4;k++)b.box(x+.065+k*.206,1.677,-.39,.041,1.802,.072,oak)
    if(j!==4)b.label(x+.41,1.818,-.336,.27,.729,['串焼','とり','牛肉','揚物','酒','枝豆','金串','焼酎'][j],'7e312f','f5d9a8',.206)
  }
  for(let i=-2;i<=3;i++)lantern(b,-.417+i*.881,2.292,.165,i%2?'串':'揚',i%2?'dc4c33':'ebca9a',.812)
  sunshade(b,0,3.081,.163,7.851,.933,'75463d','9e4f3c',.257)
  b.box(0,3.673,0,7.868,.978,.199,'876346')
  b.label(0,3.696,.117,7.537,.821,'串 カ ツ    中 田','393034','ebe0c3',.364,0,0,'serif',66)
  for(let j=0;j<3;j++)pane(b,(j-1)*2.562,5.491,.014,2.207,1.832,3,'5c5854',j*.108+.155,false)
  b.box(0,6.737,.021,7.935,.29,.338,'7c6562')
  for(let j=0;j<4;j++)b.box(.001,7.348+.267*j,.046,7.89,.139,.13,hard)
  b.at(3.368,4.225,.48,half,()=>{
    b.box(0,0,0,1.058,3.881,.214,hard,.033)
    for(let s of [-1,1])b.at(0,0,.116*s,s>0?0:PI,()=>{
      b.box(0,0,0,.983,3.71,.032,lit('f5e6c7',-.645))
      for(let j=0;j<5;j++)b.label(0,1.369-.672*j,.027,.791,.612,'串カツ中田'[j],j>2?'322d39':'ad362d','',.272,0,0,'serif',49)
    })
  })
  crates(b,-3.345,0,-.137,.071,3)
  spout(b,-3.788,.092,8.674)
}
function playhouse(b:Kit){
  backlot(b,8.8,7.54,4.351,'d6c3b7',779,0,1.21)
  b.box(0,1.598,-1.149,8.394,3.374,.12,repeat('624960','blinds',4.473,2.761))
  for(let s of [-1,1]){
    b.box(s*.538,1.203,-.961,1.047,2.373,.105,paint('453644','steel'))
    b.box(s*.536,1.454,-.895,.861,1.308,.019,lit('643f4b',-.78))
    b.rod([s*.114,.913,-.817],[s*.114,1.45,-.817],.027,steel)
    b.box(s*2.746,1.501,-.083,2.93,3.171,.107,repeat('a77958','wood',2.778,3.339))
    for(let j=0;j<3;j++){
      b.box(s*(1.867+j*.878),1.694,.031,.843,1.306,.121,'624438')
      b.face(s*(1.867+j*.878),1.694,.094,.764,1.206,sticker(j+(s>0?4:9),.236))
      b.box(s*(1.867+j*.878),2.422,.25,.832,.047,.073,lit('ffe8be',-1.323))
    }
  }
  b.box(0,2.818,-.198,8.616,.311,.869,hard)
  // A small box office with a low fly wall. The ticket canopy, letter
  // board and warm lamp row are readable from the playbill court.
  b.box(0,3.673,.018,7.143,1.057,.279,'5c3637',.044)
  b.box(0,3.67,.174,6.964,.898,.05,lit('f7ddb0',-.403))
  b.label(0,3.688,.209,6.362,.63,'小 劇 場　 楽 園','6d3427','',.115,0,0,'serif',52)
  for(let j=-10;j<=10;j++)b.disc(.333*j,3.172,.171,.041,.049,lit('ffd888',-2.16),7)
  for(let s of [-1,1]){
    b.box(s*1.205,1.442,-.048,.057,2.753,.142,'63514c')
    b.box(s*1.206,.464,-.02,.087,.831,.15,hard)
  }
  spout(b,4.118,.073,4.33)
  b.box(0,.062,-.413,2.463,.124,1.237,repeat('bb8469','ceramic',1.836,.971))
  b.section('Rakuen projecting sign',()=>b.at(-3.743,3.083,.637,-half,()=>{
    b.box(0,0,0,1.353,2.558,.203,hard)
    for(const sign of [-1,1])b.at(0,0,sign*.112,sign>0?0:PI,()=>{
      b.face(0,0,0,1.26,2.447,lit('f3e6c7',-.623))
      for(let j=0;j<2;j++)b.label(0,.473-j*.892,.012,.934,.871,'楽園'[j],'812e28','',.147,0,0,'serif',53)
    })
  }),.513)
}
/** The same hand-lettered board follows the venue's two turns. Set it
 * on the back edge of the sidewalk, not over the player or the traffic. */
function liveSigns(w:World){
  const b=w.kit
  for(const [x,z,arrow,title] of theatreSigns){
    const [u,v]=w.frame.local(x,z)
    b.at(u,0,v,0,()=>{
      b.ao(0,.026,0,1.832,.767,.544,true)
      b.box(0,.083,0,1.108,.134,.419,hard)
      b.section('STARRY handbill '+title,()=>{
        for(const s of [-1,1])b.box(s*.516,.942,0,.066,1.784,.082,oak)
        b.box(0,1.112,.011,1.141,1.526,.122,'6b4542')
        b.box(0,1.117,.081,1.035,1.42,.034,ink)
        b.label(0,1.62,.104,.911,.267,'STARRY','fff4cf','',.793,0,.04,'Impact',41)
        b.label(0,1.127,.108,.754,.704,arrow,'ffae86','',.856)
        b.label(0,.592,.106,.841,.177,'B1F  LIVE','ffefcd','',.45)
        for(const s of [-1,1])b.box(s*.439,1.78,.112,.149,.055,.018,'efd28a')
        b.box(0,1.921,0,1.194,.102,.309,hard)
        b.box(0,1.857,.137,.936,.039,.079,lit('ffd390',1.651))
      })
    })
  }
}
export function bend(w:World){
  const b=w.kit
  w.entry={x:-17.25,z:1.13,dir:0}
  w.camera([-16.82,1.974,1.966],14.673,24.673,-9.825,{followX:.869,followZ:.842,xMin:-30.52,xMax:6.32,zMin:-14.826,zMax:12.787,fov:25.437})
  outdoor(w,{center:[-.616,1.42,1.272],span:43.171,focus:2.269,falloff:1.006,blur:1.383,fog:[25.58,57.237]})
  // The cornice overhang stops at roof level. Extending the entire
  // wall to that edge put people on the pavement inside the loft.
  b.at(-5.844,0,6.471,0,()=>landmark(w,b,'loft above the light well',[
    [-5.083,-3.4065,6.534,13.787,-.087,9.724],
    [1.017,-7.1065,5.666,6.387,-.087,9.724]
  ],()=>crown(b),.577,0,[[44.6,49.2,9.6,30]]))
  liveSigns(w)
  const [x,z]=w.frame.local(...smallTheatre)
  b.at(x,0,z,-w.frame.angle,()=>{
    b.at(2.85,0,-2.26,0,()=>landmark(w,b,'kushikatsu',[[0,-4.095,7.9,8.19,-.41,9.181]],()=>{
      streetFoot(w,b,0,-.063,7.891,.988,.014,1)
      skewer(b)
    },.699))
    b.at(3.3,0,rakuenDoor,PI,()=>landmark(w,b,'rakuen',[[0,-3.77,8.8,7.54,-.41,4.76]],()=>{
      streetFoot(w,b,0,-.061,8.788,1.297,.011)
      playhouse(b)
    },.699))
    const lampA=w.light.lamp(b.point(3.166,2.46,-1.948),'ffaf62',3.14,5.572)
    const lampB=w.light.lamp(b.point(3.989,2.431,rakuenDoor-.521),'ffdf99',2.638,5.08)
    const [u,,v]=b.point(5.171,0,rakuenDoor-.493)
    w.inspect('小剧场的节目单',u,v,['剧目排到了下个月。演员栏的旁边写着「第一次登台，请多指教」。','这行字下面，有人悄悄画了一颗星。'],'小剧场的传单',1.491)
    w.tune(()=>{lampA.dim(.87+4.981*w.look.lights);lampB.dim(.438+3.731*w.look.lights)})
  })
  const warm=w.light.lamp([-2.536,3.711,6.745],'ffc178',2.641,5.43)
  w.tune(()=>warm.dim(1.069+4.695*w.look.lights))
  w.inspect('今晚的节目单',-2.341,5.362,['黑板上的四个名字挨得很近。粉色那一行，擦掉以后又重新写过。'],'演出日程',1.642)
  w.inspect('地下一层',-1.678,8.468,['小巷还有一截。绕到花坛尽头，背向茶泽通就能看见下楼的台阶。'],'门前的灯箱',1.926)
}
