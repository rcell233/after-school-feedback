import type {Game} from '../world/game'
import type {Place} from '../world/types'
import type {V2} from '../engine/math'
import {clamp} from '../engine/math'
import {districtFor,districts,type District} from '../world/layout'
import {atlas,route} from '../world/stops'
import {railNames,isPlatform,routes,ride} from '../world/network'
import {shape,middle,type Rect} from '../city/blueprint'
import {ico,cap} from './icons'
import {
 actual,atBase,car,closestMark,districtNames,districtOf,gap,global,
 hereLevel,inRoom,planFor,layerOf,leaf,local,position,sheets,shortName,street,towerBase,type Target
} from './cartography'
import {roomSurvey,viewCards} from './cartographyFloors'
import {type Pin,currentPin,destinationPin,homePlaces,localPins,locate,mapPoint,pinFor,pinsForSearch,targetLayer,themes} from './cartographyPlaces'
import {type Camera,type Hit,toPixel,fromPixel,glyph} from './cartographyPen'
import {geoCentre,nearestHub,networkBox} from './cartographyRail'
import {atlasJourney,releaseAtlasSearch,type Trace,type AtlasLeg} from './atlasRoute'
import {paintAtlas,scaleCaption} from './atlasPaint'
import './atlas.css'

const tool=(action:string,body:string,title:string,cls='')=>
 '<button type="button" data-map="'+action+'" aria-label="'+title+'" title="'+title+'" class="'+cls+'">'+body+'</button>'
const symbol=(name:string)=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+(glyph[name]??name)+'"/></svg>'
const pinIcon=(p:Pin)=>'<i style="--dot:'+p.tone+'">'+symbol(p.icon)+'</i>'
const digits=(n:number)=>String(n).padStart(2,'0')
const dist=(m:number)=>m>1000?(m/1000).toFixed(1)+' km':Math.max(1,Math.round(m))+' m'
const escapeText=(s:string)=>s.replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]!))
const same=(p:Target,q?:Target)=>p.id===q?.id&&atBase(p)===atBase(q)&&(!p.at&&!q.at||!!p.at&&!!q.at&&gap(p.at,q.at)<.047)
const empty=():Trace=>({available:true,legs:[]})
const inRect=([x,z]:V2,[a,b,c,d]:Rect)=>x>=a&&x<=b&&z>=c&&z<=d
const extent=(pts:V2[]):Rect=>{
 const x=pts.map(t=>t[0]),z=pts.map(t=>t[1])
 return [Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]
}
const levelBounds=(d:District,layer:string)=>{
 if(layer===street&&d.town)return d.town.extent
 const pts=leaf(d,layer).flatMap(id=>shape(roomSurvey[id]?.b??[-1,1,-1,1]).map(p=>global(id,p)))
 return pts.length?extent(pts):[-20,20,-20,20] as Rect
}
function focusSpan(id:Place){
 if(id==='train')return 28
 if(isPlatform(id))return 48
 if(id==='candle'||id==='closet'||id==='room')return 18
 if(['bar','stage','backstage','studio','steps'].includes(id))return 31
 return roomSurvey[id]?.b?32:114
}
const stamp=(q:Target)=>q.title??shortName(q.id)
function legend(overview:boolean,streetView:boolean){
 if(overview)return routes.map(r=>'<span><i style="--dot:#'+r.color+'"></i>'+r.line+'</span>').join('')
 return '<span><i class="am-pin"></i>当前位置</span><span><i class="door-swatch"></i>出入口</span>'+
   (streetView?'<span><i class="open-swatch"></i>开放店铺</span>':'<span><i class="spot-swatch"></i>可调查</span>')
}
/** One instance per open map. Its canvas, resize observer and pointer captures
 * cannot leak across transitions or own a WebGL renderer. */
export class AtlasPanel {
 private view:Camera
 private canvas:HTMLCanvasElement
 private root:HTMLElement
 private chosen:Pin
 private trace:Trace=empty()
 private hover?:string
 private hits:Hit[]=[]
 private input:HTMLInputElement
 private index?:Pin[]
 private results:Pin[]=[]
 private at=0
 private pressed=new Map<number,V2>()
 private start?:V2
 private dragged=false
 private ticket=0
 private layout=''
 private observer:ResizeObserver
 private alive=true
 private initiallySelected=false
 private dismiss?:number
 private routeInfo:AtlasLeg[]=[]
 private activeLeg=-1
 constructor(readonly g:Game,holder:HTMLElement){
   const id=g.w.id,d=districtOf(g,id)
   this.view={d,regional:false,layer:hereLevel(g),centre:position(actual(g)),scale:1}
   this.chosen=g.destination?destinationPin(g,g.destination):g.selected===id?currentPin(g):pinFor(g,g.selected)
   holder.innerHTML='<section class="walk-atlas" aria-label="漫游地图">'+
    '<header class="am-header"><div class="am-title"><div><small>01　 /　 WALK MAP</small><h1>漫游地图</h1></div><b></b></div>'+
    '<nav class="am-crumb"></nav><nav class="am-view"></nav><div class="am-progress">已到访 <b>'+digits(g.profile.visited.length)+'</b><em>/ '+digits(route.flat().length)+'</em></div>'+
    '<button class="am-close" data-cmd="esc" title="返回 · Esc" aria-label="返回漫游">'+ico('close')+'</button></header>'+
    '<section class="am-board"><div class="am-sheet">'+
     '<canvas class="am-canvas" tabindex="0" aria-label="空间地图，按住拖动，滚轮缩放"></canvas>'+
     '<div class="am-legend"></div><div class="am-scale"><s></s><strong></strong></div>'+
     '<div class="am-north" title="地图上方"><b>N</b><i></i></div>'+
     '<section class="am-tools">'+
      tool('plus',symbol('M4 12H20M12 4V20'),'放大')+
      tool('minus',symbol('M4 12H20'),'缩小')+
      tool('fit',symbol('M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15'),'显示全区')+
      tool('recenter',symbol('M12 2V5M12 19V22M2 12H5M19 12H22M19 12A7 7 0 1 1 5 12A7 7 0 1 1 19 12M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12'),'回到我的位置')+
     '</section><div class="am-layers"></div><div class="am-menu" hidden></div>'+
     '<div class="am-tip" role="status" hidden></div>'+
    '</div><aside class="am-aside"><div class="am-find">'+ico('glass')+'<input type="search" autocomplete="off" spellcheck="false" aria-label="搜索地点" placeholder="地点、车站、店铺…"/>'+
     tool('browse',symbol('M3 6H5M9 6H21M3 12H5M9 12H21M3 18H5M9 18H21'),'地点索引')+
    '</div><section class="am-body"></section><section class="am-actions"></section>'+
    '<section class="am-results" hidden></section></aside></section>'+
    '<footer class="am-footer"><span>拖动平移<i></i>滚轮缩放<i></i>点选即导航</span>'+
    '<span>'+cap('J')+' 沿路线走一段　'+cap('M')+' 关闭地图</span></footer></section>'
   this.root=holder.querySelector('.walk-atlas')!
   this.canvas=this.el('canvas')
   this.input=this.root.querySelector('input')!
   this.listen()
   this.observer=new ResizeObserver(()=>this.render())
   this.observer.observe(this.canvas)
   this.sync()
   this.recentre()
   if(g.destination||g.selected!==g.w.id){
     this.initiallySelected=true;this.calc()
   }
   this.details();this.draw()
 }
 private el<T extends HTMLElement=HTMLElement>(key:string){return this.root.querySelector<T>('.am-'+key)!}
 private get w(){return this.canvas.clientWidth}
 private get h(){return this.canvas.clientHeight}
 private box(){return this.view.regional?networkBox:levelBounds(this.view.d,this.view.layer)}
 private frame(b:Rect){
   return {centre:middle(b),width:b[1]-b[0],height:b[3]-b[2]}
 }
 private fitting(b:Rect,fill=.855){
   const {width,height}=this.frame(b)
   return Math.max(.12,Math.min(81,this.w*fill/Math.max(1,width),this.h*fill/Math.max(1,height)))
 }
 private fit(b=this.box()){
   this.view.centre=this.frame(b).centre
   this.view.scale=this.fitting(b,this.view.regional?.761:.822)
   this.render()
 }
 private pixels(e:PointerEvent|WheelEvent):V2{
   const b=this.canvas.getBoundingClientRect()
   return [e.clientX-b.left,e.clientY-b.top]
 }
 private world(p:V2){return fromPixel(this.view,this.w,this.h,p)}
 private stayAt(pt:V2,pix:V2){
   const v=this.view,p=this.world(pix)
   v.centre=[v.centre[0]+pt[0]-p[0],v.centre[1]+pt[1]-p[1]]
 }
 private bound(){
   const v=this.view,k=v.scale,[l,r,n,s]=this.box()
   v.centre=[clamp(v.centre[0],l-this.w*.32/k,r+this.w*.32/k),clamp(v.centre[1],n-this.h*.32/k,s+this.h*.32/k)]
 }
 private zoom(factor:number,pix:V2=[this.w/2,this.h/2]){
   const v=this.view,point=this.world(pix)
   const k=v.scale*factor,zoomIn=factor>1
   const base=this.fitting(this.box())
   if(v.regional){
     if(zoomIn&&k>=Math.max(78,base*5.95)){
       const nearest=nearestHub(point),anchor=geoCentre[nearest.name]
       if(gap(anchor,point)*v.scale<Math.max(this.w,this.h)*.49){
         this.enterDistrict(nearest)
         return
       }
       this.tip('靠近车站，再放大查看街区')
     }
     v.scale=clamp(k,base*.723,Math.max(79,base*6.04))
   }else{
     if(!zoomIn&&k<base*.64){
       if(v.d.town&&v.layer!==street){
         v.layer=street
         v.scale=clamp(k,this.fitting(v.d.town.extent)*.81,20.6)
         this.stayAt(point,pix);this.bound();this.render()
       }else this.overview()
       return
     }
     v.scale=clamp(k,base*.613,v.layer===street?76:155)
   }
   this.stayAt(point,pix);this.bound();this.render()
 }
 private pan(dx:number,dy:number){
   this.view.centre=this.world([this.w/2-dx,this.h/2-dy])
   this.bound();this.render()
 }
 private overview(){this.view.regional=true;this.fit()}
 private enterDistrict(d:District){
   this.view.d=d;this.view.layer=d.town?street:layerOf(homePlaces[d.name]);this.view.regional=false
   this.fit()
 }
 private setLayer(name:string){
   const v=this.view
   if(name===car&&this.g.w.id==='train'){this.recentre();return}
   const old=v.layer
   v.regional=false;v.layer=name
   const b=this.box()
   if(old!==street&&name===street&&inRect(v.centre,b)){
     v.scale=clamp(this.w/114,this.fitting(b),15);this.render()
   }else if(this.chosen.country.name===v.d.name&&targetLayer(this.chosen.target)===name){
     v.centre=position(this.chosen.target,this.g)
     v.scale=Math.max(this.fitting(b)*.788,Math.min(72,this.w/focusSpan(this.chosen.target.id)))
     this.render()
   }else this.fit()
 }
 private focus(p:Pin){
   const v=this.view
   v.d=p.country;v.regional=false;v.layer=p.layer
   v.centre=p.mark
   const span=p.kind!=='place'?(p.layer===street?34:19):focusSpan(p.target.id)
   v.scale=Math.max(this.fitting(this.box())*.761,Math.min(88,this.w/span,this.h/(span*.563)))
   this.render()
 }
 private recentre(){
   const v=this.view,g=this.g
   v.d=districtOf(g,g.w.id);v.regional=false;v.layer=hereLevel(g)
   v.centre=position(actual(g));v.scale=Math.max(this.fitting(this.box())*.773,Math.min(this.w/focusSpan(g.w.id),this.h/(focusSpan(g.w.id)*.586),96))
   this.render()
 }
 private render(){
   if(!this.alive||this.ticket)return
   this.ticket=requestAnimationFrame(()=>{this.ticket=0;this.draw()})
 }
 private draw(){
   if(!this.alive||!this.w||!this.h)return
   const v=this.view,g=this.g
   this.hits=paintAtlas(this.canvas,{g,view:v,chosen:this.chosen,trace:this.trace,selected:this.initiallySelected,hover:this.hover})
   const [w,text]=scaleCaption(v),bar=this.el('scale')
   bar.style.setProperty('--ruler',w);bar.querySelector('strong')!.textContent=text
   const key=[v.d.name,v.layer,v.regional,g.w.id,this.chosen.key,this.initiallySelected,this.activeLeg].join('/')
   if(key===this.layout)return
   this.layout=key
   const d=v.d
   const select=tool('world',ico('rail')+'沿线全图','查看沿线全图',v.regional?'am-on':'')
   this.el('crumb').innerHTML=select+(v.regional?'<b>北向 · 区域示意</b>':'<i>›</i>'+
    tool('cities',districtNames[d.name]+symbol('M5 9L12 16L19 9'),'切换街区','am-on')+
    '<b>'+(v.layer===street?'街区实尺':v.layer===car?'车内平面':'楼层实尺')+'</b>')
   const here=!v.regional&&v.layer===hereLevel(g)&&v.d.name===districtOf(g,g.w.id).name
   const selected=this.initiallySelected&&this.trace.available&&!this.trace.reached
   this.el('view').innerHTML=tool('recenter',ico('pin')+' 我的位置','查看路线起点',here?'am-viewing':'')+
     (selected?tool('leg-0',ico('arrow')+' 下一段','查看第一段路线',this.activeLeg===0?'am-viewing':'')+
       tool('locate',ico('map')+' 目的地','查看路线终点',!v.regional&&this.activeLeg<0&&v.d.name===this.chosen.country.name&&v.layer===this.chosen.layer&&!here?'am-viewing':''):'')
   const layers=sheets(d,g.w.id==='train'&&localizeTrain(g).name===d.name)
   this.el('layers').innerHTML=v.regional?'':layers.map((k,i)=>tool('floor-'+i,k,k,k===v.layer?'am-active':'')).join('')
   this.el('layers').hidden=v.regional||layers.length<2
   this.el('legend').innerHTML=legend(v.regional,v.layer===street)
   const north=this.el('north')
   north.hidden=!v.regional&&(!d.town||v.layer===car)
   north.title=v.regional?'地理北向':'街区北向'
   this.el('menu').hidden=true
   this.render()
   this.canvas.dataset.region=v.regional?'regional':d.name
   this.canvas.dataset.layer=v.regional?'overview':v.layer
 }
 private sync(){
   const {g,chosen:p}=this
   g.selected=p.target.id;g.selectedGroup=route.findIndex(r=>r.includes(g.selected))
 }
 private calc(){
   this.trace=atlasJourney(this.g,this.chosen.target)
 }
 private select(p:Pin,focus=false,mark=true){
   this.g.sound.click()
   this.chosen=p;this.initiallySelected=true;this.activeLeg=-1
   this.hover=undefined
   this.sync();this.calc()
   // Clicking a real pin, search result or street point starts guidance.
   // Browsing a district, panning and switching floors never change it.
   if(mark){
     if(this.trace.reached)this.g.cancelNavigation()
     else if(this.trace.available)this.g.setDestination(p.target,this.trace)
   }
   this.closeSearch();this.el('menu').hidden=true
   if(focus)this.focus(p)
   this.details();this.render()
 }
 external(id:Place){this.select(pinFor(this.g,id),true)}
 private pick(pos:V2){
   const hit=this.hit(pos)
   if(hit){
     if(hit.kind==='city'){this.enterDistrict(hit.country);this.select(pinFor(this.g,hit.target.id),false,false);return}
     this.select(hit);return
   }
   const v=this.view,point=this.world(pos)
   if(v.regional){
     const d=nearestHub(point)
     if(gap(point,geoCentre[d.name])*v.scale<36){this.enterDistrict(d);this.select(pinFor(this.g,homePlaces[d.name]),false,false)}
     return
   }
   const id=v.layer===street?closestMark(v.d,point):leaf(v.d,v.layer).find(k=>inRoom(k,...local(k,point),v.layer===towerBase,planFor(k,this.g)))
   if(id){
     const pin=mapPoint(this.g,v.d,v.layer,id,point)
     if(pin){this.select(pin);return}
   }
   this.tip('请选择街道、房间或入口')
 }
 private hit(pos:V2){
   return this.hits.find(h=>inRect(pos,h.box))?.pin
 }
 private tip(text:string){
   const o=this.el('tip')
   o.textContent=text;o.hidden=false
   clearTimeout(this.dismiss)
   this.dismiss=window.setTimeout(()=>{o.hidden=true},1940)
 }
 private suggestions(){
   const near=localPins(this.g,districtOf(this.g,this.g.w.id)).filter(p=>p.kind==='place'&&p.target.id!==this.g.w.id)
   const here=position(actual(this.g))
   near.sort((a,b)=>gap(a.mark,here)-gap(b.mark,here))
   const list=[...new Set([...near.slice(0,2).map(p=>p.target.id),'room','stage','bay','school','island','guitars'] as Place[])]
     .filter(k=>k!==this.g.w.id).slice(0,6)
   return '<div class="am-summary"><b>选择目的地</b>'+tool('browse','全部地点 '+ico('arrow'),'所有地点')+'</div>'+
     '<div class="am-suggest">'+list.map(k=>{
       const p=pinFor(this.g,k)
       return tool('suggest-'+k,pinIcon(p)+'<span>'+escapeText(p.label)+'</span>',escapeText(p.label))
     }).join('')+'</div>'
 }
 private itinerary(){
   const legs=this.trace.legs
   if(this.trace.reached)return '<div class="am-now">'+ico('pin')+'已经在这里</div>'
   if(!this.trace.available)return '<p class="am-muted">当前位置还没有可用的步行路线。</p>'
   const list:string[]=[]
   const rails=legs.filter(l=>l.mode==='rail').length
   const total=legs.reduce((s,q)=>s+(q.length??0),0)
   this.routeInfo=legs
   // Each ticket includes its intermediate changes. Reboarding for a
   // second ticket is also a change, even on a trip already in progress.
   const transfer=legs.reduce((n,q)=>q.mode==='rail'&&isPlatform(q.from)&&isPlatform(q.to)
     ?n+ride(q.from,q.to).via.length:n,Math.max(0,rails-1))
   const summary='<div class="am-summary"><b>从这里出发</b><span>步行约 '+dist(total)+(rails?'　换乘 '+transfer+' 次':'')+'</span></div>'+
     '<div class="am-ends">'+tool('recenter','<i>起</i><b>'+escapeText(shortName(this.g.w.id))+'</b>','查看出发地点')+
     tool('locate','<i>终</i><b>'+escapeText(this.chosen.label)+'</b>','查看目的地')+'</div>'
   for(let i=0;i<legs.length;i++){
     const q=legs[i]
     let title=q.label,note=q.layer??'',color='#b3acc8',code='',style='am-walk'
     if(q.mode==='rail'&&isPlatform(q.from)&&isPlatform(q.to)){
       const train=ride(q.from,q.to)
       color='#'+train.route.color;code=train.route.line;style='am-rail'
       title=railNames[q.from][1]+' → '+railNames[q.to][1]
       note='途中在'+train.via.join('、')+'自动换乘'
     }else if(q.mode==='transfer'&&q.gate!=='board'){
       style='am-change';code='换'
       title=districtNames[districtFor(q.from)!.name]+'换乘'
       const sub:string[]=[]
       let j=i
       for(;j<legs.length&&legs[j].mode==='transfer'&&legs[j].gate!=='board';j++){
         const m=legs[j]
         if(!isPlatform(m.to))sub.push(shortName(m.to))
       }
       if(j<legs.length&&legs[j].gate==='board')sub.push(legs[j].label)
       note=sub.join(' · ')||q.label
       // Keep the exact first leg in the button for a floor preview.
       list.push(this.row(i,title,note,style,code,color))
       i=j-(legs[j]?.gate==='board'?0:1)
       continue
     }else{
       if(q.length)note+=(note?'　':'')+dist(q.length)
       if(q.gate==='board'&&isPlatform(q.from))note=railNames[q.from][3]+' · '+railNames[q.from][1]
     }
     list.push(this.row(i,title,note,style,code,color))
   }
   return summary+'<div class="am-itinerary">'+list.join('')+'</div>'
 }
 private row(i:number,title:string,note:string,style:string,code:string,color:string){
   return '<button class="'+style+'" data-map="leg-'+i+'" style="--step:'+color+'"><i>'+code+'</i><span><b>'+escapeText(title)+'</b><small>'+escapeText(note)+'</small></span></button>'
 }
 private details(){
   const p=this.chosen,g=this.g,id=p.target.id,meta=atlas[id]
   const body=this.el('body'),actions=this.el('actions'),viewing=p.kind==='place'
   const here=this.trace.reached||!this.initiallySelected&&id===g.w.id&&p.layer===hereLevel(g)
   const active=same(p.target,g.destination)
   const checked=g.profile.visited.includes(id)
   const upper=targetLayer(p.target)
   const picture=viewing&&viewCards.has(id)
   const title=viewing?meta.title:p.label
   const label=districtNames[p.country.name]+'　/　'+(p.layer!==upper?p.layer+' → ':'')+upper
   const badge=active?'正在导航':here?'当前地点':checked&&viewing?'到访过':''
   let text=meta.caption
   if(!viewing){
     if(p.key==='candle-lobby')text='沿门厅走到电梯中央，按 E 上楼。'
     else if(p.kind==='spot')text='靠近标记处，按互动键调查。'
     else if(p.kind==='shop')text='店门向街道敞开，可以步入柜台前。'
     else if(p.kind==='free')text='在可步行的地面上标记了这个位置。'
     else text='从这里通往'+shortName(id)+'。'
   }
   const clip=picture?'<div class="am-print"><img alt="'+escapeText(title)+'" src="'+import.meta.env.BASE_URL+'views/'+id+'.webp" loading="eager">'+(badge?'<em>'+badge+'</em>':'')+'</div>':''
   const sub=escapeText(p.sub)
   const hereRoute=this.trace.legs.length||!this.trace.available||this.trace.reached
   const directions=!!this.trace.legs.length
   body.classList.toggle('am-planning',directions)
   body.innerHTML=clip+
      '<div class="am-memo"><small>'+escapeText(label)+(badge&&!picture?'　· '+badge:'')+'</small>'+
      '<h2>'+escapeText(title)+'</h2><h3>'+sub+'</h3><p>'+escapeText(text)+'</p></div>'+
      (hereRoute?this.itinerary():this.suggestions())
   body.scrollTop=0
   const crossLayer=(p.kind==='door'||p.kind==='stair')&&p.layer!==upper
   const go=here?'':(active?tool('cancel',ico('close')+' 取消导航','取消导航','am-undo'):tool('locate',ico('map')+' 看位置','在地图上定位','am-locate'))+
      '<button data-cmd="go" class="am-fast am-go" aria-label="快速旅行" title="直接抵达这个标记，结束当前导航">'+ico('arrow')+' 快速旅行</button>'
   actions.innerHTML=
      (crossLayer?tool('cross',ico('enter')+' 查看'+escapeText(upper),'查看相邻楼层','am-cross'):'')+
      '<div'+(go?'':' class="am-local"')+'>'+(go||tool('recenter',ico('pin')+' 我的位置','回到角色位置','am-locate'))+'</div>'+
      (!active&&g.destination?tool('current',ico('pin')+' 目标　'+escapeText(stamp(g.destination)),'查看当前目标','am-current'):'')
 }
 private leg(i:number){
   const leg=this.routeInfo[i]
   if(!leg)return
   this.activeLeg=i
   for(const el of this.root.querySelectorAll('.am-itinerary button'))el.classList.toggle('am-current-leg',el.getAttribute('data-map')==='leg-'+i)
   if(leg.mode==='rail'){this.overview();return}
   if(leg.from==='train'){this.recentre();return}
   const ps=leg.points
   if(!ps?.length)return
   this.view.d=districtFor(leg.from)!;this.view.layer=leg.layer!
   this.view.regional=false
   const r=extent(ps)
   this.view.centre=middle(r);this.view.scale=clamp(this.fitting(r,.65),.64,leg.layer===street?15:54)
   this.render()
 }
 travel(){
   if(this.trace.reached){this.tip('已经到达这里');return}
   this.g.fastTravel(this.chosen.target,this.trace)
 }
 shift(dx:number,dy:number){
   // Move focus in screen space, independent of the order of scene IDs.
   const v=this.view,p=this.chosen
   const o:V2=[this.w/2,this.h/2]
   const point=(pin:Pin)=>toPixel(v,this.w,this.h,pin.mark)
   const a=this.hits.find(h=>h.pin.key===p.key)
   const [x,y]=a?point(a.pin):o
   let next:Pin|undefined,cost=Infinity
   for(const {pin} of this.hits){
     if(pin.key===p.key)continue
     const [u,w]=point(pin),along=(u-x)*dx+(w-y)*dy,across=Math.abs((u-x)*dy-(w-y)*dx)
     if(along<=.3)continue
     const n=along+across*1.8+across*across/Math.max(12,along)
     if(n<cost){next=pin;cost=n}
   }
   if(next)this.select(next)
   else this.pan(-dx*this.w*.32,-dy*this.h*.32)
 }
 confirm(){
   const p=this.chosen
   if(!this.el('results').hidden){this.chooseResult(this.at);return}
   if(p.kind==='city'){this.enterDistrict(p.country);this.select(pinFor(this.g,p.target.id),false,false);return}
   this.g.free()
 }
 private search(){
   const box=this.el('results'),q=this.input.value.trim()
   this.index??=pinsForSearch(this.g)
   this.results=q?locate(this.index,q):this.index.filter(a=>a.kind==='place').sort((a,b)=>
      Number(b.country.name===this.view.d.name)-Number(a.country.name===this.view.d.name)||b.rank-a.rank)
   this.at=0
   box.hidden=false
   box.innerHTML='<header><b>'+ (q?'搜索结果':'地点索引')+'　'+this.results.length+'</b>'+tool('dismiss',ico('close'),'关闭索引')+'</header>'+
     '<div>'+(this.results.length?this.results.map((r,i)=>'<button data-map="item-'+i+'" class="'+(i===0?'am-select':'')+'">'+pinIcon(r)+'<span><b>'+escapeText(r.label)+'</b><small>'+districtNames[r.country.name]+'　·　'+escapeText(r.sub)+'</small></span></button>').join(''):
     '<p>没有相符的地点</p>')+'</div>'
 }
 private closeSearch(){
   this.el('results').hidden=true;this.input.value='';this.input.blur()
 }
 private chooseResult(i:number){
   if(this.results[i])this.select(this.results[i],true)
 }
 private chooseDistricts(){
   const menu=this.el('menu')
   if(!menu.hidden){menu.hidden=true;return}
   menu.hidden=false
   menu.innerHTML=districts.map((d,i)=>tool('city-'+i,'<i style="--dot:'+themes[d.name]+'"></i>'+districtNames[d.name],districtNames[d.name])).join('')
 }
 private action(cmd:string){
   const [name,key]=cmd.split('-'),idx=+key
   const v=this.view,g=this.g
   if(name!=='browse'&&name!=='item')this.closeSearch()
   if(name!=='cities')this.el('menu').hidden=true
   switch(name){
     case 'world':this.overview();break
     case 'plus':this.zoom(1.517);break
     case 'minus':this.zoom(1/1.517);break
     case 'fit':this.fit();break
     case 'recenter':this.activeLeg=-1;this.recentre();break
     case 'suggest':this.external(key as Place);break
     case 'cancel':g.cancelNavigation();this.chosen=currentPin(g);this.sync();this.trace=empty()
        this.initiallySelected=false;this.activeLeg=-1;this.details();this.recentre();break
     case 'current':if(g.destination)this.select(destinationPin(g,g.destination),true);break
     case 'locate':this.activeLeg=-1;this.focus(this.chosen);break
     case 'parent':this.external(this.chosen.target.id);break
     case 'cross':{
       const t=this.chosen.target
       this.focus({...this.chosen,country:districtOf(g,t.id),mark:position(t,g),layer:targetLayer(t)})
       break
     }
     case 'leg':this.leg(idx);break
     case 'cities':this.chooseDistricts();break
     case 'city':this.enterDistrict(districts[idx])
       this.select(pinFor(g,homePlaces[districts[idx].name]),false,false)
       break
     case 'floor':this.setLayer(sheets(v.d,g.w.id==='train'&&localizeTrain(g).name===v.d.name)[idx]);break
     case 'browse':if(!this.el('results').hidden)this.closeSearch();else this.input.focus();break
     case 'dismiss':this.closeSearch();break
     case 'item':this.chooseResult(idx);break
   }
 }
 private listen(){
   const {canvas,root,input}=this
   root.addEventListener('click',e=>{
     const cmd=(e.target as Element)?.closest<HTMLElement>('[data-map]')?.dataset.map
     if(cmd)this.action(cmd)
   })
   input.addEventListener('focus',()=>this.search())
   input.addEventListener('input',()=>this.search())
   input.addEventListener('keydown',e=>{
     e.stopPropagation()
     if(e.isComposing)return
     if(e.key==='Escape'){this.closeSearch();return}
     if(e.key==='Enter'){e.preventDefault();this.chooseResult(this.at);return}
     if(!['ArrowDown','ArrowUp'].includes(e.key)||!this.results.length)return
     e.preventDefault()
     const box=this.el('results')
     box.querySelector('.am-select')?.classList.remove('am-select')
     this.at=(this.at+(e.key==='ArrowUp'?-1:1)+this.results.length)%this.results.length
     const btn=box.querySelector('[data-map="item-'+this.at+'"]')!
     btn.classList.add('am-select');btn.scrollIntoView({block:'nearest'})
   })
   canvas.addEventListener('wheel',e=>{
     e.preventDefault();e.stopPropagation()
     const units=e.deltaMode===1?16:e.deltaMode===2?this.h:1
     this.zoom(Math.exp(clamp(-e.deltaY*units*.002146,-.68,.68)),this.pixels(e))
   },{passive:false})
   canvas.addEventListener('contextmenu',e=>{
     e.preventDefault()
     if(!this.view.regional&&e.button===2)this.pick([e.offsetX,e.offsetY])
   })
   canvas.addEventListener('pointerdown',e=>{
     if(e.button!==0&&e.button!==1)return
     e.preventDefault();canvas.setPointerCapture(e.pointerId)
     this.closeSearch();this.el('menu').hidden=true
     const pos=this.pixels(e)
     this.start=pos;this.pressed.set(e.pointerId,pos);this.dragged=this.pressed.size>1
     canvas.classList.add('am-hold')
   })
   canvas.addEventListener('pointermove',e=>{
     const pos=this.pixels(e),prev=this.pressed.get(e.pointerId)
     if(!prev){
       const target=this.hit(pos)
       if(this.hover!==target?.key){
         this.hover=target?.key
         canvas.title=target?.label??''
         canvas.classList.toggle('am-hover',!!target);this.render()
       }
       return
     }
     this.pressed.set(e.pointerId,pos)
     const other=Array.from(this.pressed.entries()).find(([k])=>k!==e.pointerId)?.[1]
     if(other){
       this.dragged=true
       const focal:V2=[(prev[0]+other[0])*.5,(prev[1]+other[1])*.5]
       this.zoom(gap(pos,other)/Math.max(1,gap(prev,other)),focal)
       this.pan((pos[0]-prev[0])*.5,(pos[1]-prev[1])*.5)
     }else{
       if(!this.dragged&&this.start&&gap(this.start,pos)>3.8){
         this.dragged=true;this.pan(pos[0]-this.start[0],pos[1]-this.start[1])
       }else if(this.dragged)this.pan(pos[0]-prev[0],pos[1]-prev[1])
     }
   })
   const release=(e:PointerEvent,click=false)=>{
     if(!this.pressed.has(e.pointerId))return
     this.pressed.delete(e.pointerId)
     if(click&&!this.dragged&&this.start&&gap(this.start,this.pixels(e))<5)this.pick(this.pixels(e))
     if(!this.pressed.size){canvas.classList.remove('am-hold');this.start=undefined;this.dragged=false}
   }
   canvas.addEventListener('pointerup',e=>release(e,true))
   canvas.addEventListener('pointercancel',e=>release(e))
   canvas.addEventListener('lostpointercapture',e=>release(e))
   canvas.addEventListener('pointerleave',()=>{this.hover=undefined;this.render()})
   canvas.addEventListener('dblclick',e=>{
     e.preventDefault()
     if(!this.view.regional)this.zoom(1.526,[e.offsetX,e.offsetY])
   })
 }
 destroy(){
   this.alive=false;this.observer.disconnect();cancelAnimationFrame(this.ticket)
   clearTimeout(this.dismiss);releaseAtlasSearch()
 }
}
const localizeTrain=(g:Game)=>districtOf(g,g.w.id)
