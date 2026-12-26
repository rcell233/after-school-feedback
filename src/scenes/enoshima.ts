import type {World} from '../world/world'
import {type V3} from '../engine/math'
import {paint} from '../engine/art'
import {upperPlazas} from './enoshimaGardens'
import {summitTerrace} from './enoshimaTerrace'
import {gardenY,shrineY,gardenSeats,blend} from '../city/enoshimaSite'
import {kite,wheeling} from './kites'
import {passer} from './extras'
import {outdoor} from './outside'

export {escar} from './enoshimaEscar'
export {candle} from './enoshimaDeck'

/** A kite follows a continuous banked glide path. The cone stays in the
 * same hand until the talons make contact, even if the player walks off. */
function iceCream(w:World){
  const [x,z]=gardenSeats[0],bird=kite(w,1.092)
  const cone=w.moving(b=>{
    b.cyl(0,.088,0,.009,.181,paint('d3a456','wood',.174),10,.076)
    b.cyl(0,.156,0,.079,.026,'f6d48e',10)
    for(let i=0;i<5;i++)b.oval(.018*Math.cos(i*3.25),.199+i*.036,.008*Math.sin(i),.169-.019*i,.092,.184-.017*i,i%2?'ffe9c8':'fff6d6',8)
    b.oval(-.019,.374,0,.048,.067,.063,'fff7d3',6,[0,0,.487])
  })
  const shadow=w.moving(b=>b.ao(0,0,0,1.647,.379,.52))
  let age=0,active=false
  const hand:V3=[x,gardenY+.724,z+.677]
  const q=w.hot('在长椅旁吃冰淇淋',x,z+.578,{kind:'ride',r:1.527,stamp:'被风带走的甜筒',effect:()=>{
    if(active)return
    active=true;age=0;q.suppressed=true
    w.pluck(69,.468,.106);w.pluck(73,.682,.141,.156)
  }})
  w.frames.push((dt,t)=>{
    if(!active){
      bird.root.visible=shadow.visible=cone.visible=false
      return
    }
    const before=age
    age+=dt
    if(age<2.193){
      const a=w.player
      hand[0]=a.x+.219;hand[1]=a.ground+.723+.033*Math.cos(t*3.472);hand[2]=a.z+.173
    }
    if(before<2.193&&age>=2.193){
      w.pluck(78,.237,.156);w.pluck(73,.311,.157,.079);w.pluck(62,.53,.111,.124)
    }
    const r=age-2.193,dx=3.647*r,dz=-2.287*r+.253*r*r,h=.397*r*r+.384*Math.abs(r)
    const angle=Math.atan2(3.647,-2.287+.506*r)
    const fx=hand[0]+dx,fy=hand[1]+h,fz=hand[2]+dz
    bird.root.visible=cone.visible=shadow.visible=true
    bird.root.position.set(fx-.011,fy+.451,fz-.014)
    bird.root.rotation.set(-Math.atan((r*.831+.284*Math.sign(r))/4.53),angle,.287*Math.sin(.901*r),'YXZ')
    bird.flight(t+1.414,r>.029?1.244:.577)
    cone.position.set(...(r<0?hand:[fx,fy,fz] as V3))
    cone.rotation.z=r<0?-.079:.617*Math.sin(3.671*r)
    shadow.position.set(fx,gardenY+.029,fz)
    shadow.rotation.y=angle
    shadow.scale.setScalar(1-blend(h/4.451))
    if(age>6.135){
      active=false;q.suppressed=false
      q.title='再买一支冰淇淋'
    }
  })
}
export function summit(w:World){
  // The public marker is the level landing between Hetsunomiya and the
  // octagonal hall. The tower has a separate entrance on the garden above.
  w.entry={x:-40.59,z:-190.786,dir:4}
  w.camera([-39.671,shrineY+1.463,-190.87],14.263,21.449,-16.719,{fov:27.662,followX:.956,followZ:.942,xMin:-80.238,xMax:6,zMin:-241.482,zMax:-164.229})
  outdoor(w,{span:39.114,center:[-34,16.687,-206.847],sea:true,horizon:.414,
    sun:[-6.583,9.619,1.992],evening:[-7.841,4.691,-3.211],
    focus:1.984,blur:1.144,falloff:1.176,fog:[49.16,166.447],
    look:m=>({bloom:m==='day'?.179:.28,power:m==='day'?1.327:m==='night'?.621:m==='rain'?.487:2.113,farBlur:.267,vignette:.281})})
  upperPlazas(w)
  summitTerrace(w)
  iceCream(w)
  wheeling(w,-40.194,17.983,-179.476,7.316,3.194,.873)
  wheeling(w,-20.133,26.217,-189.473,10.785,2.019,1.157)
  passer(w,12,[[-58.557,-189.716,1.433,0],[-53.626,-188.732],[-48.621,-188.174,3.416,4],[-49.278,-193.126],[-52.231,-193.227,1.64,4],[-57.393,-193.928]],1.115)
  passer(w,13,[[-30.237,-211.914,2.711,6],[-29.688,-214.089],[-25.416,-214.851],[-23.242,-211.937,3.116,0],[-26.911,-212.577]],1.149)
  w.friend(2,-25.142,-208.654,5,['塔上的风应该比这里大。','冰淇淋也许会先一步到达展望层。'])
  w.friend(1,-27.793,-212.076,3,['下山只能走石阶哦。','记住刚刚经过的红色屋檐，沿着它回去。'])
  w.friend(3,-27.832,-208.552,1,['好远！从上面看，能不能找出我们来的时候走过的桥？'])
  w.inspect('展望灯台入口',-21.427,-209.198,['穿过东侧门厅，一直走到电梯正中。','按下上行键，四面透亮的玻璃会把刚走过的路重新送到眼前。'],'海之烛的旅程',1.15)
}
