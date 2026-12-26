/** Stations with a street exit. Intermediate changes are travel events only.
 * A train can never open its doors onto an intermediate station. */
export const railNames={
  kk50:['金沢八景','金泽八景','Kanazawa-hakkei','KK 50'],
  platform:['下北沢','下北泽','Shimo-kitazawa','IN 05'],
  m03:['新高円寺','新高圆寺','Shin-koenji','M 03'],
  jc03:['御茶ノ水','御茶之水','Ochanomizu','JC 03'],
  oe16:['片瀬江ノ島','片濑江之岛','Katase-Enoshima','OE 16']
} as const
export type StopId=keyof typeof railNames
export const platforms=Object.keys(railNames) as StopId[]
export const isPlatform=(key:string):key is StopId=>Object.hasOwn(railNames,key)
export const destinations:Record<StopId,string>={
  kk50:'后藤家、平潟湾',platform:'STARRY、下北泽商店街',
  m03:'秀华高中、秋千公园',jc03:'神田川、乐器街',oe16:'弁天桥、江之岛'
}
export const changeAt:Record<StopId,string>={
  kk50:'东口出站 · 站前花店、平潟湾',platform:'← 西口道口　中央口 → 剧场街、STARRY',
  m03:'梅里口 · 秀华高中、松之木儿童游园',jc03:'御茶之水桥口 · 乐器街',oe16:'正面出口 · 过桥去海边'
}
const junctions={
  yokohama:['横浜','横滨','Yokohama','JR'],shibuya:['渋谷','涩谷','Shibuya','JR'],
  shinjuku:['新宿','新宿','Shinjuku','JR'],fujisawa:['藤沢','藤泽','Fujisawa','JR']
} as const
export const nodes={...railNames,...junctions}
export type NodeId=keyof typeof nodes
export type Sign=1|-1
export type RailPath={
  line:string,title:string,jp:string,color:string,stops:NodeId[],via:string[][],
  road:'coast'|'metro'|'town'|'suburb'|'sea',seconds:number[]
}
// Keep real line changes in the itinerary, window scenery and livery. The
// lengths here are screen time, not timetable minutes. All routes are reversible.
export const routes:RailPath[]=[
  {line:'KK',title:'京急本线',jp:'京急本線',color:'ce3055',stops:['kk50','yokohama'],
   road:'coast',via:[['金沢文庫','上大岡']],seconds:[6.2]},
  {line:'JS',title:'湘南新宿线',jp:'湘南新宿ライン',color:'348b62',stops:['fujisawa','yokohama','shibuya','shinjuku'],
   road:'town',via:[['大船','戸塚'],['武蔵小杉','大崎','恵比寿'],[]],seconds:[4.8,6.7,2.4]},
  {line:'IN',title:'井之头线',jp:'井の頭線',color:'6a639e',stops:['shibuya','platform'],
   road:'suburb',via:[['神泉','駒場東大前','池ノ上']],seconds:[5.3]},
  {line:'M',title:'丸之内线',jp:'丸ノ内線',color:'c52a40',stops:['shinjuku','m03'],
   road:'metro',via:[['西新宿','中野坂上','新中野','東高円寺']],seconds:[5.6]},
  {line:'JC',title:'中央线快速',jp:'中央線 快速',color:'e76828',stops:['shinjuku','jc03'],
   road:'town',via:[['四ツ谷']],seconds:[5.1]},
  {line:'OE',title:'江之岛线',jp:'江ノ島線',color:'2890b4',stops:['fujisawa','oe16'],
   road:'sea',via:[['本鵠沼','鵠沼海岸']],seconds:[5.5]}
]
export type Section={
  route:RailPath,from:NodeId,to:NodeId,direction:Sign,seconds:number,via:string[],start:number
}
export type Leg={
  departure:StopId,to:StopId,direction:Sign,seconds:number,terminal:NodeId,
  via:string[],route:RailPath,sections:Section[]
}
export const pathOf=(key:StopId)=>routes.find(r=>r.stops.includes(key))!
export const nextStops=(key:StopId)=>platforms.filter(p=>p!==key)
export const boardingSide:Record<StopId,Sign>={kk50:-1,platform:-1,m03:-1,jc03:1,oe16:-1}
export const dockSide=(key:StopId,_direction?:Sign):Sign=>boardingSide[key]
export const transferTime=1.65
const links=new Map<NodeId,Section[]>()
for(const route of routes)for(const [i,seconds] of route.seconds.entries()){
  for(const direction of [1,-1] as const){
    const from=route.stops[direction===1?i:i+1],to=route.stops[direction===1?i+1:i]
    const via=direction===1?route.via[i]:route.via[i].slice().reverse()
    if(!links.has(from))links.set(from,[])
    links.get(from)!.push({route,from,to,direction,seconds,via,start:0})
  }
}
/** The line graph is a tree. Collapse adjacent edges of the same line,
 * e.g. staying aboard at Shibuya on the way from Yokohama to Shinjuku. */
function trace(to:NodeId,at:NodeId,seen=new Set<NodeId>()):Section[]|undefined{
  if(at===to)return []
  seen.add(at)
  for(const edge of links.get(at)??[]){
    if(seen.has(edge.to))continue
    const rest=trace(to,edge.to,seen)
    if(rest)return [edge,...rest]
  }
}
const cache=new Map<string,Leg>()
export function ride(from:StopId,to:StopId):Leg{
  const key=from+'/'+to,known=cache.get(key)
  if(known)return known
  const path=trace(to,from)
  if(!path?.length||!isPlatform(from)||!isPlatform(to))throw Error('Unknown journey '+key)
  const sections:Section[]=[]
  let seconds=0
  for(const step of path){
    const prev=sections.at(-1)
    if(prev?.route===step.route){
      prev.via.push(nodes[prev.to][0],...step.via)
      prev.to=step.to;prev.seconds+=step.seconds
    }else{
      if(prev)seconds+=transferTime
      sections.push({...step,via:step.via.slice(),start:seconds})
    }
    seconds+=step.seconds
  }
  const first=sections[0]
  const leg={departure:from,to,direction:first.direction,seconds,route:first.route,
    terminal:first.to,via:sections.slice(1).map(s=>nodes[s.from][1]),sections}
  cache.set(key,leg)
  return leg
}
export function currentPart(leg:Leg,progress:number){
  const time=leg.seconds*Math.max(0,Math.min(1,progress))
  let index=0
  while(index+1<leg.sections.length&&time>=leg.sections[index+1].start-transferTime*.5)index++
  const part=leg.sections[index],at=time-part.start
  const change=at<0?part:index+1<leg.sections.length&&at>=part.seconds?leg.sections[index+1]:undefined
  return {part,index,change,progress:Math.max(0,Math.min(1,at/part.seconds))}
}
/** A train on the adjacent track wipes between successive vehicles. Its
 * position follows service time, including when travelling at 5x. The centre
 * of the pass coincides with the line, livery and coordinate change. */
export function passingCar(leg:Leg,progress:number,change:Section|undefined){
  if(!change)return
  const t=progress*leg.seconds-change.start+transferTime*.5
  if(Math.abs(t)>.56)return
  return -60-t*302
}
export const transferLabel=(leg:Leg)=>leg.via.join('、')+'换乘'
export const journeyName=(leg:Leg)=>leg.sections.map(s=>s.route.title).join(' → ')
