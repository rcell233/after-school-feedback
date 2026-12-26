import type {Kit} from '../engine/geometry'
import {metal,paint,repeat,sticker} from '../engine/art'
import {PI,rng,TAU,type V3} from '../engine/math'
import {foliage,verge} from '../scenes/green'
import {shimoY as gradeAt} from './shimoTerrain'
import {gardenTree} from './gardenTrees'
import {hydrangea} from './terraceGarden'

const chalk='f4edce',dark='4a4940',cedar='8f664d'
const green=metal('46736b'),bronze=metal('776855')

/** Low brick beds in the space between the record shop and the south
 * station entrance. Only the masonry occupies the edge of the paved walk. */
export function vinylBeds(b:Kit,width:number,depth:number){
  const brick=repeat('9b635b','brick',width*.724,.32),stone=paint('c5b3a1','sandstone')
  const n=-depth/2
  b.box(0,.119,0,width-.038,.261,depth-.026,brick)
  b.box(0,.247,0,width,.061,depth,stone)
  b.box(0,.272,-.241,width-.216,.027,depth-.732,repeat('698049','grass',width*.67,1.28))
  const count=Math.round(width/.932)
  for(let i=0;i<count;i++){
    const x=((i+.5)/count-.5)*(width-.25)
    hydrangea(b,x,.286,n+.594,.642+.095*Math.cos(i*2),(i>>1)%4,134+i)
    hydrangea(b,x,.286,n+1.661,.928+.091*Math.sin(i),3-(i>>1)%4,55+i)
    b.box(x,.284,n+.063,(width-.25)/count-.023,.051,.151,stone)
  }
  b.ao(0,.025,n,width+.09,.532,.452,true)
}

/** The old play court is built around a retained zelkova. The sleeper
 * edge is both a seat and a permanent low landmark for the photo spot. */
export function zelkovaSeat(b:Kit){
  const r=rng(3437),soil=paint('876f52','sand'),bark=paint('896644','bark')
  b.box(0,.081,0,8.113,.372,2.281,repeat('89715b','brick',4.23,.271))
  b.box(0,.259,0,7.909,.071,2.017,soil)
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const u=(j-1.5)*2.058
      b.box(u,.289,1.056*s,2.049,.156,.248,repeat(j%2?'997052':'896046','wood',1.697,.137),.014)
      b.box(u,.393,1.037*s,2.041,.079,.289,repeat(j%3?'bf9267':'b3855b','wood',1.711,.218),.012)
      for(const dx of [-.887,.887])b.cyl(u+dx,.436,1.059*s,.021,.008,bronze,6)
    }
    b.box(s*3.979,.343,0,.226,.177,1.823,paint(cedar,'wood'),.015)
  }
  b.ao(0,.019,0,9.538,3.472,.643,true)
  // The longest roots are independent of the canopy section. Anchor each
  // with tapered forks under the planting instead of a circular cone.
  for(let i=0;i<11;i++){
    const a=i/11*TAU+.238*r(),x=Math.cos(a),z=Math.sin(a)
    const v:V3=[x*(.489+.327*r()),.378,.521*z]
    const q:V3=[x*(1.23+.581*r()),.308,z*.842]
    b.rod([x*.137,.578,z*.11],v,.123,bark,6,.082)
    b.rod(v,q,.085,bark,6,.024)
    b.rod(v,[q[0]+.263,.298,q[2]-.194],.047,bark,5,.013)
  }
  for(const side of [-1,1]){
    verge(b,2.49*side,.299,0,2.563,1.576,73,235+side)
    for(let j=0;j<17;j++){
      const x=(1.67+r()*2.02)*side,z=(r()-.5)*1.19,h=.348+r()*.739
      const dye=foliage(j%5?j%3:4,j%2?'c8e2ab':'9ebc7e',.024)
      b.face(x,.303+h*.375,z,h*1.47,h,dye,r()*PI,.103*r(),-.25)
      b.face(x,.28+h*.413,z,h*1.12,h,dye,r()*PI,0,-1.033)
    }
    for(let j=0;j<16;j++)b.oval((.671+r()*3.112)*side,.291,(r()-.5)*1.682,.21+r()*.19,.159,.224,
      paint(j%2?'7c8557':'9fa36c','grass'),5)
  }
  const id=b.section('Donguri · mature zelkova',()=>gardenTree(b,0,.274,0,7.26,2347,'zelkova',.524,1.237,2.117),
    {padding:.68,releasePadding:.298})
  b.sight.part(id,'cap',()=>b.cyl(0,.456,0,.326,.431,bark,10,.212))
  // A faded species plate and the handle of the bag left on the seat.
  b.box(-2.19,.235,1.188,.715,.169,.027,bronze)
  b.label(-2.19,.234,1.205,.638,.121,'保存樹　ケヤキ',chalk,'',.071)
  b.box(2.08,.671,1.004,.468,.482,.224,paint('d8c89f','cloth'),.039)
  for(const z of [.95,1.085])b.wire([[1.94,.897,z],[1.955,1.094,z],[2.169,1.094,z],[2.186,.897,z]],.018,cedar,9,5)
  b.face(2.08,.694,1.119,.216,.207,sticker(4,.012,'e1c68d'))
}

/** Uneven cover follows the survey on the steep eastern side. Keep
 * the tree wells and leaf litter when a trunk is cut out of the view. */
export function leafLitter(b:Kit,cx:number,cz:number,floor:number){
  const r=rng(4054)
  for(const [x,z,radius] of [[58.168,-178.29,1.94],[62.24,-182.73,1.45],[70.38,-178.94,1.74],
    [71.914,-171.45,1.28],[57.04,-174.571,1.49]]){
    const at=(d:number,a:number):V3=>{
      const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d
      return [u-cx,gradeAt(u,v)-floor+.022,v-cz]
    }
    for(let j=0;j<7;j++){
      const a=j*TAU/7+r()*.472
      const u=at(.281*radius,a),v=at(radius*(.29+.303*r()),a+.121)
      b.rod([x-cx,gradeAt(x,z)-floor+.093,z-cz],u,.052,'926b4d',5,.034)
      b.rod(u,v,.033,'86634a',5,.006)
    }
    for(let i=0;i<92;i++){
      const a=r()*TAU,d=radius*(.17+.591*Math.sqrt(r())+.134*Math.sin(a*7+x))
      const [u,y,v]=at(d,a)
      const h=.089+r()**2*.228
      b.face(u,y+h*.343,v,h*1.61,h,{tile:'tuft',c:i%2?'97b96b':'d0c98f',wind:.014},a,.1,-r()*.922)
      const [p,q,t]=at(d*(1.17+r()*.617),a+.107)
      b.flat(p,q,t,.043+r()*.066,.026+r()*.047,['867545','c48948','a29147','d8af6d','96a24d'][i%5],a)
    }
  }
}

export function parkBoard(b:Kit){
  for(const s of [-1,1]){
    b.cyl(.761*s,.889,0,.047,1.968,green,8)
    b.base(.761*s,-.167,0,.174,.356,.182,'bcb6a8')
    b.cyl(.761*s,1.884,0,.054,.038,bronze,8)
  }
  b.box(0,1.201,0,1.576,1.221,.089,green,.027)
  b.box(0,1.052,.049,1.415,.776,.044,'cbbd95')
  b.label(0,1.622,.053,1.242,.197,'どんぐり公園',chalk,'',.146,0,0,'serif')
  b.label(0,1.622,-.053,1.242,.197,'北沢　遊び場',chalk,'',.131,PI)
  b.box(0,1.818,0,1.824,.082,.357,green,.011)
  b.box(0,1.831,.154,1.835,.036,.061,metal('8fa89b'))
  for(const [i,u] of [-.45,0,.462].entries()){
    b.face(u,1.068,.075,.405,.563,'f2e9cf',0,(1-i)*.046)
    if(i===0){
      b.disc(u,1.17,.089,.121,.01,'c14f45',16)
      b.disc(u,1.17,.101,.092,.012,chalk,16)
      b.box(u,1.167,.118,.147,.021,.013,dark)
      b.rod([u-.084,1.259,.128],[u+.084,1.081,.128],.016,'ba443b',5)
      b.label(u,.905,.092,.32,.125,'禁 煙','b0403d')
    }else{
      b.face(u,1.115,.093,.358,.338,sticker(i===1?2:7,.06))
      b.label(u,.882,.094,.342,.071,i===1?'ラジオ体操':'里親募集',dark)
    }
    b.disc(u,1.314,.104,.019,.023,'ad543b',6)
  }
  b.ao(0,.024,0,1.971,.528,.514,true)
}
