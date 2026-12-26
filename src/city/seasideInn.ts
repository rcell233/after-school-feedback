import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import type {Volume} from './mass'
import type {Colours} from './housingStyle'
import {doorstep,sill,type Grade} from './housingGrade'
import {lantern} from '../scenes/shops'
import {foliage} from '../scenes/green'

const brass=metal('c79958',.446), cedar=paint('654033','wood',.114)
const shadow='362c38', porcelain=metal('e5d5bd',.336)
const sky=paint('557686','glass',.485,-.37)
const paper=paint('efd2a1','cloth',.029,-.817)

/** The two lodging houses look towards the sea. One has a low timber
 * gallery with paper screens, the other has an enclosed bay and a brass
 * rail. The name is on the outside fascia, clear of the balcony slab. */
export function innFront(b:Kit,m:Volume,c:Colours,grade:Grade,eaves:number){
  const {width:w,ceiling:h}=m
  const timber=m.lot.seed===823, frame=timber?cedar:metal(c.trim)
  const side=timber?1:-1
  const door=w*(timber?.164:-.135),span=timber?1.661:1.952
  const entry=sill(grade,door,span)
  const left=door-span/2,right=door+span/2
  const trim=timber?brass:porcelain
  const glass=timber?paper:sky

  b.box(0,.243,.018,w-.014,.502,.143,repeat(timber?'625050':'948980','sandstone',w*.516,.46))
  b.box(0,h-.209,.06,w,.43,.147,frame)
  b.box(0,h-.468,.078,w-.011,.112,.182,trim)
  for(const [a,u] of [[-w/2+.084,left],[right,w/2-.084]]){
    const x=(u+a)/2,d=u-a,n=Math.max(1,Math.round(d/(timber?.846:1.196)))
    b.box(x,1.433,.032,d,2.117,.102,shadow)
    b.box(x,.436,.082,d,.119,.151,frame)
    for(let j=0;j<n;j++){
      const center=a+(j+.5)*d/n
      b.face(center,1.47,.091,d/n-.057,1.933,glass)
      if(timber){
        for(const t of [-1,0,1])b.box(center+t*d/n*.248,1.467,.106,.019,1.944,.027,cedar)
        b.box(center,1.088,.119,d/n-.017,.031,.028,cedar)
        b.box(center,1.942,.119,d/n-.017,.031,.028,cedar)
      }else{
        b.box(center,1.933,.108,d/n-.033,.043,.028,porcelain)
        b.face(center,2.183,.108,d/n-.079,.349,paint('93c4be','glass',.524,-.731))
        b.box(center,.715,.108,d/n-.027,.054,.053,brass)
      }
    }
    for(let j=0;j<=n;j++)b.box(a+j*d/n,1.449,.107,.073,2.017,.089,frame)
    if(timber){
      b.box(x,.667,.127,d,.366,.073,repeat('653e33','wood',d,.421))
      b.box(x,2.36,.117,d,.196,.111,cedar)
    }else if(d>1.76){
      b.box(x,.592,.123,d-.235,.206,.128,repeat('7b6150','brick',d*.5,.239))
      for(let j=0;j<3;j++)b.face(x+(j-1)*d*.299,.87,.172,d*.404,.461,foliage(4,'dfe7b3',.01))
    }
  }

  doorstep(b,grade,door,span+.142,entry)
  b.at(door,entry,0,0,()=>{
    b.box(0,1.24,.104,span+.082,2.476,.094,frame)
    for(const s of [-1,1]){
      b.face(s*span*.243,1.267,.156,span*.476-.049,2.016,timber?paint('8b7557','glass',.268,-.348):sky)
      b.box(s*.123,1.069,.182,.032,.542,.048,brass)
      b.box(s*span*.526,1.283,.106,.108,2.554,.142,frame)
      if(timber)for(let j=0;j<5;j++)b.box(s*(.141+j*.136),1.107,.168,.034,1.776,.023,cedar)
    }
    b.box(0,.243,.154,span,.083,.039,trim)
    b.box(0,1.654,.163,span,.046,.034,frame)
    b.face(0,.793,.177,.611,.186,paint('ede0c3','cloth'))
    b.label(0,.794,.19,.517,.132,'本日満室','69413b','',.11,0,0,'serif')
    if(timber){
      b.box(0,2.296,.231,span+.271,.052,.054,cedar)
      for(const s of [-1,1])b.box(s*span*.542,2.297,.184,.055,.069,.152,brass)
      // Four loose cotton panels over the double sliding doors.
      for(let j=0;j<4;j++){
        const x=(j-1.5)*span/4
        b.box(x,1.967,.243,span/4-.018,.684,.026,paint(c.accent,'cloth'),0,[.045,0,0])
        b.label(x,1.926,.272,.325,.359,c.name[j],'ffeacb','',.187,0,0,'serif',48)
        b.box(x,1.677,.268,span/4-.025,.018,.013,'cca875')
      }
    }else{
      b.box(0,2.255,.153,span,.24,.072,frame)
      b.label(0,2.256,.198,span-.22,.165,'お宿　岩 本 楼','fffbe3','',.438,0,0,'serif')
    }
  })

  b.sight.part(eaves,'shell',()=>{
    const reach=timber?.983:.869, edge=h-.471
    b.box(0,edge+.06,reach/2,w-.029,.151,reach,frame)
    if(timber){
      b.box(0,edge+.148,reach/2,w-.043,.147,reach+.112,repeat('444752','shingle',w*.879,.831,.24),0,[.178,0,0])
      for(let j=0;j<=19;j++)b.box((j/19-.5)*(w-.232),edge-.014,reach*.726,.087,.089,reach*.616,cedar)
      b.box(0,edge+.021,reach,w-.046,.119,.074,metal('536169'))
      for(const s of [-1,1]){
        const x=door+s*(span/2+.369)
        b.box(x,edge-.042,.576,.095,.135,.761,cedar)
        lantern(b,x,edge-.534,.621,'お宿','fa9c55',.775)
      }
    }else{
      b.box(0,edge-.05,reach/2,w-.024,.067,reach,porcelain)
      b.box(0,edge-.016,reach,w-.035,.194,.068,metal(c.accent))
      b.box(0,edge+.094,reach,w-.036,.04,.071,brass)
      for(const x of [-w*.32,0,w*.32])b.box(x,edge-.091,.461,w*.229,.027,.163,lit('fff9d3',-1.337))
    }
    const width=timber?3.281:w-.129
    b.box(timber?door:0,edge+.227,reach-.017,width,.492,.119,frame,.023)
    b.box(timber?door:0,edge+.233,reach+.042,width-.081,.437,.031,timber?shadow:c.accent)
    b.label(timber?door:-.384,edge+.238,reach+.07,timber?2.872:2.229,.366,c.name,'ffdfa2','',.345,0,0,'serif',52)
    if(!timber){
      b.label(w*.292,edge+.219,reach+.072,1.412,.135,'IWAMOTORO','fff4db','',.459)
      for(const i of [0,1,2])b.box(-w*.406,edge+.146+i*.084,reach+.062,.731,.025,.015,porcelain)
    }
  })

  for(let i=1;i<m.floors;i++){
    const y=h+(i-1)*2.734,n=timber?3:2,d=(w-.268)/n
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*d
      b.box(x,y+1.244,.02,d-.104,1.891,.079,frame)
      b.face(x,y+1.232,.068,d-.218,1.786,timber?paint('645658','glass',.244,-.228):sky)
      b.box(x,y+1.244,.079,.046,1.799,.063,frame)
      b.box(x,y+1.866,.075,d-.159,.048,.052,frame)
      if(timber)for(const s of [-1,1])b.box(x+d*.332*s,y+1.084,.074,d*.141,1.471,.025,paper)
      if(!timber){
        b.face(x+d*.303,y+1.089,.092,d*.265,1.461,repeat('e4d6c4','blinds',.881,1.618))
        b.box(x,y+2.263,.141,d-.039,.173,.497,porcelain)
      }
    }
    const z=timber?.53:.671
    b.box(0,y+.056,z/2,w-.11,.115,z,frame)
    b.box(0,y+.111,z,w-.112,.141,.082,timber?cedar:porcelain)
    b.box(0,y+.861,z-.038,w-.18,.082,.091,trim)
    for(let j=0;j<=n*3;j++)b.box((j/(n*3)-.5)*(w-.233),y+.496,z-.051,.047,.746,.056,frame)
    if(timber){
      b.box(0,y+.385,z-.044,w-.209,.063,.056,cedar)
      for(let j=0;j<=n;j++)b.box((j/n-.5)*(w-.271),y+1.357,.11,.104,2.625,.159,cedar)
      b.box(0,y+2.378,.119,w-.072,.143,.265,cedar)
    }else{
      b.box(0,y+.518,z-.102,w-.25,.606,.044,paint('568d93','glass',.51))
    }
  }

  // A vertical enamel plaque can be read from the footbridge, above
  // the storey line. Its two brackets land on the gallery edge.
  const x=side*(w/2-.473),y=h+1.416,z=timber?.704:.813
  for(const s of [-1,1])b.box(x,y+s*1.031,z/2,.151,.08,z+.069,frame)
  b.box(x,y,z,.771,2.464,.188,frame,.037)
  b.box(x,y,z+.098,.701,2.392,.042,trim)
  b.box(x,y,z+.123,.637,2.336,.018,timber?c.accent:'fff1d4')
  for(let i=0;i<c.name.length;i++)b.label(x,y+((c.name.length-1)/2-i)*.529,z+.139,.509,.526,c.name[i],
    timber?'ffead2':c.accent,'',.26,0,0,'serif',54)
}
