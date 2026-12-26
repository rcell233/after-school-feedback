import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,type Paint} from '../engine/art'
import {half,rng,TAU} from '../engine/math'

export const blackTea='342736',lacquer=paint('5c3531','wood',.196),oak=paint('986044','wood',.211)
export const brass=metal('c89454'),steel=metal('aaaaae'),ink=paint('3c3847','steel',.181),cream='f5e4c5'
export const porcelain=paint('ece6d9','plain',.497),tableOil=repeat('bb8255','wood',2,1,.363)
export const silk=lit('ffdfb4',.776),ricePaper=lit('ffe6be',.362)

export function cup(b:Kit,x:number,y:number,z:number,kind:'coffee'|'ice'|'water'|'tea',rot=0){
  b.at(x,y,z,rot,()=>{
    if(kind==='coffee'){
      b.cyl(0,.013,0,.097,.015,porcelain,14,.103)
      b.lathe(0,.018,0,[[0,0],[.039,0],[.041,.013],[.057,.049],[.061,.094],[.055,.096],[.053,.083]],porcelain,14)
      b.cyl(0,.101,0,.054,.002,'492a25',14)
      b.ring(.062,.069,0,.026,.006,porcelain,[0,0,0],10)
      b.rod([-.082,.029,-.067],[-.094,.026,.071],.004,steel)
      b.oval(-.093,.026,.068,.022,.005,.033,steel,6)
    }else{
      const h=kind==='tea'?.098:kind==='water'?.149:.203
      const glaze=kind==='tea'?paint('abc4be','plain',.415):metal('c5d6dd',.728)
      const c=kind==='water'?'a7c8e0':kind==='tea'?'788551':'d99632'
      b.cyl(0,.009,0,.044,.014,glaze,10)
      b.cyl(0,h*.41+.009,0,.04,h*.773,paint(c,'plain',.652),10,.051)
      b.ring(0,h,0,.054,.004,glaze,[half,0,0],12)
      for(const s of [-1,1])b.rod([.034*s,.022,.022],[.044*s,h,.025],.004,glaze,5)
      if(kind==='ice'){
        b.rod([.021,.019,.024],[.051,.31,.014],.004,'f9ecd9',6)
        for(const s of [-1,1])b.box(.014*s,.171,.014,.034,.033,.034,glaze,0,[.127,s*.38,.182])
      }
    }
    b.ao(0,.002,0,.23,.23,.382)
  })
}
export function plate(b:Kit,x:number,y:number,z:number,r:number,c:Paint){
  b.lathe(x,y,z,[[0,.003],[r*.64,.003],[r,.03],[r,.04],[r*.93,.04],[r*.69,.021],[0,.021]],c,16)
  b.ao(x,y-.001,z,r*2.48,r*2.48,.628)
}
export function chopsticks(b:Kit,x:number,y:number,z:number,rot:number){
  b.at(x,y,z,rot,()=>{
    b.base(0,.002,.069,.064,.014,.02,porcelain,.003)
    for(const sign of [-1,1]){
      b.rod([sign*.011,.011,-.142],[sign*.009,.023,.117],.006,'5c3034',5,.003)
      b.rod([sign*.011,.011,-.142],[sign*.01,.015,-.078],.006,'ae7545',5)
    }
  })
}
export function bottle(b:Kit,x:number,y:number,z:number,c:Paint,band='f7e5bf',h=.29){
  b.at(x,y,z,0,()=>{
    b.lathe(0,0,0,[[0,0],[.058,.002],[.061,.012],[.061,.184],[.048,.21],[.026,.221],[.023,.302],[0,.305]],c,10)
    b.cyl(0,.305,0,.029,.038,brass,10)
    b.cyl(0,.107,0,.063,.093,band,10)
    b.face(0,.112,.064,.052,.021,c)
    b.ao(0,0,0,.187,.187,.48)
  },h/.321)
}
export function curry(b:Kit,x:number,y:number,z:number){
  b.at(x,y,z,.071,()=>{
    plate(b,0,0,0,.227,porcelain)
    b.cyl(0,.03,0,.166,.014,'9e4a2f',22)
    b.oval(.081,.054,0,.17,.079,.27,'fff1dd',10)
    for(let j=0;j<6;j++)b.oval(.034+.027*(j%2),.053,-.092+j*.036,.084,.053,.062,'f8ead2',7)
    for(let j=0;j<5;j++)b.oval(-.079+.028*(j%3),.039,.101-j*.041,.043,.022,.042,j%2?'ca6f32':'753327',6)
    b.oval(.052,.053,.099,.071,.027,.05,'df392f',8)
    b.oval(-.037,.054,-.147,.052,.016,.071,steel,8)
    b.rod([-.032,.051,-.162],[-.179,.065,-.273],.008,steel)
    cup(b,-.303,0,-.116,'water')
  })
}
export function amberLamp(b:Kit,x:number,y:number,z:number,drop:number,wide=.235){
  b.cyl(x,y-drop/2,z,.009,drop,ink,6)
  b.cyl(x,y-.019,z,.056,.041,ink,12)
  b.cyl(x,y-drop,z,.041,.086,brass,12)
  b.lathe(x,y-drop-.157,z,[[wide,0],[wide+.005,.018],[.083,.141],[.04,.15],[0,.15]],'53463f',18)
  b.cyl(x,y-drop-.163,z,wide*.949,.009,lit('ffecd7',1.401),18)
  b.oval(x,y-drop-.198,z,.095,.116,.095,lit('fff0d7',2.316),8)
}
export function plant(b:Kit,x:number,y:number,z:number,seed:number,h=1){
  const random=rng(seed)
  b.at(x,y,z,.43,()=>{
    b.cyl(0,.154,0,.112,.31,seed%2?'b66952':'cfc3ae',10,.167)
    b.cyl(0,.301,0,.175,.047,seed%2?'8b4438':'a1938a',10)
    b.cyl(0,.327,0,.155,.008,'48322e',10)
    for(let j=0;j<9;j++){
      const a=j*2.412+random()*.34,r=.086+random()*.153
      const u=Math.sin(a)*r,v=Math.cos(a)*r,q=.519+(1-r/.291)*.495+random()*.086
      b.rod([0,.323,0],[u,q,v],.009,'516741',5)
      b.oval(u*1.24,q+.011,v*1.24,.101,.036,.227,['426848','669455','5e8147','98ab67'][j%4],6,[.179,a,.974*random()-.487])
    }
    b.ao(0,.002,0,.639,.639,.622)
  },h)
}
export function flowerStand(b:Kit,x:number,y:number,z:number,seed:number,s=1,sign=true){
  const random=rng(seed),c=['e96984','ebc64e','8b69c6','e887a7','eee5e6','e06956']
  b.at(x,y,z,0,()=>{
    for(let j=0;j<3;j++){
      const a=j*TAU/3
      b.rod([Math.sin(a)*.253,.011,Math.cos(a)*.25],[Math.sin(a)*.109,1.083,Math.cos(a)*.109],.016,steel)
    }
    b.cyl(0,.962,0,.117,.272,seed%2?'d1bbb8':'775b65',10,.228)
    b.ring(0,.654,0,.158,.011,steel,[half,0,0],10)
    for(let j=0;j<14;j++){
      const a=j*2.366,r=.127+random()*.223,u=Math.sin(a)*r,v=Math.cos(a)*r
      const h=1.534-r*.971+random()*.083
      b.rod([0,1.05,0],[u,h,v],.012,'527649',5)
      b.oval(u,h-.066,v,.119,.077,.304,j%2?'40663c':'719247',5,[.264,a,-.252])
      const tint=c[(j+seed)%c.length],size=.058+random()*.026
      for(let i=0;i<4;i++){
        const phi=i*half+a
        b.oval(u+Math.cos(phi)*.044,h+Math.sin(phi)*.037,v,size,size,.058,tint,5)
      }
      b.oval(u,h,v+.035,.064,.068,.058,j%3?'f7cf7d':'884f36',5)
    }
    if(sign){
      b.rod([0,1,-.146],[0,1.783,-.19],.016,lacquer,5)
      b.box(0,1.675,-.165,.463,.25,.021,cream)
      b.label(0,1.696,-.15,.426,.16,'祝　開店','b53b49','',.24,0,0,'serif',28)
      b.face(0,1.586,-.147,.238,.012,'6b4257')
    }
    b.ao(0,.002,0,.733,.733,.597)
  },s)
}
