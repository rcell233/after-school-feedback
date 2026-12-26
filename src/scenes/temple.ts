import type {Kit} from '../engine/geometry'
import {metal,paint} from '../engine/art'
import {TAU,PI,type V3,type V2} from '../engine/math'
import {patch} from './textiles'

export const cinnabar=paint('b73126','wood',.18),vermilion=paint('d74b31','wood',.19)
export const wine=paint('672238','wood',.084),gold=metal('f0bc57',.672),ochre=metal('bf8232',.458)
export const plaster=paint('fff0d9','stucco',.12)
export const copper=metal('69ae98',.262),charcoal=metal('404655',.327)
const patina=metal('97c7ae',.412),slate=metal('6f7b83',.447)
function finial(b:Kit,x:number,y:number,z:number,s:number,scale:number){
  b.at(x,y,z,s>0?0:PI,()=>{
    b.box(0,.071,0,.331,.21,.239,gold,.024)
    b.shape(0,0,0,[[-.067,.155],[-.176,.263],[-.21,.32],[-.151,.302],[-.167,.42],[-.218,.467],[-.119,.49],[-.072,.579],[.066,.634],[.138,.617],[.237,.552],[.138,.536],[.193,.46],[.085,.511],[-.027,.427],[.015,.288],[.136,.232],[.237,.254],[.188,.164]],.128,gold,.016)
    b.oval(.082,.25,.01,.152,.155,.135,ochre,8)
    for(let d of [-1,1]){
      b.oval(.141,.237,d*.078,.039,.054,.032,'fff095',7)
      b.rod([-.119,.354,d*.073],[-.102,.432,d*.119],.014,ochre)
    }
  },scale)
}
/** Horn, basin and ridge are one continuous surface. The roof battens follow
 * exactly the same equation as the copper plates. */
export function palaceRoof(b:Kit,x:number,y:number,z:number,width:number,depth:number,h:number,
    dark=false,hip=.183,ornate=true,beasts=false,secondSlope=true){
  const sky=dark?charcoal:copper,bright=dark?slate:patina
  const sides=width*.5,dist=depth*.5,run=sides-width*hip
  const lift=Math.min(.479,depth*.088)
  b.at(x,y,z,0,()=>{
    b.box(0,-.129,0,width-.716,.173,depth-.667,wine,.023)
    b.box(0,-.237,0,width-1.03,.127,depth-.884,cinnabar)
    b.box(0,-.313,0,width-1.229,.071,depth-1.022,vermilion)
    for(let side of [-1,1]){
      if(side===-1&&!secondSlope)continue
      const point=(u:number,t:number):V3=>{
        const horn=lift*Math.pow(Math.abs(u),6.319)*(1-t)
        return [(sides-t*width*hip)*u,h*(.435*t+.565*t*t)+horn,side*(1-t)*dist]
      }
      patch(b,42,8,(s,t)=>point(s*2-1,t),sky)
      const count=Math.floor(width/.207)
      for(let j=0;j<=count;j++){
        const u=j*2/count-1
        const a=point(u,.01),c=point(u,.55),d=point(u,1)
        b.wire([a,point(u,.27),c,point(u,.779),d],j%4===0?.022:.017,j%5===0?bright:sky,7,4)
        b.disc(a[0],a[1],side*(dist+.009),.047,.056,bright,8)
        b.box(a[0]*.967,a[1]-.14,a[2]*.961,.081,.107,.27,j%2?cinnabar:vermilion)
        b.box(a[0]*.967,a[1]-.147,a[2]*.961+side*.146,.067,.067,.045,j%3?gold:plaster)
      }
      for(let i=0;i<3;i++){
        const pts:V3[]=[]
        for(let k=0;k<=24;k++){
          const a=point(k/12-1,.001)
          a[1]-=.042+i*.073
          pts.push(a)
        }
        b.wire(pts,i===2?.058:.072,i===0?bright:i===1?sky:wine,36,4)
      }
      for(let i=-1;i<=1;i+=2){
        const end=point(i,0)
        const spine=Array.from({length:8},(_,j)=>{
          const p=point(i,j/7);p[1]+=.071;return p
        })
        b.wire(spine,.062,ornate?gold:bright,11,7)
        b.wire([[end[0]-i*.108,end[1]+.047,end[2]-side*.113],[end[0]+i*.065,end[1]+.147,end[2]+side*.038],[end[0]+i*.136,end[1]+.296,end[2]+side*.108]],.057,ornate?gold:bright,9,6)
        if(ornate)b.oval(end[0]+i*.125,end[1]+.289,end[2]+side*.081,.131,.189,.128,gold,9)
      }
    }
    for(let side of [-1,1]){
      const flank=(s:number,t:number):V3=>[(sides-t*width*hip)*side,h*(.435*t+.565*t*t)+lift*Math.pow(Math.abs(2*s-1),6.319)*(1-t),(2*s-1)*dist*(1-t)]
      patch(b,18,7,flank,sky)
      for(let j=0;j<17;j++){
        const a=flank(j/16,0),c=flank(j/16,.462),d=flank(j/16,.927)
        b.wire([a,c,d],.021,bright,5,4)
      }
      if(beasts)finial(b,run*side,h+.081,0,side,1.046)
      else b.box(run*side,h+.095,0,.219,.247,.263,ornate?gold:bright,.018)
      for(let i=0;i<2;i++){
        const line=Array.from({length:15},(_,j)=>{
          const p=flank(j/14,0);p[1]-=.041+i*.093;return p
        })
        b.wire(line,.075,i===0?bright:wine,20,4)
      }
    }
    b.box(0,h+.071,.003,run*2+.241,.172,.192,ornate?gold:bright,.039)
    b.rod([-run-.168,h+.159,.003],[run+.168,h+.159,.003],.037,ornate?gold:bright)
  })
}

/** A curved karahafu gable, also used above the uphill shrine. */
export function karahafu(b:Kit,x:number,y:number,z:number,w:number,h:number,d:number,dark=false,crest=true){
  b.at(x,y,z,0,()=>{
    const f=(s:number)=>h/(1+Math.pow(Math.abs(s)*1.95,3.416))
    const profile=(i:number,k:number):V3=>[w*.5*i,f(i)+k*h*.41,-k*d]
    patch(b,41,8,(u,t)=>profile(u*2-1,t),dark?charcoal:copper)
    const front:V2[]=[]
    for(let j=0;j<=40;j++)front.push([w*.5*(j/20-1),f(j/20-1)])
    b.shape(0,-.061,-.057,front,.124,cinnabar,.012)
    for(let j=0;j<24;j++){
      const t=j/24
      b.wire(Array.from({length:15},(_,i)=>profile(i/7-1,t)),.021,dark?slate:patina,22,5)
    }
    for(let j=0;j<4;j++){
      const rim=front.map(a=>[a[0],a[1]-.098*j,.058] as V3)
      b.wire(rim,j===3?.037:.077,j===3?gold:j===2?cinnabar:j===1?(dark?charcoal:copper):dark?slate:patina,36,7)
    }
    b.disc(0,h+.122,.062,.073,.097,gold)
    if(crest){
      b.ring(0,h*.439,.106,.196,.047,ochre,[0,0,0],16)
      b.disc(0,h*.439,.085,.159,.062,gold)
      for(let i=0;i<7;i++)b.at(0,h*.439,.122,[0,0,i*TAU/7],()=>{
        b.oval(.161,0,0,.21,.075,.058,gold,8)
      })
      b.disc(0,h*.439,.15,.098,.061,cinnabar)
    }
    for(let s of [-1,1]){
      b.wire([[0,.002,.041],[s*w*.059,.095,.041],[s*w*.119,.03,.041],[s*w*.163,.197,.041],[s*w*.255,.043,.041]],.038,crest?'6c9d9a':gold,13,6)
      for(let j=0;j<4;j++){
        const u=(j*.071+.172)*s*w
        b.oval(u,f(u*2/w)-.275,.122,.212,.081,.044,gold,7,[0,0,-s*.713])
      }
    }
  })
}
export function brackets(b:Kit,x:number,y:number,z:number,scale=1){
  b.at(x,y,z,0,()=>{
    b.box(0,.028,.062,.329,.159,.458,wine,.013)
    b.box(0,.119,.149,.564,.073,.514,vermilion,.011)
    for(let j=-1;j<=1;j++){
      b.box(j*.167,.176,.24,.141,.135,.517,cinnabar,.009)
      b.box(j*.167,.169,.501,.087,.087,.038,plaster,.011)
    }
    b.box(0,.266,.337,.682,.087,.442,vermilion,.014)
    b.box(0,.329,.355,.674,.064,.506,wine,.011)
    b.box(0,.123,.432,.213,.065,.112,gold)
  },scale)
}
export function redRail(b:Kit,x:number,y:number,z:number,w:number,yaw=0,size=1){
  b.at(x,y,z,yaw,()=>{
    const n=Math.ceil(w/(.764*size))
    for(let i=0;i<=n;i++){
      const u=(i/n-.5)*w
      b.box(u,.239*size,0,.062*size,.513*size,.06*size,cinnabar)
      b.box(u,.491*size,0,.093*size,.043*size,.084*size,gold)
      b.box(u,.092*size,.033*size,.091*size,.118*size,.034*size,wine)
    }
    for(let j=0;j<2;j++){
      b.box(0,(.124+j*.297)*size,0,w+.203*size,.072*size,.079*size,vermilion,.011)
      b.box(0,(.114+j*.296)*size,0,w+.201*size,.042*size,.084*size,cinnabar)
    }
    b.box(0,0,0,w+.183*size,.079*size,.11*size,wine)
  })
}
