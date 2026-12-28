import type {Place} from '../world/types'
import type {V2} from '../engine/math'
import {builder,type Builder,type Facing,type PlotKind,type Rect} from './blueprint.ts'

export type OchaName='ochano'|'kandagawa'|'meidai'|'suruga'|'nichidai'
export type OchaUse='records'|'cafe'|'acoustic'|'electric'|'strings'|'annex'|'bass'|
  'office'|'campus'|'books'|'hotel'|'food'|'music'|'police'|'clinic'|'store'
export type OchaTower={
  area:Rect,face:Facing,floors:number,kind:OchaUse,district:OchaName,
  name:string,upper:string,ink:string,seed:number
}
export const ochaWidth=10.8,riverStart=-31.9,riverEnd=-55.361,waterLevel=-11.648
// Tree pits finish against the riverside fence. The two trees behind
// the benches use the ordinary street furniture survey further north.
export const riverPits=[-21.247,-13.508,13.239,20.662]
export const ochaRows:OchaTower[]=[]
/** Mostly party walls on Meidai-dori; yards with access from parallel
 * streets stay off this list. Only the outside of the station is ours. */
function block(district:OchaName,face:Facing,depth:[number,number],start:number,
  rows:[number,number,OchaUse,string,string,string][]){
  for(const [end,floors,kind,name,upper,ink] of rows){
    const area:Rect=face==='E'||face==='W'?[...depth,start,end]:[start,end,...depth]
    ochaRows.push({area,face,floors,kind,district,name,upper,ink,seed:2001+ochaRows.length})
    start=end
  }
}
block('ochano','E',[-26.091,-10.8],5.732,[
  [11.272,5,'records','ディスクユニオン','輸入盤・中古 CD','2c5673'],
  [16.693,4,'strings','ギタープラネット','エレキギター専門','403146'],
  [24.991,5,'acoustic','アコースティックプラネット','フォークギター','873b4b'],
  [32.643,4,'music','BIGBOSS 楽器','駅前店別館','2f5358']
])
block('ochano','W',[10.8,23.876],5.732,[
  [13.221,4,'acoustic','クロサワ楽器','アコースティック館','277778'],
  [17.314,4,'music','クロサワウインド','管楽器','77483a'],
  [21.353,3,'strings','セカンドハンズ','PART 2','494663']
])
block('ochano','N',[5.732,21.353],23.876,[
  [32.625,4,'store','茗渓書房','書籍・雑誌','376364'],
  [39.64,5,'cafe','珈琲と本','喫茶室 2F','654334']
])
block('meidai','W',[10.8,24.56],28.771,[
  [34,2,'annex','クロサワ楽器 別館','弦・小物・楽器用品','9b3636'],
  [42.8,5,'electric','クロサワ楽器','エレキギター本館','b14235'],
  [47.48,4,'music','御茶ノ水音楽社','輸入楽譜','3c577d'],
  [56.28,5,'electric','イシバシ楽器','御茶ノ水本店','d44f34'],
  [60.776,5,'strings','クロサワバイオリン','弦楽器','594547'],
  [66.238,4,'music','下倉楽器','楽器買取','ac3836'],
  [71.415,6,'food','名代 富士そば','そば・うどん','a44836']
])
block('meidai','E',[-25.24,-10.8],37.413,[
  [43.621,4,'music','リサイクル楽器','楽器買取','9d3541'],
  [49.912,4,'strings','中古ギター館','PART 1','313e6e'],
  [57.782,4,'books','楽譜の広場','ピアノ・管弦楽','835a3a'],
  [64.643,5,'records','クラシック館','レコード・CD','33385d'],
  [71.415,5,'office','駿河台','貸 会議室','456186']
])
block('nichidai','N',[28.771,42.817],24.56,[
  [32.07,2,'bass','ベース専門館','BASS CENTER','31727e']
])
block('suruga','E',[-52.145,-37.028],40.741,[
  [57.429,6,'office','同窓会館','駿河台','695767']
])
block('suruga','N',[83.711,103.74],-35.496,[
  [-12.566,12,'campus','リバティタワー','明治大学','644272']
])
block('kandagawa','S',[-86.128,-70.019],-34.355,[
  [-18.527,6,'office','湯島','受付','5c6877'],
  [3.402,7,'campus','東京医科歯科大学','御茶ノ水','336571'],
  [28.704,9,'clinic','附属病院','外来入口','416570']
])
export const ochaMarks:[OchaName,string,V2,Rect,number][]=[
  ['ochano','御茶之水桥口',[6.912,-4.59],[-29.092,40.086,-10.016,26.25],1.18],
  ['kandagawa','御茶之水桥',[7.516,-38.046],[-30.572,28.963,-75.709,-13.21],1.097],
  ['meidai','明大通乐器街',[8.331,38.442],[-25.621,25.041,27.79,72.047],1.241],
  ['suruga','骏河台旧书巷',[-31.2,35.0],[-44.5,-11.45,5.0,42.5],1.139],
  ['nichidai','乐器街后巷',[35.2,58.2],[24.5,40.5,9.445,75.5],1.051]
]
export const ochaLon=-63.53,ochaEast=62.769,lowerLimit=99.909
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
/** Elevation profile of the crest and the first descent south of the
 * hospital junction. The sample points and scale are documented in review. */
export function ochaDatum(z:number){
  return -.101*clamp((z-65.22)/10.704)-2.303*clamp((z-75.924)/23.985)
}
export const lanes:Rect[]=[
  [-6.124,6.124,-63.921,lowerLimit],
  [ochaLon,ochaEast,-1.628,1.769],
  [6.124,37.4,23.372,26.69],
  [ochaLon,ochaEast,74.722,79.114],
  [-58.98,-55.309,1.552,76.7],
  [34.614,37.398,26.416,74.918],
  [-30.072,-6.124,34.152,35.8],
  [-32.428,-29.682,1.552,74.867],
  [-23.571,21.485,-65.286,-61.447]
]
export function ochanoY(x:number,z:number){
  const base=ochaDatum(z)
  for(const [a,b,c,d] of lanes)if(x>a&&x<b&&z>c&&z<d)return base-.074
  return base
}
const marker=(id:OchaName)=>id as Place
const rear:(readonly [Rect,Facing,PlotKind,string,number])[]=[
  [[-43.5,-35.014,6.562,17.514],'E','cafe','まど喫茶',2126],
  [[-43.46,-35.78,18.684,26.044],'E','books','洋書の森',2136],
  [[-43.118,-35.81,27.613,36.844],'S','studio','録音室',2149],
  [[25.136,31.812,42.817,52.512],'E','studio','練習スタジオ',2167],
  [[25.229,31.713,53.951,61.487],'E','repair','楽器修理工房',2176],
  // A clear corner beside the luthier. Even the projecting tiles of the
  // gable must stay behind the next shop's open door along this lane.
  [[25.16,30.647,62.512,71.193],'S','food','ラーメン',2184],
  [[40.712,48.2,18.0,28.9],'W','books','駿河台書林',2215],
  [[40.712,48.189,29.557,37.899],'W','books','山の上書房',2199],
  [[40.985,47.616,38.478,44.653],'W','books','駿河台古書',2209],
  [[40.85,47.8,45.2,54.0],'W','cafe','茶房 坂の上',2216],
  [[40.85,47.8,54.6,63.8],'W','studio','明大弦楽堂',2217],
  [[40.85,47.8,64.4,73.2],'W','food','神田カレー堂',2218]
]
/** A dark steel barrier only at far-west & river-bank service edges.
 * South & Suruga edges use low waist-high Tokyo guardrails, greenery &
 * scenic campus/bookstore facades so Bocchi is never trapped or occluded. */
export const limitWorks:Rect[]=[
  [-44.2,-43.4,-3.557,41.6],
  [-27.557,-26.819,-70.028,-56.342],[23.241,24.032,-70.027,-56.336]
]
export const busStops:V2[]=[[-7.264,17.368],[7.369,45.151]]
export const signals:[number,number,number][]=[[-6.921,-3.052,1],[7.024,5.414,-1],[-6.973,71.965,1],[7.269,80.742,-1]]
export const roadCars:[number,number,number,string][]=[
  [-4.524,14.475,Math.PI,'e5ded1'],[-4.523,51.682,Math.PI,'973d54'],
  [4.556,31.899,0,'dce2ea'],[4.533,63.119,0,'3d5875'],
  [4.207,-24.716,0,'e5d9bd'],[-4.535,-41.161,Math.PI,'527773']
]
export const lamps:V2[]=[]
for(const s of [-1,1])for(const z of [-53.413,-39.948,-27.451,-14.201])lamps.push([s*6.631,z])
for(const s of [-1,1])for(const z of [6.31,18.718,30.799,42.989,55.191,67.726,83.533,93.917]){
  lamps.push([s*6.593,z+(s<0?.81:0)])
}
export const redHydrants:V2[]=[[7.094,16.72],[-7.192,43.734],[6.912,69.196]]
export const guardLines:[number,number][]=[
  [-56.778,-10.851],[8.018,21.227],[28.362,32.928],[37.846,46.051],
  [46.34,57.226],[57.482,70.301],[82.615,95.693]
]
function streets(d:Builder){
  const {plan,land,pad,shop,prop,line,mask,sight,mark}=d
  land([-44.2,39.9,-3.55,17.9],[-44.2,40.9,17.8,41.6],[-11.0,40.9,41.2,74.71],[-10.8,10.8,-56.606,-3.545],[-27.52,23.991,-70.027,-56.347])
  pad('ocha.paving',[-44.2,40.9,-3.55,41.6],0,'c9b8aa')
  pad('ocha.paving',[-11.0,40.9,41.2,75.75],0,'c9b8aa')
  pad('ocha.bridge',plan.land[3],0,'c6b8a3')
  pad('ocha.bank',plan.land[4],0,'bcaba1')
  for(const a of lanes)pad('ocha.road',a,-.074,'767484')
  for(const [key,label,p,r,v] of ochaMarks)mark(marker(key),label,p,r,v)
  for(const t of ochaRows){
    const kind:PlotKind=t.kind==='clinic'?'clinic':t.kind==='cafe'?'cafe':t.kind==='food'?'food':'studio'
    shop(kind,t.face,t.seed,t.area,t.name,marker(t.district))
    const [a,b,n,s]=t.area
    if(t.kind==='electric'){
      const mid=(s+n)/2
      mask('本館ショーウインドウ',[a-.586,a+.001,n,mid-1.09],[a-.586,a+.001,mid+1.09,s])
      if(t.name==='クロサワ楽器')mask('楽器買取の案内',[a-.699,a,35.724,36.844])
    }else{
      const h=['campus','office','hotel','clinic'].includes(t.kind)?.267:.527
      mask('店舗の陳列面',t.face==='E'?[b,b+h,n,s]:t.face==='W'?[a-h,a,n,s]:t.face==='N'?[a,b,n-h,n]:[a,b,s,s+h])
    }
  }
  for(const [r,f,k,text,seed] of rear){
    const l=shop(k,f,seed,r,text)
    if(seed===2126){
      l.host='suruga'
      l.entry=-.224
      l.interior={depth:6.72,counter:4.59,wings:[.61,1.59],clerk:12}
    }else if(seed===2136){
      l.host='suruga'
      l.entry=.103
      l.interior={depth:6.34,counter:4.21,wings:[.73,.634],clerk:11}
    }else if(seed===2176){
      l.host='nichidai'
      l.entry=.086
      l.interior={depth:5.99,counter:3.91,wings:[.679,.798],clerk:13}
    }else l.entry=false
  }
  // Scenic non-walkable Ochanomizu / Surugadai south & SW backdrop facades framing the
  // south intersection beside Liberty Tower and Suruga book alley.
  for(const [r,f,k,text,seed] of [
    [[10.8,23.8,83.4,95.5],'N','books','駿河台書店',2251],
    [[25.0,38.2,83.4,95.5],'N','cafe','明治通り珈琲',2267],
    [[39.6,50.5,83.4,95.5],'N','studio','御茶ノ水ホール',2281],
    [[-50.0,-37.2,83.4,95.5],'N','books','明大前文庫',2293],
    [[-48.5,-36.5,59.0,72.5],'E','books','神田古書堂',2309]
  ] as (readonly [Rect,Facing,PlotKind,string,number])[]){
    shop(k,f,seed,r,text)
    plan.lots[plan.lots.length-1].entry=false
  }
  mask('工事用仮囲い',...limitWorks)
  for(const [x,z] of signals)mask('信号機',[x-.134,x+.134,z-.134,z+.134])
  for(const [x,z] of lamps)mask('明大通り照明',[x-.147,x+.147,z-.148,z+.148])
  for(const [x,z] of redHydrants)mask('消火栓標識',[x-.068,x+.068,z-.068,z+.068])
  for(const [x,z] of busStops)mask('バス待合',[x-.49,x+.49,z-1.416,z+1.416])
  for(const [x,z] of roadCars)mask('駐車車両',[x-.862,x+.862,z-1.99,z+1.99])
  for(const s of [-1,1])for(const [n,f] of guardLines){
    mask('欄干',[s*6.19-.078,s*6.19+.078,n,f])
  }
  mask('御茶ノ水橋の親柱',[-10.798,-10.548,-56.58,-3.537],[10.548,10.798,-56.58,-9.107])
  mask('駅舎南壁',[10.8,25.369,-3.574,-3.453])
  line('fence',1.764,.182,[-43.8,-3.413],[-10.724,-3.413])
  line('fence',1.866,.152,[25.349,-3.421],[39.9,-3.421])
  // The shops on the east side open onto the alley. A railing only stands
  // where there is no house, a board fence in the slits between them.
  line('steel',1.02,.14,[39.85,-3.55],[39.85,17.87],[40.71,17.87])
  for(const [a,b] of [[28.9,29.56],[37.9,38.48],[44.65,45.2],[54,54.6],[63.8,64.4]])line('fence',1.41,.09,[40.93,a],[40.93,b])
  line('steel',1.02,.14,[40.88,73.2],[40.88,74.61])
  // Guard rails follow the kerb of the crossing in the south. On the
  // carriageway stand the trestles of the road works.
  line('rail',.82,.12,[-10.95,74.61],[-6.25,74.61])
  line('barrier',1.31,.547,[-5.93,74.42],[5.93,74.42])
  line('rail',.82,.12,[6.25,74.61],[40.81,74.61])
  line('hedge',.88,.36,[-10.95,71.45],[-10.95,74.42])
  // The book alley goes on behind a folding gate.
  line('hedge',.88,.36,[-36.62,41.35],[-32.63,41.35])
  line('gate',1.213,.171,[-32.51,41.35],[-29.6,41.35])
  line('hedge',.88,.36,[-29.48,41.35],[-25.4,41.35])
  line('steel',1.193,.147,[-27.096,-56.468],[-10.717,-56.468])
  line('steel',1.193,.147,[10.72,-56.468],[23.651,-56.468])
  for(const x of riverPits)mask('欄干の樹枡',[x-.408,x+.408,-57.171,-56.54])
  line('fence',1.208,.223,[-26.922,-69.948],[-18.65,-69.948])
  for(const [x,z] of [[-38.026,38.747],[31.165,23.124],[23.28,23.072],[38.9,44.9],[38.9,54.3],[-18.012,-58.24],[15.751,-58.219]]){
    prop('tree',x,z,0,.892,undefined,.624)
  }
  // Lush street trees & planters flanking the sunlit south intersection & Suruga backdrop.
  for(const [x,z,s] of [
    [-20.5,80.6,1.05],[-11.8,80.6,1.02],[11.8,80.6,1.06],[21.5,80.6,1.00],[31.2,80.6,1.04],[40.2,80.6,.98],
    [-13.4,73.4,.98],[-19.6,73.4,1.04],[-34.2,43.2,.98],[-27.6,43.2,1.02],[-34.8,53.0,1.04],[-27.6,55.0,.96]
  ] as [number,number,number][]){
    prop('tree',x,z,(x+z)*.13,s)
  }
  for(const [x,z] of [[-10.2,74.4],[10.4,74.4],[25.2,74.4],[38.8,74.4],[-26.4,40.4],[-35.2,40.4]] as [number,number][]){
    prop('pot',x,z,.2,.9,undefined,.42)
  }
  for(const [x,z,yaw,text] of [
    [10.328,-3.341,-Math.PI/2,'← 御茶ノ水橋|楽器街 →'],[-10.262,3.784,.154,'明治大学 ↓|JR 御茶ノ水駅 →'],
    [28.583,27.602,3.024,'楽器街 ←|本館・別館 ↙'],[36.428,72.098,2.912,'日本大学 →|明大通り ←'],
    [-29.2,36.2,-.142,'古書店 ←|明大通り →']
  ] as const)prop('guide',x,z,yaw,.941,text,.183)
  for(const [x,z,yaw] of [[-25.11,4.714,0],[-34.41,36.429,.512],[30.393,27.611,2.918],
    [32.902,45.535,1.571],[32.812,53.482,-1.514]]){
    prop('bike',x,z,yaw,.883,undefined,Math.abs(Math.sin(yaw))>.704?[.559,1.41]:[1.41,.559])
  }
  for(const [x,z,yaw] of [[-26.443,26.37,-1.571],[32.401,50.856,1.571],[32.014,69.659,1.571],[-34.466,10.621,1.571]]){
    prop('drink',x,z,yaw,.904,undefined,Math.abs(yaw)>1?[.728,1.012]:[1.012,.727])
  }
  for(const [x,z,yaw] of [[-27.147,13.606,0],[-34.643,26.784,-.923],
    // Tuck the pot between the jamb at z=49.838 and the vending machine.
    [32.176,50.095,.744],[32.253,43.391,-.959],
    [38.267,62.912,.346],[-11.461,3.715,-.386]]){
    prop('pot',x,z,yaw,.877,undefined,.467)
  }
  for(const [x,z] of [[33.672,35.367],[33.55,58.553],[28.411,23.09]])prop('lamp',x,z,.334,.986,undefined,.211)
  prop('books',-37.317,37.781,0,.836,undefined,[1.767,.744])
  prop('phone',-14.256,4.376,.053,.87,undefined,.951)
  prop('bench',15.284,-57.589,.002,.926,undefined,[1.66,.589])
  prop('bench',-18.426,-57.693,.002,.926,undefined,[1.666,.594])
  prop('mirror',32.938,43.518,-.371,.899,undefined,.146)
  prop('mirror',-35.018,36.957,.534,.844,undefined,.133)
  for(const [x,z] of [[-28.064,6.911],[-27.753,32.098],
    [33.415,28.034],[33.412,43.593],[33.688,58.952],[33.612,71.963]])prop('pole',x,z,0,.907,undefined,.297)
  plan.nodes.push([8.792,-6.667],[8.819,6.1],[9.277,24.77],[9.36,38.411],[9.36,51.88],[8.118,72.336],
    [33.521,25.321],[33.862,51.078],[33.056,73.626],[-7.937,73.85],
    [-27.899,34.326],[-32.2,34.8],[-30.8,4.0])
  sight([8.579,-5.611],[11.371,9.639],'桥口朝木吉他馆')
  sight([8.416,16.695],[10.983,37.92],'过小巷看旗舰店')
  sight([8.318,39.621],[8.413,-.524],'夕阳下沿明大通回站')
  sight([-7.742,-33.138],[26.492,-22.296],'桥栏外的中央线')
}
const space=builder([-69,69,-89,107],ochanoY)
streets(space)
export const ochanoTown=space.plan
