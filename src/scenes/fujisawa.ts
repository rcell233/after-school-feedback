import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {PI} from '../engine/math'
import {metal,lit,repeat} from '../engine/art'
import {parapet} from './railworks'
import {floorGuide} from './platformFixtures'
import {terminalStation} from './metropolis'
import {outdoor} from './outside'
import {hedge,tree} from './green'
import {terminalPortals} from '../city/railWiring'
import {carOffset} from '../world/network'

const cap=metal('bcb9ab'),frame=metal('5b7275'),post=metal('527570'),sea='268197'
const centre=10.48,length=45.96

/** The station and the gardens sit on the same embankment. The roadbed
 * must be higher than the water outside, even beyond the visible deck. */
function railGarden(b:Kit){
  b.box(centre,-2.197,0,length,1.764,28.14,repeat('776d69','road',27,17))
  const portals=terminalPortals(carOffset)
  for(const side of [-1,1]){
    const z=side*7.253
    b.box(centre,-.643,z,length,1.524,.416,repeat('b0a99e','concrete',19,.72))
    b.box(centre,.145,z,length,.124,.479,cap)
    b.box(centre,-.111,z-side*.221,length,.062,.035,sea)
    for(const y of [.337,.751])b.box(centre,y,z,length,.052,.06,frame)
    for(let i=0;i<30;i++){
      const x=centre+length*((i+.5)/30-.5)
      b.box(x,.476,z,.065,.625,.069,post)
      b.box(x,.217,z,.138,.11,.134,frame)
      if(i%3===0)b.box(x,-.524,z-side*.214,.487,.168,.047,'66636b')
    }
    // A short cable trough and concrete bases beneath every catenary mast.
    b.box(centre,-1.108,side*6.298,length,.502,.438,repeat('948e8c','concrete',24,.472))
    for(const portal of portals){
      const u=side===1?portal.right:portal.left
      b.box(portal.x,-1.226,u,.694,.437,.649,'777273')
    }
    // The bank toward the sea ends at the footway of the coastal highway.
    // Only the one inland is deep enough for a lawn.
    const lawn=side<0?1.583:6.569
    b.box(centre,-.668,side*(7.47+lawn*.5),length,1.422,lawn,repeat('81865a','grass',14,lawn*.304))
    for(let i=0;i<10;i++){
      const x=-10.098+i*4.566
      hedge(b,x,.044,side*(side<0?8.139:8.209),4.577,.592+.073*(i%4),i%3===2,488+i,side<0?.957:1.247)
      const place=x+(i%2?.951:-.67)
      tree(b,place,.039,side*(side<0?8.293:11.27+.312*(i%4)),3.729+(i%3)*.568,8838+i+(side>0?11:0),i%2,side<0?.734:.967)
    }
  }
}

// A single enamel stop marker faces each half of the platform. Both posts
// land on the concrete parapet. The sky stays open above the pines.
function nameplate(b:Kit,x:number){
  const z=-7.253
  for(const s of [-1,1]){
    b.box(x+s*1.493,1.273,z,.106,2.211,.116,post)
    b.box(x+s*1.493,.303,z,.189,.213,.17,frame)
    b.box(x+s*1.493,2.277,z,.082,.069,.755,frame)
  }
  b.box(x,2.271,z+.289,3.964,.132,.338,post)
  b.box(x,2.199,z+.393,3.524,.039,.072,lit('fff2d3',1.621))
  b.box(x,1.648,z+.097,3.788,1.107,.164,frame,.036)
  b.box(x,1.648,z+.195,3.673,1.011,.046,'f2f2dc')
  b.label(x+.118,1.913,z+.224,2.156,.324,'片瀬江ノ島','222a38','',.141)
  b.label(x+.122,1.64,z+.224,1.974,.117,'Katase-Enoshima','484551','',.132)
  b.label(x-1.436,1.811,z+.226,.491,.41,'OE 16','fff8db','00779e',.234)
  b.box(x,1.403,z+.221,3.671,.166,.022,sea)
  b.label(x+1.182,1.234,z+.224,1.077,.123,'鵠沼海岸 →','343947','',.169)
}

export function oe16(w:World){
  terminalStation(w,'oe16','站名牌上的下一站是鹄沼海岸。向左穿过龙宫楼门，过桥再走地下道。直走去江之岛，左转去沙滩。','4393a4')
  const b=w.kit
  outdoor(w,{center:[0,1.84,0],span:36.18,focus:1.31,falloff:1.092,blur:1.28,fog:[25.41,52.376]})
  railGarden(b)
  // Face the live aisle. The overhead exit header is edge-on to the
  // default view and vanishes off screen at the far pair of doors.
  for(const x of [-7.885,-1.924,7.98])floorGuide(b,x,.014,.833,'← 改札 ・ 江の島','227067',2.633)
  for(const x of [-6.415,6.415])nameplate(b,x)
  for(const x of [-9.73,0,9.74])w.light.lamp([x,3.112,-1.573],'ffe7bd',1.516,5.68)
  for(const j of [-1,1])parapet(b,12.337,.021,j*2.461,6.852,0,0,true)
  parapet(b,12.373,.009,2.457,4.919,0,PI/2,true)
}
