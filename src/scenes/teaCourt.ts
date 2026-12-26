import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {half} from '../engine/math'
import {paint,metal,repeat} from '../engine/art'
import {pot} from './green'

const cedar=paint('996343','wood',.184),ink=paint('4d3e38','wood',.188)
const brass=metal('d2a565',.338),cream='ffe5bd'

function teaService(b:Kit){
  // A lacquer tray, a side-handled red clay pot and three little porcelain
  // tasting cups. Thin tea shows through the celadon glaze.
  b.cyl(0,.022,0,.321,.044,'61333a',20)
  b.ring(0,.046,0,.308,.013,'b77347',[half,0,0],20)
  const clay=paint('a75239','ceramic',.27)
  b.lathe(-.065,.046,-.073,[[.061,0],[.118,.037],[.127,.087],[.069,.151],[.058,.153]],clay,14)
  b.cyl(-.065,.206,-.073,.085,.021,clay,14,.075)
  b.oval(-.065,.232,-.073,.044,.037,.044,ink,8)
  b.rod([-.161,.142,-.074],[-.282,.224,-.074],.038,clay,8,.021)
  b.rod([-.055,.14,-.152],[.013,.151,-.304],.033,clay,9,.048)
  for(const [x,z] of [[-.12,.142],[.085,.169],[.195,-.012]]){
    b.cyl(x,.058,z,.088,.015,ink,12)
    b.cyl(x,.121,z,.043,.109,cream,12,.071)
    b.ring(x,.153,z,.063,.005,'416174',[half,0,0],12)
    b.cyl(x,.177,z,.061,.004,'99a448',12)
  }
}

function counter(b:Kit){
  b.ao(0,.009,0,3.246,1.431,.76,true)
  for(const s of [-1,1])for(const e of [-1,1])b.box(s*1.214,.414,e*.392,.107,.82,.105,ink)
  b.box(0,.371,0,2.596,.128,.851,cedar)
  for(let i=-7;i<=7;i++)b.box(i*.173,.515,.408,.136,.591,.041,cedar)
  b.box(0,.846,0,2.811,.107,1.056,cedar,.023)
  b.box(.223,.907,0,1.858,.023,.956,repeat('525b4e','cloth',2,.97))
  b.box(.223,.67,.532,1.858,.493,.033,paint('445d48','cloth'))
  b.label(.205,.706,.553,1.38,.301,'茶 の は な',cream,'',.109)
  for(const x of [-.606,1.051])b.box(x,.667,.552,.018,.481,.012,cream)
  b.at(-.151,.923,.088,.121,()=>teaService(b))
  for(let j=0;j<3;j++){
    const x=.341+j*.278,h=j===1?.337:.294
    const colour=['556b54','9f4c42','547980'][j]
    b.cyl(x,.921+h/2,-.175,.114,h,paint(colour,'steel',.214),12)
    for(const t of [.953,.927+h])b.cyl(x,t,-.175,.118,.019,brass,12)
    b.cyl(x,.945+h,-.175,.119,.026,colour,12)
    b.label(x,1.086,-.055,.143,.139,['茎','煎','玉'][j],cream,'',.062)
  }
  b.box(.602,.947,.271,.863,.046,.354,ink)
  for(let j=0;j<6;j++){
    const x=.346+j%3*.251,z=.216+Math.floor(j/3)*.131
    b.box(x,1.005,z,.22,.081,.109,j%3?'dad099':'f7c698',.014)
    b.box(x,1.009,z,.053,.083,.111,'a75749')
  }
  b.at(-.986,.901,.078,-.092,()=>{
    b.cyl(0,.037,0,.341,.067,'b08248',20)
    b.cyl(0,.076,0,.314,.023,paint('738445','grass'),20)
    for(const y of [.055,.089])b.ring(0,y,0,.324,.016,'e5c383',[half,0,0],20)
    b.box(0,.222,-.221,.035,.367,.033,cedar)
    b.box(0,.372,-.204,.589,.243,.034,'d2ad7d')
    b.label(0,.374,-.181,.563,.227,'ご自由に','48483c',cream,.098,0,0,'serif',30)
  })
}

/** Small public forecourt, in the same datum as the morning market.
 * The seated view faces the baskets and the crossing, with no tall gate. */
export function teaCourt(w:World){
  const b=w.kit
  b.section('Market · loose tea counter',()=>b.at(-44.011,.019,-12.094,-half,()=>counter(b)))
  b.section('Market · tea house pots',()=>{
    pot(b,-43.851,.019,-10.174,1.096,'7d8791',5)
    pot(b,-44.177,.019,-10.431,.658,'bb7055',4)
  })
  b.at(-46.187,.021,-12.512,half,()=>{
    b.ao(0,.006,0,2.238,.879,.79,true)
    for(const x of [-.751,.751])b.box(x,.193,0,.104,.391,.381,ink)
    for(let k=-1;k<=1;k++)b.box(0,.413,k*.155,1.882,.076,.144,cedar,.008)
    for(const x of [-.436,.436]){
      b.box(x,.485,.013,.74,.075,.418,paint('b04f49','cloth'),.021)
      for(const side of [-1,1])b.box(x+side*.286,.524,.013,.018,.006,.407,'edc491')
    }
  })
  w.inspect('试饮台上的茶杯',-44.604,-11.917,[
    '竹牌上写着「请自取」。托盘上摆着三杯刚沏的茶。','摊主又拿出一只杯子。“还有个背吉他的姑娘吧？昨天也站在那根电线杆后面呢。”'
  ],'第四只茶杯',1.196)
  w.restSeat('在茶铺歇脚',-45.934,-12.864,{r:1.134,
    seat:[-46.062,-12.948],exit:[-45.321,-12.914],lift:.112})
}
