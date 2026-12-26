import type {Kit} from '../engine/geometry'
import type {Volume} from './mass'
import {paint,repeat,metal} from '../engine/art'
import {half,PI} from '../engine/math'
import {patch} from '../scenes/textiles'
import {iron,tin,cream,shade,type Colours} from './housingStyle'

/** Roof coordinates centre on the ridge; each edge negotiates its own drip
 * projection so a narrow fire break remains clear between adjacent eaves. */
function edges(m:Volume,turn=0){
  const lip=(i:number)=>{
    const edge=m.sides[(i+turn)%4]
    // Box gutters, ridge end caps and the rotated thickness of the metal
    // sheet take up the last 81 mm. In a shared wall they drain inboard.
    if(edge.clearance<.184&&m.roof!=='hip')return -.081
    return Math.min(m.roof==='bath'?.535:.311,Math.max(0,edge.clearance*.39-.115))
  }
  const halfX=(turn?m.depth:m.width)*.5,halfZ=(turn?m.width:m.depth)*.5
  return {left:halfX+lip(3),right:halfX+lip(1),front:halfZ+lip(0),back:halfZ+lip(2),halfX,halfZ}
}
export function receiver(b:Kit,x:number,y:number,z:number,angle=.471){
  b.at(x,y,z,angle,()=>{
    b.cyl(0,.744,0,.023,1.542,tin,6)
    b.cyl(0,.841,0,.035,.186,iron,6)
    for(let i=0;i<3;i++){
      const a=i*2.094
      b.rod([0,.719,0],[Math.cos(a)*.617,.007,Math.sin(a)*.432],.009,iron,4)
    }
    b.box(.07,1.52,0,1.128,.029,.031,iron)
    for(let j=0;j<7;j++)b.box((j-3)*.144+.023,1.523,0,.026,.032,.688-.046*j,tin)
    b.rod([-.473,1.518,-.323],[-.473,1.517,.323],.02,tin,5)
  })
}
function parapet(b:Kit,m:Volume,c:Colours){
  const {width:W,depth:D,eave:E,lot:{kind,seed}}=m
  b.box(0,E+.029,0,W+.047,.119,D+.049,repeat('c2bcb6','concrete',W*.511,D*.531,.091))
  for(let j=0;j<4;j++){
    const w=(j%2?D:W),d=(j%2?W:D)
    b.at(0,E,0,j*half,()=>{
      // The service side of the low record store drains into the planting
      // strip. No full-height parapet or condenser above the station lane.
      if(kind==='records'&&m.access&&j===2){
        b.box(0,.091,d/2-.052,w,.062,.15,tin)
        b.box(0,-.037,d/2+.012,w,.168,.046,c.header)
        return
      }
      b.box(0,.177,d/2-.082,w,.374,.161,c.surface(w,.374))
      b.box(0,.369,d/2-.077,w+.049,.071,.217,metal('80767b'))
      b.box(0,-.097,d/2+.017,w,.044,.051,shade)
      b.box(0,-.024,d/2+.024,w+.049,.071,.082,tin)
      for(let u=-w*.5+.213;u<w*.5-.149;u+=1.634)b.box(u,.371,d/2-.077,.031,.077,.221,'5b5663')
    })
  }
  const x=-W*.22,z=kind==='records'&&m.access?D*.112:-D*.194
  b.ao(x,E+.089,z,2.837,2.013,.57,true)
  for(let j=0;j<(W>5?2:1);j++){
    const u=x+j*1.083
    b.box(u,E+.194,z,.842,.25,.704,iron)
    b.box(u,E+.59,z,.924,.681,.816,metal('bcb7aa'),.032)
    b.cyl(u,E+.939,z,.333,.047,shade,13)
    b.cyl(u,E+.967,z,.306,.028,paint('7b737b','speaker'),13)
    for(let k=0;k<3;k++)b.box(u,E+.437+k*.137,z+.418,.774,.055,.036,iron)
    b.line([[u+.319,E+.237,z],[u+.469,E+.217,z],[u+.517,E+.12,z+.072],[u+.517,E+.12,D*.38]],.033,tin,5)
  }
  if(kind==='apartments'||kind==='inn'||kind==='clinic'){
    const x=W*.249,u=Math.min(D*.46,1.76)
    b.box(x,E+.739,0,1.512,1.479,u,repeat('d9cfbb','siding',1,.814))
    b.box(x,E+1.52,0,1.737,.106,u+.153,iron)
    b.box(x,E+.741,u/2,.763,1.294,.14,metal('857d75'))
    b.box(x-.258,E+.681,u/2+.091,.031,.206,.087,tin)
    if(kind==='apartments'){
      b.cyl(x,E+2.246,0,.667,1.416,metal('ccc1a7'),13)
      for(let k=0;k<3;k++)b.cyl(x,E+1.686+k*.576,0,.681,.053,iron,13)
      b.cyl(x,E+3.061,0,.709,.251,metal('958b7b'),13,.127)
    }
  }
  if(seed%2!==0)receiver(b,W*.19,E+.078,D*.235)
}

function pitches(b:Kit,m:Volume,c:Colours){
  const turn=m.roof==='cross'?1:0,{left,right,front,back,halfX,halfZ}=edges(m,turn)
  const {eave:E,rise:R,roof,lot:{seed}}=m
  const span=front+back,mid=(front-back)*.5,rooftile=roof==='glass'?'glass':roof==='corrugated'?'steel':'shingle'
  const wall=roof==='glass'?paint('788e89','glass',.331,-.724):c.surface(halfX*2,R)
  b.at(0,0,0,half*turn,()=>{
    b.shape(0,E-.073,0,[[-halfX,0],[halfX,0],[halfX,.118],[0,R+.068],[-halfX,.118]],halfZ*2,wall)
    for(const side of [-1,1]){
      const run=side<0?left:right,len=Math.hypot(run,R),pitch=Math.atan2(R,run)
      b.at(side*run*.5,E+R*.5,mid,[0,0,-side*pitch],()=>{
        b.box(0,0,0,len+.016,.164,span,'e2d4bd')
        const p=roof==='glass'?paint('97c3ac','glass',.477,-1.393):repeat(c.roof,rooftile,len/2.419,span/2.131,.238)
        b.flat(0,.086,0,len+.017,span,p)
        for(let u of [-1,1]){
          b.box(0,.009,u*span*.5,len+.054,.215,.105,iron)
          b.box(0,-.037,u*(span*.5+.061),len+.017,.102,.043,cream)
          b.box(0,-.132,u*(span*.5-.054),len+.033,.043,.089,c.header)
        }
        if(roof==='glass'||roof==='corrugated'){
          const count=Math.ceil(span/(roof==='glass'?.743:.437))
          for(let j=1;j<count;j++)b.box(0,.108,(j/count-.5)*span,len,.037,.036,roof==='glass'?tin:metal('466b76'))
          if(roof==='glass')for(let x of [-1,0,1])b.box(x*len*.249,.118,0,.054,.041,span,tin)
        }
        if(roof==='bath'){
          for(let j=0;j<16;j++)b.box(0,.101,(j/15-.5)*span,len,.077,.092,metal('4e5361'))
        }
        if(m.lot.kind==='house'&&[301,773,911].includes(seed)&&side===1){
          const a=Math.min(2.267,len*.779),d=Math.min(4.59,span*.659)
          b.box(0,.116,0,a,.081,d,iron)
          for(let i=0;i<2;i++)for(let j=0;j<4;j++)b.flat((i-.5)*a/2,.161,(j-1.5)*d/4,a*.5-.038,d*.25-.026,repeat('354566','tile',1.5,1.47,.46))
        }
      })
      b.box(side*run,E-.046,mid,.131,.159,span+.102,iron)
      b.box(side*run,E+.051,mid,.134,.042,span+.118,tin)
      if(seed%4===0||roof==='bath'){
        const n=Math.max(3,Math.round(span/.767))
        for(let i=0;i<n;i++)b.box(side*run,E-.032,(i/n-.5)*span+mid+.113,.161,.156,.039,shade)
      }
    }
    b.rod([0,E+R+.064,-back-.057],[0,E+R+.064,front+.057],roof==='bath'?.181:.116,iron,8)
    for(const side of [-1,1]){
      if(m.sides[(turn+(side===1?0:2))%4].exposure==='party')continue
      b.at(0,E,side*halfZ,side<0?PI:0,()=>{
        if(roof==='glass'){
          b.box(0,.443,.057,.052,.896,.087,tin)
        }else if(R>.62){
          b.box(0,R*.347,.031,.612,R*.327,.092,iron)
          b.face(0,R*.347,.079,.558,R*.291,paint('988981','blinds'))
          if(roof==='bath'){
            b.box(0,R*.321,.121,1.489,.811,.133,paint('824732','wood'))
            b.disc(0,R*.317,.196,.331,.032,'ead4a1',16)
            b.label(0,R*.32,.218,.691,.604,'湯','874735','',.142,0,0,'serif')
          }
        }
      })
    }
    if((!m.isShop&&seed%3!==1)||m.lot.kind==='row')receiver(b,-.209,E+R-.037,-halfZ*.37,-.33)
  })
}
function hips(b:Kit,m:Volume,c:Colours){
  const {left,right,front,back}=edges(m)
  const {eave:E,rise:R}=m
  const W=left+right,D=front+back
  const a=(right-left)/2,z=(front-back)/2
  const runX=Math.max(.028,(W-D)*.5),runZ=Math.max(.028,(D-W)*.5)
  b.at(a,E,z,0,()=>{
    b.box(0,-.031,0,W,.192,D,iron)
    b.box(0,-.117,0,W-.069,.109,D-.069,'ede2cd')
    for(let j=0;j<4;j++){
      const w=j%2?D:W,d=j%2?W:D
      const q=j%2?runZ:runX,t=j%2?runX:runZ
      b.at(0,0,0,j*half,()=>{
        patch(b,2,1,(s,l)=>[(s-.5)*(w*(1-l)+2*q*l),.061+l*R,d*.5*(1-l)+t*l],repeat(c.roof,'shingle',w/2.491,d/3.722,.257))
        b.rod([-w*.5,.077,d*.5],[-q,R+.069,t],.069,iron,6)
        b.box(0,-.033,d*.5,w+.04,.166,.084,metal('666376'))
      })
    }
    b.box(0,R+.064,0,runX*2+.113,.116,runZ*2+.113,iron,.021)
    if(m.lot.kind==='house')receiver(b,0,R+.111,0,1.312)
  })
}
export function roof(b:Kit,m:Volume,c:Colours){
  if(m.roof==='parapet')parapet(b,m,c)
  else if(m.roof==='hip')hips(b,m,c)
  else pitches(b,m,c)
}
