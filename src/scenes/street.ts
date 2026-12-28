import {cycleBays,cycleZ,lobbyEdge,matineeSeat,rallyLamps} from '../city/theatreWalk'
import {counter} from '../city/visits'
import type { World } from '../world/world'
import { lit,metal,paint,repeat,shelf,sticker } from '../engine/art'
import { PI,half } from '../engine/math'
import { outdoor,sunShaft } from './outside'
import { pane,spout } from './architecture'
import { vending,laneLamp } from './sidewalk'
import { capsuleToys } from './shops'
import { passer } from './extras'
import {landmark,streetFoot} from '../city/landmarkShell'
import {backlot} from './backlot'

const iron=metal('505962',.372),gold=metal('c79558',.525)

/** North entrance, EP01. The gold spiral, bookshop landing and round
 * drum face the old theatre street. The loading side meets the viaduct. */
function theatre(w:World){
  const b=w.kit
  b.at(0,0,3.11,PI,()=>{
    streetFoot(w,b,1.8,-.084,22.731,3.411,.031)
    b.at(1.8,0,0,0,()=>backlot(b,22.8,11.89,11.943,'ece1d3',7813,0,2.875))
    b.box(.201,2.226,-2.79,12.343,4.364,.153,'453e4a')
    for(const s of [-1,1]){
      const a=s<0?-7.818:9.609,width=s<0?3.569:7.181
      b.box(a,1.485,-1.489,width,5.546,2.997,repeat('b99a79','brick',width*.771,3.616))
      b.box(a,4.737,-.101,width,2.032,.247,repeat('efe1d4','stucco',width*.39,1.26))
      b.box(a,6.214,-.152,width,.251,.472,iron)
      b.box(a,7.596,-.016,width,.931,.112,repeat('c0b8ac','blinds',width*.484,.736))
      const n=s<0?1:3
      for(let j=0;j<n;j++){
        const x=a+((j+.5)/n-.5)*width
        b.box(x,1.858,.081,1.421,2.038,.171,metal('776151'))
        b.face(x,1.851,.176,1.333,1.928,sticker(4+j+(s>0?6:0),.141))
        b.box(x,3.167,.079,.131,.138,.218,iron)
        b.box(x,3.162,.241,.878,.113,.258,iron)
        b.box(x,3.086,.261,.764,.028,.148,lit('ffe1ac',-1.989))
        pane(b,x,9.536,.031,1.676,2.161,3,'878585',s>0?.375:.211,false)
      }
      const px=a+s*(width*.5-.452)
      spout(b,px,.175,11.85)
      b.at(a,0,.017,0,()=>{
        b.box(0,.078,-.143,width,.134,.736,repeat('a98968','brick',3.58,.442))
        for(const j of [-1,1])b.box(width*.086*j,3.313,.053,width*.417,.063,.102,iron)
      })
      // Separate the upper bills on the narrow west pier. The three
      // overlapping coplanar sheets used to shimmer as the camera moved.
      const bills=s<0?2:3
      for(let k=0;k<bills;k++){
        const x=a+(k-(bills-1)/2)*1.43
        b.box(x,4.828,.051,1.247,1.518,.073,metal('907768'))
        b.face(x,4.828,.096,1.169,1.44,sticker(8+k+(s>0?3:0)))
        b.box(x,5.611,.111,1.266,.081,.231,iron)
      }
    }
    b.at(.251,0,-3.507,0,()=>{
      b.box(0,4.972,2.602,12.176,2.547,1.791,repeat('efe3d0','mosaic',4.687,1.466))
      b.box(0,8.983,1.978,12.177,5.85,2.774,repeat('ebded2','stucco',3.962,3.128))
      for(let i=0;i<5;i++)for(let j=0;j<2;j++){
        const x=-4.716+i*2.319
        pane(b,x,7.659+j*2.729,3.368,1.967,1.741,3,'8b8885',.279+i*.063,false)
      }
      b.box(0,6.286,3.406,12.333,.157,.423,'b39d86')
      b.box(0,9.073,3.393,12.263,.091,.291,'b7afa8')
      b.box(-.383,2.208,.857,10.83,3.958,.651,paint('4c404a','steel'))
      b.box(-.462,5.353,2.43,11.365,2.318,2.173,repeat('f3ead9','stucco',4,1.1))
      b.box(-.462,5.322,3.521,11.365,.035,.022,'bdad9f')
      b.cyl(5.524,3.309,1.113,1.336,6.659,paint('ddd6c8','stucco'),28)
      for(let h of [1.646,3.563,4.321,6.473])b.ring(5.524,h,1.113,1.35,.022,'9c9292',[half,0,0],32)
      b.disc(-2.208,5.71,3.56,.374,.106,gold,24)
      b.disc(-2.109,5.813,3.626,.257,.052,'f4e7d5',16)
      b.label(-.17,5.699,3.573,3.261,.672,'本丸劇場','955525','',.167,0,0,'serif',59)
      // The outer lip is visible from street level as well as the elevated
      // walking view. Recess the lamps into the actual underside of the slab.
      b.box(-.462,3.687,3.458,11.365,.092,.156,metal('8b705c'))
      b.box(-.462,3.734,3.506,11.365,.024,.073,gold)
      b.box(-.483,3.288,3.302,6.487,.718,.319,iron)
      b.box(-.483,3.286,3.47,6.366,.653,.028,'2c3967')
      b.label(-.483,3.292,3.492,5.489,.536,'Palace / Vanguard','fff6c5','',1.082,0,0,'Impact')
      for(const x of [-4.66,-1.924,.668,3.699]){
        b.cyl(x,3.673,2.481,.178,.066,iron,12)
        b.cyl(x,3.631,2.481,.129,.025,lit('fff2c3',-2.894),12)
      }
      for(let i=0;i<3;i++){
        b.face(-3.766+i*3.439,1.687,1.209,3.324,2.654,shelf(i===1?1:0,.788))
        b.box(-5.403+i*3.431,1.943,1.429,.184,3.719,.423,iron)
      }
      for(let i=0;i<3;i++){
        b.box(-.617,.067+i*.147,2.23-.166*i,11.131,.147,2.44-.325*i,repeat('cf9b65','ceramic',5.862,1.827))
        b.box(-.617,.114+i*.147,3.453-.331*i,11.133,.049,.035,'e8bd8a')
      }
      capsuleToys(b,-4.195,.452,2.022,0,5,3)
      capsuleToys(b,-2.292,.452,2.052,0,2,3)
      capsuleToys(b,1.85,.443,2.119,0,3,3)
      b.at(-.182,.481,1.961,0,()=>{
        b.box(0,.534,0,1.916,1.063,.84,'9c683f')
        for(let i=0;i<4;i++){
          const x=(i-1.5)*.438
          b.face(x,1.193,.163,.388,.552,sticker(i+6),0,0,-.31)
          b.face(x,.653,.422,.381,.554,sticker(i+1))
        }
        b.label(0,.298,.431,1.719,.184,'新   入   荷','fff3c1','bd4548')
      })
      const bay=b.point(0,3.514,2.281)
      const l=w.light.lamp(bay,'ffdd8b',2.482,5.431)
      w.tune(()=>l.dim(1.297+1.733*w.look.lights))
    })
  })
  vending(w,-3.787,.441,4.242,PI,'ece8df',48,'KIRIN')
  const upper=w.light.lamp([-.04,5.647,1.163],'ffe9bd',2.312,6.017).aim(-.142,4.627,3.811,33)
  w.tune(()=>upper.dim(.161+1.512*w.look.lights))
}
function forecourt(w:World){
  const b=w.kit
  for(const [i,x] of rallyLamps.entries()){
    const [u,v]=w.frame.local(x,lobbyEdge)
    laneLamp(w,u,v,i===0?-1:1,true,7.187)
  }
  const [u,v]=w.frame.local(...matineeSeat)
  w.restSeat('坐在剧场对面',u,v+.263,{r:1.236,stamp:'开演以前',
    seat:[u,v+.074],exit:[u,v+.884],lift:.077})
  // The raised back wheel stops and the optional parked bicycles use
  // the same centres. The open slot only has a short front cradle.
  for(const [i,x] of cycleBays.entries()){
    const [a,d]=w.frame.local(x,cycleZ)
    b.at(a,0,d,0,()=>{
      const steel=metal('819196',.641)
      b.box(0,.037,-.806,.272,.074,.056,iron)
      for(const s of [-1,1]){
        const x=s*.083
        b.box(x,.033,-.556,.047,.064,.503,steel)
        b.line([[x,.052,-.373],[x,.354,-.681],[x,.354,-.785],[x,.055,-.785]],.018,steel,6)
        b.box(x,.364,-.743,.044,.031,.092,'dfa945')
      }
      b.box(0,.094,-.805,.244,.102,.052,steel)
      b.label(0,.096,-.776,.181,.084,'0'+(3-i),'303444','ffdba3',.044)
      b.ao(0,.013,-.563,.512,.756,.41,true)
    })
  }
}
export function street(w:World){
  w.entry={x:.147,z:-.184,dir:0}
  counter(w,22405)
  w.inspect('翻开唱机旁的试听单',...w.frame.local(-4.389,15.202),[
    '试听单上写着「来店的客人请在背面留一句话」。','翻过来，只有一行字。','「贝斯的声音还可以再大一点。」'
  ],'唱片背面的字',1.194)
  // Camera is on the north side, facing the round bay of the theatre.
  w.camera([.097,2.641,.832],15.734,19.246,175.816,{fov:26.554,followX:.838,followZ:.859,xMin:-11.261,xMax:8.786,zMin:-3.514,zMax:3.378})
  outdoor(w,{center:[0,2.677,.031],span:38.453,focus:2.347,falloff:1.14,blur:1.281,fog:[25.157,48.811]})
  // From the station plaza and from the gate of the arcade its roof would be
  // right below the lens.
  landmark(w,w.kit,'honmaru',[[-1.8,9.055,22.8,11.89,-.51,12.316]],()=>theatre(w),undefined,undefined,[[-.4,12.6,-14.5,9.8],[12.6,46,-14.5,-.5]])
  forecourt(w)
  sunShaft(w,[-4.842,8.273,-4.021],[1.925,.029,2.612],1.821,.092)
  w.friend(2,-1.926,.392,1,['要不把这几张旧唱片都带回去。','……午饭？楼下那棵草看着挺嫩的。'])
  w.friend(1,-.622,1.672,1,['沿着剧场往东，串炸店和小剧场中间那条小巷。','绿色的花坛后面有楼梯，走过头可就到茶泽通了。'])
  w.friend(3,1.878,.302,6,['这边的光正好！大家稍微靠近一点。','一里同学，脸要从琴包后面露出来哦。'])
  passer(w,7,[[-8.413,-1.116,.618,2],[-.17,-.995],[10.992,-1.066,3.291,6],[-1.169,-.848]],.972,.966)
  passer(w,11,[[11.172,1.519,.287,6],[4.591,1.893],[-6.011,2.243,2.373,1],[-5.271,1.742],[3.943,1.53]],1.16)
  w.hot('扭一次转蛋',3.613,2.921,{kind:'inspect',lines:['把手弹了回来。透明的小球里，是一只背着吉他的企鹅。'],stamp:'企鹅吊坠',r:1.347,effect:()=>w.playNote(86,.356)})
  w.inspect('本丸剧场',.639,2.855,['楼下的架子挤满了玩具、杂志和唱片。','从大门出来往右走，能看见挂着白底招牌的小巷。'],'本丸剧场',1.499)
  w.hot('喝杯果汁',-3.822,2.943,{kind:'rest',lines:['先喝一口再出发吧。空罐投入回收箱时，响了一声很轻的 C。'],r:1.554,effect:()=>w.playNote(72,.386)})
  w.inspect('剧场的海报',-9.31,2.79,['一叠传单从海报箱里探出头来。','上面的演出已经结束，连传单也被夕阳晒褪了色。'],'下北泽剧场街',1.436)
}
