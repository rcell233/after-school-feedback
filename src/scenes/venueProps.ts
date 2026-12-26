import {Kit} from '../engine/geometry'
import {PI} from '../engine/math'
import {metal,paint,repeat,lit,sticker} from '../engine/art'
const silver=metal('bbb4b3',.76),nickel=metal('9e9bb1',.78),dark=metal('262235',.44),casebody=paint('2d2a3d','cloth',.23)
export function flight(b:Kit,x:number,y:number,z:number,width=1.24,height=.68,depth=.7,rot=0,i=1){
  b.at(x,y,z,rot,()=>{
    b.ao(0,0,0,width*1.46,depth*1.65,.76,true)
    b.base(0,.047,0,width,height-.057,depth,casebody,.037)
    for(const s of [-1,1]){
      for(const v of [-1,1]){
        const x=s*(width*.5-.01),z=v*(depth*.5-.01)
        b.box(x,height/2,z,.039,height-.069,.041,nickel)
        b.box(x*.89,.043,z*.75,.09,.086,.106,dark,.017)
        for(const t of [.054,height-.05])b.box(x,t,z,.086,.084,.077,silver,.016)
      }
      for(const h of [.061,height*.72,height-.04]){
        b.box(0,h,s*depth*.5,width,.038,.036,nickel)
        b.box(s*width*.5,h,0,.042,.038,depth,nickel)
      }
      b.box(s*width*.28,height*.69,depth*.5+.024,.094,.144,.033,silver,.007)
      b.box(s*width*.28,height*.68,depth*.5+.043,.048,.078,.027,dark)
      b.box(s*width*.5,height*.398,0,.04,height*.23,depth*.4,nickel)
      b.box(s*(width*.5+.018),height*.398,0,.05,height*.13,depth*.3,dark)
    }
    b.face(-width*.31,height*.38,depth*.5+.021,.19,.225,sticker(i),0,-.128)
    b.label(.028,height*.47,depth*.5+.012,.36,.11,'STARRY','ded4bd','',.15,0,.08,'Impact')
    b.box(.2,height*.22,depth*.5+.012,.19,.056,.003,i%2?'e14165':'5cc8bb',0,[0,0,-.08])
  })
}
export function mango(b:Kit,x:number,y:number,z:number,rot=0,s=1){
  b.at(x,y,z,rot,()=>{
    b.ao(0,0,0,1.53,1.35,.69,true)
    b.base(0,0,0,1.05,.907,.878,paint('d09658','cloth'),.012)
    for(let i of [-1,1]){
      b.box(0,.456,i*.438,1.07,.89,.022,'e7b573')
      b.box(i*.527,.426,0,.016,.048,.891,'e9be7d')
      b.box(i*.532,.738,0,.013,.083,.29,'684433',.006)
      b.box(i*.535,.739,0,.016,.046,.27,'281d2b')
      b.box(0,.91,i*.219,1.076,.022,.43,'dca873')
      b.label(0,.56,i*.453,.56,.128,'完 熟','b22438','',.12,i===1?0:PI)
      b.label(.015,.39,i*.456,.812,.204,'マンゴー','b22438','',.12,i===1?0:PI)
      b.face(.282,.136,i*.456,.298,.081,b.art.label('宮 崎 産','357055','f0d091',.11,3.25,20),i===1?0:PI)
      b.box(0,.861,.461,.143,.12,.012,'f9d890')
    }
    b.box(0,.927,0,1.08,.014,.144,'f2cd89')
    for(let x of [-.381,.381])b.box(x,.94,0,.129,.011,.77,'d0a66e',0,[0,.05,0])
    for(let i of [-1,1])b.box(i*.07,.735,.46,.081,.023,.008,'6d3d37')
  },s)
}
export function bottle(b:Kit,x:number,y:number,z:number,c='8ccbbd',label='fff7cd',s=1,cap='e1f8fc'){
  b.at(x,y,z,0,()=>{
    b.lathe(0,0,0,[[0,0],[.045,0],[.052,.011],[.052,.194],[.047,.218],[.022,.242],[.022,.26],[0,.26]],metal(c,.86),10)
    b.cyl(0,.259,0,.028,.031,cap,10)
    b.cyl(0,.117,0,.053,.086,label,10)
    b.box(0,.118,.054,.068,.025,.003,c)
    b.cyl(0,.044,0,.053,.008,metal('93adab'),10)
    b.box(-.029,.196,.04,.01,.051,.008,lit('eafafa',.32))
    b.ao(0,0,0,.189,.164,.56)
  },s)
}
export function chair(b:Kit,x:number,y:number,z:number,yaw=0){
  b.at(x,y,z,yaw,()=>{
    b.ao(0,0,0,.82,.79,.58)
    for(const s of [-1,1]){
      b.rod([s*.227,.025,-.26],[s*.227,.51,.17],.018,nickel)
      b.rod([s*.227,.025,.24],[s*.227,.491,-.16],.018,nickel)
      b.rod([s*.227,.49,-.16],[s*.227,.97,-.244],.019,nickel)
      for(const f of [-1,1])b.cyl(s*.227,.029,f*.25,.027,.056,dark)
    }
    b.box(0,.854,-.223,.465,.219,.061,paint('41394b','cloth'),.036,[-.125,0,0])
    b.box(0,.508,0,.49,.072,.433,paint('494051','cloth'),.03)
    b.box(0,.471,0,.484,.044,.412,nickel,.011)
    b.rod([-.218,.205,-.106],[.218,.205,-.106],.018,nickel)
  })
}
export function cafeTable(b:Kit,x:number,y:number,z:number,w=1.84,d=.91){
  b.at(x,y,z,0,()=>{
    b.ao(0,0,0,w*1.47,d*1.73,.61,true)
    for(const s of [-1,1]){
      for(const v of [-1,1])b.rod([s*w*.353,.718,v*d*.31],[s*w*.409,.014,v*d*.359],.026,nickel)
      b.rod([s*w*.38,.271,-d*.348],[s*w*.38,.271,d*.348],.019,dark)
    }
    b.box(0,.728,0,w-.031,.071,d-.031,dark,.013)
    b.box(0,.781,0,w,.054,d,metal('78646b',.2),.018)
    b.flat(0,.81,0,w-.05,d-.05,repeat('86695d','wood',1.6,.8,.25))
  })
}
export function deskMixer(b:Kit,x:number,y:number,z:number,w=2.75){
  const n=Math.floor(w/.135)
  b.at(x,y,z,[.17,0,0],()=>{
    b.box(0,0,0,w,.197,1.027,metal('37324a'),.025)
    for(let s of [-1,1])b.box(s*w*.49,.025,0,.081,.23,1.047,paint('865463','wood'),.014)
    for(let i=0;i<n-1;i++){
      let dx=(i-(n-2)*.5)*.132
      b.box(dx,.11,0,.009,.01,.94,'53495e')
      b.box(dx+.027,.113,.176,.018,.011,.43,'0c0a22')
      b.box(dx+.027,.124,.037+Math.sin(i*17)*.119,.077,.046,.097,i%4?'b4b1b2':'ba4658')
      for(let j=0;j<3;j++)b.cyl(dx+.027,.148,-.19-j*.12,.032,.081,metal(j===0?'785b64':'393549'),8)
      b.box(dx+.027,.105,-.095,.052,.015,.048,lit(i%6?'60e6c9':'fb494e',2))
      b.box(dx+.027,.105,.418,.071,.013,.063,lit(i%3?'ffb470':'fff6ce',.93))
    }
  })
}
