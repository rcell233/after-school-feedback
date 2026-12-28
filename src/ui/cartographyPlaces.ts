import type {District} from '../world/layout'
import type {Place} from '../world/types'
import type {V2} from '../engine/math'
import type {Game} from '../world/game'
import {onCrossing,stopDepth} from '../city/levelCrossing'
import {atlas} from '../world/stops'
import {scenes} from '../scenes/index'
import {districts} from '../world/layout'
import {isPlatform,railNames,pathOf,dockSide,doorXs} from '../world/network'
import {
 atBase,centreOf,planFor,furnishing,closestMark,districtNames,districtOf,doorName,gap,
 global,layerOf,local,nearDoor,outside,shortName,standable,street,towerBase,towerTop,towerLobby,
 type Target
} from './cartography'
import {roomSurvey} from './cartographyFloors'
import {survey} from '../city/surface'

export type Kind='city'|'place'|'door'|'stair'|'shop'|'spot'|'free'
export type Pin={
 key:string,kind:Kind,target:Target,label:string,sub:string,mark:V2,
 layer:string,country:District,rank:number,tone:string,icon:string,search:string,
 /** Any point of the map: it has nothing to be called by. */
 bare?:boolean
}
const glyphs:Partial<Record<Place,string>>={
 stage:'music',festival:'music',studio:'music',bar:'cup',backstage:'music',guitars:'music',guitars2:'music',
 room:'home',closet:'music',living:'home',home:'home',genkan:'home',shuka:'school',school:'school',rooftop:'school',
 park:'tree',donguri:'tree',mill:'tree',gongen:'tree',umehill:'tree',shrine:'tree',jinja:'tree',
 island:'wave',ocean:'wave',bay:'wave',kandagawa:'wave',saka:'tree',canal:'wave',candle:'tower',
 katase:'rail',station:'rail',shimoeast:'rail',rotary:'rail',ochano:'rail',ome:'rail',skywalk:'rail',
 mural:'camera',approach:'shop',ichiban:'shop',market:'shop',lookstreet:'shop',street:'shop',lachic:'cup',kaomise:'cup',
 steps:'down',upstairs:'down',flight:'down',escar:'down',lachicsteps:'down',train:'rail'
}
export const ink='#342942',rose='#c04a6a',teal='#116e70',sky='#385d99',plum='#82436b'
export const themes:Record<string,string>={
 hakkei:'#298c80',shimokita:'#b64f74',ochano:'#997444',koenji:'#a54e58',enoshima:'#207d9a',
}
export const homePlaces:Record<string,Place>={
 hakkei:'home',shimokita:'shimoeast',ochano:'ochano',koenji:'ome',enoshima:'katase',
}
const weight:Partial<Record<Place,number>>={
 stage:110,room:103,home:109,school:98,shuka:99,festival:100,platform:90,
 katase:92,bay:89,shrine:86,ome:96,mural:84,lookstreet:89,street:83,station:80,
 shimoeast:105,candle:87,escar:71,approach:91,market:80,park:98,bar:96,steps:100,
 guitars:92,kurosawa:95,rotary:85,skywalk:94,ochano:89,
 rooftop:97,kaomise:93,lachic:94,lachicsteps:82
}
const nick:Partial<Record<Place,string>>={
 home:'後藤家 后藤家 一里家 住宅',room:'後藤ひとり 波奇 后藤一里 后藤家 和室 卧室',closet:'押入 壁橱 衣柜',
 stage:'STARRY SHELTER live house 演出 舞台 地下',bar:'STARRY SHELTER live house 酒吧',
 steps:'STARRY SHELTER live house 入口 楼梯',backstage:'STARRY 后台',studio:'STARRY 排练',
 park:'松ノ木児童遊園 秋千 邂逅 虹夏',school:'秀華 秀华高中 校园',shuka:'秀华高中 秀華 校门',
 rooftop:'秀华天台 秀華 屋上 天台 屋顶 喜多 午休',
 festival:'体育馆 学园祭 舞台',ichiban:'古着 旧衣店',donguri:'どんぐり公園',candle:'Sea Candle 江之岛 海之烛 灯塔 展望',
 island:'弁天桥 江之岛大桥 沙滩',mural:'涂鸦墙 结束乐队 合影',
 guitars:'乐器街 吉他 石桥',kurosawa:'吉他 黑泽',lachic:'カフェ 咖啡店 la chic 凉 歌词',lachicsteps:'la chic 楼梯 外廊 花篮',kaomise:'晚餐 こけら 居酒屋 庆功 聚餐'
}
const fold=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[\s·・_.\/\-]/g,'')
export const locate=(list:Pin[],str:string)=>{
 const key=fold(str)
 return list.filter(q=>q.search.includes(key)).sort((a,b)=>{
   const score=(p:Pin)=>p.rank+(fold(p.label)===key?300:fold(p.label).startsWith(key)?125:0)+(p.kind==='place'?10:0)
   return score(b)-score(a)
 })
}
export function pinFor(g:Game,id:Place):Pin{
 const name=shortName(id),d=districtOf(g,id),sheet=layerOf(id),data=atlas[id]
 const railway=isPlatform(id),tone=railway?'#'+pathOf(id).color:themes[d.name]
 const rail=railway?railNames[id].join(' ')+' '+pathOf(id).title:''
 const word=[name,data.title,data.sub,districtNames[d.name],data.region,sheet,nick[id]??'',rail].join(' ')
 return {key:'place-'+id,kind:'place',target:{id},label:name,sub:data.sub,mark:global(id,centreOf(id,g)),layer:sheet,
   country:d,rank:weight[id]??(railway?85:76),tone,icon:glyphs[id]??(railway?'rail':'pin'),search:fold(word)}
}
function lobbyPin(g:Game):Pin{
 const label='海之烛门厅',at:V2=[-6.217,0]
 return {...pinFor(g,'candle'),kind:'spot',key:'candle-lobby',label,sub:'江之岛 · 电梯入口',
   target:{id:'candle',at,base:true,title:label},layer:towerBase,mark:global('candle',at),
   search:fold(label+' 灯塔门口 江之岛 电梯入口'),rank:95,icon:'exit'}
}
export const currentPin=(g:Game)=>towerLobby(g)?lobbyPin(g):pinFor(g,g.w.id)
const cache=new WeakMap<District,Map<number,Pin[]>>()
const portalColor='#534a78'
export function localPins(g:Game,d:District){
 let plans=cache.get(d)
 if(!plans)cache.set(d,plans=new Map())
 const code=furnishing(g)
 let items=plans.get(code)
 if(items)return items
 items=[];plans.set(code,items)
 const title=districtNames[d.name]
 for(const id of Object.keys(d.frames) as Place[]){
   if(!roomSurvey[id]&&!scenes[id])continue
   const base=pinFor(g,id)
   items.push(base)
   const spots=planFor(id,g)?.spots??[]
   for(const [i,[label,x,z,k,spot]] of spots.entries()){
     const mark=global(id,[x,z])
     const p=outside(id)?closestMark(d,mark):id
     const lower=id==='candle'&&x< -4.89
     const at=standable(p,local(p,mark),lower,1.536,g)
     if(!at)continue
     const tone=k==='play'||k==='snap'?rose:k==='listen'?'#77517e':'#73604a'
     items.push({key:'spot-'+id+'-'+i,kind:'spot',target:{id:p,at,title:label,base:lower,spot},label,mark,layer:layerOf(id,lower),
       country:d,sub:base.label+' · 调查点',rank:k==='play'||k==='snap'||k==='listen'?45:26,tone,icon:k==='play'||k==='listen'?'music':k==='snap'?'camera':'star',
       search:fold(label+' '+base.label+' '+title)})
   }
 }
 for(const t of d.joins)for(const [u,v]of [[t.from,t.to],[t.to,t.from]]){
    const label=doorName(t,u)
    const layer=layerOf(u,u==='candle'),toward=layerOf(v,v==='candle')
    const mark:V2=[t.x,t.z]
    const at=standable(v,local(v,nearDoor(t,v,.61)),v==='candle',1.87,g)
    if(!at)continue
    const steps=t.type==='stairs',between=layer!==toward
    items.push({key:'door-'+t.id+'-'+u,kind:steps?'stair':'door',target:{id:v,at,title:label,base:v==='candle'},label,mark,layer,country:d,
      rank:t.id==='corner'?109:t.id==='porch'?99:between?72:54,tone:between?portalColor:ink,
      sub:between?toward+' · '+shortName(v):'通往 '+shortName(v),icon:steps?'down':'exit',
      search:fold(label+' '+shortName(u)+' '+shortName(v)+' '+title+' '+toward)})
 }
 if(d.frames.candle)items.push(lobbyPin(g))
 if(d.frames.candle)for(const upper of [false,true]){
   const layer=upper?towerTop:towerBase,to=upper?towerBase:towerTop
   const label=upper?'电梯下楼':'电梯上楼'
   items.push({key:'candle-'+layer,kind:'stair',target:upper?{id:'candle',at:[-6.217,0],title:to,base:true}:{id:'candle'},label,
     mark:global('candle',[-.025,0]),layer,country:d,rank:100,tone:portalColor,icon:'down',sub:to,search:fold(label+title+to)})
 }
 const field=survey(d.town)
 if(field)for(const room of field.counters){
   const e=room.access!,point=room.point(...e.door),id=room.lot.host??closestMark(d,point)
   const at=standable(id,local(id,point),false,.637)
   if(!at)continue
   const lot=room.lot
   const kind:Record<string,string>={books:'书店',bakery:'面包店',records:'唱片店',tea:'茶铺',nursery:'花店',boathouse:'渔具铺',cafe:'咖啡店',repair:'修理店',studio:'工作室'}
   const label=lot.text||kind[lot.kind]||'临街店铺'
   items.push({key:'shop-'+id+'-'+lot.seed+'-'+Math.round(room.x*10),kind:'shop',target:{id,at,title:label},label,mark:point,layer:street,
     country:d,rank:41,tone:teal,icon:lot.kind==='cafe'?'cup':'shop',sub:'开放店铺 · '+shortName(id),
     search:fold(label+' '+title+' '+(kind[lot.kind]??'')+' 开放店铺')})
 }
 return items
}
export function cabinPins(g:Game):Pin[]{
 const q=g.traffic?.signal
 if(!q||g.w.id!=='train')return []
 const moving=['closing','running','arriving'].includes(q.phase)
 const id=moving?q.leg.to:q.at,side=dockSide(id,q.leg.direction)
 const line=pathOf(id),name=railNames[id][1]
 return doorXs.map((x,i)=>{
   const label=name+' · '+(i+1)+' 号门'
   const at=standable(id,[x,1.87*side])??centreOf(id)
   return {key:'onboard-'+i,country:districtOf(g,'train'),kind:'door',layer:layerOf('train'),mark:[x,-side*1.309],
     target:{id,at,title:label,exitDoor:i},rank:67,icon:'exit',tone:'#'+line.color,label,search:'',
     sub:(moving?'到站后下车':'站台侧车门')+' · '+railNames[id][3]}
 })
}
export function pinsForSearch(g:Game){
 return [...districts.flatMap(d=>localPins(g,d).filter(q=>{
   if(q.kind!=='door'&&q.kind!=='stair')return true
   if(q.layer===targetLayer(q.target))return false
   if(q.layer!==street&&targetLayer(q.target)===street)return false
   return true
 })),pinFor(g,'train')]
}
export function mapPoint(g:Game,d:District,layer:string,id:Place,point:V2):Pin|undefined{
 const tile=local(id,point)
 // A path can cross the open rails. A map arrival can outlast the green
 // phase. Put both the marker and the party on the selected approach.
 const guard=id==='station'&&onCrossing(...tile)
 const target:V2=guard?[Math.max(-1.82,Math.min(1.82,tile[0])),(tile[1]<0?-1:1)*(stopDepth+.662)]:tile
 const at=standable(id,target,layer===towerBase,.518,g)
 if(!at)return
 const label=guard?'道口等候区':'自选位置'
 return {key:'point',kind:'free',bare:!guard,target:{id,at,title:guard?label:undefined,base:layer===towerBase},label,mark:global(id,at),layer,country:d,rank:120,tone:rose,
   sub:shortName(id)+' · '+layer,icon:'pin',search:''}
}
export const targetLayer=(target:Target)=>layerOf(target.id,atBase(target))
export function destinationPin(g:Game,target:Target){
 if(!target.at)return pinFor(g,target.id)
 if(target.exitDoor!==undefined){
   const door=cabinPins(g)[target.exitDoor]
   if(door?.target.id===target.id)return door
 }
 const d=districtOf(g,target.id)
 const match=localPins(g,d).find(p=>p.target.id===target.id&&p.target.at&&gap(p.target.at,target.at!)<.06&&p.target.title===target.title&&atBase(p.target)===atBase(target))
 if(match)return match
 return mapPoint(g,d,targetLayer(target),target.id,global(target.id,target.at))??pinFor(g,target.id)
}
