import type {V2} from '../engine/math'
import type {District} from '../world/layout'
import {districtFor,districts} from '../world/layout'
import {routes,currentPart,isPlatform,type NodeId,type Signal,type RailPath} from '../world/network'
import {gap} from './cartography'

/** Equirectangular projection around the middle of the playable area. Anchors
 * are rounded station locations checked against MLIT N02 2022. Intermediate
 * bends and coastlines are simplified, hand-drawn orientation aids. */
export const geo=(lat:number,lon:number):V2=>[(lon-139.6)*90.68,(35.5-lat)*111.06]
export const geoCentre:Record<string,V2>={
 shinjuku:geo(35.6901,139.7005),shibuya:geo(35.6586,139.7014),koenji:geo(35.6979,139.6485),
 shimokita:geo(35.6616,139.667),ochano:geo(35.6996,139.765),yokohama:geo(35.466,139.6227),
 hakkei:geo(35.3311,139.6201),fujisawa:geo(35.3386,139.4871),enoshima:geo(35.3093,139.4829)
}
const throughPoints:Record<string,V2>={
 '金沢文庫':geo(35.3433,139.6218),'上大岡':geo(35.4094,139.5966),'武蔵小杉':geo(35.5749,139.6634),
 '大崎':geo(35.62,139.7283),'恵比寿':geo(35.6467,139.7101),'神泉':geo(35.6572,139.6933),
 '駒場東大前':geo(35.6587,139.6841),'池ノ上':geo(35.6604,139.6735),
 '西新宿':geo(35.6945,139.6926),'中野坂上':geo(35.6971,139.6822),'新中野':geo(35.6975,139.6695),
 '東高円寺':geo(35.698,139.6583),'四ツ谷':geo(35.6857,139.7306),'代々木上原':geo(35.6689,139.6796),
 '登戸':geo(35.6209,139.5694),'新百合ヶ丘':geo(35.6037,139.5075),'町田':geo(35.5439,139.445),
 '相模大野':geo(35.5322,139.4379),'中央林間':geo(35.508,139.4441),'大和':geo(35.4698,139.4615),
 '湘南台':geo(35.3966,139.4665),'本鵠沼':geo(35.331,139.4753),'鵠沼海岸':geo(35.3208,139.4712)
}
interface Section{route:RailPath,from:NodeId,to:NodeId,path:V2[]}
const location=(key:NodeId)=>geoCentre[isPlatform(key)?districtFor(key)!.name:key]
export const regionalLines:Section[]=routes.flatMap(route=>route.stops.slice(1).map((to,i)=>{
 const from=route.stops[i],path:V2[]=[location(from)]
 if(from==='kk50')path.push(throughPoints['金沢文庫'],geo(35.37,139.627),geo(35.391,139.607),throughPoints['上大岡'],geo(35.439,139.601),geo(35.446,139.626),geo(35.455,139.616))
 else if(from==='yokohama')path.push(geo(35.49,139.642),geo(35.52,139.688),geo(35.547,139.675),throughPoints['武蔵小杉'],geo(35.593,139.706),throughPoints['大崎'],throughPoints['恵比寿'])
 else if(from==='shinjuku'&&route.line==='JC')path.push(geo(35.682,139.702),geo(35.68,139.718),throughPoints['四ツ谷'],geo(35.693,139.735),geo(35.702,139.75))
 else for(const name of route.via[i]){if(throughPoints[name])path.push(throughPoints[name])}
 path.push(location(to))
 return {route,from,to,path}
}))
export const networkBox:[number,number,number,number]=[-14.89,15.31,-22.51,21.73]
export function trainPoint(signal:Signal){
 const {part,progress}=currentPart(signal.leg,signal.progress)
 const path:V2[]=[]
 const stops=part.route.stops
 for(let i=stops.indexOf(part.from);stops[i]!==part.to;i+=part.direction){
   const a=stops[i],b=stops[i+part.direction]
   const edge=regionalLines.find(s=>s.from===a&&s.to===b||s.to===a&&s.from===b)!
   const points=edge.from===a?edge.path:edge.path.slice().reverse()
   path.push(...points.slice(path.length?1:0))
 }
 const total=path.slice(1).reduce((sum,p,i)=>sum+gap(p,path[i]),0)
 let dist=total*(signal.phase==='running'?progress:signal.arrival?1:0)
 for(let i=1;i<path.length;i++){
   const d=gap(path[i],path[i-1])
   if(dist<=d){
     const k=dist/d
     return [path[i-1][0]+k*(path[i][0]-path[i-1][0]),path[i-1][1]+k*(path[i][1]-path[i-1][1])] as V2
   }
   dist-=d
 }
 return path[path.length-1]
}
export const nearestHub=(p:V2)=>districts.slice().sort((a,b)=>gap(geoCentre[a.name],p)-gap(geoCentre[b.name],p))[0]
/** On the island, the existing metre grid points inland as +Z. Rotating the
 * entire local plan preserves its handedness with the sea on the south. */
export const north=(d:District)=>d.name==='enoshima'?-1:1
export const coast:V2[]=[
 geo(35.728,139.821),geo(35.671,139.807),geo(35.653,139.771),geo(35.631,139.757),
 geo(35.616,139.75),geo(35.612,139.758),geo(35.595,139.751),geo(35.597,139.771),
 geo(35.571,139.777),geo(35.57,139.806),geo(35.556,139.799),geo(35.544,139.797),
 geo(35.521,139.768),geo(35.512,139.734),geo(35.491,139.719),geo(35.489,139.691),
 geo(35.462,139.676),geo(35.478,139.662),geo(35.468,139.639),geo(35.454,139.638),
 geo(35.449,139.658),geo(35.44,139.653),geo(35.436,139.679),geo(35.417,139.681),
 geo(35.412,139.65),geo(35.389,139.653),geo(35.369,139.658),geo(35.348,139.649),
 geo(35.338,139.649),geo(35.335,139.634),geo(35.33,139.626),geo(35.326,139.648),
 geo(35.321,139.666),geo(35.31,139.663),geo(35.289,139.713),geo(35.268,139.738),
 geo(35.244,139.741),geo(35.232,139.714),geo(35.208,139.691),geo(35.214,139.66),
 geo(35.174,139.646),geo(35.141,139.67),geo(35.139,139.623),geo(35.169,139.6),
 geo(35.205,139.609),geo(35.228,139.583),geo(35.246,139.578),geo(35.261,139.581),
 geo(35.279,139.57),geo(35.289,139.579),geo(35.296,139.562),geo(35.305,139.558),
 geo(35.307,139.54),geo(35.302,139.52),geo(35.308,139.49),geo(35.305,139.477),
 geo(35.313,139.453),geo(35.318,139.41),geo(35.319,139.367),geo(35.312,139.286),
 geo(35.293,139.239),geo(35.256,139.166),[-100,33],[-100,104],[107,104],[107,-100],[26,-100]
]
export const rivers:V2[][]=[
 [[-42,-27],[-31,-24],[-21,-23],[-17,-21],[-14,-18],[-9,-17.2],[-5.2,-14.5],[-4.4,-12],[-1,-10],[1,-10],[5.3,-8.9],[8.1,-8.2],[9.6,-6.4],[11.8,-6.3],[14,-5.6],[21,-5.1]],
 [[-38,-25],[-27,-16],[-25,-12],[-25,-8],[-27.5,-4.5],[-27.7,-.1],[-25,5],[-22.9,10],[-23.4,14],[-21.5,17],[-21.3,22]],
 [[-16,-6],[-14.8,-1],[-12.9,4.2],[-13,8],[-10.9,15],[-10.3,17.2],[-10.6,22]],
 [[-11,-8.3],[-8.6,-5.2],[-6.1,-4.6],[-4.82,-4.98],[-1.7,-2.1],[2,-1.2],[4.7,-1.9],[6.1,-1.4],[9.9,2.1]]
]
