import {builder,distance,offset,type Builder,type Footprint,type Polygon,type Rect,type StreetPlan,type PlotKind,type Facing} from './blueprint.ts'
import {escarRuns} from './enoshimaPorts.ts'
import {hillsideSite,lateralHeight,slopeFlights} from './enoshimaEastPlan.ts'
import type {V2} from '../engine/math'
import type {Place} from '../world/types'

/** North points down, in agreement with the Fujisawa guide. The two
 * Benten bridges have different alignments and are separated by the R134
 * pedestrian underpass. It runs straight below the highway, from the end
 * of Subana-dori to the head of the sea bridge. The beach lies across the
 * mouth of the vehicle bridge, over the zebra crossing at its signal.
 * No street scene owns a walking boundary. */
export const districtBounds:Rect=[-111,42,-243,33]
export const seaY=-1.414,beachY=-1.16
export const bankEast=-27.22,bankWest=-8.84
export const bridgeZ=-31.24,islandZ=-117.82,quayY=.276
export const foot=-167.721,axis=-41.104,redY=3.594,gateY=6.438
export const streetY=2.6,shrineY=9.706,middleY=14.656,gardenY=18.616
export const tower:V2=[-14,-211],towerFloor=37.394
export const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export function blend(n:number){const f=clamp(n);return f*f*(3-2*f)}
export const within=(x:number,z:number,[l,r,n,s]:Rect)=>x>=l&&x<=r&&z>=n&&z<=s
export const mid=([x,z]:V2,[u,v]:V2,p=.5):V2=>[x+(u-x)*p,z+(v-z)*p]
export function circle([x,z]:V2,r:number,n=12):Polygon{
  return Array.from({length:n},(_,i)=>[x+r*Math.sin(Math.PI*2*i/n),z+r*Math.cos(Math.PI*2*i/n)])
}
export function cross(a:V2,b:V2,t:number){
  return [a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t] as V2
}
export const bentenWidth=5.551
// Keep the inner edge of the granite plinth flush with the handrail.
// On the road side the base must fit in the narrower expansion joint.
export function endPost(s:number){
  const width=s<0?.302:.443
  return {width,offset:s*(bentenWidth/2+width/2-.046)}
}
export const seaWay=Array.from({length:29},(_,i)=>{
  const t=i/28
  return [-34.32-7.12*blend(t)+Math.sin(t*Math.PI)*1.121,bridgeZ+(islandZ-bridgeZ)*t] as V2
})
export function bridgeX(z:number){
  const s=clamp((z-bridgeZ)/(islandZ-bridgeZ))*(seaWay.length-1),i=Math.min(seaWay.length-2,Math.floor(s))
  return seaWay[i][0]+(s-i)*(seaWay[i+1][0]-seaWay[i][0])
}
export function bridgeY(z:number){
  const t=clamp((z-bridgeZ)/(islandZ-bridgeZ))
  return quayY*blend(t)+.876*Math.sin(Math.PI*t)
}
/** Signed swash distance is z-shoreLine(x). The seven beach vertices
 * below also define the cove in the strait shader. */
export function shoreLine(x:number){
  for(let k=1;k<6;k++){
    const [l,n]=beach[k],[r,s]=beach[k+1]
    if(x>=l&&x<=r)return n+(s-n)*(x-l)/(r-l)
  }
  return x<beach[1][0]?beach[1][1]:beach[6][1]
}
export function coastY(x:number,z:number){
  const fall=blend((-x-44.64)/7.38)*blend((-z-26.2)/5.87)
  const dry=(beachY-.213*blend((-z-43.137)/1.197))*fall
  if(x< -100.54||x> -44.146||z> -29.83)return dry
  const d=z-shoreLine(x)
  if(d>=1.15)return dry
  // Keep the upper limit of the wash at d=.66 just below the water
  // plane. The visible mesh is 13 mm lower than the walker's foot.
  // The shell then recedes gently below ankle level towards the sea.
  // The breakwater returns more sharply than the sandy inlet. Ease
  // into its foot early so a diagonal step stays under 17 cm.
  const cove=blend((x+100.54)/6.15)*blend((-47.28-x)/2.54)
  const wet=seaY-.002-.099*Math.max(0,.66-d)
  const t=clamp((d-.66)/.49)
  const k=cove*(1-(.634*t+.366*blend(t)))
  return dry+(wet-dry)*k
}
export const stationBridge:Rect=[bankEast,bankWest,-2.448,2.448]
/** Both banks go on beyond the walkable area, as far as the highway does. */
export const shoreEnds=[-143.117,93.419] as const
export const riverside:Rect=[bankWest,shoreEnds[1],-10.64,25.21]
export const eastBank:Rect=[shoreEnds[0],bankEast,-10.64,25.21]
export const footBridge:Rect=[bankEast,bankWest,-10.64,-7.354]
// East Beach is uninterrupted sand down to the actual surf, with a separate
// level path above it. The breakwater keeps the footbridge abutment clear.
export const beach:Polygon=[
  [-100.54,-18.119],[-100.54,-36.39],[-94.361,-42.441],[-85.146,-44.287],
  [-54.7,-44.287],[-49.84,-39.47],[-44.131,-30.98],[-44.131,-18.119]
]
export const westQuay:Polygon=[[-8.84,-18.119],[33.449,-18.119],[33.449,-30.59],[20.384,-34.841],[6.443,-34.841],[-8.84,-28.394]]
export const fan:Polygon=[
  [-37.397,bridgeZ],[-37.397,-18.119],[-36.078,-18.119],
  [-36.078,-23.884],[-32.562,-23.884],[-32.562,-18.119],[bankEast,-18.119],
  [bankEast,-27.682],[-29.956,bridgeZ]
]
export const gatePosts=[-2.062,-.687,.687,2.062]
// Two recessed bays in the inner wall of the north wing, between the
// red colonnade (x = 6.52) and the staffed ticket window (x = 10.32).
export const kataseDisplays={
  aquarium:{x:7.465,width:1.798,z:-4.092,depth:.984},
  tickets:{x:9.391,width:1.803,z:-4.316,depth:.667}
}
export const westBlocks:[Rect,PlotKind,Facing,number,string][]=[
  // The coffee shop looks out over the river, the bookshop over the
  // square. Both used to turn their backs to it, with a fence at the door.
  [[-6.298,-2.964,6.293,12.69],'cafe','W',411,'潮風珈琲'],
  [[-.261,3.542,10.967,13.931],'books','N',412,'波と本'],
  [[-6.896,-3.48,-9.878,-6.563],'food','W',421,'鯵の家']
]
/** Houses beyond the walkable area. They close the views along the bank:
 * the quiet lane behind the terminus, the front that faces East Beach
 * across the highway, the far end of Subana-dori, the fish market. */
export const lane:Rect=[bankWest,58.21,14.271,17.352]
export const backdrop:[Rect,PlotKind,Facing,number,string][]=[
  [[-7.387,-1.316,18.294,24.317],'house','N',851,''],
  [[-.193,7.296,18.301,24.533],'row','N',852,''],
  [[8.487,14.619,18.287,24.214],'house','N',853,''],
  [[16.064,22.413,18.312,24.386],'house','N',855,''],
  [[23.672,30.103,18.296,24.409],'laundry','N',856,'片瀬クリーニング'],
  [[31.334,37.921,18.304,24.227],'house','N',858,''],
  [[24.217,32.086,-29.311,-24.373],'fish','S',862,'片瀬漁港 直売所'],
  [[-99.417,-90.923,-5.387,4.891],'inn','N',831,'東浜ホテル'],
  [[-89.704,-84.216,-5.213,2.787],'food','N',832,'しらす日和'],
  [[-83.187,-78.914,-5.206,4.093],'cafe','N',834,'波の音'],
  [[-74.306,-71.084,-5.194,5.917],'repair','N',835,'浜輪業'],
  [[-60.093,-53.217,-5.391,4.402],'inn','N',838,'片瀬館'],
  [[-49.218,-40.604,11.894,17.317],'mart','E',842,'片瀬青果'],
  [[-49.211,-40.609,18.306,24.594],'tea','E',846,'海風堂'],
  [[-34.297,-29.408,12.084,17.603],'bakery','W',847,'しおかぜ'],
  [[-34.304,-29.311,18.493,24.387],'house','W',848,'']
]
export const eastBlocks:[Rect,PlotKind,Facing,number,string][]=[
  [[-34.238,-29.415,4.663,10.881],'tea','W',473,'扇屋茶寮'],
  [[-49.236,-40.361,-5.557,1.183],'food','E',476,'江ノ島小屋'],
  [[-49.236,-40.361,1.191,7.662],'cafe','E',477,'海辺の喫茶']
]
// Facing values in the common shop builder refer to axes in model space.
export const eastShacks:[number,number,number,string,string][]=[
  [-94.172,-25.817,6.416,'浜風','1995b2'],[-86.308,-25.794,7.223,'BLUE SUN','294681'],
  [-78.692,-25.811,6.514,'海の家','d65e4b'],[-68.751,-25.793,7.269,'潮騒','cf9132'],
  [-61.066,-25.795,6.574,'SHONAN','2d97a7'],[-53.363,-25.792,6.638,'貝のうた','cf6258']
]
export const oldBeachProps:[number,number,number,number][]=[
  [-9.693,3.917,.064,.064],[7.052,5.562,.064,.064],[-5.594,6.184,.064,.064],[-13.616,.231,.064,.064],
  [-8.003,1.234,1.877,.526],[4.711,5.692,1.874,.526],[-5.928,-.127,1.841,1.68],
  [6.623,-.204,1.713,1.559],[-12.071,-.487,2.136,.721],[13.53,4.6,1.496,.549]
]
export type Flight={a:V2,b:V2,w:number,lo:number,hi:number,n:number,style:'under'|'red'|'path'|'portal'}
export const footFlights:Flight[]=[
  {a:[-34.32,-5.214],b:[-34.32,-10.64],w:3.516,lo:0,hi:-2.72,n:16,style:'under'},
  {a:[-34.32,-18.119],b:[-34.32,-23.884],w:3.516,lo:-2.72,hi:0,n:16,style:'under'},
  {a:[axis,foot],b:[axis,-170.136],w:6.628,lo:streetY,hi:redY,n:7,style:'red'},
  {a:[axis,-172.409],b:[axis,-178.457],w:5.301,lo:redY,hi:gateY,n:18,style:'red'},
  {a:[axis,-183.784],b:[axis,-190.11],w:4.286,lo:gateY,hi:shrineY,n:19,style:'portal'},
  {a:[-57.515,-195],b:[-57.515,-204.26],w:3.852,lo:shrineY,hi:middleY,n:30,style:'path'},
  {a:[-47,-207.362],b:[-38.86,-207.362],w:3.662,lo:middleY,hi:gardenY,n:24,style:'path'}
]
export const underground:Rect=[-36.078,-32.562,-18.119,-10.64]
export const approachBase:Rect=[-55.692,-29.917,foot,-153.043]
export const shrineClear:Rect=[-63.147,-27.917,-195,-185.97]
export const heart:Rect=[-64.719,-47,-217.335,-204.26]
export const topPark:Polygon=[
  [-38.86,-216.967],[-36.916,-222.231],[-26.638,-224.884],[-22.292,-227.748],[-19.572,-229.541],
  [-7.194,-229.356],[.387,-224.634],[4.763,-213.817],[2.361,-204.146],
  [-3.284,-198.613],[-12.98,-197.854],[-28.021,-200.883],[-38.86,-203.334]
]
export const pier:Polygon=[
  [-74.511,-116.928],[-59.735,-116.813],[-51.157,islandZ],[-48.065,islandZ],
  [-44.524,islandZ],[-32.444,islandZ],[-24.652,-117.498],[-17.351,-118.523],
  [-13.927,-125.816],[-17.833,-135.967],[-29.917,-137.91],[-55.692,-137.91],
  [-67.691,-137.91],[-80.593,-137.91],[-84.161,-129.37],[-83.523,-121.368]
]
/** Shared clearances for the bronze gate and the two flanking inns.
 * The bent copper coping, wider than the columns, needs open air above
 * both flower beds even when approaching from the side of the quay. */
export const bronzeGate={x:-41.426,z:-132.124,pier:2.893,lanternZ:-128.141,edge:5.514,plaque:[-2.065,.337] as V2}
export const gateGardens:Rect[]=[-1,1].flatMap(sign=>{
  const x=bronzeGate.x+sign*(bronzeGate.edge-.669)
  return [[x-.352,x+.352,-131.395,-128.036],[x-.352,x+.352,-137.307,-132.953]] as Rect[]
})
export const frontage:[Rect,PlotKind,Facing,number,string][]=[
  [[bronzeGate.x+bronzeGate.edge,-29.576,-137.878,-127.526],'inn','S',821,'岩本楼'],
  [[-27.731,-20.037,-134.752,-127.528],'tea','S',822,'江ノ島茶房'],
  [[-53.111,bronzeGate.x-bronzeGate.edge,-137.87,-127.684],'inn','S',823,'恵比寿屋'],
  // The gap beside this one is the mouth of the alley behind the shops.
  [[-60.456,-55.603,-137.872,-127.666],'fish','S',824,'島の海鮮'],
  [[-68.737,-64.892,-137.304,-126.731],'cafe','S',825,'波止場'],
  [[-78.718,-68.748,-135.768,-126.728],'boathouse','S',826,'ヨット倶楽部']
]
export const islandBlocks:[Rect,string,string][]=[
  [[-53.907,-44.412,-145.117,-137.91],'貝細工','6a908c'],
  [[-53.917,-44.412,-151.413,-145.136],'海鮮丼','6f80ab'],
  [[-35.975,-29.921,-144.012,-137.91],'紀の国屋','a57153'],
  [[-35.975,-29.921,-151.444,-144.031],'島の土産','9b5842']
]
export const planter:Rect[]=[
  [-38.553,-32.072,-192.518,-186.911],[-46.737,-43.796,-193.156,-190.659],
  [-62.217,-60.512,-191.278,-187.789],[-61.478,-56.793,-215.124,-210.819],
  [-55.257,-50.763,-216.981,-213.511],[-61.07,-59.718,-209.105,-205.429],
  [-35.061,-31.367,-216.461,-210.689],[-28.714,-23.505,-221.313,-216.289],
  [-24.872,-20.032,-207.017,-203.326],[-11.48,-4.172,-223.881,-217.722],
  [-6.275,-1.652,-213.553,-206.795],[-14.774,-9.737,-204.726,-201.857]
]
export const gardenSeats:V2[]=[[-28.644,-207.312],[-25.391,-207.312],[-20.316,-215.399],[-2.234,-204.81]]
export const distanceOf=(x:number,z:number,a:V2,b:V2)=>{
  const u=b[0]-a[0],v=b[1]-a[1]
  return clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v))
}
export function runShape(a:V2,b:V2,w:number):Rect{
  const u=a[0]===b[0]?w*.5:0,v=a[1]===b[1]?w*.5:0
  return [Math.min(a[0],b[0])-u,Math.max(a[0],b[0])+u,Math.min(a[1],b[1])-v,Math.max(a[1],b[1])+v]
}
/** The first two flights belong to the underpass, the rest to the island. */
export const subwayFlights=2
const stairAreas=footFlights.map(f=>({...f,area:runShape(f.a,f.b,f.w)}))
const escarAreas=escarRuns.map(f=>({...f,area:runShape(f.a,f.b,f.width)}))
export function stairHeight(f:Flight,t:number){
  return f.lo+(f.hi-f.lo)*Math.min(1,(1+Math.floor(t*f.n+1e-7))/f.n)
}
export function enoshimaY(x:number,z:number){
  if(z<=-137.91&&(x<=-55.692||z<=-216.967)){
    const y=lateralHeight(x,z)
    if(y!==undefined)return y
  }
  if(z> -117.82){
    if(x< -32.56&&x>-36.08&&z< -5.21&&z> -23.891){
      for(let i=0;i<subwayFlights;i++){
        const q=stairAreas[i]
        if(within(x,z,q.area))return stairHeight(q,distanceOf(x,z,q.a,q.b))
      }
      if(within(x,z,underground))return -2.72
    }
    if(z<bridgeZ&&Math.abs(x-bridgeX(z))<6.028)return bridgeY(z)
    if(z< -114)return quayY
    return coastY(x,z)
  }
  if(z>=-137.91||z> -153.043&&(x< -55.692||x> -29.917))return quayY
  if(z>=-153.043)return quayY+(streetY-quayY)*blend((-z-137.91)/15.133)
  if(z>foot)return streetY
  for(let i=subwayFlights;i<stairAreas.length;i++){
    const f=stairAreas[i]
    if(within(x,z,f.area))return stairHeight(f,distanceOf(x,z,f.a,f.b))
  }
  for(const d of escarAreas)if(within(x,z,d.area))return d.y0+(d.y1-d.y0)*distanceOf(x,z,d.a,d.b)
  if(z>=-172.409)return x< -45.39?streetY:redY
  if(z>=-185.97)return gateY
  if(z< -195.536&&x>=-38.86)return gardenY
  if(z>-204.26)return shrineY
  return x< -38.86?middleY:gardenY
}

export const shoppingFall:Rect=[-55.692,-29.917,-153.043,-137.91]
export const escalatorEntry:Rect=[-54.733,-45.409,-171.031,foot]
export const transfer:Rect=[-50.854,-49.288,-179.73,-178.191]
export const toriiPad:Rect=[axis-3.314,axis+3.314,-172.409,-170.136]
export const innerGate:Rect=[axis-2.39,axis+2.39,-183.784,-178.457]
export const ticketShell:Rect=[-54.694,-51.34,-170.984,-168.314]
/** Level with the head of the south stairs and behind the signal at the
 * mouth of the vehicle bridge. The highway itself has no crossing. */
export const beachCrossing:Rect=[-44.131,-37.397,-26.93,-24.37]
/** Paved from the kerb of the crossing up to the path behind the huts. */
export const beachLanding:Rect=[-47.06,-44.131,-27.31,-21.382]
export const carPark:Rect=[-70.446,-61.117,-5.987,7.671]
export const bridgeEdges=([-1,1] as const).map(s=>seaWay.map(([x,z])=>[x+s*bentenWidth*.5,z] as V2))
export const outerApproach:Rect[]=[
  [-55.692,-44.962,-164.732,-158.926],[-35.014,-29.917,-164.839,-158.964],
  [-55.692,-45.673,-158.928,-153.043],[-34.42,-29.917,-158.96,-153.043]
]
// The west-side Bentenmaru waiting bay opens directly off the footbridge.
// Boarding is closed at the chain. The lower pontoon moves with the tide.
export const dockIndex=8
export const dockZ=(seaWay[dockIndex][1]+seaWay[dockIndex+1][1])*.5
export const dockX=bridgeX(dockZ)+bentenWidth/2
export const dockDepth=2.923
export const bentenDock:Polygon=[
  bridgeEdges[1][dockIndex],bridgeEdges[1][dockIndex+1],
  [dockX+dockDepth,seaWay[dockIndex+1][1]],[dockX+dockDepth,seaWay[dockIndex][1]]
]
export const wayLights:V2[]=[]
for(const i of [1,5,9,13,17,21,25]){
  const [x,z]=seaWay[i]
  // Bracketed in the 30 cm joint between the two bridge decks.
  wayLights.push([x-bentenWidth*.5-.151,z])
}
const mark=(d:Builder,id:Place,title:string,focus:V2,r:Rect,weight=1)=>{
  d.mark(id,title,focus,r,weight)
}
function plots(d:Builder,blocks:typeof eastBlocks){
  for(const [r,kind,face,n,text] of blocks){
    d.shop(kind,face,n,r,text||undefined)
    d.plan.lots[d.plan.lots.length-1].entry=false
  }
}
function footfall(d:Builder,q:Flight){
  const {a,b,w,style}=q,r=runShape(a,b,w)
  d.land(r)
  d.pad('enoshima.flight.'+style,r,q.lo)
  const [u,v,j,k]=offset(a,b,w)
  for(const [p,z] of [[u,v],[k,j]])d.wall('steps',.907,.124,p,z,'escar')
}
const flat=(d:Builder,style:string,q:Footprint,y=0,c='cbbbb0')=>{
  d.land(q);d.pad('enoshima.'+style,q,y,c)
}
function guide(d:Builder,x:number,z:number,yaw:number,tx:string){
  d.prop('guide',x,z,yaw,1,tx,.215)
}
function platformEnd(d:Builder){
  const {mask,line,wall,prop}=d
  flat(d,'station',[bankWest,3.779,-10.64,14.0])
  flat(d,'station',[3.779,12.25,-9.477,9.477])
  flat(d,'station',[3.779,7.5,9.477,14.0])
  flat(d,'station',[3.779,12.25,-10.64,-9.477])
  mask('竜宮楼門', [3.743,6.522,-2.942,-1.481],[3.743,6.522,1.481,2.942])
  mask('駅の両翼', [6.453,12.25,-9.477,-4.591],[6.453,12.25,4.591,9.477])
  mask('改札脇', [10.319,12.248,-4.62,-2.113],[10.319,12.248,2.113,4.62])
  for(const z of gatePosts)mask('IC 改札機',[9.962,11.364,z-.154,z+.154])
  for(const [label,{x,width,z,depth}] of [['クラゲ水槽',kataseDisplays.aquarium],['売券機',kataseDisplays.tickets]] as const)
    mask(label,[x-width/2,x+width/2,z-depth/2,z+depth/2])
  mask('案内板',[4.263,4.553,6.838,8.649])
  mask('自販機',[3.682,4.813,9.391,10.929])
  mask('駅前ベンチ',[2.112,2.786,-9.134,-7.17])
  for(const s of [-1,1]){
    for(let j=0;j<=4;j+=2)mask('駅の朱柱',circle([5.533,s*(4.651+j*1.189)],.093,8))
    mask('植栽帯',[-2.28,-.636,s<0?-8.847:9.976,s<0?-5.033:13.79])
    mask('街灯',[-1.291,-.904,s<0?-4.734:4.247,s<0?-4.347:4.634])
  }
  for(let i=-5;i<=5;i++)if(Math.abs(i)>1)
    mask('車止め',[-3.488,-3.335,i*1.788-.065,i*1.788+.065])
  // The bookshop closes its own part of the back fence.
  const shop=westBlocks[1][0]
  line('fence',1.517,.107,[12.25,9.476],[7.5,9.476],[7.5,14.0],[shop[1],14.0])
  line('fence',1.517,.107,[shop[0],14.0],[bankWest,14.0],[bankWest,2.448])
  // The lane behind the terminus ends at the river, and both banks go on
  // past the last houses with the same handrail.
  wall('steel',.937,.117,[bankWest,14.0],[bankWest,riverside[3]])
  for(const x of [4.507,5.436,6.371])prop('bike',x,12.914,0,1,undefined,[.583,1.764])
  wall('fence',1.517,.107,[12.25,-9.477],[12.25,-10.64])
  wall('steel',.937,.117,[bankWest,-10.64],[12.25,-10.64])
  wall('bulkhead',1.146,.154,[bankWest,-2.448],[bankWest,-7.354])
  for(const z of [-2.448,2.448])wall('rail',1.189,.132,[bankEast,z],[bankWest,z])
  for(const x of [bankEast+.202,bankWest-.196])for(const z of [-2.267,2.267])
    mask('弁天橋の親柱',[x-.192,x+.192,z-.181,z+.181])
  flat(d,'benten',stationBridge)
  flat(d,'katase',footBridge)
  wall('steel',.937,.117,[bankEast,-10.64],[bankWest,-10.64])
  wall('rail',1.119,.127,[bankEast,-7.354],[bankWest,-7.354])
  plots(d,westBlocks)
  plots(d,backdrop)
  prop('bench',-7.384,11.2,-Math.PI*.5,1,undefined,[.477,1.817])
  guide(d,-7.535,-3.414,.064,'← 弁天橋|片瀬江ノ島駅 →')
  mark(d,'katase','片濑江之岛站',[2.184,.332],[-41,13,-16.87,14.5],2.2)
}
function eastShore(d:Builder){
  const {wall,mask,prop}=d
  flat(d,'subana',[-40.36,bankEast,-10.64,5.2])
  flat(d,'sand',beach,beachY,'dfc9a7')
  flat(d,'seaGate',fan)
  flat(d,'tunnel',underground,-2.72,'a3a39d')
  d.land(beachCrossing);d.pad('zebra',beachCrossing)
  d.pad('enoshima.seaGate',beachLanding)
  for(const f of footFlights.slice(0,subwayFlights))footfall(d,f)
  for(const x of [-36.078,-32.562])wall('stone',2.56,.191,[x,underground[3]],[x,underground[2]],'island')
  wall('bulkhead',1.126,.142,[bankEast,2.448],[bankEast,5.2])
  // Subana-dori goes on inland. Its paving is being relaid just beyond
  // the last shop, and the strip beside the tea house is private. A low
  // planted wall ends the square where the footway of the highway leaves.
  const [tea]=eastBlocks[0],[hut]=eastBlocks[1],[cafe]=eastBlocks[2]
  wall('barrier',1.31,.547,[cafe[1],5.2],[tea[0],5.2])
  wall('fence',1.517,.107,[tea[1],5.2],[bankEast,5.2])
  wall('steel',.937,.117,[bankEast,eastBank[3]],[bankEast,5.2])
  wall('stone',.627,.413,[-40.36,-10.64],[-40.36,hut[2]])
  wall('bulkhead',1.13,.162,[bankEast,-2.448],[bankEast,-7.354])
  for(let j=0;j<3;j++)wall('rail',.991,.094,beach[j],beach[j+1])
  for(let j=4;j<6;j++)wall('rail',1.118,.104,beach[j],beach[j+1])
  // Rails follow both kerbs of the highway, open only at the mouth of the
  // vehicle bridge. Stop them a hand short of the stairwell. Its floor is
  // a storey lower, and a rail with one foot down there would hang askew
  // across the carriageway. The portal carries its own parapet.
  const [wellLeft,wellRight]=[underground[0]-.13,underground[1]+.13]
  for(const [l,r] of [[-40.36,wellLeft],[wellRight,bankEast]])
    wall('steel',.937,.117,[l,-10.64],[r,-10.64])
  for(const [l,r] of [[-100.54,-44.131],[-37.397,wellLeft],[wellRight,bankEast]])
    wall('steel',.937,.117,[l,-18.119],[r,-18.119])
  wall('rail',1.126,.143,[bankEast,-18.119],[bankEast,-27.682])
  wall('rail',1.126,.143,[bankEast,-27.682],[-29.956,bridgeZ])
  wall('rail',1.126,.143,[-29.956,bridgeZ],[-34.32+bentenWidth*.5,bridgeZ])
  wall('rail',1.126,.143,[-34.32-bentenWidth*.5,bridgeZ],[-37.397,bridgeZ])
  for(const x of [beachCrossing[0],beachCrossing[1]])for(const [a,b] of [[x===beachCrossing[0]?-30.98:bridgeZ,beachCrossing[2]],[beachCrossing[3],-18.119]])
    wall('steel',1.126,.143,[x,a],[x,b])
  plots(d,eastBlocks)
  for(const [x,z,w] of eastShacks)mask('海の家',[x-w*.5,x+w*.5,z,z+3.989])
  for(const [x,z,w,h] of oldBeachProps)mask('東浜の備品',[x-65-w*.5,x-65+w*.5,z-42-h*.5,z-42+h*.5])
  for(const [x,z] of oldBeachProps.slice(0,4)){
    const u=x-65+.657,v=z-42+.186
    mask('保冷箱',[u-.247,u+.247,v-.208,v+.208])
  }
  for(const j of [0,1,3,4,6,7]){
    const x=6.584-2.807*j-65
    mask('浜の看板',[x-.766,x+.766,-34.508,-34.427])
  }
  prop('bench',-48.278,-20.278,Math.PI,1,undefined,[1.845,.478])
  // Leave the line from the station bridge to the stairs open. The signs
  // stand beside the portal and the phone box against the river wall.
  prop('phone',-28.214,-5.803,0,1,undefined,[.914,.873])
  guide(d,-31.236,-5.704,.104,'江の島・東浜 ↑|片瀬江ノ島駅 →')
  guide(d,-37.519,-5.704,.081,'すばな通り ↓')
  guide(d,-31.892,-24.627,0,'江の島弁天橋 ↑|← 東浜 海水浴場|片瀬江ノ島駅 ↓')
  mark(d,'island','片濑东滨与江之岛弁天桥',[-66.461,-41.288],[-100.57,-25,-106.85,-16.89],2.166)
}
function causeway(d:Builder){
  const [l,r]=bridgeEdges
  for(let i=1;i<seaWay.length;i++){
    const q:Polygon=[l[i-1],l[i],r[i],r[i-1]]
    flat(d,'causeway',q,bridgeY(seaWay[i][1]),'c6c9c4')
    for(const p of [l,r])if(p!==r||i!==dockIndex+1)d.wall('steel',1.131,.123,p[i-1],p[i],'island')
  }
  for(const [x,z] of [seaWay[0],seaWay.at(-1)!])for(const s of [-1,1]){
    const {width,offset}=endPost(s),u=x+offset
    d.mask('江の島弁天橋の親柱',[u-width/2,u+width/2,z-.259,z+.259])
  }
  flat(d,'dock',bentenDock,bridgeY(dockZ))
  for(let i=1;i<4;i++)d.wall('steel',1.067,.12,bentenDock[i],bentenDock[(i+1)%4],'island')
  d.mask('乗船案内',[dockX+.426,dockX+1.753,dockZ-1.489,dockZ-1.256])
  // The paired lamps sit beyond the continuous steel rail.
}
function village(d:Builder){
  const {line,mask,wall}=d
  flat(d,'quay',pier,quayY)
  flat(d,'slope',shoppingFall,quayY)
  flat(d,'approach',approachBase,streetY)
  flat(d,'porch',escalatorEntry,streetY)
  for(let i=0;i<pier.length;i++){
    if(i===2||i===3||i===4||i===10)continue
    const a=pier[i],b=pier[(i+1)%pier.length]
    wall('bulkhead',1.09,.117,a,b)
  }
  for(const [a,b] of [[pier[4][0],-41.44-bentenWidth*.5],[-41.44+bentenWidth*.5,pier[5][0]]])
    wall('rail',1.129,.125,[a,islandZ],[b,islandZ])
  plots(d,frontage)
  for(const [a] of islandBlocks)mask('仲見世通りの店舗',a)
  for(const a of outerApproach)mask('参道の店',a)
  wall('hedge',1.532,.274,[-29.917,-137.91],[-29.917,foot])
  wall('hedge',1.532,.274,[-55.692,foot],[-55.692,-137.91])
  for(const bed of gateGardens)mask('参道の植え込み',bed)
  for(const s of [-1,1]){
    const x=bronzeGate.x+s*bronzeGate.pier
    mask('青銅の鳥居',circle([x,bronzeGate.z],.475))
    mask('参道灯',[x-.2165,x+.2165,bronzeGate.lanternZ-.214,bronzeGate.lanternZ+.214])
    mask('朱の鳥居',circle([axis+s*2.228,-170.739],.381))
    mask('朱灯籠',circle([axis+s*3.129,-170.267],.43))
    // The low stone cheek continues behind each lantern to the first
    // rail. There is no walkable gap between its plinth and the basin.
    const edge=axis+s*3.218
    mask('参道石縁',[edge-.1515,edge+.1515,-172.4515,-170.0945])
    const a=-40+3.413*s,c=-40+4.511*s
    mask('たこせんべい屋台',[[a,-164.561],[-40+5.43*s,-164.561],[-40+5.43*s,-160.913],[c,-160.913]])
  }
  mask('狛犬前の手水鉢',[axis-3.072,axis-2.414,-172.364,-171.188])
  mask('白いゲートの仕切り',[axis-.049,axis+.049,-178.514,-172.452])
  mask('エスカー券売所',ticketShell,[-48.876,-45.498,-170.984,-168.314])
  mask('江島神社石碑',[-44.967,-43.82,-167.988,-166.834])
  mask('絵馬の垣',[-47.811,-44.975,-167.724,-166.655])
  mask('参道の築山',[-37.467,-29.913,-167.724,-166.021])
  for(const [u,v,w,h] of [[3.341,-1.057,1.291,.938],[4.089,4.652,1.214,1.08],[4.351,-.708,.87,1.306],
    [3.58,3.166,.582,.513],[-3.77,3.88,.582,.513],[-4.114,-.75,.582,.513],[3.3,6.734,.582,.513],[-3.597,5.961,.804,.774],
    [-3.723,-1.575,.477,.477],[-3.224,-1.789,.359,.359],[-3.859,-2.046,.466,.466],[-4.087,4.39,.288,.288],[3.986,3.624,.366,.366],
    [-3.457,5.179,.395,.395],[4.371,-1.487,.644,.644]]){
    mask('店先の陳列',[-40+u-w*.5,-40+u+w*.5,-163.4+v-h*.5,-163.4+v+h*.5])
  }
  line('stone',.881,.161,[-55.692,foot],[-54.733,foot],[-54.733,-171.031],[-50.854,-171.031])
  line('stone',.881,.161,[-49.288,-171.031],[-45.409,-171.031],[-45.409,foot],[axis-3.314,foot])
  wall('stone',.89,.161,[axis+3.314,foot],[-29.917,foot])
  mark(d,'approach','弁财天仲见世通与朱鸟居',[-40.664,-160.761],[-86.422,-13.919,-184.041,-106.85],1.651)
}
function hill(d:Builder){
  const {mask,wall}=d
  for(const f of [...footFlights.slice(subwayFlights),...slopeFlights])footfall(d,f)
  flat(d,'torii',toriiPad,redY)
  flat(d,'zuishin',innerGate,gateY)
  flat(d,'transfer',transfer,gateY)
  flat(d,'hetsumiya',shrineClear,shrineY)
  flat(d,'nakatsumiya',heart,middleY)
  flat(d,'garden',topPark,gardenY)
  for(const run of escarRuns){
    const {a,b,width,y0}=run,area=runShape(a,b,width)
    flat(d,'escar',area,y0)
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),du=(b[0]-a[0])/len,dv=(b[1]-a[1])/len
    for(const side of [-1,1])for(const end of [-1,1]){
      const [x,z]=end<0?a:b
      mask('エスカーの手摺端',circle([x+end*du*.236+side*dv*width/2,z+end*dv*.236-side*du*width/2],.127,8))
    }
    const [u,v,j,k]=offset(a,b,width)
    for(const [p,z] of [[u,v],[k,j]])wall('steel',.918,.147,p,z,'escar')
  }
  for(const x of [transfer[0],transfer[1]])wall('steel',.918,.147,[x,transfer[2]],[x,transfer[3]],'escar')
  for(const x of [toriiPad[0],toriiPad[1]])wall('stone',.86,.159,[x,toriiPad[2]],[x,toriiPad[3]],'approach')
  for(const x of [innerGate[0],innerGate[1]])wall('stone',1.19,.196,[x,innerGate[2]],[x,innerGate[3]],'approach')
  // Eliminate the side overlap at the upper edge of the shrine meadow.
  mask('瑞心門の格子',[axis-2.451,axis-2.047,-183.865,-180.718],[axis+2.047,axis+2.451,-183.865,-180.718])
  mask('瑞心門の西翼',[axis+2.176,axis+2.499,-190.112,-185.968])
  mask('瑞心門の東翼',[axis-2.499,axis-2.176,-190.112,-185.968])
  mask('瑞心門の石段両端',[axis-2.766,axis-2.388,-178.747,-178.457],[axis+2.388,axis+2.766,-178.747,-178.457])
  mask('八角堂',circle([-35.05,-189.896],3.414,8))
  mask('辺津宮',[-46.754,-43.884,-192.99,-190.624])
  mask('中津宮',[-61.801,-56.381,-215.169,-210.791])
  for(const a of planter)mask('生垣',a)
  for(const [x,z] of gardenSeats)mask('庭のベンチ',[x-.943,x+.943,z-.254,z+.254])
  mask('木立の道標',circle([-28.775,-208.24],.061,9))
  const [,tz]=tower
  mask('シーキャンドル基壇',circle(tower,6.668,20))
  for(const s of [-1,1])mask('展望台入口',[-21.137,-20.12,tz+s*1.33-.167,tz+s*1.33+.167])
  // The cliffs and safety rails define the usable contour rather than
  // rectilinear world bounds. Do not close an escalator or stair landing.
  const ribs=(z:number,r:[number,number][])=>{
    for(const [a,b] of r)wall('steel',1.053,.127,[a,z],[b,z],'summit')
  }
  ribs(-185.97,[[-63.147,-50.854],[-49.288,axis-2.143],[axis+2.143,-27.917]])
  ribs(-195,[[-63.147,-59.441],[-55.589,-53.093],[-51.527,-27.917]])
  ribs(-204.26,[[-64.719,-59.441],[-55.589,-53.093],[-51.527,-47]])
  ribs(-217.335,[[-64.719,-47]])
  for(const [x,n,s] of [[-27.917,-195,-185.97],[-63.147,-195,-185.97],[-64.719,-217.335,-204.26]])
    wall('steel',1.053,.127,[x,n],[x,s],'summit')
  for(const x of [-47,-38.86])for(const [a,b] of [[x===-47?-217.335:-216.967,-214.203],[-212.637,-209.193],[-205.531,x===-47?-204.26:-203.334]])
    wall('steel',1.053,.127,[x,a],[x,b],'summit')
  // The first three edges border the lookout, on the same level.
  for(let i=4;i<topPark.length;i++)wall('steel',1.171,.138,topPark[i-1],topPark[i],'summit')
  mark(d,'escar','江之岛上行扶梯',[-50.071,-169.872],[-54.75,-47.61,-185.98,-167.721])
  mark(d,'summit','边津宫、中津宫与山顶花苑',[-38.927,-191.533],[-79.477,4.785,-241.149,-164.803],1.412)
}
const topo=builder(districtBounds,enoshimaY)
platformEnd(topo);eastShore(topo);causeway(topo);village(topo);hill(topo);hillsideSite(topo)
topo.plan.nodes.push(
  [11.871,0],[7.235,0],[1.737,0],[-11.114,0],[-26.735,0],[-34.317,-3.762],[-34.32,-12],
  [-34.32,-16.337],[-34.32,-24.422],[-36.719,-25.65],[-44.944,-25.65],[-65,-42],[-60.719,-30.113],
  [dockX+1.627,dockZ],...seaWay.slice(1).filter((p,i)=>i%4===0),[-41.427,-121.474],[-41.502,-132.828],[-40.363,-144.153],
  [-54.417,-126.638],[-54.527,-138.941],[-54.796,-152.214],[-43.681,-152.214],
  [-40.39,-160.797],[-40.167,-170.699],[-40.207,-181.766],[-41.103,-192.214],[-50.071,-169.127],[-50.071,-178.912],
  [-50.071,-188.321],[-57.515,-193.589],[-52.31,-193.749],[-57.515,-206.429],[-48.096,-207.362],
  [-48.134,-213.42],[-37.251,-207.362],[-37.123,-213.42],[-28.667,-211],[-21.315,-211]
)
topo.sight([2.184,.332],[3.779,0],'片濑站前楼门 · EP09 10:49')
topo.sight([-66.45,-41.293],tower,'东滨远眺海之烛 · EP09 11:08')
topo.sight([-40.664,-160.761],[axis,-178.457],'仲见世通与瑞心门 · EP09 13:52')
topo.sight([-50.12,-167.247],escarRuns[0].a,'扶梯券售处 · EP09 14:44')
topo.sight([-14,-204.141],[-36.761,-30.691],'展望台回望双桥 · EP09 16:37')
// The highway crosses a deep public passage. Measure from the bed of the
// stairs, not from the discrete height of each nosing. Leave enough
// approach on all sides to turn the camera before the first riser.
export function wellView(x:number,z:number){
  if(x< -46||x> -22||z< -28||z> -1)return 0
  return 1-blend((distance(x,z,underground)-.45)/8.06)
}
export const islandTown:StreetPlan=Object.assign(topo.plan,{conveyors:escarRuns,wellView})
