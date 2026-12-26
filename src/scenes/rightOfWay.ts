import type {Kit} from '../engine/geometry'
import {metal,repeat,paint,lit} from '../engine/art'
import {rng} from '../engine/math'

const web=metal('674e51',.226),zinc=metal('878795',.442)
const steel=metal('c1b1a0',.667),side=metal('57515d',.259)
export const runSpan=.624*96
const height=-1.026

// Follow the same sleeper pitch, rail height and gauge as the platform.
// A separate, lower landscape stays beneath the station during departure.
export function roadbed(b:Kit){
  b.flat(0,-2.432,0,runSpan,38,repeat('626068','road',32,17))
}

export function formation(b:Kit){
  const r=rng(119)
  const y=height
  b.box(0,y-.588,1.687,runSpan,.728,8.147,repeat('83797c','road',27,4))
  for(const z of [0,4.291]){
    b.box(0,y-.318,z,runSpan,.276,3.182,repeat('908684','road',32,1.721))
    for(let i=0;i<96;i++){
      const x=(i-47.5)*.624
      b.box(x,y-.143,z,.229,.114,2.221,r()<.4?'968780':'807678')
      if(z>0)for(const s of [-1,1]){
        b.box(x,y-.084,z+s*.534,.191,.044,.278,'463d47')
        const a=r()*.139+.063
        b.box(x+.223,y-.173,z+s*(.854+r()*.623),a,.066,a*.752,r()>.37?'6d6467':'a79f8d',0,[.261,r()*3,.173])
      }
    }
    for(const s of [-1,1]){
      b.box(0,y-.055,z+s*.534,runSpan,.098,.044,web)
      b.box(0,y-.014,z+s*.534,runSpan,.028,.084,steel)
    }
  }
  // A narrow cable trough in the six-foot, precast coping outside the
  // running line, then a maintenance footway on the downhill side.
  b.box(0,y-.165,2.146,runSpan,.268,.544,side)
  b.box(0,y-.465,6.594,runSpan,.408,1.854,repeat('797479','paver',31,1))
  for(const i of [-1,1]){
    b.box(0,y-.671,i<0?-2.525:7.493,runSpan,1.582,.338,repeat('897c75','concrete',28,.814))
    b.box(0,y+.131,i<0?-2.525:7.493,runSpan,.092,.39,'b2a498')
  }
  for(let i=0;i<24;i++){
    const x=(i-11.5)*runSpan/24
    b.box(x,y-.012,2.146,2.462,.088,.593,zinc)
    b.box(x,y-.242,5.949,2.484,.106,.624,'99908a')
    b.box(x,y-.18,6.114,2.472,.037,.067,'cc9c47')
    b.box(x,y+.437,7.476,.071,.627,.066,zinc)
    if(i%3===1){
      b.box(x,y-.159,6.782,1.044,.214,.711,side)
      b.box(x,y+.255,6.839,.952,.826,.529,metal('a49e95'))
      b.box(x,y+.681,6.819,1.003,.05,.59,'c4b8a9')
      b.box(x,y+.349,6.57,.71,.313,.026,repeat('534e53','blinds',1,.298))
      b.box(x,y+.066,6.565,.266,.161,.047,lit('f3ce74',.424))
    }
  }
  b.box(0,y+.765,7.476,runSpan,.057,.064,zinc)
  b.box(0,y+.515,7.476,runSpan,.033,.046,zinc)
  // Trackside garden wall. These plants and the feet of the supports
  // belong to the same loop as the rails, even on the return journey.
  b.box(0,-2.177,8.56,runSpan,.656,1.994,repeat('745e51','concrete',29,1))
  b.box(0,-2.133,-3.313,runSpan,.626,1.523,repeat('7d796e','concrete',31,1))
  for(let i=0;i<55;i++){
    const x=(i-27)*runSpan/55,h=r()*.628+.486
    b.oval(x,-1.829+h*.413,8.396+r()*.259,1.463,h*1.766,1.641,paint(['667944','7b9449','5b783e','789755'][i%4],'concrete'),5)
    if(i%3===0){
      b.oval(x,-1.839+h,8.123,.477,.373,.482,r()>.5?'aa7f9a':'7277ac',4)
    }
  }
}

export function serviceRoad(b:Kit){
  const r=rng(78)
  // Between the houses the cable road continues under the retaining
  // wall. Give the city stretch kerbs, weep holes and gravel shoulders.
  b.box(0,-2.289,-6.621,runSpan,.262,5.079,repeat('837e80','road',34,4))
  b.box(0,-1.683,-8.546,runSpan,1.416,1.314,repeat('7d7e74','paver',29,1))
  b.box(0,-.973,-7.983,runSpan,.128,.267,'b3aa9b')
  for(const z of [-4.331,-7.418]){
    b.flat(0,-2.145,z,runSpan,.097,'d2caaf')
    b.box(0,-2.136,z+(z<-5?-.261:.226),runSpan,.181,.354,repeat('aca299','concrete',19,.51))
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*runSpan/8
    b.box(x,-1.265,-7.885,.162,.135,.021,'3f3c44')
    b.flat(x-.382,-2.149,-7.105,.763,.296,repeat('45404a','blinds',1,.715))
    b.box(x,-1.639,-7.716,.133,1.052,.151,'dccdb0')
    b.box(x,-1.292,-7.717,.141,.259,.158,'b87b4d')
    for(let j=0;j<6;j++)b.oval(x+(j-2.5)*1.244,-.799,-8.53,1.886,.763+.638*r(),1.156,paint(['56703c','788a41','789457'][j%3],'concrete'),6)
    if(i%2===0)for(const s of [-1,1])
      b.flat(x,-2.137,-5.754+s*.322,1.527,.113,'d7c89e',s*.46)
  }
}
