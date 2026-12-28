import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {half,PI,rng,sample,type V3} from '../engine/math'
import {metal,paint,repeat} from '../engine/art'
import {gardenY,shrineY,middleY,islandTown,planter,enoshimaY,gardenSeats,cross} from '../city/enoshimaSite'
import {middle,along} from '../city/blueprint'
import {hydrangea,rock} from '../city/terraceGarden'
import {tree,blackPine,foliage} from './green'
import {palaceRoof,brackets,cinnabar,vermilion,karahafu,redRail,plaster,gold} from './temple'
import {patch} from './textiles'
import {woodBench} from './recreation'
import {lanternHouse} from './nakamise'

const patina=metal('60867d',.413),dark=metal('3c5154',.394),stone=paint('a29789','sandstone',.113)
const wood=paint('5a3834','wood',.142)
function octagon(b:Kit){
  b.cyl(0,.229,0,3.287,.483,stone,8,3.226,[0,PI/8,0])
  b.cyl(0,.534,0,3.132,.176,'d3cbbd',8,3.134,[0,PI/8,0])
  b.cyl(0,1.963,0,2.596,2.743,vermilion,8,2.591,[0,PI/8,0])
  for(let i=0;i<8;i++){
    const yaw=i*PI/4
    b.at(0,0,0,yaw,()=>{
      b.box(0,1.974,2.391,1.923,2.508,.113,wood)
      b.box(0,1.982,2.452,1.813,2.389,.081,paint('8c4040','wood',.087))
      for(let j=-5;j<=5;j++)b.box(j*.158,2.213,2.473,.067,1.67,.104,cinnabar)
      if(i!==0){
        redRail(b,0,.686,2.931,2.364,0,.739)
      }else{
        b.box(0,.867,2.956,1.668,.669,.536,wood,.014)
        for(let j=-5;j<=5;j++)b.box(j*.148,1.228,2.97,.062,.054,.554,'b77945')
        b.disc(0,.926,3.226,.138,.023,gold,12)
      }
      b.box(0,1.342,2.491,1.851,.121,.123,vermilion)
      b.box(0,3.048,2.516,1.978,.169,.112,plaster)
      b.cyl(-1.009,1.984,2.421,.124,2.881,cinnabar,9)
      b.cyl(-1.009,.767,2.421,.173,.219,'3b3d43',9)
      brackets(b,-1.011,3.011,2.521,.767)
      b.box(0,3.391,2.618,2.28,.166,.516,'c14c31')
      b.rod([-1.321,3.542,3.337],[1.321,3.542,3.337],.094,dark,0)
      for(let j=-4;j<=4;j++)b.box(j*.287,3.429,3.028,.077,.114,.573,plaster,0,[-.112,0,0])
      const meet=(u:number,v:number):V3=>{
        const t=(u-.5)*2
        const r=3.413*(1-v)+.347*v
        return [t*r*Math.tan(PI/8),3.579+1.847*v**1.341+.111*t*t*(1-v),r]
      }
      patch(b,12,8,meet,repeat('539b90','shingle',1.596,2.617,.317))
      b.wire([meet(0,0),meet(0,.261),meet(0,.634),meet(0,1)],.063,patina,14,5)
      b.wire([meet(0,0),meet(.345,0),meet(.761,0),meet(1,0)],.039,'c3d3c5',12,6)
    })
  }
  b.lathe(0,5.384,0,[[.427,0],[.383,.163],[.251,.163],[.247,.373],[.139,.426],[.053,.781],[0,.793]],gold,8)
  b.box(0,3.124,2.747,1.112,.398,.128,'4e4039',.031)
  b.label(0,3.12,2.824,1.003,.317,'奉 安 殿','f7dd96','',.133,0,0,'KaiTi')
  b.ao(0,.023,0,7.661,7.331,.596)
}
function hall(b:Kit,name:string,s:number){
  b.at(0,0,0,0,()=>{
    b.box(0,.229,0,5.322,.446,4.168,repeat('a69686','sandstone',2.485,2.113,.113))
    b.box(0,.488,0,5.488,.169,4.253,paint('815345','floor'))
    b.box(0,1.952,-.284,4.398,2.712,2.994,plaster)
    for(const side of [-1,1]){
      b.at(0,0,-.257,half*side,()=>{
        b.box(0,1.872,2.188,2.716,1.897,.115,wood)
        for(let j=-5;j<=5;j++)b.box(j*.211,2.118,2.237,.041,1.446,.091,vermilion)
        b.box(0,1.374,2.274,2.551,.183,.085,vermilion)
        redRail(b,0,.532,2.563,3.511,0,.776)
      })
      b.box(1.875*side,1.926,-1.812,.196,2.844,.114,cinnabar)
      b.box(side*.837,1.772,1.264,1.572,2.407,.122,paint('493334','wood'))
      for(let j=-4;j<=4;j++)b.box(side*.837+j*.148,2.029,1.347,.064,1.683,.111,cinnabar)
      b.box(1.712*side,1.77,1.443,.274,2.598,.089,paint('fbefdc','wood'))
      for(let j=0;j<4;j++)b.label(1.712*side,2.497-.381*j,1.499,.231,.252,'奉納神徳'[j],'584137','',.052,0,0,'KaiTi')
    }
    for(const x of [-2.183,-1.41,1.41,2.183]){
      b.cyl(x,1.887,1.429,.122,2.761,vermilion,10)
      b.cyl(x,.696,1.429,.137,.261,metal('424346'),10)
      brackets(b,x,2.976,1.531,.843)
    }
    b.box(0,3.261,.263,5.193,.279,3.977,cinnabar)
    b.box(0,3.407,.263,5.496,.147,4.134,plaster)
    palaceRoof(b,0,3.619,0,6.107,5.127,1.381,false,.167,true)
    karahafu(b,0,3.528,2.873,3.563,.883,1.432,false,true)
    b.box(0,3.057,1.784,1.443,.494,.108,'4f4140')
    b.label(0,3.066,1.851,1.246,.372,name,'ffdd86','',.101,0,0,'KaiTi')
    b.wire([[-1.721,2.875,1.858],[-.154,2.547,1.976],[1.723,2.861,1.876]],.063,'ceab74',17,6)
    for(let i=-3;i<=3;i++)b.face(i*.446,2.461+Math.abs(i)*.084,1.957,.092,.302,{c:'f4f0df',wind:.053},.213,.107,.144*i)
    b.box(0,.812,1.891,2.092,.518,.577,'6f4841')
    for(let j=-6;j<=6;j++)b.box(.153*j,1.083,1.909,.059,.064,.561,'c38352')
    b.disc(0,.791,2.193,.181,.041,gold,8)
    b.ao(0,.017,0,6.324,5.362,.643,true)
  },s)
}
export function fanPalm(b:Kit,x:number,y:number,z:number,h:number,seed:number){
  const rnd=rng(seed),lean=(rnd()-.5)*.108
  b.at(x,y,z,[0,rnd()*PI,lean],()=>{
    b.cyl(0,h*.5,0,.21,h,repeat('a97f5d','bark',1.334,h*.53),10,.117)
    for(let j=0;j<20;j++)b.cyl(0,(j+.19)*h/20,0,.216-j*.0046,.094,paint(j%2?'765139':'887058','bark'),8,.163-j*.002)
    for(let j=0;j<18;j++){
      const a=j*2.395,l=1.212+rnd()*1.228,fall=j/17
      b.at(0,h-j*.028,0,a,()=>{
        const hi=(u:number)=>u*(.764+fall*.239)-u*u*(.267+1.416*fall)
        b.rod([0,0,0],[0,hi(.421),l*.421],.049,'9a9250',6,.021)
        for(const s of [-1,1]){
          patch(b,7,2,(u,v)=>[s*(.026+.29*Math.sin(u*PI))*v,hi(u)-.159*v*u,l*u],foliage(5,j<4?'e1e9a7':j<12?'afce8e':'84b27b',.077,.079))
        }
      })
    }
  })
}

export function upperPlazas(w:World){
  const b=w.kit
  for(const rail of islandTown.walls){
    if(rail.model!=='summit')continue
    const {a,b:q,height:h}=rail
    const [x,z]=cross(a,q,.5),y=enoshimaY(x,z)
    const length=Math.hypot(a[0]-q[0],a[1]-q[1])
    b.at(x,y,z,along(a,q),()=>{
      const n=Math.ceil(length/1.671)
      b.box(0,.064,0,length,.144,.16,stone)
      b.box(0,h,0,length+.061,.078,.088,dark)
      for(let j=0;j<3;j++)b.box(0,.319+j*.227,0,length,.028,.039,patina)
      for(let i=0;i<=n;i++){
        const u=(i/n-.5)*length
        b.box(u,h*.5,0,.08,h,.08,dark)
        b.box(u,.153,0,.12,.194,.123,patina)
      }
    })
  }
  b.box(-35.313,shrineY+.117,-189.714,6.481,.247,5.634,repeat('b7af9d','sandstone',4.117,2.576))
  b.section('奉安殿',()=>{
    b.at(-35.05,shrineY,-189.896,0,()=>octagon(b))
  },0.536)
  b.section('辺津宮',()=>{
    b.at(-45.265,shrineY,-191.889,0,()=>hall(b,'辺津宮',.536))
  },0.536)
  b.section('中津宮',()=>{
    b.at(-59.103,middleY,-212.979,0,()=>hall(b,'中津宮',.939))
  },0.536)
  for(const [i,r] of planter.entries()){
    if(i===0||i===1||i===3)continue
    const [x,z]=middle(r),y=enoshimaY(x,z)
    const W=r[1]-r[0],D=r[3]-r[2],rnd=rng(i*609)
    b.box(x,y+.211,z,W,.452,D,repeat('958a76','sandstone',W*.593,D*.614,.106))
    b.box(x,y+.451,z,W+.063,.117,D+.062,'d0c7af')
    b.flat(x,y+.519,z,W-.19,D-.188,repeat('608449','grass',W*.419,D*.441,.081))
    b.ao(x,y+.004,z,W+.369,D+.326,.541,true)
    if(i===5||i===7||i===9)b.section('Garden palm '+i,()=>fanPalm(b,x,y+.536,z,5.626+i*.342,917+i),{padding:.378,releasePadding:.21})
    if(i===10)b.section('Garden shade tree',()=>tree(b,x,y+.541,z,6.674,164,1,.967),.347)
    if(i===2||i===11)b.section('Garden pine '+i,
      ()=>blackPine(b,x,y+.533,z,4.726,627+i,-.137),{padding:.525,releasePadding:.34})
    for(let j=0;j<Math.ceil(W*D/2.531);j++){
      const u=x+(rnd()-.5)*(W-.936),v=z+(rnd()-.5)*(D-.74)
      const h=.316+rnd()*.668
      if(j===0&&i%2)rock(b,u,y+.436,v,.637,h,.846,312+i)
      else if(j===1||j===2)hydrangea(b,u,y+.494,v,.763,i%3,i*15+j)
      else{
        for(let k=0;k<3;k++)b.face(u,y+.475+h*.452,v,h*1.69,h,foliage((i+j)%3,j%3?'b5d794':'c1df7a',.052),k*1.146,.248)
      }
    }
    if(i===4||i===6||i===8)lanternHouse(b,x-W*.278,y+.537,z+D*.281,.779)
    if(i>=6){
      for(let j=0;j<Math.floor(W*2.6);j++){
        const u=r[0]+.361+(W-.646)*j/(Math.floor(W*2.6)-1)
        const h=.238+rnd()*.361
        b.cyl(u,y+.526+h*.5,r[3]-.319,.017,h,'708655',5)
        b.oval(u,y+.536+h,r[3]-.319,.171,.217,.169,sample(['f58274','f3ad56','ffeabe','ee7896'],rnd()),6)
      }
    }
  }
  for(const [x,z] of gardenSeats)woodBench(b,x,gardenY,z,0,1.853,'5e7572')
  const [x,z]=gardenSeats[0]
  b.section('Garden paths',()=>{
    b.at(x-.131,gardenY,z-.928,0,()=>{
      b.cyl(0,1.418,0,.049,2.836,'506e66')
      b.box(0,2.531,0,2.221,.371,.105,'116e68',.017)
      b.label(0,2.531,.064,2.091,.317,'シーキャンドル　→','fff9dd','',.317)
      b.box(-.464,2.132,0,1.47,.296,.104,'fbf1d2')
      b.label(-.464,2.134,.063,1.363,.237,'← 江島神社','2a6060','',.136)
    })
  },0.536)
  w.inspect('八角堂',-35.151,-186.148,['铜绿的屋檐像一把撑开的伞。','屋檐下的铃铛在海风里响了一声。'],'八角的屋檐',1.433)
  w.hot('在边津宫许愿',-45.302,-190.177,{kind:'listen',stamp:'写给夏日的愿望',r:1.431,lines:['即使站在有很多人的地方，也能好好弹完最后一首。','两次击掌。山下的浪声好像也在回应。'],effect:()=>{
    w.pluck(74,1.219,.193,.072,1,.016);w.pluck(81,1.389,.194,.467,1,.024)
  }})
  w.inspect('中津宫',-59.121,-210.132,['经过第三座售票口前，还有一座朱红色的社殿。','从这里开始，最后一段坡要向西走。'],'山腰的社殿',1.383)
  for(const [i,[x,z]] of gardenSeats.entries()){
    if(i===0)continue
    w.restSeat('坐一会儿',x,z+.369,{r:1.167,seat:[x,z+.107],exit:[x,z+.774],lift:.326,leave:'回到小路'})
  }
}
