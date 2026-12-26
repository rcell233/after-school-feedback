import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,type Dye} from '../engine/art'
import {rng,sample} from '../engine/math'
import {foliage} from '../scenes/green'
import type {Colours} from './housingStyle'
import {iron,tin,cream} from './housingStyle'

const curtains=['e8dbb8','c6d5d8','edc6af','d5d1bb','bacfc6','d4bec4']

/** A thin net curtain, reflected wire and broken skyline in a sheet of
 * glass. The three prints share an atlas within each block, independent
 * of the individual window frame. At night only occupied rooms light. */
export function drape(b:Kit,seed:number,j:number,n:number,lum:number):Dye{
  const outer=j===0||j===n-1
  const side=outer?(j===0?1:-1):0
  const style=seed%3
  const tint=curtains[seed%curtains.length]
  const p=b.art.make('drape/'+side+'/'+style,56,84,d=>{
    const r=rng(3821+style*33+side*2)
    const fill=(c:string,x:number,y:number,w:number,h:number)=>{
      d.fillStyle=c;d.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
    }
    fill('#8c9bb1',0,0,56,84)
    for(let y=0;y<84;y++){
      const h=Math.sin((y+6)*.041),width=style===1?55:side?(style===2?33:26)-h*14:0
      const x=side===-1?56-width:0
      const col=style===1?'#adaec1':'#edebeb'
      fill(col,x,y,width,1)
      for(let k=0;k<7;k++){
        const s=x+width*k/7
        fill('rgba(60,58,91,.165)',s,y,width/21,1)
        fill('rgba(254,253,240,.33)',s+width/21,y,1,1)
      }
      fill('rgba(232,243,255,.16)',43-y*.672,y,13,1)
      fill('rgba(239,249,255,.21)',60-y*.672,y,3,1)
      if(y>37)fill('rgba(44,43,67,.091)',0,y,56,1)
    }
    fill('rgba(36,41,65,.32)',0,0,56,3)
    if(style===1){
      for(let y=9;y<84;y+=8)fill('rgba(37,39,68,.173)',0,y,56,2)
    }else{
      fill('rgba(253,249,228,.435)',0,3,56,6)
      fill('rgba(252,238,213,.238)',0,10,56,2)
      if(side)fill('#937373',side===-1?56-(style===2?20:12):0,36,style===2?20:12,2)
    }
    for(let i=0;i<10;i++)fill('rgba(55,54,81,.19)',i*7-6,58+r()*21,4+r()*13,27)
    for(let i=0;i<56;i++)fill('rgba(48,53,77,.33)',i,37+i*.18,1,1)
    fill('rgba(244,225,189,.22)',0,78,56,2)
  },-lum)
  return {...p,c:tint,gloss:.244}
}

export function garage(b:Kit,x:number,w:number,c:Colours){
  const h=2.269
  b.at(x,0,0,0,()=>{
    b.box(0,h*.5,.039,w+.17,h+.06,.116,iron)
    b.face(0,h*.5,.103,w-.064,h-.061,repeat('bbc1be','blinds',1,1.271,.153))
    b.box(0,.058,.122,w+.01,.078,.059,tin)
    b.box(0,h+.049,.091,w+.19,.153,.174,metal(c.frame))
    for(let side of [-1,1]){
      b.box(side*(w*.5+.011),h*.5,.091,.073,h,.111,metal(c.frame))
      b.box(side*w*.375,.304,.113,.143,.074,.027,iron)
    }
    b.box(0,h+.218,.314,w+.298,.134,.668,iron,0,[.133,0,0])
    b.box(0,h+.17,.639,w+.294,.068,.028,tin)
    b.box(0,h+.091,.204,.627,.037,.107,lit('fff2b7',-1.828))
    b.label(-w*.341,1.683,.121,.391,.157,'車庫前','923731','ebe0c4',.131,0,0,'sans-serif',20)
    b.label(-w*.341,1.531,.121,.391,.149,'駐車禁止','f3ead2','9a3233',.131,0,0,'sans-serif',20)
  })
}

/** Short rain hoods and textured door surrounds have no base posts in the
 * road. The door threshold and jambs remain aligned with the lot edge. */
export function porch(b:Kit,x:number,y:number,w:number,seed:number,c:Colours){
  const slatted=seed%3===2,pier=seed%3===1
  if(slatted){
    const slab=Math.min(w*.497,2.111)
    b.box(x,y*.5,.009,slab,y,.031,repeat('998372','siding',1.038,y*.65))
    for(let i of [-1,1]){
      const u=x+i*(slab*.5-.039)
      b.box(u,y*.5,.061,.092,y,.098,c.header)
      b.box(u,.187,.061,.109,.374,.119,'a9a3a1')
      b.rod([u,2.039,.052],[u,2.393,.529],.033,c.header,0)
    }
  }else if(pier){
    const slab=Math.min(w*.497,2.303)
    b.box(x,y*.489,.007,slab,y*.973,.036,repeat('b2967d','sandstone',slab*.496,y*.608))
    b.box(x,y-.079,.067,slab+.031,.094,.158,metal(c.frame))
  }
  if(w>5.933&&seed%4!==2){
    const u=x+.963
    b.box(u,1.987,.092,.126,.081,.183,iron)
    b.box(u,1.864,.132,.141,.244,.096,lit('ffda8c',-2.453))
    b.box(u,1.716,.118,.181,.054,.121,iron)
    b.box(u,2.027,.127,.167,.074,.161,iron)
  }
}
export function shutters(b:Kit,x:number,y:number,w:number,h:number,c:Colours,seed:number){
  const wood=seed%3===1
  for(let side of [-1,1]){
    const u=x+side*(w*.5+.191)
    b.box(u,y,.054,.234,h+.177,.106,wood?c.header:metal(c.frame))
    b.face(u,y,.112,.204,h+.093,repeat(wood?'755043':'968b81','blinds',1,1.177,.064))
    b.box(u,y-.489*h,.091,.238,.054,.089,iron)
  }
}
/** On the car owner's block a cantilevered polycarbonate roof projects over
 * the marked car bay. Brackets are all above head height, with no new posts. */
export function carPort(b:Kit){
  b.at(-.871,2.743,0,0,()=>{
    const d=2.688,w=4.641
    const skin=paint('83a6ad','glass',.436)
    for(let j=0;j<6;j++){
      const x=(j-2.5)*w/6
      b.box(x,-.118,d/2,w/6,.049,d,skin,0,[.089,0,0])
      b.box(x-w/12,-.118,d/2,.044,.083,d,tin,0,[.089,0,0])
    }
    b.box(w*.5,-.118,d/2,.044,.083,d,tin,0,[.089,0,0])
    b.box(0,-.241,d-.019,w+.047,.104,.094,iron)
    b.box(0,-.044,.079,w+.047,.17,.146,iron)
    for(let side of [-1,1]){
      const x=side*w*.361
      b.rod([x,-.147,d*.716],[x,.548,.067],.031,tin,0)
      b.box(x,.541,.073,.114,.246,.148,iron)
    }
  })
}

export function herbBox(b:Kit,x:number,y:number,w:number,seed:number){
  const r=rng(4171+seed),n=Math.ceil(w/.43)
  const box=sample(['925036','a76549','534544'],r())
  b.box(x,y,.092,w,.143,.146,box)
  b.box(x,y+.071,.091,w+.041,.043,.174,'b47753')
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*w/n,h=.203+r()*.184
    b.face(u,y+.069+h/2,.083,w/n+.172,h,foliage(j%3===2?1:4,j%2?'f2ddc2':'d6e3bf',.018),0,(r()-.5)*.207)
    if(j%3===1){
      b.face(u,y+h+.054,.178,.066,.073,'da6a66')
      b.face(u+.039,y+h+.027,.181,.077,.071,cream)
    }
  }
}
