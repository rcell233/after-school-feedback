import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {PI,half,lerp,rng,type V2} from '../engine/math'
import {lit,metal,paint,repeat} from '../engine/art'
import {ahead} from '../engine/packet'
import {reflect} from '../engine/water'
import {apartments} from '../scenes/city'
import {foliage,hedge} from '../scenes/green'
import {woodBench} from '../scenes/recreation'
import {gongenBounds,hall,hillEnds,hillside,wallTop} from './gongenSite'
import {allotment,crown,ease,guard,house,lane,masonry,pad,steps,terrain} from './outskirts'
import type {Rect} from './blueprint'
import {boatSpit,canalLeft,canalRight,gradeTop,seaY} from './hakkei'
import {works} from './vehicles'

/** What lies around the walkable part of Hakkei. Every road, railway and
 * bank goes on to somewhere, and every hill has a foot. */
export const roadNorth=-82.667,roadSouth=124.6
const banksEnd=130.4,bridgeEnd=-99.31,westOfRoad=-69.55,eastOfRoad=-58.95
const pierEnd=boatSpit[2][1],concrete='b7ada1',rust=metal('9c5a43'),steel=metal('6f8f8d',.33),granite=paint('b8b0a5','concrete',.12)
const wave=(x:number,z:number)=>.61*Math.sin(x*.223+z*.151)+.53*Math.cos(x*.096-z*.18)
const lawn=(b:Kit,xs:readonly number[],rows:number,reach:(x:number)=>V2,level:(x:number,z:number)=>number,c='7f9f62')=>
  terrain(b,xs,rows,reach,level,c,'grass',3.13)

/** Route 16 leaves over the narrows on a low bridge. It is under repair,
 * which is why the barrier stands here and the traffic turns round. */
const mid=(roadNorth+bridgeEnd)*.5,axle=(westOfRoad+eastOfRoad)*.5
const deck=(z:number)=>{const t=(roadNorth-z)/(roadNorth-bridgeEnd);return lerp(-.083,.537,t)+.413*Math.sin(PI*t)}
function setoBridge(b:Kit){
  const n=14,L=(roadNorth-bridgeEnd)/n
  for(let i=0;i<n;i++){
    const z=roadNorth-(i+.5)*L,y=deck(z),tilt=Math.atan2(deck(z-L*.5)-deck(z+L*.5),L),len=Math.hypot(L,deck(z-L*.5)-deck(z+L*.5))+.012
    b.at(axle,y,z,[tilt,0,0],()=>{
      b.box(0,-.171,0,14.67,.317,len,repeat(concrete,'concrete',5.1,.42))
      b.flat(0,0,0,10.56,len,repeat('aea5b5','road',10.56/2.53,len/2.53,.155))
      for(const s of [-1,1]){
        b.box(s*6.317,.047,0,1.953,.121,len,repeat('c9beb1','paver',.93,.57,.1))
        b.box(s*5.297,.053,0,.137,.171,len,repeat('cbbfae','concrete',.1,.5))
        b.box(s*7.283,-.107,0,.197,.587,len,repeat('c7bdb0','concrete',.1,.5,.1))
        b.flat(s*4.919,.011,0,.089,len,'eee7ce')
        for(const [h,k] of [[1.037,.087],[.713,.047],[.407,.047]])b.box(s*7.257,h,0,k,k,len,steel)
        b.box(s*7.257,.573,len*.5-.03,.081,.943,.071,steel)
        if(i%2)b.flat(s*2.259,.011,0,.081,len*.91,'eee7ce')
        b.flat(s*.216,.012,0,.109,len,'e3a847')
      }
      for(const u of [-5.713,-2.857,0,2.857,5.713])b.box(u,-.457,0,.337,.283,len,rust)
    })
  }
  for(const t of [.337,.667]){
    const z=lerp(roadNorth,bridgeEnd,t),top=deck(z)-.587
    b.box(axle,(top+seaY-1.31)*.5,z,13.317,top-seaY+1.31,.713,repeat('a89f95','concrete',5,.7,.12),.04)
    b.box(axle,top-.07,z,13.813,.163,.997,granite)
    b.box(axle,seaY+.023,z,13.413,.117,.803,'7c8377')
  }
  // Four stone posts carry the name of the bridge.
  for(const s of [-1,1])for(const [z,k] of [[roadNorth-.21,0],[bridgeEnd+.21,1]] as const){
    const x=axle+s*7.283,y=deck(z)
    b.box(x,y+.613,z,.557,1.557,.557,repeat('b3aa9d','sandstone',.4,.8),.021)
    b.box(x,y+1.427,z,.673,.107,.673,granite)
    b.oval(x,y+1.683,z,.317,.397,.317,lit('ffe9c1',-1.913))
    b.cyl(x,y+1.897,z,.071,.057,'5b5f63',8)
    b.label(x,y+.873,z+(k?-.283:.283),.413,.757,(s<0)===!k?'瀬戸橋':'せとばし','f4e6c2','4c5354',.11,k?PI:0)
  }
  // The repair itself: an open strip of the surface, cones and a stack of
  // new slabs. The far side is closed in the same way.
  b.at(axle-2.713,deck(mid)+.013,mid,0,()=>{
    b.box(0,.007,0,2.913,.017,4.317,repeat('75696d','sand',1.4,2.1,.02))
    for(const s of [-1,1])b.box(s*1.471,.043,0,.077,.087,4.413,'c8a06c')
    b.box(5.617,.153,.413,1.713,.277,1.257,repeat('bcb2a4','concrete',.7,.5))
    b.box(5.553,.363,.457,1.613,.137,1.193,repeat('c9bfb0','concrete',.7,.5))
    b.box(5.617,.473,.413,1.813,.047,1.387,paint('3f7fb1','cloth',.12))
  })
  for(const [u,v] of [[-4.417,2.63],[-1.013,2.63],[-1.013,-.11],[-1.013,-2.79],[-4.417,-2.79],[1.913,1.547],[1.913,-.813]]){
    const x=axle+u,z=mid+v,y=deck(z)
    b.box(x,y+.031,z,.383,.057,.383,'44434f')
    b.cyl(x,y+.363,z,.143,.647,paint('e8632f','plain',.246),9,.031)
    b.cyl(x,y+.413,z,.091,.097,'fff5e0',9,.071)
  }
  b.at(axle+2.837,deck(-84.61)+.007,-84.61,.113,()=>{
    for(const s of [-1,1]){
      b.rod([s*.657,.02,-.31],[s*.613,1.537,.02],.027,steel,6)
      b.rod([s*.657,.02,.37],[s*.613,1.537,.02],.027,steel,6)
    }
    b.box(0,1.057,.061,1.513,1.117,.047,'fdf6e2',.013)
    b.box(0,1.473,.087,1.443,.227,.013,'e0812d')
    b.label(0,1.473,.097,1.317,.193,'橋梁補修工事','fff8e6','',.2)
    b.label(0,1.107,.089,1.307,.293,'瀬戸橋 通行止め','2f3a4a','',.04)
    b.label(0,.753,.089,1.253,.177,'ご迷惑をおかけします','4b5563','',.04)
  })
}
/** The opposite bank. The quay with the flats is part of the shoreline
 * and keeps its line, the land goes on behind it and on both sides. */
const northShore=(x:number)=>x<-45.44?-96.262:x<45.44?-108.47:-97.13-34*ease((x-45.44)/127)
const northRise=(x:number,z:number)=>{
  const d=northShore(x)-z,road=.21+.79*ease((Math.abs(x-axle)-6.1)/17)
  return .541+ease((d-13)/71)*(8.4+4.6*Math.sin(x*.041+1.17)+wave(x*.4,z*.4)*1.7)*road
}
function northBank(b:Kit){
  const xs=[-100.42,-95,-90,-85,-80,-75,-71.53,axle,-56.97,-52,-45.45]
  terrain(b,xs,22,x=>[-199,northShore(x)],northRise,'87a066','grass',3.13)
  terrain(b,[-45.43,...steps(-39,39,13),45.43],20,x=>[-199,northShore(x)],northRise,'87a066','grass',3.13)
  terrain(b,[45.45,...steps(52,196,18)],20,x=>[-199,northShore(x)],northRise,'87a066','grass',3.13)
  // Quay wall and its walk on both sides of the abutment, then a bank of
  // stones where the bay opens.
  for(const [l,r] of [[-100.42,-71.61],[-56.89,-45.47]]){
    const d=r-l,x=(l+r)*.5
    b.box(x,-.523,-96.311,d,2.087,.213,repeat('afab9d','concrete',d/2.3,.94,.1))
    b.box(x,.537,-96.391,d,.127,.417,'e9ded2')
    pad(b,[l,r,-99.27,-96.59],.557,'cdbda8','pavement')
    lane(b,[l,r,-103.43,-99.31],()=>.503)
    guard(b,[l+.1,-96.57],[r-.1,-96.57],1.013,()=>.557)
  }
  b.box(axle,-.493,-98.917,14.613,2.113,.871,repeat('a89f95','concrete',5.3,.8,.12))
  for(const s of [-1,1])b.box(axle+s*7.327,-.493,-97.713,.213,2.113,3.113,repeat('a89f95','concrete',1.1,.8,.12))
  terrain(b,steps(45.45,196,26),[0,1],x=>[northShore(x)-.02,northShore(x)+3.37],(x,z)=>z<northShore(x)?.547:-2.19,'9b958a','sandstone',2.7)
  // The road leaves between the houses.
  const up=(x:number,z:number)=>northRise(axle,z)+.043
  terrain(b,[westOfRoad,axle,eastOfRoad],steps(0,1,24),()=>[-199,bridgeEnd+.03],up,'aea5b5','road',2.53)
  for(const s of [-1,1]){
    terrain(b,[axle+s*6.37-.91,axle+s*6.37+.91],steps(0,1,24),()=>[-199,bridgeEnd+.03],(x,z)=>up(x,z)+.071,'c3b8ab','pavement',2.3)
    for(let i=0;i<23;i++){
      const z=bridgeEnd-(i+.5)*4.33,y=up(0,z)
      b.box(axle+s*5.31,y+.039,z,.147,.121,4.34,'cbbfae')
      if(i%2)b.flat(axle+s*2.259,y+.013,z,.081,2.65,'eee7ce')
      b.flat(axle+s*.216,y+.013,z,.109,4.34,'e3a847')
    }
  }
  for(const [i,[x,w,floors]] of [[-94.03,8.41,2],[-83.77,6.73,3],[-76.29,5.11,2],[-51.13,6.71,3]].entries())
    b.at(0,.541,-104.313,0,()=>apartments(b,x,-.4,w,floors,63+i*7,0,['dcd6c8','cfc6bc','d8cbb6','c9cfd0'][i],i%2===1))
  const rand=rng(4127)
  for(const x of [-98.9,-88.63,-79.93,-73.31,-55.67,-47.01])crown(b,x,.541,-104.9-rand(),3.7+rand()*1.9,Math.floor(rand()*9),rand())
  for(let row=0;row<5;row++)for(let i=0;i<30;i++){
    const x=-96+i*8.93+rand()*1.3,z=northShore(x)-(x<-45.44?19.7:x<45.44?5.9:6.3)-row*10.3-rand()*1.1
    if(Math.abs(x-axle)<10.9||rand()<.12)continue
    house(b,x,northRise(x,z),z,5.417+rand()*1.9,3.4+rand()*2.7,5.1+rand()*1.4,rand()*.09-.045,Math.floor(rand()*997))
  }
  for(let i=0;i<210;i++){
    const x=-99+rand()*285,z=-159-rand()*38
    if(Math.abs(x-axle)<8.4)continue
    crown(b,x,northRise(x,z),z,4.1+rand()*5.7,i,rand()*.6-.3)
  }
}

/** The far side of the canal. Lock, quay and pier now belong to the same
 * shore, with a lane along the water and the first houses of the next
 * quarter behind it. */
const eastShore=(x:number)=>14.63+1.7*ease((x-60)/70)+7*ease((x-96)/80)
const eastRise=(x:number,z:number)=>-.031+ease((z-49)/79)*(1.3+(9.6+wave(x*.5,z*.4)*1.9)*ease((x-51)/29))
function eastBank(b:Kit){
  terrain(b,[canalRight+.02,48.7,51.93,55,59,64,70,77,...steps(86,200,11)],30,x=>[eastShore(x),banksEnd],eastRise,'86a166','grass',3.13)
  // Quay wall and coping towards the bay and along the canal.
  for(let i=0;i<24;i++){
    const x=lerp(canalRight,196,i/24),u=lerp(canalRight,196,(i+1)/24),z=eastShore(x),v=eastShore(u)
    masonry(b,[x,z],[u,v],()=>.021,-2.21,'8f8a83')
  }
  masonry(b,[canalRight,banksEnd],[canalRight,14.63],t=>eastRise(canalRight,lerp(banksEnd,14.63,t))+.052,-2.21,'8f8a83')
  const walk=(x:number,z:number)=>eastRise(canalRight,z)+.012
  terrain(b,[canalRight+.15,48.77],30,()=>[17.93,banksEnd],walk,'c7bba9','pavement',2.3)
  terrain(b,[canalRight+.15,49,52,56,60,64,70,77,86,95],[0,1],x=>[eastShore(x)+.15,eastShore(x)+3.37],()=>-.007,'c7bba9','pavement',2.3)
  lane(b,[48.93,52.61,18.07,121],(x,z)=>eastRise(48,z)-.031)
  lane(b,[52.71,96,18.93,22.57],(x,z)=>-.047)
  guard(b,[canalRight+.23,18.97],[canalRight+.23,121],.937,(x,z)=>eastRise(canalRight,z))
  guard(b,[49.03,14.9],[53.03,14.9],.937)
  guard(b,[55.77,14.9],[95.4,16.12],.937)
  // The pier hangs on this bank by a narrow jetty behind a locked gate.
  const pierX=boatSpit[2][0]
  b.box(pierX-1.13,-.531,(pierEnd+14.7)*.5,2.257,1.047,14.7-pierEnd,repeat('a39a90','concrete',1.1,3.7,.12))
  b.flat(pierX-1.13,.001,(pierEnd+14.7)*.5,2.257,14.7-pierEnd,repeat('bdb1a2','concrete',1,3.6,.1))
  for(const s of [-1,1])guard(b,[pierX-1.13+s*1.03,pierEnd+.41],[pierX-1.13+s*1.03,14.6],.937)
  b.at(pierX-1.13,0,13.97,0,()=>{
    for(const s of [-1,1])b.box(s*1.013,.883,0,.087,1.767,.087,steel)
    for(const h of [.171,.913,1.671])b.box(0,h,0,2.013,.051,.047,steel)
    b.face(0,.913,.003,1.957,1.497,repeat('8ba3a0','wire',7.7,5.9,.2))
    b.box(0,1.217,.041,.913,.427,.027,'f7efdb')
    b.label(0,1.217,.057,.857,.357,'関係者以外 立入禁止','b7402f','',.05)
  })
  // Fishermen keep their gear at the corner by the lock.
  b.at(58.717,0,26.913,0,()=>{
    b.base(0,-.1,0,6.413,2.913,4.717,repeat('8d7d6f','siding',2.4,1.1))
    b.shape(0,2.813,0,[[-2.359,0],[2.359,0],[0,1.013]],6.393,paint('8d7d6f','siding'),0,[0,half,0])
    for(const s of [-1,1])b.box(0,3.343,s*1.287,6.817,.107,2.877,repeat('6e8893','siding',2.6,1.1),0,[s*.406,0,0])
    b.box(-.813,1.117,-2.387,3.417,2.317,.063,'5f554f')
    for(let i=0;i<4;i++)b.box(-2.103+i*.861,1.117,-2.427,.797,2.237,.041,repeat('9fa9a3','siding',.4,1))
    b.box(1.913,2.337,-2.413,1.913,.557,.071,'f3e7cb')
    b.label(1.913,2.337,-2.453,1.797,.447,'釣　船','2f5575','',.07,PI)
  })
  for(const [x,z,c] of [[54.113,25.117,'4f86a3'],[54.213,26.413,'d28a45'],[54.017,28.317,'e2dccb']] as const){
    b.box(x,.287,z,.913,.573,.713,paint(c,'plain',.13),.03)
    b.box(x,.593,z,.957,.047,.757,'dcd4c3')
  }
  for(const x of [57.91,66.71,75.3,84.1]){
    const z=eastShore(x)+.61
    b.cyl(x,.213,z,.107,.427,'4c5d69',9,.081)
    b.cyl(x,1.917,z,.047,3.757,metal('5c717c',.36),8,.035)
    b.oval(x,3.903,z,.363,.357,.363,lit('fff1c9',-2.1),10)
    b.cyl(x,4.103,z,.183,.057,'4c5d69',10,.087)
  }
  for(const x of [61.713,71.013,79.7])woodBench(b,x,0,eastShore(x)+1.417,PI,1.847,'58757a')
  for(const [x,z] of [[49.613,15.713],[53.417,16.013],[68.9,16.3]])b.cyl(x,.227,z,.143,.457,'5d5a5f',9,.171)
  const rand=rng(2963)
  for(let row=0;row<9;row++)for(let i=0;i<9;i++){
    const x=57.313+i*9.27+rand()*.9,z=27.413+row*10.17+rand()*.7
    if(row===0&&i===0||rand()<.1)continue
    house(b,x,eastRise(x,z),z,5.713+rand()*1.6,3.2+rand()*2.6,5.017+rand()*1.3,row%3===1?half:rand()*.07-.035,Math.floor(rand()*997))
    if(rand()<.5)crown(b,x-4.63,eastRise(x-4.63,z),z+rand()*2-1,2.9+rand()*1.9,i+row,rand())
  }
  for(let i=0;i<190;i++){
    const x=54+rand()*143,z=(x<142?117:34+(200-x)*.6)+rand()*13+(x<142?0:rand()*78)
    if(z>129)continue
    crown(b,x,eastRise(x,z),z,4+rand()*5.6,i,rand()*.6-.3)
  }
}

/** South of the ridge path: kitchen gardens behind the hedge, a lane, and
 * then the roofs climbing the hill. Nothing on the camera side is tall
 * enough to come between the lens and the path. */
const x0=-56.528,laneZ:V2=[48.21,51.43]
const climb=(x:number,z:number)=>gradeTop-.021+ease((z-52.3)/77)*(3.2+(10.4+wave(x*.4,z*.4)*1.9)*Math.min(ease((x-x0)/21),ease((canalLeft-x)/16)))
const western=(x:number,z:number)=>-.023+ease((z-46)/82)*(1.1+(8.9+wave(x*.4,z*.4)*1.7)*Math.min(ease((x+100.4)/11),ease((westOfRoad-x)/8.7)))
const sideLanes=[-41.17,-14.23,13.37]
function hillTown(b:Kit){
  lawn(b,[x0,-54.7,-52,-48,-44,...steps(-40,28,17),31,33.4,35.6,canalLeft],36,()=>[38.51,banksEnd],climb)
  masonry(b,[x0,banksEnd],[x0,38.55],t=>climb(x0,lerp(banksEnd,38.55,t))+.063,-.31)
  masonry(b,[canalLeft,38.55],[canalLeft,banksEnd],t=>climb(canalLeft,lerp(38.55,banksEnd,t))+.063,-2.21)
  guard(b,[x0+.02,38.71],[x0+.02,121],.913,(x,z)=>climb(x0,z)+.09)
  guard(b,[canalLeft-.02,38.71],[canalLeft-.02,121],.913,(x,z)=>climb(canalLeft,z)+.09)
  lane(b,[x0+1.71,33.21,...laneZ],climb)
  lane(b,[33.41,36.57,41.6,121],climb)
  for(const x of sideLanes)lane(b,[x-1.61,x+1.61,laneZ[1]+.13,119],climb)
  // Beds between the hedge and the lane, with a path every few plots.
  const plots=[-53.9,-46.3,-38.4,-30.7,-22.9,-15.3,-7.4,.4,8.3,16.1,23.9,31.7]
  for(let i=0;i<plots.length-1;i++){
    const l=plots[i]+.43,r=plots[i+1]-.43,y=climb((l+r)*.5,45)
    if(i%5===3){
      // A mandarin grove takes the place of a bed here and there.
      for(let j=0;j<3;j++)crown(b,l+1.1+j*2.3,y,43.7+(j%2)*1.9,2.13+(j*7%3)*.23,j,j*.4,true)
      b.flat((l+r)*.5,y+.014,44.6,r-l,4.9,repeat('97a864','grass',2.3,1.6))
    }else allotment(b,[l,r,42.27,47.13],y,211+i*3)
    b.flat(plots[i],y+.011,44.7,.713,5.37,repeat('b9a588','sand',.3,2.4,.04))
  }
  for(const [x,yaw] of [[-31.7,0],[9.13,0]]){
    b.at(x+1.6,climb(x,45),45.917,yaw,()=>{
      b.base(0,0,0,1.813,1.717,1.313,repeat('8b7a68','siding',.7,.8))
      b.box(0,1.797,0,2.113,.093,1.657,'66727a',0,[.113,0,0])
      b.box(-.31,.787,-.667,.713,1.413,.031,'6d5f52')
      b.cyl(1.313,.417,.12,.287,.833,paint('3f7fa0','plain',.2),10,.303)
      b.ao(0,.006,0,3.4,2.1,.5,true)
    })
  }
  const rand=rng(7411)
  for(let row=0;row<7;row++)for(let i=0;i<10;i++){
    const x=-50.917+i*8.87+rand()*.7,z=56.317+row*9.77+rand()*.6
    if(sideLanes.some(q=>Math.abs(x-q)<5)||x>29.3||rand()<.07)continue
    const w=5.7+rand()*1.3
    house(b,x,climb(x,z),z,w,row===0?5.187:3.2+rand()*2.7,4.9+rand()*1.1,rand()*.05-.025,Math.floor(rand()*997))
    // Garden walls and hedges towards the lane.
    if(row===0){
      b.box(x-.6,climb(x,51.9)+.443,51.913,w*.71,.887,.147,repeat('b9ada0','concrete',w/3,.4,.08))
      hedge(b,x+w*.43,climb(x,52)+.02,52.013,w*.31,1.013,i%3===0,311+i,.613)
    }
    if(rand()<.62)crown(b,x+4.43,climb(x+4.43,z+1.3),z+1.3,2.7+rand()*2.1,i+row,rand())
  }
  for(let i=0;i<150;i++){
    const x=x0+3+rand()*(canalLeft-x0-8),z=119+rand()*11
    crown(b,x,climb(x,z),z,4.1+rand()*5.3,i,rand()*.6-.3)
  }
  // Between the railway and the national road.
  lawn(b,[-100.42,-98,-95,...steps(-92,-76,5),-73,-71,westOfRoad],34,()=>[22.63,banksEnd],western)
  lane(b,[-99.7,westOfRoad-.12,33.07,36.31],western)
  lane(b,[-86.41,-83.23,36.41,119],western)
  for(let row=0;row<8;row++)for(const [i,x] of [-94.93,-77.41].entries()){
    const z=42.713+row*9.87+rand()*.7,w=6.7+rand()*1.5
    house(b,x+rand()*.6,western(x,z),z,w,row===0?4.987:3.1+rand()*2.7,5.1+rand()*1.1,rand()*.05-.025,Math.floor(rand()*997))
    if(row===0)b.box(x,western(x,37)+.413,36.957,w*1.07,.827,.147,repeat('b9ada0','concrete',w/2.4,.4,.08))
    for(const u of [-5.1,5.7])if(rand()<.6)crown(b,x+u*(i?1:.8),western(x+u,z),z+1,2.9+rand()*2.1,row+i,rand())
  }
  for(let i=0;i<46;i++){const x=-99+rand()*28,z=119+rand()*11;crown(b,x,western(x,z),z,4.1+rand()*5,i,rand())}
  // The verge of the national road and its footway.
  const verge=()=>-.021
  lawn(b,[eastOfRoad+.03,x0-.13],2,()=>[22.63,banksEnd],verge)
  pad(b,[eastOfRoad+.07,-57.27,32.6,banksEnd],-.013,'c3b8ab','pavement')
}

/** West of the four tracks. The park hill belongs to its own place; this
 * is the flat land on either side of it, up to the next range. */
function westPlain(b:Kit){
  const xs=[-196,-187,-179,-172,-166,-160,-155,-151,-147,-143,-139,-135,-131.6,-128.93]
  for(const [n,s] of [[-147.5,hillEnds[0]],[hillEnds[1],119.5]])lawn(b,xs,Math.round((s-n)/4.3),()=>[n,s],hillside,'8aa367')
  const rand=rng(9137)
  lane(b,[-139.61,-135.83,7.3,117],hillside)
  lane(b,[-158.31,-155.17,7.3,117],hillside)
  lane(b,[-155.07,-139.71,7.3,10.7],hillside)
  for(let row=0;row<10;row++)for(const x of [-144.6,-151.2,-162.6,-169.7,-178.1]){
    const z=16.913+row*9.97+rand()*.9
    if(rand()<.1)continue
    house(b,x,hillside(x,z),z,5.7+rand()*1.4,3.2+rand()*2.7,4.6+rand()*.7,x%2<-1?half:-half,Math.floor(rand()*997))
    if(rand()<.5)crown(b,x+1.2,hillside(x+1.2,z+4.9),z+4.9,2.7+rand()*1.7,row,rand())
  }
  for(let i=0;i<150;i++){
    const north=i%5<2,x=-193+rand()*(i%3?22:61),z=north?-147+rand()*42:6+rand()*112
    if(!north&&x>-183)continue
    crown(b,x,hillside(x,z),z,4.3+rand()*4.9,i,rand()*.6-.3)
  }
}
/** The embankment of the railway along the narrows, with the arch that
 * lets the stream through. */
function railwayQuay(b:Kit){
  masonry(b,[-100.51,-147.5],[-100.51,-43.47],()=>.063,-2.21,'8b8179')
  b.at(-100.37,0,0,half,()=>{
    for(let i=0;i<41;i++){
      const u=44.7+i*2.5
      b.box(u,.713,0,.069,1.217,.069,steel)
      b.face(u+1.25,.743,.003,2.43,1.013,repeat('8ba3a0','wire',9.6,4,.2))
      b.box(u+1.25,1.287,0,2.5,.047,.047,steel)
    }
    for(const u of [82.13,86.31]){
      b.disc(u,-.417,.043,1.317,.113,'5b5550',22)
      b.ring(u,-.417,.103,1.357,.147,granite,[0,0,0],22)
    }
  })
}
/** Seen from the plaza and the bridges the park is a wooded hill with a
 * thatched roof. It is drawn in full only from nearby. */
export const parkWoods:readonly [x:number,z:number,h:number,tone:number][]=(()=>{
  const rand=rng(5471),list:[number,number,number,number][]=[]
  for(let i=0;i<190;i++){
    const x=-192+rand()*60,z=-102+rand()*(i%3?46:103)
    // Keep the garden, the hall and the bank below the lawn open.
    if(x>-147.5&&z>-48.6||x>-131.4&&z>-66||x>-166.4&&z>-62&&z<-8||z>-15&&x>-157)continue
    list.push([x,z,4.4+rand()*4.7,i])
  }
  return list
})()
export function parkGround(b:Kit){
  const xs=[-196,-187,-179,-172,-166,-161,-157,-153.6,-151,-148.7,-146.4,-145,-144,-142,-139,-136,-133.4,-132.4,-131,-129.7,-128.34]
  const zs=[...steps(hillEnds[0],-62,16),...steps(-60,-24,18),-22,-20.4,-18.9,-17,-16.8,-15.4,...steps(-14,hillEnds[1],10)]
  const [n,s]=hillEnds
  terrain(b,xs,zs.map(z=>(z-n)/(s-n)),()=>[n,s],hillside,'83a46c','grass',2.67)
  // The top course lies just below the sand of the court. At both ends it
  // follows the ground down to the level of the plain.
  masonry(b,[-128.196,hillEnds[1]],[-128.196,hillEnds[0]],t=>Math.min(6.121,wallTop(lerp(hillEnds[1],hillEnds[0],t))+.067),-.99,'80756a',.328)
  for(const [x,z,h,i] of parkWoods)crown(b,x,hillside(x,z),z,h,i,(i%7)*.13-.4,i%3===0)
  // Clipped azaleas in loose groups hold the south bank. They stay below
  // the lawn, so the view from the pergola over the tracks is free.
  const rand=rng(3119)
  for(let i=0;i<44;i++){
    const u=-131.3-rand()*52,v=-12.7+rand()*15.1
    for(let j=0;j<3+i%4;j++){
      const x=u+(rand()-.5)*3.3,z=v+(rand()-.5)*2.1,h=.713+rand()*.487,y=hillside(x,z)
      if(x>-129.7)continue
      b.oval(x,y+h*.31,z,h*1.71,h*.93,h*1.53,paint(i%3?'5f8a4a':'6d9651','grass'),7)
      b.face(x,y+h*.53,z+.03,h*2.03,h*1.11,foliage(i%4===1?4:j%3,i%2?'cfe59f':'b7d58d',.017),rand()*.8-.4,0,-.31)
      b.face(x,y+h*.67,z,h*1.93,h*1.63,foliage((j+1)%3,'c3dd96',.017),rand()*3,0,-1.31)
    }
  }
}
function parkFromAfar(w:World){
  w.scenery.push({area:gongenBounds,detail:'gongen',node:w.moving(b=>b.noCast(()=>{
    parkGround(b)
    b.flat(-136,6.257,-30,15.7,27,repeat('e2cfa8','sand',7,12))
    const [l,r,n,s]=hall,x=(l+r)*.5,z=(n+s)*.5
    b.base(x,6.24,z,r-l-.6,2.913,s-n-.6,repeat('d9cbb0','stucco',3,1))
    b.shape(x,8.94,z,[[-5.41,0],[5.41,0],[1.17,4.13],[-1.17,4.13]],8.113,repeat('9d8160','shingle',.41,.41),0,[0,half,0])
    b.box(x,13.11,z,8.413,.297,1.013,'6f5b45')
    const rand=rng(61)
    for(let i=0;i<34;i++){
      const x=i<22?-148.3-rand()*15:-146+rand()*13,z=i<22?-61+rand()*50:-49.4-rand()*10
      crown(b,x,hillside(x,z),z,4.3+rand()*4,i,rand()*.6-.3)
    }
  }))})
}

export function outskirts(w:World){
  // Each piece leaves the picture on its own when the lens turns away.
  const piece=(area:Rect,mirror:boolean,draw:(b:Kit)=>void)=>{
    const node=w.moving(b=>b.noCast(()=>{if(!ahead())draw(b)}))
    if(mirror)reflect(node)
    w.scenery.push({node,area})
  }
  piece([-72,-56,bridgeEnd,roadNorth],true,b=>{setoBridge(b);works(b,axle,bridgeEnd+.61,PI)})
  piece([-101,196,-199,-96],true,northBank)
  piece([-102,-100,-147.5,-43],true,railwayQuay)
  piece([canalRight,196,pierEnd,banksEnd],true,eastBank)
  piece([-101,canalLeft+.3,22,banksEnd],false,hillTown)
  piece([-196,-128,-147.5,119.5],false,westPlain)
  parkFromAfar(w)
}
