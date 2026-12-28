import type {World} from '../world/world'
import {cutaway} from '../engine/effects'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,TAU,PI,type V3} from '../engine/math'
import {patch} from './textiles'
import {pot} from './green'
import {eastShacks,beachY,blend} from '../city/enoshimaSite'
import {sticker,shelf} from '../engine/art'

const white=paint('f2f5eb','stucco',.063)
const chrome=metal('d0d9d8',.812)

export function parasol(b:Kit,x:number,y:number,z:number,scale:number,col='fa695d',tilt=.063){
  b.at(x,y,z,[0,.361,tilt],()=>{
    b.cyl(0,1.137,0,.029,2.274,chrome,10)
    b.cyl(0,.681,0,.039,.812,white,9)
    b.cyl(0,2.269,0,.074,.122,white,12,.046)
    const n=10
    for(let i=0;i<n;i++){
      const panel=paint(i%2?'fff4ce':col,'cloth',.029)
      const field=(u:number,v:number):V3=>{
        const a=(i+v)*TAU/n
        const r=(1.449-.073*Math.sin(v*PI))*u
        return [Math.sin(a)*r,2.263-.532*Math.pow(u,1.527)+.096*Math.sin(v*PI)*u,Math.cos(a)*r]
      }
      patch(b,5,5,field,panel)
      patch(b,5,1,(u,v)=>{
        const [x,y,z]=field(1,u)
        return [x,y-v*(.094+.117*Math.sin(u*PI)),z]
      },panel)
      b.wire([field(0,0),field(.418,0),field(.808,0),field(1,0)],.014,white,9,5)
      b.rod([0,1.637,0],field(.543,0),.01,white,5)
    }
    b.ao(0,.016,0,1.238,.83,.483)
  },scale)
}

export function watch(b:Kit,x:number,y:number,z:number,yaw:number){
  const red=metal('ec6433',.213)
  const shell=paint('f9f3dc','cloth',.134)
  b.at(x,y,z,yaw,()=>{
    for(let s of [-1,1]){
      for(let k of [-1,1]){
        b.rod([s*.737,0,k*.62],[s*.526,2.872,k*.397],.039,chrome,9)
        b.cyl(s*.737,.046,k*.62,.083,.123,chrome)
        b.rod([s*.526,2.815,k*.397],[s*.526,3.172,k*.397],.03,shell)
      }
      for(let h of [.577,1.369,2.273,3.123]){
        const u=.737-.211*Math.min(1,h/2.872),d=.621-.224*Math.min(1,h/2.872)
        b.box(s*u,h,0,.064,.083,2*d,h<3?chrome:red,.022)
        if(s<0||h>2.87)b.box(0,h,s*d,u*2,.072,.037,chrome)
      }
      b.rod([-.721,.362,s*.603],[.536,2.683,s*.411],.017,chrome)
      b.rod([s*.694,.479,-.588],[s*.592,2.021,.457],.021,chrome)
    }
    for(let j=0;j<7;j++){
      const v=.241+.286*j
      b.box(0,v,.626-.072*v,1.452-.146*v,.044,.099,j===6?red:chrome,.008)
    }
    b.box(0,2.242,0,1.224,.084,.997,shell,.019)
    b.box(0,2.527,-.26,.916,.104,.446,red,.023)
    b.disc(0,2.261,.496,.132,.137,'dcdcc6')
    b.ring(.623,1.65,.041,.296,.066,red,[0,half,0],22)
    b.ring(-.609,1.45,.04,.317,.079,red,[0,half,0],24)
    b.box(0,2.772,.44,.98,.337,.059,red,.023)
    b.label(0,2.789,.473,.855,.274,'LIFE GUARD','fff6dc','',.103,0,0,'Impact')
    b.cyl(.453,3.424,-.298,.026,1.37,chrome,8)
    patch(b,10,4,(u,v)=>[.457+u*1.014,3.438+.596*v+Math.sin(5.681*u)*.052,-.286+Math.sin(7.125*u)*.123],{c:'ffd752',wind:.133,tile:'cloth'})
    b.cyl(-.436,3.31,-.35,.024,.714,chrome,8)
    for(let s of [-1,1])b.rod([-.44,3.56,-.35],[-.518+s*.282,3.64,-.234],.047,shell,12,.118)
    b.ao(0,.01,0,2.438,1.842,.433)
  })
}

/** Seasonal beach houses have a shuttered service side on the public
 * promenade and a second counter facing the slope down to the surf. */
export function umiNoIe(w:World){
  for(const [i,[x,z,width,name,accent]] of eastShacks.entries()){
    const u=x+65,v=z+42,Y=-beachY
    const hut=w.moving(b=>b.at(u,Y,v,PI,()=>{
      const halfW=width*.5,h=2.537+.314*(i%2)
      const wood=paint(i%2?'9b765c':'b99971','wood'),rim=metal('c9d5cf',.43)
      const livery=paint(accent,'cloth',.124)
      b.box(0,.106,-1.991,width,.232,3.982,repeat('9e8267','floor',3.287,2.071))
      b.box(0,1.416,-2.867,width-.064,2.518,2.126,repeat(i%2?'cbdedf':'f3dbac','siding',3.023,1.607,.047))
      b.box(0,h+.044,-1.974,width+.337,.164,4.342,repeat('bfc6c4','steel',4.417,1.548,.217))
      b.box(0,h-.173,-1.986,width+.051,.421,3.874,livery)
      b.box(0,h+.162,-1.976,width+.267,.099,4.138,i%2?accent:'bdbfb7')
      for(const s of [-1,1]){
        const a=(halfW-.067)*s
        b.box(a,1.342,-1.893,.134,2.611,3.756,repeat('ede7d9','siding',2,1.332))
        b.box(a,1.332,-.089,.157,2.622,.164,wood)
        for(let j=0;j<3;j++){
          b.box(a+s*.074,1.527,-1.034-j*.941,.074,.782,.857,rim)
          b.box(a+s*.121,1.527,-1.034-j*.941,.021,.624,.716,paint('53829a','glass',.473,.117))
        }
        b.cyl(a,.936,-3.962,.071,2.827,'bbc2bc',8)
      }
      // Rear access, lockers, AC unit and a drain down to the boardwalk.
      b.box(halfW-1.064,1.041,-3.953,1.334,2.078,.089,'616679')
      b.box(halfW-1.064,1.016,-4.007,1.167,1.982,.047,repeat('c0c0ba','blinds',.947,3.993))
      b.label(halfW-1.069,2.272,-3.965,1.394,.232,i%2?'更衣室':'シャワー','f7f4de',accent,.207,PI)
      b.box(-halfW+.812,.551,-3.931,1.069,.839,.307,rim,.024)
      b.disc(-halfW+.726,.548,-4.097,.317,.027,'6c858a')
      for(let j=-4;j<=4;j++)b.box(-halfW+.726,.549+j*.063,-4.118,.578,.014,.026,chrome)
      b.face(-.671,1.536,-3.957,1.461,.664,sticker(8+i),PI)
      // Below the eaves and clear of the lintel over the service door.
      b.label(-.713,2.107,-3.957,width*.42,.268,name+' · EAST BEACH','fff6d7',accent,.3,PI)
      b.box(0,.658,-.263,width-.169,.862,.458,repeat('9a7760','wood',3,.716))
      b.box(0,1.126,-.247,width-.111,.102,.602,'e3caa0')
      b.face(-.143,1.554,-1.737,width*.819,1.793,shelf(i))
      for(let j=-5;j<=5;j++){
        const a=j*(width-.38)/11
        b.box(a,h-.192,.157,(width-.327)/11,.091,.852,j%2?white:livery,0,[.217,0,0])
        b.box(a,h-.393,.59,(width-.334)/11,.229,.047,j%2?white:livery)
        if(j%3===0)b.cyl(a,1.254,-.073,.061,.172,lit(j%2?'fcd072':'a2d7d0',.113))
      }
      b.box(0,h+.039,.038,width*.768,.598,.142,wood,.023)
      b.label(0,h+.043,.118,width*.724,.516,name,'fff5da',accent,.237)
      if(i%2){
        for(const s of [-1,1])b.ring((halfW-.718)*s,.658,.066,.271,.073,paint('ef7754','cloth',.21))
      }else{
        b.face(halfW-.746,1.666,-.037,.722,.819,sticker((i+5)%18,.067))
        pot(b,-halfW+.47,1.166,-.216,.561,'fff7dc',3)
      }
      b.ao(0,.009,-1.901,width+.447,4.746,.626,true)
    }))
    cutaway(w,hut,()=>{
      const p=w.player
      const line=1-blend((Math.abs(p.x-u)-9.636)/5.326)
      const dir=blend((Math.cos(w.streetYaw)-.436)/.293)
      // Out on the sand the whole row clears the foreground. Right at the
      // counter only the hut that would hide the customer does.
      const out=v-p.z,close=1-blend((Math.abs(p.x-u)-width*.5-.713)/1.217)
      const row=line*blend((p.z+5.821)/3.614)*(1-blend((p.z-7.036)/3.294))
      return 1-dir*Math.max(row,close*blend((out+.347)/.513)*(1-blend((out-9.2)/3.1)))
    })
    if(i===1||i===4)w.inspect(i===1?'夏天的价目表':'冰镇柠檬水',u,v-.496,i===1?
      ['浮圈、沙滩椅、淋浴间。','全套租一个下午，刚好是一天打工的钱。']:
      ['青色塑料筐里，有一瓶柠檬水泡在冰块里。','玻璃珠在瓶口转了一圈，和浪花同时落下。'],i===1?'东滨海之家':'弹珠汽水')
  }
}
