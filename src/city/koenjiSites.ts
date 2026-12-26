import {offset,type Builder,type Footprint,type Polygon,type Rect,type Material} from './blueprint.ts'
import type {V2} from '../engine/math'
import {locator,neighborhood,wells,places,omeBusStop,schoolMasts,parkMasts,schoolTurn} from './koenjiSurvey.ts'

/** Walk-up shops face the old footpath inside the curve, not the metro.
 * The back elevation, meter boxes, gutters and kitchens follow these same
 * corner points. No global rotation is applied to the neighbouring lots. */
export const diagonal=-2.193
export function shopPoint(u:number,v:number):V2{
  const c=Math.cos(diagonal),s=Math.sin(diagonal)
  return [-26.875+u*c+v*s,16.658-u*s+v*c]
}
export const twins=[
  {title:'理容 アオキ',cx:0,width:5.122,depth:5.915},
  {title:'小麦の庭',cx:5.443,width:5.766,depth:5.915}
]
export const branchShop:Polygon=[
  shopPoint(-2.561,.071),shopPoint(8.326,.071),shopPoint(8.326,-5.915),shopPoint(-2.561,-5.915)
]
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
  mask('昇降口',box(-14.58,3.072,.48,3.292),box(-14.58,9.008,.48,3.722))
  mask('正門 石垣',box(-8.779,1.276,11.774,.311),box(-3.39,1.148,.572,4.428),box(-3.39,10.682,.572,4.729))
  for(const side of [-1,1]){
    const v=5.917+side*2.322
    mask('正門 門柱',box(-3.292,v,.831,.968),box(-3.62,v-side*.839,.243,1.095))
  }
  mask('自転車置場',box(-8.091,2.375,5.575,2.186),box(-11.853,2.616,.762,.607))
  mask('植木鉢',box(-5.142,9.265,2.876,2.441),box(-13.265,9.917,2.672,.981),box(-13.261,8.857,2.254,.757),
    box(-13.883,1.943,.622,.654))
  mask('校門前の欅',box(-5.919,.716,.606,.619),box(-12.173,.258,.483,.461),box(3.924,9.123,.582,.536))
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
  d.pad('plaza',[-31.048,-8.272,2.621,13.889])
  d.pad('plaza',[-30.311,-8.254,-25.78,-16.012])
  d.pad('plaza',offset([-21.99,7.68],[-34.447,22.47],7.08,1.34))
  d.pad('paver',offset([-34.908,21.661],[-34.908,28.873],5.93))
  // One broad crossing from the shopping arcade to the bus stop. The
  // old stop line put a waiting car across the mouth of the arcade.
  for(const [l,r] of [[-48.773,-48.773],[places.Junction[0],places.Stop[0]],[3.011,3.011]])
    d.pad('zebra',[l-1.809,r+1.809,-12.625,-.375])
}
function matsunoki(d:Builder){
  const {mask}=d,{box}=locator('matsu'),corner=locator('itsuka')
  mask('小麦の庭・青木理容',branchShop)
  mask('郵便ポスト',corner.box(-4.717,8.747,.752,.969))
  mask('焼きたて看板',corner.box(-3.647,7.343,.711,.732))
  mask('理髪店のサイン',corner.box(-1.372,4.761,.231,.232))
  mask('松ノ木三丁目',corner.box(...schoolTurn.sign,.182,.195),corner.box(...schoolTurn.mirror,.188,.176))
  mask('掲示板',corner.box(-4.212,12.688,.232,5.269))
  mask('生垣',corner.box(-4.006,12.681,.811,5.094))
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
  d.pad('templewalk',[-7.879,-5.448,32.653,41.04])
}
export function sites(d:Builder){
  station(d)
  parkSite(d)
  matsunoki(d)
  schoolSite(d)
  eastTemple(d)
  for(const [x,,z] of [...schoolMasts,...parkMasts])
    d.mask('電柱',[x-.196,x+.196,z-.196,z+.196])
  for(let i=0;i<neighborhood.length;i++){
    const a=neighborhood[i],b=neighborhood[(i+1)%neighborhood.length]
    const style:Material=i===2||i===5?'screen':(['hedge','brick','concrete','stone'] as const)[(i*7)%4]
    d.wall(style,style==='hedge'?1.427:style==='screen'?1.984:1.279,style==='hedge'?.431:.23,a,b)
  }
  for(const [key,point,approach]of [['W',places.W,places.WA],['WExit',places.WExit,places.X],['E',places.E,places.EB]] as const){
    const [x,z]=point,[a,b]=approach,yaw=Math.atan2(a-x,b-z)
    const t=key==='E'?3.6:4.022
    const center:V2=[x+Math.sin(yaw)*1.388,z+Math.cos(yaw)*1.388]
    const u=key==='WExit'?3.935:5.902
    const cap=(s:number):V2=>[center[0]+u*s*Math.cos(yaw),center[1]-u*s*Math.sin(yaw)]
    // Work pits are filled out to the retaining wall. Their rear corners
    // used to leave a 45 cm wedge behind the mesh on a bend.
    const behind=key==='WExit'?-1:0
    const base=(s:number):V2=>[x+u*s*Math.cos(yaw)+behind*Math.sin(yaw),z-u*s*Math.sin(yaw)+behind*Math.cos(yaw)]
    d.mask('車止め',offset(cap(-1),cap(1),.412),[cap(-1),cap(1),base(1),base(-1)])
    d.pad('works',offset([x+t*Math.sin(yaw),z+t*Math.cos(yaw)],point,key==='WExit'?7.871:12.226))
  }
}
