import {leadMark} from '../world/stageMarks'
import type {Game} from '../world/game'
import type {Place} from '../world/types'
import type {V2} from '../engine/math'
import {districtFor,singleFrame,type District,type Threshold} from '../world/layout'
import {survey} from '../city/surface'
import {roomSurvey} from './cartographyFloors'
import {atlas} from '../world/stops'
import {isPlatform,railNames} from '../world/network'
import type {Rect} from '../city/blueprint'

/** Place coordinates are local to the scene. Map coordinates are metres in
 * its district frame. Regional kilometres are kept in a separate projection. */
export type Target={id:Place,at?:V2,title?:string,base?:boolean,spot?:string,exitDoor?:number}
export type Point={id:Place,at:V2,title?:string}
export const gap=(a:V2,b:V2)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const frameFor=(id:Place)=>districtFor(id)?.frames[id]??singleFrame
export const groundFor=(id:Place)=>survey(districtFor(id)?.town)
export const outside=(id:Place)=>!!districtFor(id)?.town?.marks.some(q=>q.id===id)
export const local=(id:Place,at:V2)=>frameFor(id).local(...at)
export const global=(id:Place,at:V2)=>frameFor(id).global(...at)
// These are live scenes, even while observing them from a neighbouring
// landing. Never let the atlas, inset and planner pick different layouts.
export function furnishing(g?:Game){
 if(!g)return 0
 const w=g.w,cells=g.area?.cells
 return Number(!!(w.id==='room'?w:cells?.get('room'))?.welcoming)
   +2*Number(!!(w.id==='school'?w:cells?.get('school'))?.cafeOpen)
}
export function planFor(id:Place,g?:Game){
 const row=roomSurvey[id]
 if(row?.dressed&&(furnishing(g)&(id==='room'?1:2)))return {...row,...row.dressed}
 return row
}
export function centreOf(id:Place,g?:Game):V2{
 if((id==='stage'||id==='festival')&&g)return leadMark(id,g.w.player.who)
 return planFor(id,g)?.at??local(id,districtFor(id)?.town?.marks.find(m=>m.id===id)?.focus??global(id,[0,0]))
}
export const position=(point:Target,g?:Game):V2=>global(point.id,point.at??centreOf(point.id,g))
export const districtNames:Record<string,string>={
 hakkei:'金泽八景',koenji:'新高圆寺',shimokita:'下北泽',ochano:'御茶之水',enoshima:'江之岛'
}
export const shortNames:Partial<Record<Place,string>>={
 room:'一里的房间',home:'后藤家',bar:'吧台',stage:'STARRY',backstage:'后台',upperhall:'二楼走廊',
 steps:'STARRY 入口',saka:'山手石阶',rotary:'东口站前',bay:'海边路演',shuka:'秀华高校',fair:'校庆中庭',
 skywalk:'京急检票口',eastin:'京王中央口',station:'西口道口',shimoeast:'中央口广场',
 donguri:'摇马公园',ichiban:'一番街',lookstreet:'LOOK 商店街',mural:'合照墙',
 bend:'剧场后街',guitars:'乐器店',guitars2:'乐器店 2F',hall:'长廊',festival:'体育馆舞台',
 westmb:'京王西口'
}
export function shortName(id:Place){
 if(isPlatform(id))return railNames[id][3].replace(' ','')+' '+railNames[id][1]
 return shortNames[id]??atlas[id].title.replace(/ · /g,' ')
}
export const supported=(id:Place)=>id==='train'||!!districtFor(id)
export const allPlaces=()=>Object.keys(roomSurvey).filter(id=>supported(id as Place)) as Place[]
export function actual(g:Game):Point{return {id:g.w.id,at:[g.w.player.x,g.w.player.z]}}
export const districtOf=(g:Game,id:Place)=>districtFor(id==='train'?g.traffic?.signal?.at??'kk50':id)!
export const publicSpaces=(d:District)=>d.town?.marks.map(t=>t.id)??[]
export const cabinDoor:V2=[-.025,0]
export const towerBase='灯塔门厅',towerTop='玻璃展望层'
export const car='车厢'
export const street='街面'
export const floorGroups:[string,Place[]][]=[
 ['后藤家 · 2F',['room','upperhall','closet']],
 ['后藤家 · 1F',['living','genkan','upstairs']],
 ['STARRY · B1',['stage','bar','backstage','studio','steps']],
 ['下北线街 · 2F',['lachic','lachicsteps']],['居酒屋 · 1F',['kaomise']],
 ['京王 · 2F',['platform']],['京王 · 1F',['eastin']],['西口地下道',['westmb']],
 ['京急月台',['kk50']],
 ['秀华 · 天台',['rooftop']],['秀华 · 2F',['school','hall','clinic']],['秀华 · 1F',['foyer','flight','fair','gallery','yard','festival']],
 ['丸之内线 · B1',['m03','umeone']],
 ['乐器店 · 2F',['guitars2']],['乐器街 · 1F',['guitars','kurosawa']],['JR 检票口',['ochagate']],['中央线月台',['jc03']],
 [towerTop,['candle']],[towerBase,['candle']],['车站月台',['oe16']],
 [car,['train']]
]
export function layerOf(id:Place,base=false){
 if(id==='candle')return base?towerBase:towerTop
 return floorGroups.find(q=>q[1].includes(id))?.[0]??street
}
export const towerLobby=(g:Game)=>g.w.id==='candle'&&(g.w.lift?g.w.lift==='down':g.w.height(0,0)<.1)
export const hereLevel=(g:Game)=>layerOf(g.w.id,towerLobby(g))
export const atBase=(q:Target)=>q.id==='candle'&&(q.base??(!!q.at&&q.at[0]<-4.89))
export function sheets(d:District,onboard=false){
 const result=d.town?[street]:[]
 for(const [name,places] of floorGroups){
   if(places.some(id=>d.frames[id])||name===car&&onboard)result.push(name)
 }
 return result
}
export function leaf(d:District,layer:string){
 const set=floorGroups.find(row=>row[0]===layer)?.[1]??[]
 if(layer===car)return ['train'] as Place[]
 if(layer===street)return publicSpaces(d)
 return set.filter(s=>!!d.frames[s])
}
export function doorName(gate:Threshold,id:Place){
 const dest=gate.to===id?gate.from:gate.to
 const title:Record<string,string>={
   'shim-wn':'西口北阶','shim-ws':'西口南阶','shim-inC':'京王中央改札',
   'in-west':'京王西口楼梯','in-central':'中央口楼梯','ochafour':'御茶之水站楼梯',
   arch:'昇降口',tents:'校庆中庭入口',gymnasium:'体育馆门',front:'教室前门',rear:'教室后门',
   northsteps:'京急站台楼梯',corner:'STARRY 入口',live:'隔音门',porch:'后藤家大门',
   umeexit:'1 号口 · 梅里',dragon:'片濑站口',lantern:'海之烛门厅'
 }
 return title[gate.id]??shortName(dest)
}
export function gateSides(d:District,id:Place){
 return d.joins.filter(t=>t.from===id||t.to===id).map(g=>({gate:g,dest:g.from===id?g.to:g.from,sign:g.from===id?1:-1}))
}
export const nearDoor=(g:Threshold,id:Place,dist=.425):V2=>{
 const k=g.from===id?-dist:dist
 return [g.x+g.normal[0]*k,g.z+g.normal[1]*k]
}
export const rectHas=([a,b,c,d]:Rect,x:number,z:number)=>x>=a&&x<=b&&z>=c&&z<=d
const roomIndices=new Map<Rect[],Map<number,Rect[]>>()
function floorHas(row:Rect[],x:number,z:number){
 if(row.length<20)return row.some(r=>rectHas(r,x,z))
 let bands=roomIndices.get(row)
 if(!bands){
   bands=new Map()
   for(const r of row)for(let i=Math.floor(r[2]*4);i<=Math.floor(r[3]*4);i++){
     const strip=bands.get(i)??[]
     strip.push(r);bands.set(i,strip)
   }
   roomIndices.set(row,bands)
 }
 return bands.get(Math.floor(z*4))?.some(r=>rectHas(r,x,z))??false
}
export function inRoom(id:Place,x:number,z:number,base=false,q=roomSurvey[id]){
 if(!q?.b||!rectHas(q.b,x,z))return false
 const floor=base?q.ground:q.floor
 return (!floor||floorHas(floor,x,z))&&!q.blocks?.some(([l,r,n,s])=>x>l&&x<r&&z>n&&z<s)
}
/** Return the closest clear position at a closed door or an interaction
 * point mounted on furniture. Underlying positions never change. */
export function standable(id:Place,p:V2,base=false,max=3.2,g?:Game):V2|undefined{
 const plan=planFor(id,g)
 const ground=outside(id)?groundFor(id):undefined
 const frame=frameFor(id)
 const okay=(x:number,z:number)=>ground?ground.walkable(...frame.global(x,z)):inRoom(id,x,z,base,plan)
 if(okay(...p))return p
 for(let r=.076;r<max;r+=.087){
   const n=Math.ceil(Math.PI*2*r/.136)+9
   for(let k=0;k<n;k++){
     const a=k*Math.PI*2/n,x=p[0]+r*Math.sin(a),z=p[1]+r*Math.cos(a)
     if(okay(x,z))return [x,z]
   }
 }
}
export const closestMark=(d:District,p:V2)=>{
 const shop=survey(d.town)?.shopAt(...p)
 if(shop)return shop
 const marks=d.town!.marks
 let best=marks[0],score=Infinity
 for(const m of marks){
   const distance=gap(m.focus,p)*(rectHas(m.region,...p)?.63:1)
   if(distance<score){score=distance;best=m}
 }
 return best.id
}
