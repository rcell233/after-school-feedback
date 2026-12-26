import {rectShape,type Polygon,type Builder,type Rect} from './blueprint.ts'
import {northRun,southRun,crossingGates,shimoPorts,atPort,siteFrame,stepsFoot,muralFoot,parcel,around,smallTheatre,rakuenDoor,crossingX,platformX,platformZ} from './shimoPorts.ts'
import {centralFork,shimoStreets,spot} from './shimoSurvey.ts'
import {wingSites} from './shimoWings.ts'

// The west approaches are shorter than the theatre loop. The fence follows
// the parcel backs and garden hedge, rather than a second collision boundary.
export const townEdge:Polygon=[
  [-66.5,-15.9],[-12.7,-15.9],[-12.7,-25.5],[-16.5,-25.5],[-16.5,-40.7],
  [13.759,-40.7],[13.759,-30.91],[22.3,-30.91],[22.3,-33.38],[61.3,-33.38],
  [61.3,6.72],[67.46,6.72],[67.46,36.35],[50.37,36.35],[50.37,43.18],[-13.64,43.18],[-13.64,15.7],[-66.5,15.7]
]
const marquee=siteFrame('street'),crossLane=around(...smallTheatre,0)
export const theatrePlot=parcel(marquee,-13.2,9.6,3.11,15)
export const stageletPlot=parcel(crossLane,-1.1,7.7,rakuenDoor,rakuenDoor+7.54)
export const skewerPlot=parcel(crossLane,-1.1,6.8,-10.45,-2.26)
export const boardingPlot=parcel(stepsFoot,-8.35,-1.816,-10.30,3.487)
export const upperPlot=parcel(stepsFoot,-1.816,3.85,-10.30,-3.913)
export const stairVoid=parcel(stepsFoot,-1.816,1.816,-3.913,3.299)
export const liveFlowerBox=parcel(stepsFoot,2.26,3.85,-3.89,3.56)
export const photoPlot=parcel(muralFoot,-5.95,2.18,-10.61,-2.292)
export const photoApron=parcel(muralFoot,-6.8,5.51,-2.292,4.28)
export const donguri:Rect=[-15.95,3.73,-40.14,-28.29]
const wells=(['wn','ws'] as const).map(k=>{
  const p=shimoPorts[k],w=p.width*.5
  const d=(k==='wn'?northRun:southRun)-3.484
  return [atPort(p,.239,w),atPort(p,.239,-w),atPort(p,d,-w),atPort(p,d,w)]
})
// Outside the walkable level crossing the sleepers sit below road grade.
// The sides are open to the track, behind the two continuous safety fences.
export const westBed:Rect=[-104,crossingX-3.49,-3.61,3.61]
export const vacantCuts:Polygon[]=[
  rectShape(westBed),
  parcel(stepsFoot,-1.816,1.816,-3.913,3.487),...wells,
  rectShape([-58.69,-44.95,platformZ-3.412,platformZ+3.412]),
  rectShape([platformX+12.966,0,platformZ-2.489,platformZ+2.489])
]
// The road and plaza cross the railway on either side of its three bays.
export const pierXs=[1.368,13.3,25.96,38.64,50.17,64.51,78.48]
export const piers=pierXs.flatMap(x=>[-6.588,-.736].map(z=>({x,z})))

export const serviceBays=[[13.73,25.531],[26.394,38.19],[39.064,49.731]] as const
export const theatreSigns=[
  [8.711,15.366,'→','本丸劇場'],
  [44.112,16.334,'↓','串カツ中田'],
  [50.621,29.356,'→','B1F']
] as const
export function shimoSites(d:Builder){
  const {mask,pad,wall,land,mark,sight}=d
  land(townEdge)
  for(let i=0;i<townEdge.length-1;i++){
    const a=townEdge[i],b=townEdge[i+1]
    const green=a[1]< -25&&a[0]<14||a[1]>35&&b[1]>35
    wall(green?'hedge':i===0||i===townEdge.length-2?'brick':'stone',green?1.246:1.152,green?.383:.216,a,b)
  }
  mask('本丸劇場',theatrePlot)
  mask('舞小劇場',stageletPlot)
  mask('串カツ中田',skewerPlot)
  mask('合同ビル',boardingPlot,upperPlot)
  mask('階段吹抜け',stairVoid)
  mask('階段脇の花壇',liveFlowerBox)
  mask('階段欄干',parcel(stepsFoot,1.816,2.26,-3.913,3.487))
  mask('本多スタジオ',photoPlot)
  mask('三脚',parcel(muralFoot,1.927,2.441,1.735,2.233))
  // Preserve the through crossing, two passages and the paid centre.
  // End the collision just inside the sill so the traveller can actually enter.
  mask('京王下北沢駅',[-58.44,-.384,-7.373,6.234],...wells)
  mask('踏切 西側',[-67,crossingX-3.37,-4.35,4.35])
  for(const s of [-1,1]){
    // The hedge returns along the tracks. The west edge of town is
    // still a walking boundary, never a wall across both running lines.
    wall('stone',1.152,.216,s<0?townEdge[0]:townEdge.at(-1)!,[-66.5,s*4.361])
    wall('steel',1.367,.087,[-99.7,s*4.361],[crossingX-3.213,s*4.361])
    wall('steel',1.267,.117,[crossingX+3.182,s*4.361],[-57.432,s*4.361])
  }
  const local=siteFrame('station')
  for(const [x,z,sign] of [[5.598,shimoPorts.wn.z,1],[5.592,shimoPorts.ws.z,-1]]){
    for(const s of [-1,1]){
      const u=x+1.209*s,v=z+1.826*sign
      mask('西口側壁',parcel(local,u-.147,u+.147,v-1.995,v+1.995))
    }
  }
  for(const [x,z,side,toward] of crossingGates){
    const k=toward?1:-1,u=x+side*k*.539,v=z-k*.211
    mask('踏切警報機',parcel(local,x-.106,x+.106,z-.12,z+.12),
      parcel(local,u-.409,u+.409,v-.297,v+.321))
  }
  for(const {x,z} of piers)mask('高架橋脚',[x-.342,x+.342,z-.304,z+.304])
  // The raised foundation closes the two service gaps between the piers.
  mask('高架下',[serviceBays[0][0],serviceBays[2][1],-6.898,-.558])
  for(const [x,z] of theatreSigns)mask('案内板',[x-.573,x+.573,z-.211,z+.211])
  mark('street','本丸剧场 · 剧场街',spot('T'),[-13.6,37.7,2.61,43.23],1.15)
  mark('bend','剧场后街 · STARRY',spot('Corner'),[21.47,68,4.99,43.23],1.17)
  mark('shimoeast','下北泽站 · 中央口',centralFork,[-39.1,22,-15.9,20.26],1.34)
  mark('station','井之头线 · 一号道口',spot('X'),[-72,-24,-16,16],1.148)
  mark('mural','涂鸦墙 · 本多工作室',spot('Mural'),[19.11,65.5,-34.57,-1.1],1.17)
  mark('ichiban','一番街 · 旧衣摊',spot('Post'),[-13.15,22.7,-36,1],1.14)
  mark('donguri','摇马公园',[-6,-34.2],[-20,10.5,-42.2,-26.7],1.134)
  wingSites(d)
  pad('station',[-5,10,-8.28,8.23])
  pad('forecourt',[-13.52,9.5,15.88,23.75])
  pad('promenade',[8.93,33.149,15.201,21.119])
  pad('theatre',[33.421,49.71,16.612,21.49])
  pad('alley',[43.54,49.84,8.15,29.67])
  pad('mews',[43.55,64.75,29.124,35.68])
  pad('mews',[-12.16,49.91,35.506,42.98])
  pad('forecourt',[-6.61,4.12,21.225,29.771])
  pad('walkcourt',[8.56,17.7,21.123,29.534])
  pad('forecourt',[17.055,34.26,20.9,28.9])
  pad('brick',[34.26,44.661,21.13,28.34])
  pad('mews',[61.855,67.37,10.74,31.68])
  pad('photo',photoApron)
  pad('garden',donguri)
  pad('park',[-10.498,-1.614,-35.459,-30.311])
  pad('plaza',[-65.71,-53.35,6.25,14.87])
  pad('plaza',[-65.71,-53.35,-14.53,-6.25])
  for(const path of shimoStreets){
    pad(path.road,path.apron,.004)
    for(const p of [path.a,path.b])if(!d.plan.nodes.includes(p))d.plan.nodes.push(p)
  }
  for(const [a,b,name] of [['O','T','本丸剧场'],['A','Corner','穿过两座小剧场'],['T','Lane','沿剧场通道去聚餐'],
    ['C','U','顺着灯箱走'],['N','Vintage','一番街门楼'],['StudioCross','Mural','合照墙'],
    ['WN','WS','一号平交道'],['ParkG','Park','木马旁的树荫']])sight(spot(a),spot(b),name)
  sight(spot('U'),[shimoPorts.club.x,shimoPorts.club.z],'沿花坛下楼')
}
