import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import type {ObjectPlan} from './blueprint'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,PI,TAU,rng,sample,type V3} from '../engine/math'
import {ahead} from '../engine/packet'
import {patch} from '../scenes/textiles'

const tar='363740',golden=metal('c8945d',.537),iron=metal('655b54',.427)
const steel=metal('a7b4b5',.542),blue=metal('496577',.272)
const ash=paint('897360','wood'),soaked=paint('5d4840','wood',.288),hemp=paint('d8b47f','cloth')
const white='fff8e5',scarlet='db4c38',indigo='29536b'

/** Nets hang between the trestles. The two edge ropes, corks and foot weights
 * all follow the exact same slack curve as the diamond weave. */
function dryingRack(b:Kit,p:ObjectPlan){
  const long=p.x>40,w=long?3.186:2.464,h=long?1.537:1.927,d=long?.375:.496
  const tone=long?'50848c':'72a49a'
  for(const s of [-1,1]){
    const x=s*w*.47
    for(const t of [-1,1]){
      b.rod([x,.028,t*d],[x,h+.138,-t*.043],.041,ash,8)
      b.rod([x,.013,t*d],[x,.183,t*(d-.044)],.053,iron,7)
      b.rod([x,h*.64,t*d*.301],[x-s*.339,h-.052,-.027],.022,ash,6)
    }
    b.rod([x,.259,-d*.848],[x,.259,d*.848],.029,soaked,6)
    for(let i=0;i<4;i++)b.cyl(x,h-.103+i*.034,0,.096,.031,hemp,8)
    b.ao(x,.002,0,.52,d*3.043,.524)
  }
  b.rod([-w*.497,h,-.016],[w*.497,h,-.016],.046,soaked,10)
  const net=(s:number,t:number):V3=>{
    const f=Math.sin(PI*s),v=Math.sin(18*s+.411)
    const hem=.193+.223*(1-f)+.047*v
    const y=(1-t)*hem+t*(h-.054-.091*f)
    return [(s-.5)*w*(.873-.092*(1-t)*f),y,.024+.053*v+.113*(1-t)*Math.sin(s*13.91)+.091*Math.sin(PI*t)]
  }
  patch(b,33,8,net,repeat(tone,'wire',w*4.7,h*4.7,.163))
  for(const j of [0,1]){
    const p0=Array.from({length:25},(_,i)=>net(i/24,j))
    b.wire(p0,.017,j?hemp:tar,28,5)
    const n=long?14:12
    for(let i=0;i<=n;i++){
      const [x,y,z]=net(i/n,j)
      if(j){
        b.oval(x,y-.009,z,.127,.098,.102,i%3===0?white:i%3===1?scarlet:'efa541',8)
        b.rod([x,y,z],[x,h+.016,-.044],.008,hemp,4)
      }else b.cyl(x,y-.023,z,.021,.069,iron,6,.027)
    }
  }
  for(const s of [0,1])b.wire([net(s,0),net(s,.481),net(s,1)],.014,hemp,8,5)
  b.ao(0,.002,0,w+.31,d*2.14,.279)
  for(const s of [-1,1]){
    const x=s*w*.381,y=h*.637
    b.oval(x,y,-.127,.146,.357,.164,s<0?white:'fb9b43',8)
    b.cyl(x,y,-.127,.077,.079,scarlet,10)
    b.wire([[x,y+.122,-.127],[x-.071,h-.234,-.117],[x,h,.003]],.012,hemp,12,4)
  }
  if(long){
    b.ring(-.908,.835,-.164,.309,.063,scarlet)
    for(let i=0;i<4;i++)b.at(-.908,.835,-.164,[0,0,half*i],()=>{
      b.cyl(.309,0,0,.065,.12,white,9)
    })
    b.wire([[-1.01,1.11,-.15],[-.92,1.513,-.015],[-.804,1.111,-.167]],.014,hemp,12,5)
  }
}

function bollard(b:Kit,p:ObjectPlan){
  const old=p.x<40
  b.cyl(0,.069,0,.329,.141,paint('9d9487','concrete'),12,.303)
  b.cyl(0,.166,0,.208,.095,iron,12,.173)
  b.cyl(0,.369,0,.117,.418,iron,12,.137)
  b.cyl(0,.581,0,.19,.089,old?iron:golden,11,.183)
  b.cyl(0,.471,0,.134,.052,old?'d8be63':'ecd994',11)
  for(let j=0;j<3;j++)b.ring(0,.311+j*.042,0,.145,.023,hemp,[half,0,0],14)
  const rope:V3[]=[]
  for(let i=0;i<=66;i++){
    const t=i/66,a=t*6.75*TAU,r=.389+.08*Math.sin(t*PI)+.023*Math.sin(4.466*a)
    rope.push([r*Math.cos(a),.031+t*.197+.009*Math.sin(a*2.07),r*Math.sin(a)])
  }
  rope.push([-.222,.279,-.134],[-.093,.333,-.164],[.069,.394,-.144])
  b.wire(rope,.033,old?hemp:paint('d79756','cloth'),99,6)
  b.wire([[.185,.342,-.046],[.286,.348,.062],[.457,.232,.241],[.489,.063,.288],[.348,.031,.367],[.162,.043,.484]],.024,hemp,14,5)
  if(old){
    b.oval(-.271,.304,.224,.234,.329,.231,'e37235',9,[0,.238,.736])
    b.rod([-.354,.413,.231],[-.406,.488,.227],.022,iron,7)
  }
  b.ao(0,.003,0,1.339,1.269,.786)
}

function shippingBox(b:Kit,p:ObjectPlan){
  const market=p.x<0,small=p.x>0&&p.x<55
  const rows=market?3:small?2:3
  const width=small?.646:market?.657:1.093,depth=small?.495:market?.962:.788
  const h=small?.237:market?.291:.322
  for(let i=0;i<rows;i++){
    const hue=market?(i%2?'b88751':'cca361'):small?(i%2?'bdd7c6':'e8e6d8'):(i%2?'d78039':'3f8ba0')
    const coat=paint(hue,market?'wood':small?'stucco':'steel',.129)
    b.at(0,i*h+.002,0,(i-1)*.054,()=>{
      b.box(0,.027,0,width,.058,depth,coat)
      for(const s of [-1,1]){
        b.box(s*(width*.5-.021),h*.482,0,.037,h*.934,depth,coat)
        b.box(0,h*.482,s*(depth*.5-.021),width,h*.934,.036,coat)
        b.box(0,h*.896,s*(depth*.5-.007),width+.034,h*.193,.052,coat)
        b.box(s*(width*.5-.009),h*.896,0,.05,h*.186,depth,coat)
        b.box(0,h*.661,s*(depth*.5+.004),width*.283,.046,.012,tar)
        b.box(s*(width*.5+.003),h*.661,0,.009,.041,depth*.267,tar)
        for(const edge of [-1,1]){
          b.box(edge*(width*.5-.034),h*.445,s*(depth*.5-.019),.067,h*.859,.063,market?ash:coat)
        }
        if(!small&&!market)b.face(0,h*.313,s*(depth*.5+.006),width*.898,h*.33,repeat('654f47','mesh',6,2))
        b.label(0,h*.315,s*(depth*.5+.012),width*.48,h*.249,market?'静岡 新茶':'平潟漁港',market?'63513f':indigo,market?'':white,.056,s>0?0:PI,0,'sans-serif',26)
      }
      if(i===rows-1){
        if(market){
          b.box(0,h-.015,0,width-.08,.039,depth-.08,ash)
          for(let j=0;j<3;j++)b.box(0,h+.008,(j-1)*depth*.289,width-.072,.026,depth*.267,coat)
          b.box(.031,h+.024,.017,.221,.008,.317,white,0,[0,.184,0])
        }else{
          b.box(0,h*.373,0,width-.082,.042,depth-.086,small?'ddd8c4':'426577')
          for(let k=0;k<3;k++)b.ring(.034*(k-1),h*.48+k*.037,.012,width*.219,.023,hemp,[half,.128,0],13)
          b.oval(width*.266,h*.626,depth*.214,.162,.189,.135,'e08136',8)
        }
      }
    })
  }
  b.ao(0,.003,0,width*1.506,depth*1.436,.682,true)
}

/** Whole fish on crushed ice. Each flank and gill plate can be seen from
 * above or from the open ends of the table. */
function catchOfTheDay(b:Kit,snapper:boolean){
  const dorsal=snapper?'b86462':'537a96',flank=snapper?'eb9681':'9ebdcb'
  b.oval(0,0,0,.37,.083,.133,flank,8)
  b.oval(.023,.007,-.027,.311,.074,.09,dorsal,7)
  b.oval(.031,.009,.032,.264,.062,.072,'ede6cf',7)
  b.shape(-.161,.008,0,[[0,-.027],[-.089,-.067],[-.072,0],[-.089,.061],[0,.025]],.027,dorsal,0,[half,0,0])
  b.oval(.117,.011,0,.128,.088,.111,flank,9)
  b.cyl(.132,.053,-.013,.021,.008,white,8)
  b.cyl(.132,.058,-.013,.013,.008,tar,7)
  b.oval(.008,.037,.011,.089,.018,.045,dorsal,6,[0,.362,0])
}

function fishTable(b:Kit,p:ObjectPlan){
  const dock=p.x>40
  b.at(0,0,0,dock?0:half-p.yaw,()=>{
    for(const s of [-1,1]){
      for(const j of [-1,1]){
        b.box(s*.731,.348,j*.318,.069,.696,.069,steel)
        b.cyl(s*.731,.045,j*.318,.059,.092,tar,8)
      }
      b.box(s*.732,.243,0,.048,.054,.651,steel)
      b.box(0,.605,s*.319,1.519,.117,.041,blue)
    }
    b.box(0,.256,0,1.513,.038,.642,steel)
    for(const s of [-1,1]){
      b.box(s*.325,.387,0,.606,.219,.519,paint('d6e2da','stucco'))
      b.box(s*.325,.512,0,.624,.043,.544,'fbfcf1')
      b.label(s*.325,.403,.265,.318,.113,'鮮　魚',indigo)
    }
    b.at(0,.713,0,[.129,0,0],()=>{
      b.box(0,.035,0,1.69,.078,.746,steel,.016)
      for(const s of [-1,1]){
        b.box(0,.115,s*.373,1.699,.142,.049,blue)
        b.box(s*.821,.117,0,.052,.139,.747,blue)
        b.box(0,.198,s*.371,1.732,.038,.064,steel)
        b.box(s*.831,.198,0,.058,.038,.768,steel)
      }
      b.box(0,.144,0,1.602,.115,.702,paint('d1e1e4','stucco',.537))
      const rand=rng(dock?144:373)
      for(let i=0;i<72;i++){
        const x=(rand()-.5)*1.521,z=(rand()-.5)*.603
        b.box(x,.204+rand()*.019,z,.034+rand()*.064,.051,.089,sample(['deeff1','faf9f0','b6d8e1','aacddb'],rand()),0,[rand()*.317,rand(),rand()*.228])
      }
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        b.at((i-1)*.485,.249,(j-1)*.184,[0,.078+rand()*.17,0],()=>catchOfTheDay(b,i===(dock?0:1)))
      }
      b.box(0,.114,.409,.906,.162,.031,indigo)
      b.label(0,.114,.428,.811,.119,dock?'平潟湾  •  朝どれ':'本日入荷',white)
    })
    for(const k of [-1,1]){
      b.box(k*.432,1.011,-.284,.019,.519,.016,ash)
      b.box(k*.431,1.211,-.272,.361,.162,.022,white)
      b.label(k*.431,1.211,-.249,.319,.111,(k<0)===dock?'鯛 ¥580':'鯵 ¥200',scarlet)
    }
    b.ao(0,.003,0,2.349,1.137,.521,true)
  },dock?[1.093,1,1.004]:1)
}

function windsock(w:World,b:Kit,p:ObjectPlan){
  const h=5.618
  if(!ahead()){
    b.cyl(0,.191,0,.171,.39,paint('928d82','concrete'),11,.149)
    b.cyl(0,h*.5,0,.071,h,steel,10,.048)
    for(let i=0;i<8;i++)b.cyl(0,.478+i*.181,0,.073,.176,i%2?scarlet:white,10)
    for(let i=0;i<3;i++)b.cyl(0,h-.076-i*.211,0,.079,.049,iron,9)
    b.cyl(0,h+.091,0,.091,.175,lit('ff5b38',-2.801),11,.081)
    b.cyl(0,h+.19,0,.083,.037,iron,11)
    b.ao(0,.003,0,.782,.672,.777)
  }
  const sleeve=w.moving(q=>{
    if(ahead())return
    for(const s of [-1,1]){
      q.rod([0,s*.162,0],[.393,s*.242,0],.014,iron,6)
      q.rod([0,.169,0],[.393,0,s*.236],.011,iron,6)
    }
    q.ring(.396,0,0,.238,.014,steel,[0,half,0],17)
    const at=(s:number,t:number):V3=>{
      const x=.397+1.612*s,r=.236-.139*s
      return [x-.017*Math.sin(TAU*t)*s,-.068*s-.185*s*s+r*Math.cos(TAU*t),.072*Math.sin(3.821*s)+r*Math.sin(TAU*t)]
    }
    for(let i=0;i<5;i++)patch(q,5,16,(s,t)=>at(.2*(i+s),t),{...paint(i%2?'fbf2de':'e55838','cloth',.071,.149)})
    for(const t of [.248,.746])q.wire([at(0,t),at(.4,t),at(.7,t),at(1,t)],.007,'f9c594',9,4)
  })
  sleeve.position.set(...b.point(0,h-.254,0))
  sleeve.scale.setScalar(p.size)
  w.frames.push((_,time)=>{
    sleeve.rotation.y=p.yaw+.243+.227*Math.sin(time*.724)+.074*Math.sin(time*1.836)
    sleeve.rotation.z=.116+.041*Math.sin(time*3.553)+.055*Math.cos(time*1.426)
  })
}

export function seafront(w:World,b:Kit,p:ObjectPlan){
  if(p.style==='wind'){
    // The cloth pivots independently of the mast. Measure a swept volume in
    // the district frame and share the address across both render batches.
    const [x,y,z]=b.point(0,0,0),[u,v,t]=b.point(.974,5.381,0)
    const e=p.size
    const slot=b.sight.register({label:'Harbour windsock',boxes:[
      [x,z,.171*e,.171*e,y,y+5.84*e],
      [u,t,2.53*e,2.336*e,v-.782*e,v+.648*e,p.yaw]
    ],padding:.542})
    b.sight.part(slot,'shell',()=>windsock(w,b,p))
    return
  }
  if(ahead())return
  switch(p.style){
    case 'net':dryingRack(b,p);break
    case 'ice':
      if(w.city?.plan.marks[0].id==='katase')b.at(0,0,0,-half,()=>fishTable(b,p),[.956,1,.772])
      else fishTable(b,p)
      break
    case 'coil':bollard(b,p);break
    case 'crate':shippingBox(b,p);break
  }
}
