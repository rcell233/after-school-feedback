import {actual,atBase,towerLobby,cabinDoor,doorName,frameFor,gap,global,groundFor,inRoom,furnishing,planFor,
 layerOf,local,nearDoor,outside,position,shortName,standable,car,
 type Target} from './cartography'
import {districtFor,districts,type District,type Threshold} from '../world/layout'
import {dockSide,doorXs,isPlatform,nextStops,railNames,ride,transferLabel,type StopId,type Signal} from '../world/network'
import type {Game} from '../world/game'
import type {Place} from '../world/types'
import type {V2} from '../engine/math'
import {clearsFurniture,supportedSpan} from '../world/walkSpan'
import {CityPaths} from '../city/path'

export interface AtlasLeg{
 mode:'walk'|'rail'|'transfer'
 from:Place
 to:Place
 label:string
 points?:V2[]
 line?:string
 gate?:string
 layer?:string
 length?:number
}
export interface Trace{
 legs:AtlasLeg[]
 next?:{id:Place,at:V2,label:string}
 reached?:boolean
 available:boolean
}
/** Navigation legs end at the sill and the next walk starts a short
 * distance inside. For drawing only, join adjacent legs on the same plan
 * through the real gate. Never bridge rails, different levels or a lift. */
export function continuesOnPlan(a?:AtlasLeg,b?:AtlasLeg){
  return !!(a?.gate&&a.gate!=='lift'&&a.to===b?.from&&a.layer===b.layer
    &&a.mode!=='rail'&&b.mode!=='rail'&&a.points?.length&&b.points?.length
    &&gap(a.points.at(-1)!,b.points[0])<1.76)
}
type Edge={from:Place,to:Place,p:V2,q:V2,gate?:Threshold,time:number,rail?:string,label:string}
type Step={edge?:Edge,at:V2,id:Place,cost:number,prev?:Step}
const space=(id:Place)=>outside(id)?districtFor(id)!.name:id
const walkTime=(p:V2,q:V2)=>gap(p,q)/2.42
const links=new Map<string,Edge[]>()
function connect(e:Edge){
 const key=space(e.from),list=links.get(key)??[]
 list.push(e);links.set(key,list)
}
function byGate(t:Threshold,id:Place):V2{
 // Exterior collars and room restrictions end slightly before the sill.
 // Put a point on the correct side, not at the same coordinates upstairs.
 const p=local(id,nearDoor(t,id,.487))
 return global(id,standable(id,p,id==='candle',1.653)??p)
}
function labelAt(gate:Threshold,id:Place,to:Place){
 const label=doorName(gate,id)
 if(gate.id==='northsteps')return to==='kk50'?'到京急检票口下楼':'上楼至京急检票口'
 if(gate.id==='floor')return to==='stage'?'穿过吧台到观众区':'从观众区回吧台'
 if(gate.id==='corner')return to==='steps'?'沿 STARRY 招牌下楼':'走上街面'
 if(gate.id==='flight')return to==='upstairs'?'从玄关上二楼':'走下楼梯到玄关'
 if(gate.titles)return gate.titles[id===gate.from?0:1]
 if(gate.type==='stairs'){
   const h=frameFor(to).y-frameFor(id).y
   return (h>1?'上楼至 ':h< -1?'下楼至 ':'走向 ')+shortName(to)
 }
 return label===shortName(to)?'前往 '+label:label+' · '+shortName(to)
}
const readyAt=(id:StopId,side:number,x=doorXs[0])=>{
 let best=doorXs[0]
 for(const u of doorXs)if(Math.abs(u-x)<Math.abs(best-x))best=u
 return global(id,standable(id,[best,side*1.624],false,1.026)??[best,side*1.592])
}
function build(){
 if(links.size)return
 for(const d of districts){
   for(const gate of d.joins){
     const a=gate.from,b=gate.to,p=byGate(gate,a),q=byGate(gate,b)
     const time=gate.type==='stairs'?2.142:gate.type==='walk'?.42:1.066
     connect({from:a,to:b,p,q,time,gate,label:labelAt(gate,a,b)})
     connect({from:b,to:a,p:q,q:p,time,gate,label:labelAt(gate,b,a)})
   }
   for(const key of Object.keys(d.frames) as Place[]){
     if(!isPlatform(key))continue
     for(const to of nextStops(key)){
       const r=ride(key,to),side=dockSide(key,r.direction)
       connect({from:key,to,p:readyAt(key,side),q:readyAt(to,dockSide(to,r.direction)),
         time:r.seconds+5.79,rail:r.route.line,label:railNames[to][1]+' · '+transferLabel(r)})
     }
   }
 }
}
/** Each oriented doorway has a separate cost. Grouping the whole station or
 * whole city into one zero-cost vertex would erase parallel exits. */
function solve(from:Place,p:V2,to:Place,q:V2){
 build()
 const start:Step={id:from,at:p,cost:0}
 const pending=[start],best=new Map<Edge,number>()
 let winner:Step|undefined,score=Infinity
 const target=space(to)
 while(pending.length){
   const here=pending.pop()!
   if(here.cost>=score||here.edge&&best.get(here.edge)!<here.cost)continue
   const node=space(here.id)
   if(to==='train'?isPlatform(here.id)&&nextStops(here.id).length>0:node===target){
     const cost=here.cost+(to==='train'?0:walkTime(here.at,q))
     if(cost<score){score=cost;winner=here}
     continue
   }
   for(const edge of links.get(node)??[]){
     if(edge.to===here.edge?.from&&edge.from===here.edge.to)continue
     const through=edge.rail&&edge.rail===here.edge?.rail
     const cost=here.cost+edge.time+(through?-5.79:walkTime(here.at,edge.p))
     if(cost>=score||(best.get(edge)??Infinity)<=cost)continue
     best.set(edge,cost)
     const next:Step={id:edge.to,at:edge.q,cost,prev:here,edge}
     let i=pending.length
     while(i&&pending[i-1].cost<cost)i--
     pending.splice(i,0,next)
   }
 }
 if(!winner)return
 const path:Edge[]=[]
 for(let s:Step|undefined=winner;s?.edge;s=s.prev)path.push(s.edge)
 return path.reverse()
}
const distance=(path:V2[])=>path.slice(1).reduce((n,t,i)=>n+gap(t,path[i]),0)
/** Visibility-shortened A* over the measured interior. Arbitrary corners of
 * a desk or a ticket gate cannot be crossed by a diagonal. */
export function roomWalk(id:Place,a:V2,b:V2,down=false,g?:Game):V2[]{
 const plan=planFor(id,g)
 const ok=(p:V2)=>inRoom(id,p[0],p[1],down,plan)
 const floor=down?plan?.ground:plan?.floor
 const clear=(s:V2,t:V2)=>clearsFurniture(s,t,plan?.blocks)&&(!floor||supportedSpan(s,t,floor))
 if(!ok(a)||!ok(b))return []
 if(clear(a,b))return [a,b]
 type Cell={x:number,z:number,p:V2,cost:number,f:number,prev?:Cell}
 const d=.162,open:Cell[]=[{p:a,x:0,z:0,cost:0,f:0}]
 const closed=new Set<number>(),best=new Map<number,number>()
 const neighbors=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,-1],[-1,1]]
 const key=(x:number,z:number)=>x*4096+z
 while(open.length&&closed.size<84600){
   const current=open.pop()!,k=key(current.x,current.z)
   if(closed.has(k))continue
   closed.add(k)
   if(gap(current.p,b)<.436&&clear(current.p,b)){
     const path:V2[]=[b]
     for(let t:Cell|undefined=current;t;t=t.prev)path.push(t.p)
     const result:V2[]=[a]
     for(let i=path.length-1;i>0;){
       let j=0
       for(;j<i-1&&!clear(path[i],path[j]);j++);
       result.push(path[j]);i=j
     }
     return result
   }
   for(const [dx,dz]of neighbors){
     const x=current.x+dx,z=current.z+dz,hash=key(x,z)
     if(closed.has(hash))continue
     const cost=current.cost+(dx&&dz?Math.SQRT2:1)*d
     if((best.get(hash)??Infinity)<=cost+.000001)continue
     const p:V2=[a[0]+d*x,a[1]+d*z]
     if(!ok(p)){closed.add(hash);continue}
     if(dx&&dz&&(!ok([p[0],current.p[1]])||!ok([current.p[0],p[1]])))continue
     if(!clear(current.p,p))continue
     best.set(hash,cost)
     const f=cost+gap(p,b)
     let i=0,j=open.length
     while(i<j){const m=(i+j)>>>1;if(open[m].f>f)i=m+1;else j=m}
     open.splice(i,0,{x,z,p,cost,f,prev:current})
   }
 }
 return []
}
// A preview of a different town never constructs scenes. Keep at most one
// extra street search, and share the active one with game navigation.
let other:{d:District,paths:CityPaths}|undefined
const walks=new Map<string,V2[]>()
export function releaseAtlasSearch(){other=undefined}
function footsteps(game:Game,id:Place,a:V2,b:V2,lower=false):V2[]{
 if(gap(a,b)<.002)return [a,b]
 const d=districtFor(id)
 const code=[space(id),furnishing(game),+lower,...[...a,...b].map(x=>Math.round(x*1000))].join('/')
 const old=walks.get(code)
 if(old)return old
 let path:V2[]=[]
 const u=standable(id,local(id,a),lower,.968,game),v=standable(id,local(id,b),lower,1.676,game)
 if(!u||!v)return []
 if(d?.town&&outside(id)){
   const current=game.area?.plan?.name===d.name?game.area?.walk?.paths:undefined
   if(!current&&other?.d!==d)other={d,paths:new CityPaths(groundFor(id)!)}
   const search=current??other!.paths
   const from=global(id,u),target=global(id,v)
   const lines=search.find(from,target)
   if(search.last.reached)path=[from,...lines]
 }else path=roomWalk(id,u,v,lower,game).map(p=>global(id,p))
 if(path.length){
   if(walks.size>260)walks.delete(walks.keys().next().value!)
   walks.set(code,path)
 }
 return path
}
const toEnd=(path:V2[],q:V2)=>!path.length||gap(path[path.length-1],q)>.015?[...path,q]:path
const signalLive=(signal?:Signal)=>signal&&(signal.phase==='closing'||signal.phase==='running'||signal.phase==='arriving')
const trainEntry=(q:Signal)=>signalLive(q)?q.leg.to:q.at
const atDoor=(x:number,side:number):V2=>[doorXs.reduce((a,b)=>Math.abs(a-x)<Math.abs(b-x)?a:b),side*1.16]
/** The live car has no permanent position in any one district. If already
 * aboard, the first transfer begins at the next usable platform. */
export function atlasJourney(game:Game,dest:Target):Trace{
 const source=actual(game),s=game.traffic?.signal
 const result:Trace={legs:[],available:true}
 if(source.id==='train'&&!s)return {...result,available:false}
 // A bench is outside the walkable aisle. Follow() stands the rider up
 // at this exact point before moving. An open train doorway can extend
 // a little past the static floor survey.
 if(source.id==='train'){
   const origin=game.w.player.seated&&game.w.seatExit||source.at
   const landing=standable('train',origin,false,1.04)
   if(!landing)return {...result,available:false}
   source.at=landing
 }
 if(source.id==='train'&&dest.id==='train'){
   if(!dest.at||gap(source.at,dest.at)<.762)return {...result,reached:true}
   const points=roomWalk('train',source.at,dest.at,false)
   if(!points.length)return {...result,available:false}
   const label='车内 · '+(dest.title??'目标')
   return {available:true,legs:[{mode:'walk',from:'train',to:'train',layer:car,points,label,length:distance(points)}],
     next:{id:'train',at:points[1]??dest.at,label}}
 }
 const inCar=source.id==='train'
 let id:Place=inCar?trainEntry(s!):source.id
 const exit=dest.id===id&&dest.exitDoor!==undefined?doorXs[dest.exitDoor]:undefined
 const exitX=exit??source.at[0]
 let at:V2=inCar?readyAt(id as StopId,dockSide(id as StopId,s!.leg.direction),exitX):position(source)
 const target=position(dest,game)
 let lower=towerLobby(game)
 const steps=solve(id,at,dest.id,target)
 if(!steps)return {...result,available:false}
 const legs=result.legs
 let changed=false
 const push=(to:Place,label:string,points:V2[],gate?:string)=>{
   if(!points.length)result.available=false
   legs.push({mode:changed?'transfer':'walk',from:id,to,label,points,gate,layer:layerOf(id,lower),length:distance(points)})
 }
 const lift=()=>{
   const end=global('candle',cabinDoor)
   const pts=footsteps(game,id,at,end,lower)
   push(id,lower?'乘电梯到玻璃展望层':'乘电梯回门厅',pts,'lift')
   lower=!lower;at=end
 }
 if(inCar){
   const first=steps[0]
   const carry=s!.phase==='board'&&!!first?.rail
   const side=dockSide(id as StopId,s!.leg.direction)
   const stay=carry?'选择目的地 · '+railNames[first.to as StopId][1]:'在 '+railNames[id as StopId][1]+' 下车'
   const point=atDoor(exitX,-side)
   if(signalLive(s))legs.push({mode:'rail',from:s!.leg.departure,to:s!.leg.to,label:railNames[s!.leg.to][1]+' · '+transferLabel(s!.leg),line:s!.leg.route.line})
   if(!carry){
     const points=roomWalk('train',source.at,point)
     if(!points.length)return {...result,available:false}
     legs.push({mode:'walk',from:'train',to:id,label:stay,points,layer:car,gate:'alight',length:distance(points)})
   }
   result.next={id:'train',at:carry?source.at:point,label:stay}
   changed=!carry&&steps.some(edge=>edge.rail)
 }
 for(const step of steps){
   if(step.rail){
     const last=legs[legs.length-1]
     const same=last?.mode==='rail'&&last.line===step.rail&&last.to===id
     const departure=step.from as StopId,arrival=step.to as StopId
     const r=ride(departure,arrival),side=dockSide(departure,r.direction)
     if(!same){
       // The first rail edge may be the train we are already standing in.
       const aboard=inCar&&step===steps[0]&&s!.phase==='board'
       const start=readyAt(departure,side,local(departure,at)[0])
       const pts=footsteps(game,id,at,start)
       if(!aboard)push(id,'上车后选择 '+railNames[arrival][1],pts,'board')
       legs.push({mode:'rail',from:id,to:step.to,label:step.label,line:step.rail})
     }else{
       last.to=step.to
       last.label=r.route.title+' · '+railNames[arrival][1]+'方向'
     }
     changed=steps.slice(steps.indexOf(step)+1).some(edge=>edge.rail)
     id=step.to;at=step.q
     continue
   }
   if(id==='candle'&&!lower)lift()
   const t=step.gate!,p:V2=[t.x,t.z]
   const walk=footsteps(game,id,at,step.p,lower)
   push(step.to,step.label,walk.length?toEnd(walk,p):walk,t.id)
   id=step.to;at=step.q;lower=id==='candle'
 }
 if(dest.id==='train'){
   const from=id as StopId,to=nextStops(from)[0]
   const r=ride(from,to)
   push('train','搭乘 '+r.route.title,footsteps(game,id,at,readyAt(from,dockSide(from,r.direction))),'board')
 }else{
   if(id==='candle'&&lower!==atBase(dest))lift()
   changed=false
   const close=gap(at,target)<.762
   if(!steps.length&&!legs.length&&!inCar&&close)return {...result,reached:true}
   if(!close||!legs.length){
     const final=footsteps(game,id,at,target,lower)
     push(dest.id,'前往 '+(dest.title??shortName(dest.id)),final)
   }
 }
 const first=legs.find(t=>t.mode!=='rail')
 if(!result.next&&first?.points?.length){
   const points=first.points
   const current=position(source)
   let aim=points.slice(1).find(p=>gap(p,current)>.316)??points[points.length-1]
   if(first.gate&&gap(aim,current)<.64){
     const t=districtFor(source.id)?.joins.find(j=>j.id===first.gate)
     if(t)aim=nearDoor(t,first.to,.621)
   }
   result.next={id:source.id,at:local(source.id,aim),label:first.label}
 }
 return result
}
