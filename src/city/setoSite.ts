import type {Builder,Footprint,Polygon,Rect} from './blueprint.ts'
import type {V2} from '../engine/math'

/** The local section is aligned with the rendered Route 16, X to the east,
 * Z to the south. Heights are in the local world frame. */
export const setoBounds:Rect=[-97.5,-73.15,-70.8,-43.4]
export const axis=-51.53,low=.426,high=1.448
export const rearX=-82.072,southEdge=-48.414,gateX=-76.482
export const flowerY=high+.453,offeringY=high+.429
export const ramp:Rect=[gateX,-73.54,-48.229,-46.81]
export const mainHall:Rect=[-89.536,-84.718,axis-3.043,axis+3.043]
export const linker:Rect=[-91.532,-89.467,axis-1.357,axis+1.357]
export const sanctuary:Rect=[-94.732,-91.447,axis-2.056,axis+2.056]
export const veranda:Rect=[-88.981,-87.323,-48.543,-47.936]
export const office:Polygon=[[-85.824,-47.128],[-77.674,-47.128],[-76.668,-46.127],[-76.668,-43.723],[-85.824,-43.723]]
export const timber:Rect=[-76.073,-75.091,-64.707,-60.613]
export const northerly:Rect=[-80.429,-77.336,-64.634,-62.08]
export const smallHall:Rect=[-86.873,-84.529,-63.124,-60.942]
export const waterBasin:Rect=[-79.386,-78.638,-56.986,-55.211]
export const shrineRock:Rect=[-95.766,-91.182,-60.943,-56.852]
export const leftShelf:Rect=[-97.5,-91.343,southEdge,-43.4]
export const forest:Polygon=[
  [-97.5,-43.4],[-94.976,-43.4],[-94.431,-45.516],[-95.283,-47.248],
  [-95.438,-54.917],[-94.663,-57.396],[-94.092,-59.361],[-93.435,-60.863],
  [-92.283,-62.368],[-89.651,-63.923],[-86.467,-64.777],[-81.11,-65.435],
  [-77.453,-66.328],[-75.626,-65.972],[-73.15,-66.126],[-73.15,-70.8],[-97.5,-70.8]
]

export type Flight={id:string,area:Rect,axis:'x'|'z',steps:number,bottom:number,top:number}
function west(id:string,end:number,center:number,w:number,gap:number,n:number,bottom:number,top:number):Flight{
  return {id,area:[end,end+gap*n,center-w*.5,center+w*.5],axis:'x',steps:n,bottom,top}
}
export const stoneStairs:Flight[]=[
  west('first',gateX,axis,3.394,.33,3,0,low),
  west('main',rearX,axis,3.084,.327,7,low,high),
  west('north',rearX,-59.041,1.814,.327,7,low,high),
  west('garden',leftShelf[1],-46.185,1.762,.327,7,low,high),
  west('ledge',shrineRock[1],-58.727,1.442,.359,3,high,flowerY),
  west('offering',-84.276,axis,2.076,.319,3,high,offeringY)
]
export const pillarBase:V2[]=[[-74.466,axis-1.742],[-74.466,axis+1.742]]
export const stoneLights:V2[]=[[-74.972,axis-2.801],[-74.972,axis+2.801]]
export const redLights:V2[]=[[-79.634,axis-1.796],[-79.634,axis+1.796]]
export const guards:V2[]=[[-82.764,axis-2.458],[-82.764,axis+2.458]]
export const upperLights:V2[]=[[-83.962,axis-1.391],[-83.962,axis+1.391]]
export const smallLights:V2[]=[[-78.694,-49.415],[-82.628,-57.616],[-82.648,-60.476],[-90.651,-57.561],[-90.671,-59.757]]
export const posts:V2[]=[[-79.55,-57.417],[-77.531,-57.417],[-79.55,-54.807],[-77.531,-54.807]]
export const cedar:V2[]=[[-77.523,-48.502],[-77.463,-59.365],[-85.015,-55.964],[-82.698,-62.842],[-94.13,-46.103],[-88.31,-62.58]]
export const islets:Rect[]=[
  [-78.521,-76.642,-49.011,-47.668],[-78.663,-76.651,-60.23,-58.66],
  [-86.192,-84.474,-56.482,-55.529],[-83.373,-81.463,-63.483,-62.273],
  [-94.431,-93.81,-46.487,-45.656],[-89.558,-87.117,-63.179,-61.886]
]
/** Footprints of visible rails and retaining edges. These are deliberately
 * absent along either public entrance and across each flight of steps. */
export const rails:Rect[]=[
  [-76.524,-76.333,-66.427,axis-1.697],[-76.524,-76.333,axis+1.697,ramp[2]],
  [-76.524,-76.333,-46.81,-43.417],
  [gateX,-73.581,-46.962,-46.803],[gateX,-74.411,-48.262,-48.163],
  [-82.181,-81.951,-65.637,-59.948],[-82.181,-81.951,-58.134,axis-1.542],
  [-82.181,-81.951,axis+1.542,southEdge],
  [-91.343,rearX,southEdge-.128,southEdge+.108],[-91.406,-91.231,southEdge,-47.066],
  [-91.406,-91.231,-45.304,-43.431],
  [-97.489,-73.157,-43.631,-43.418],
  [-94.918,-91.181,-60.984,-60.811],[-94.918,-91.181,-56.934,-56.776],
  [-91.223,-91.083,-60.943,-59.448],[-91.223,-91.083,-58.006,-56.861]
]
/** The closed side of every stair has both a stone cheek in the render
 * and a corresponding narrow wall in the navigation mesh. */
export function cheeks(f:Flight):Rect[]{
  const [l,r,n,s]=f.area
  return f.axis==='x'?[[l,r,n-.133,n],[l,r,s,s+.133]]:[[l-.133,l,n,s],[r,r+.133,n,s]]
}
const inside=([l,r,n,s]:Rect,x:number,z:number)=>x>=l&&x<=r&&z>=n&&z<=s
export function setoY(x:number,z:number){
  if(!inside(setoBounds,x,z))return 0
  if(inside(ramp,x,z))return low*(ramp[1]-x)/(ramp[1]-ramp[0])
  for(const q of stoneStairs){
    if(!inside(q.area,x,z))continue
    const s=q.axis==='x'?(q.area[1]-x)/(q.area[1]-q.area[0]):(q.area[3]-z)/(q.area[3]-q.area[2])
    return q.bottom+(q.top-q.bottom)*Math.min(q.steps,1+Math.floor(s*q.steps+1e-8))/q.steps
  }
  if(inside(shrineRock,x,z))return flowerY
  if(x<=-84.276&&x>=-84.744&&Math.abs(z-axis)<=1.038)return offeringY
  if(x<=rearX&&z<=southEdge||inside(leftShelf,x,z))return high
  return x<=gateX?low:0
}
export const payDesk:V2=[-79.216,-47.127]
export const restSeat:V2=[-83.911,-47.419]
export const portable:Rect[]=[
  [-93.793,-92.794,-45.322,-44.485],[-94.161,-93.202,-47.832,-46.788],
  [-94.328,-93.417,-56.437,-55.362]
]
export const notice:Rect=[-75.398,-75.067,-60.382,-58.683]
export const nameStone:Rect=[-74.804,-74.029,-45.985,-45.118]
export const southSeat:Rect=[-74.891,-74.388,-45.046,-43.921]
export function setoSite(d:Builder){
  const {land,pad,mask,sight,plan}=d
  land(setoBounds)
  // Namespaced pads are drawn here at the actual tread height. The general
  // street substrate stays flush with the east edge.
  const ground:[string,Footprint,number,string][]=[
    ['seto.road',[gateX,-73.15,-70.8,-43.4],0,'b9afa2'],
    ['seto.court',[-97.5,gateX,-70.8,-43.4],low,'d2b790'],
    ['seto.upper',[-97.5,rearX,-70.8,southEdge],high,'bda586'],
    ['seto.left',leftShelf,high,'bda586'],
    ['seto.rock',shrineRock,flowerY,'b2a499'],
    ['seto.office',office,low,'c7b8a2']
  ]
  for(const [kind,area,y,col] of ground)pad(kind,area,y,col)
  for(const q of stoneStairs){
    mask('石階の袖壁',...cheeks(q))
    pad('seto.stair.'+q.id,q.area,q.top,'b9afaa')
  }
  pad('seto.ramp',ramp,low,'c1bdb2')
  mask('社叢林',forest)
  mask('岩窟の前石',[-94.39,-93.636,-59.612,-57.841])
  mask('社殿',mainHall,linker,sanctuary,veranda,[-95.581,-89.287,-54.415,-48.697])
  mask('拝殿の基壇',[-84.718,-84.262,axis-3.034,axis-1.038],[-84.718,-84.262,axis+1.038,axis+3.034])
  mask('社務所',office,[restSeat[0]-.72,restSeat[0]+.72,-47.621,-47.121])
  mask('授与所', [payDesk[0]-1.08,payDesk[0]+1.394,payDesk[1]-.566,payDesk[1]])
  mask('境内社',smallHall,northerly,...portable)
  mask('手水鉢',waterBasin)
  mask('玉垣',...rails)
  mask('蛇混柏',timber)
  mask('植込み',...islets)
  mask('参道脇',notice,nameStone,southSeat)
  for(const [label,positions,dia] of [
    ['鳥居',pillarBase,.573],['石燈籠',stoneLights,.891],['朱塗燈籠',redLights,.366],
    ['狛犬',guards,.711],['常夜燈',upperLights,.384],['道明り',smallLights,.226],
    ['手水舎の柱',posts,.162]
  ] as const)for(const [x,z] of positions)mask(label,[x-dia/2,x+dia/2,z-dia/2,z+dia/2])
  for(const x of [-85.351,-82.311,-79.216,-77.681])mask('社務所の縁柱',[x-.063,x+.063,-48.063,-47.936])
  for(const p of [[-73.742,axis],[-78.451,axis],[-83.991,axis],[-87.873,-46.033],
    [-90.757,-46.201],[-80.995,-59.032],[-89.397,-58.706],[-91.566,-58.801],[-74.027,-47.597]] as V2[])plan.nodes.push(p)
  sight([-73.48,axis],[-85.998,axis],'石鸟居后的拜殿与铃绳')
  sight([-83.832,axis],[-73.15,axis],'回望国道与琵琶岛方向')
  sight([-78.293,-47.71],[-92.977,-49.937],'社务所后侧的连栋殿顶')
  sight([-82.746,-59.084],[-93.943,-59.006],'社叢岩壁下的石祠')
}
