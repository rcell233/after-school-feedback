import {offset,type Builder,type Footprint,type Polygon,type Rect} from './blueprint.ts'
import type {V2} from '../engine/math'
import {locator,wells,places,omeBusStop,schoolMasts,parkMasts,schoolTurn} from './koenjiSurvey.ts'

/** Coordinates in the Itsuka frame. Both shops face west along the
 * school road. The two pitches include the same full-depth back rooms. */
export const frontage={
  x:-2.275,z:8.168,post:[-3.725,8.747],pole:[-2.692,6.031],board:[-3.226,12.192],
  light:[-3.699,5.82],pots:[-2.658,9.596],notice:[.682,16.845]
} as const
export const twins=[
  {title:'理容 アオキ',cx:0,width:5.122,depth:5.915},
  {title:'小麦の庭',cx:5.444,width:5.766,depth:5.915}
]
const corner=locator('itsuka')
const shops=twins.map(t=>corner.box(frontage.x+(t.depth-.105)/2,frontage.z+t.cx,t.depth+.105,t.width))
export const schoolBlock:Polygon=[
  [-94.524,56.184],[-49.766,56.184],[-49.766,65.875],[-38.047,65.875],
  [-38.047,109.462],[-94.524,109.462]
]
export const templeLot:Rect=[-11.109,.517,23.859,40.281]
export const studyHall:Rect=[-8.084,-1.219,24.089,31.808]
export const entrancePosts:V2[]=[[-29.635,-23.887],[-23.828,-23.943]]
export const deli:Rect=[-29.513,-23.816,34.857,41.542]
export const clearSpace:Footprint[]=[
  [-29.688,-16.042,-26.535,-12.516],[-29.617,-16.013,0,13.571],
  [-54.734,-37.884,31.686,45.647],[-49.743,-38.019,55.611,65.844],
  [-32.563,-17.447,8.694,27.156],[-42.097,-33.572,15.435,26.429],
  [-37.77,-30.743,23.128,56.819],[-31.584,-25.074,34.655,41.79],
  [-131.61,65.93,-17.134,4.682],templeLot,
  [-34.373,-19.201,-25.481,-19.872]
]
function parkSite({mask}:Builder){
  const {box,at}=locator('park')
  const rows=(label:string,objects:number[][])=>mask(label,...objects.map(([x,z,w,h])=>box(x,z,w,h??w)))
  rows('松ノ木児童遊園 石囲い',[
    [-8.191,-.441,.214,14.138],[8.191,-2.497,.214,10.012],[8.191,5.923,.214,1.259],
    [8.086,-2.382,.216,9.853],[0,-7.107,16.476,.281],[-7.962,3.983,.271,3.696],
    [-7.131,5.97,2.122,.44],[7.127,5.97,2.12,.44]
  ])
  rows('防護柵',[[-7.371,2.375,1.521,.103],[7.371,2.375,1.521,.103],[-7.326,5.712,1.47,.112],[7.326,5.712,1.47,.112]])
  rows('植込み',[
    [-2.221,6.164,8.792,.577],[5.546,6.164,3.772,.6],[-5.873,-6.621,3.844,.935],[5.293,-6.608,5.093,.769],
    [-7.779,-4.031,.647,3.772],[-7.817,.421,.789,3.481],[7.837,-4.252,.516,3.593],[7.848,.048,.557,3.27]
  ])
  rows('欅',[[-6.511,-4.997,.529],[-6.923,.165,.582],[1.055,-5.833,.574],[7.262,-5.678,.569],
    [6.524,1.814,.511],[-7.253,6.128,.491],[7.898,5.92,.472]])
  rows('街灯',[[4.896,5.677,.171],[-6.07,-1.658,.176]])
  rows('ベンチ',[[-1.126,-5.733,2.31,.597]])
  mask('南の腰掛け',offset(at(5.8,-1.113),at(6.767,.811),.536))
  rows('水飲み場',[[-6.645,2.479,.889,.636]])
  rows('自転車',[[-6.588,-6.147,1.706,.409],[-7.796,-3.581,.362,1.598]])
  rows('地球儀',[[-5.138,-3.468,2.34,2.34]])
  mask('すべり台',offset(at(1.52,-2.551),at(6.309,-3.235),.894,.091))
  const swing=(u:number,v:number)=>at(-.751+u*Math.cos(.186)-v*Math.sin(.186),1.367+u*Math.sin(.186)+v*Math.cos(.186))
  for(const side of [-1,1]){
    for(const front of [-1,1]){
      const [x,z]=swing(side*2.137,front*1.154)
      mask('ブランコの支柱',[x-.059,x+.059,z-.059,z+.059])
    }
    mask('ブランコの囲い',offset(swing(side*2.826,-2.145),swing(side*2.826,2.145),.081))
  }
  mask('ブランコの囲い',offset(swing(-2.826,-2.145),swing(2.826,-2.145),.089))
}
function schoolSite(d:Builder){
  const {mask,line}=d,{box}=locator('shuka')
  mask('秀華高校 校地',schoolBlock)
  mask('昇降口',box(-14.58,3.046,.48,3.24),box(-14.58,9.044,.48,3.65))
  mask('正門 石垣',box(-8.779,1.276,11.774,.311),box(-3.39,1.148,.572,4.428),box(-3.39,10.682,.572,4.729))
  for(const side of [-1,1]){
    const v=5.917+side*2.322
    mask('正門 門柱',box(-3.292,v,.831,.968),box(-3.586,v+side*.823,.344,1.024))
  }
  mask('自転車置場',box(-8.091,2.375,5.575,2.186),box(-11.853,2.616,.762,.607))
  mask('植木鉢',box(-5.142,9.265,2.876,2.441),box(-13.265,9.917,2.672,.981),box(-13.261,8.857,2.254,.757),
    box(-13.883,1.943,.622,.654))
  mask('校門前の欅',box(-5.919,.716,.606,.619),box(-12.173,.258,.483,.461))
  mask('校門前の街灯',box(-2.992,1.144,.177,.18))
  mask('案内板',box(2.452,7.947,.263,.242))
  line('brick',1.021,.423,[-49.502,56.401],[-94.41,56.401],[-94.41,109.311],[-38.138,109.311],[-38.138,68.135])
}
function station(d:Builder){
  const {mask}=d,{box}=locator('ome')
  for(const [x,u,n,s] of wells){
    const z=15.972
    mask('東京メトロ 新高円寺駅',[x+.192,u+.476,n-.492,s+.492])
    for(const side of [-1,1])mask('階段手すり',box(6.216,z+side*1.443,.753,.283))
    mask('駅案内',box(6.512,z-1.91,.584,.519))
  }
  mask('自動販売機',box(5.872,12.991,1.729,.84))
  mask('バス案内',box(...omeBusStop,.872,.503))
  mask('駅の案内柱',box(-7.514,-5.949,.158,.153))
  for(const [x,z]of entrancePosts)mask('ルック商店街門柱',[x-.166,x+.166,z-.174,z+.174])
  d.pad('plaza',[-31.048,-8.272,2.621,10.414])
  d.pad('plaza',[-30.311,-8.254,-25.78,-16.012])
  d.pad('plaza',[-31.98,-29.77,17.986,30.512])
  // One broad crossing from the shopping arcade to the bus stop. The
  // old stop line put a waiting car across the mouth of the arcade.
  for(const [l,r] of [[-48.773,-48.773],[places.Junction[0],places.Stop[0]],[3.011,3.011]])
    d.pad('zebra',[l-1.809,r+1.809,-12.625,-.375])
}
function matsunoki(d:Builder){
  const {mask}=d,{box}=locator('matsu')
  mask('小麦の庭・青木理容',...shops)
  mask('郵便ポスト',corner.box(...frontage.post,.761,.991))
  mask('焼きたて看板',corner.box(...frontage.board,.711,.732))
  mask('理髪店のサイン',corner.box(...frontage.pole,.287,.287))
  mask('松ノ木三丁目',corner.box(...schoolTurn.sign,.182,.195),corner.box(...schoolTurn.mirror,.188,.176))
  mask('植木鉢',corner.box(frontage.pots[0],frontage.pots[1]+.675,.451,1.808))
  mask('生垣・掲示板',corner.box(...frontage.notice,5.25,.697))
  mask('街灯',corner.box(...frontage.light,.265,.265))
  mask('惣菜さくら',deli,box(4.821,8.487,.865,2.07))
  mask('児童遊園標識',box(-3.017,12.693,.304,.938),box(-7.461,17.43,.126,.181),box(2.639,21.854,.198,.241))
  mask('街灯',box(-3.017,16.658,.196,.201),box(3.271,5.672,.196,.201))
  d.pad('park',[-54.656,-38.022,31.664,45.655])
  d.pad('yard',[-49.61,-38.137,56.346,65.676])
}
function eastTemple(d:Builder){
  const {mask,line}=d
  mask('梅里の庫裡',studyHall)
  mask('庫裡の石壇',[-8.56,-.857,31.734,32.868])
  mask('鐘楼',[-9.561,-7.412,34.031,36.011])
  mask('山門抑え',[-8.451,-7.948,39.836,40.313],[-5.329,-4.826,39.836,40.313])
  line('stone',1.484,.263,[-8.25,40.124],[-10.978,40.124],[-10.978,23.727],[.382,23.727],[.382,40.124],[-4.919,40.124])
  d.pad('sand',templeLot)
  d.pad('templewalk',[-7.879,-5.448,32.653,45.63])
}
/** What stands at the edge of the walk. Garden walls run behind the houses
 * and between two of them, never across a street. Private lanes go on
 * behind a folding gate, and the pavements of the avenue behind trestles. */
function limits(d:Builder){
  const wall=(style:'hedge'|'concrete'|'brick',...run:V2[])=>d.line(style,style==='hedge'?1.427:1.279,style==='hedge'?.431:.23,...run)
  const gate=(a:V2,b:V2)=>d.wall('gate',1.213,.171,a,b)
  const works=(a:V2,b:V2)=>d.wall('barrier',1.31,.547,a,b)
  // North of the avenue, and round the shops of LOOK street.
  wall('hedge',[-58.8,-17.75],[-58.8,-27.8],[-41.5,-27.8])
  wall('concrete',[-41.5,-27.8],[-41.5,-36.42]);gate([-41.5,-40.75],[-41.5,-36.48])
  wall('concrete',[-41.5,-40.81],[-41.5,-65.4],[-31.1,-65.4])
  works([-30.75,-65.1],[-21.95,-65.1])
  wall('brick',[-21.6,-65.4],[-13,-65.4],[-13,-40.81]);gate([-13,-36.48],[-13,-40.75]);wall('brick',[-13,-36.42],[-13,-30.6])
  d.wall('fence',1.613,.14,[-8.71,-28.7],[-7.56,-28.7])
  wall('concrete',[-.74,-27.8],[12.5,-27.8],[12.5,-17.75])
  works([12.5,-17.3],[12.5,-12.8]);works([12.5,-.2],[12.5,4.4])
  // Down the east side to the corner of the service lane.
  wall('hedge',[12.5,4.7],[12.5,17.33]);gate([12.5,17.39],[12.5,22.09]);wall('concrete',[12.5,22.15],[12.5,45.52])
  gate([12.5,45.58],[12.5,49.72]);wall('hedge',[12.5,49.78],[12.5,55.6],[-3.4,55.6])
  wall('concrete',[-3.4,55.6],[-3.4,66.94]);gate([-3.4,67],[-3.4,70.87])
  wall('concrete',[-3.4,70.93],[-3.4,80.9]);wall('hedge',[-3.4,80.9],[-31.3,80.9]);wall('concrete',[-31.3,80.9],[-31.3,72.9])
  gate([-31.35,72.6],[-37.94,72.6])
  // The west side, behind the houses that face the playground.
  wall('brick',[-66,56.2],[-66,49.78]);gate([-66,49.72],[-66,45.58])
  wall('concrete',[-66,45.52],[-66,29.6]);wall('hedge',[-66,29.6],[-66,18.1])
  wall('concrete',[-66,10.3],[-66,4.6],[-58.8,4.6])
  works([-58.8,4.4],[-58.8,-.2]);works([-58.8,-12.8],[-58.8,-17.3])
}
/** Five bays let by the month, where the houses opposite the playground
 * used to stand between it and everyone who came down the garden lane. */
export const bays:{area:Rect,x:number[],cars:[bay:number,colour:string,nose:1|-1][]}={
  area:[-54.31,-39.18,49.77,55.98],x:[-52.51,-49.74,-46.97,-44.2,-41.43],cars:[[0,'7f9aa6',1],[2,'e8dfd0',1],[3,'9d4a47',-1]]
}
function carPark(d:Builder){
  const {area,x,cars}=bays
  d.pad('bays',area)
  for(const [bay,colour,nose] of cars)d.prop('car',x[bay],53.02,nose*Math.PI/2,.97,colour,[1.91,3.83])
  d.line('hedge',1.093,.431,[-54.62,49.9],[-54.62,55.98]);d.line('hedge',1.093,.431,[-38.93,49.9],[-38.93,55.98])
  d.mask('駐車場 案内',[-39.72,-39.44,50.02,50.3])
  d.mask('車止め',...x.flatMap(u=>[-.61,.61].map((v):Rect=>[u+v-.31,u+v+.31,55.09,55.27])))
}
export function sites(d:Builder){
  station(d)
  parkSite(d)
  matsunoki(d)
  schoolSite(d)
  eastTemple(d)
  carPark(d)
  for(const [x,,z] of [...schoolMasts,...parkMasts])
    d.mask('電柱',[x-.196,x+.196,z-.196,z+.196])
  limits(d)
  // Itsukaichi-kaido is dug up from kerb to kerb at the edge of the walk.
  const [x,z]=places.WExit
  d.mask('車止め',[x-1,x+1.595,z-3.935,z+3.935])
  d.pad('works',[x,x+4,z-3.935,z+3.935])
}
