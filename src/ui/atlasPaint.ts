import type {V2} from '../engine/math'
import {districts,districtFor} from '../world/layout'
import {doorXs,isPlatform,railNames,ride,type NodeId} from '../world/network'
import {actual,car,districtOf,districtNames,hereLevel,layerOf,leaf,position,street} from './cartography'
import {type Pin,ink,rose,homePlaces,pinFor,localPins,themes,cabinPins} from './cartographyPlaces'
import {geoCentre,regionalLines,trainPoint,coast,geo,rivers} from './cartographyRail'
import {Pen,font,paper,type CanvasState,type Hit,type Camera} from './cartographyPen'
import {paintStreet,paintLevel} from './cartographyLand'
import type {Rect} from '../city/blueprint'
import type {Game} from '../world/game'
import {continuesOnPlan} from './atlasRoute'

export const worldTint='#efe6d5'
export const unit=(k:number)=>{
 const f=Math.pow(10,Math.floor(Math.log10(91/k)))
 return [1,2,5,10].map(n=>n*f).filter(n=>n*k<=109).at(-1)??f
}
export const scaleCaption=(v:Camera)=>{
 const d=unit(v.scale)
 return [Math.round(d*v.scale)+'px',v.regional?d+' km':d<1?Math.round(d*100)+' cm':d+' m']
}
function grid(p:Pen){
 const v=p.state.view,k=unit(p.s)*p.s*.5
 const c=p.ctx
 c.beginPath()
 for(let x=p.x%k;x<p.w;x+=k){c.moveTo(x,.001);c.lineTo(x,p.h)}
 for(let z=p.z%k;z<p.h;z+=k){c.moveTo(.001,z);c.lineTo(p.w,z)}
 p.stroke(v.regional?'#9d78641c':'#80686a1c',.84)
 for(let x=p.x%(k*5);x<p.w;x+=k*5)for(let y=p.z%(k*5);y<p.h;y+=k*5){
   c.beginPath();c.moveTo(x-2.3,y);c.lineTo(x+2.3,y);c.moveTo(x,y-2.3);c.lineTo(x,y+2.3)
   p.stroke('#91736e3b',1.09)
 }
}
function clouds(p:Pen){
 const c=p.ctx,highlight=c.createLinearGradient(0,0,p.w*.7,p.h)
 highlight.addColorStop(0,'#fff7db19');highlight.addColorStop(.7,'#fff7e005');highlight.addColorStop(1,'#ad74610c')
 c.fillStyle=highlight;c.fillRect(0,0,p.w,p.h)
}
const reference:Record<string,V2>={
 koenji:[-2.34,-.13],shinjuku:[.491,-1.93],ochano:[1.441,-.786],shibuya:[1.806,1.529],shimokita:[-1.438,1.191],
 yokohama:[1.209,-.399],hakkei:[1.324,-.551],fujisawa:[-1.251,-.373],enoshima:[1.371,.619]
}
const titleCode:Record<string,string>={koenji:'M',shinjuku:'JR',shibuya:'JR',shimokita:'IN',ochano:'JC',hakkei:'KK',yokohama:'JR',enoshima:'OE',fujisawa:'OE'}
const smooth=(p:Pen,path:V2[])=>{
 const c=p.ctx,a=path.map(pt=>p.at(pt))
 c.beginPath();c.moveTo(...a[0])
 for(let i=1;i<a.length-1;i++){
   const [x,y]=a[i],[u,v]=a[i+1]
   c.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
 }
 c.lineTo(...a[a.length-1])
}
const localize=(g:Game)=>districtOf(g,g.w.id)
function scenicOverview(p:Pen){
 const c=p.ctx
 for(const [i,row] of [
   [[-100,-59],[-36,-51],[-28,-30],[-21,-28],[-24,-22],[-34,-18],[-30,-11],[-42,-3],[-35,6],[-23,11],[-27,15],[-33,15],[-44,23],[-75,21],[-100,7]],
   [[-23,-16],[-10,-18],[-6,-12],[4,-9],[2,-8],[-4,-8],[-7,-12],[-13,-11],[-20,-13],[-23,-13]],
   [[-12,2],[-10,4],[-7,2],[-3,6],[-2,11],[1,13],[-.4,17],[-3,18],[-6,16],[-5,12],[-11,11]]
 ] .entries()){
   const polygon=row as V2[]
   p.path(polygon,true);p.fill(['#daddb7','#d2d9b094','#c1ce9d80'][i])
   for(let j=0;j<3;j++){
     p.path(polygon,true,3+j*5,-4-j*6);p.stroke('#93ad8a40',1.17)
   }
 }
 for(const line of rivers){
   smooth(p,line);p.stroke('#95c5c6',Math.max(1.57,p.s*.142))
 }
 p.path(coast,true);p.fill('#9fd2d2');p.stroke('#72afbd',1.83)
 const shore=geo(35.3,139.48)
 p.circle(shore,Math.max(2.31,p.s*.404),'#99bd92','#6c9d83',.84)
 grid(p)
 for(const [a,b,label,size] of [[-13.33,-24.712,'東　京　都',22],[-4.398,5.935,'神 奈 川 県',19],[18.53,7.89,'東　京　湾',22],[-6.625,26.635,'相　模　湾',20]] as const){
   const [x,y]=p.at([a,b])
   c.save();c.translate(x,y);c.rotate(-.096)
   p.text(0,0,label,Math.min(25,size*p.u),label.includes('湾')?'#397d8ead':'#936f685c',900);c.restore()
 }
}
function overview(p:Pen){
 const {g,trace,hover,chosen}=p.state,d=localize(g)
 const ctx=p.ctx
 scenicOverview(p)
 const selected=chosen.country.name
 const present=g.w.id==='train'&&g.traffic?.signal
 const rail=trace.legs.filter(l=>l.mode==='rail')
 const required=(line:string,from:NodeId,to:NodeId)=>rail.some(leg=>{
   if(!isPlatform(leg.from)||!isPlatform(leg.to))return false
   return ride(leg.from,leg.to).sections.some(s=>{
     const stops=s.route.stops
     const i=stops.indexOf(s.from),j=stops.indexOf(s.to)
     return s.route.line===line&&stops.indexOf(from)>=Math.min(i,j)&&stops.indexOf(to)<=Math.max(i,j)
   })
 })
 for(const leg of regionalLines){
   smooth(p,leg.path);p.stroke('#fff9e7',6.66*p.u)
 }
 for(const {route,from,to,path} of regionalLines){
   const go=required(route.line,from,to)
   smooth(p,path)
   p.stroke('#'+route.color+(rail.length&&!go?'7f':'ff'),(go?5.92:3.22)*p.u)
   if(go){ctx.setLineDash([3.41,7.19]);p.stroke('#fffde6d9',1.76*p.u);ctx.setLineDash([])}
   if(p.s>20.2)for(const dot of path.slice(1,-1))p.circle(dot,1.966,'#'+route.color,'#f8eed7',1.22)
 }
 const badge=present?trainPoint(present):geoCentre[d.name]
 const spots:{box:Rect,pin:Pin,x:number,y:number,u:number,v:number,w:number,h:number,active:boolean,here:boolean}[]=[]
 for(const dest of districts){
   const id=dest.name
   if(!geoCentre[id])continue
   const name=districtNames[id]
   const pos=geoCentre[id]
   const [x,y]=p.at(pos)
   if(x< -80||x>p.w+80||y< -43||y>p.h+43)continue
   const key='city-'+id
   const here=!present&&d.name===dest.name
   const active=hover===key||selected===id
   const marker:Pin={...pinFor(g,homePlaces[id]),mark:pos,key,kind:'city',label:name}
   const q=p.u
   ctx.font=font(14.15*q,850)
   const w=Math.ceil(ctx.measureText(name).width+45*q),h=29*q
   const [dx,dz]=reference[id]??[1,0]
   const picks=[[dx,dz],[dx,-dz],[-dx,dz],[-dx,-dz],[0,-1.8],[0,1.8],[1,0],[-1,0]]
   let item:typeof spots[number]|undefined
   for(const [a,b] of picks){
     const u=x+a*(w/2+10*q),v=y+b*(h*.5+10*q)
     const box:Rect=[u-w/2,u+w/2,v-h/2,v+h/2]
     if(!p.free(box,5))continue
     item={box,pin:marker,x,y,u,v,w,h,active,here};break
   }
   if(item){
     p.cover(item.box,marker);spots.push(item)
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(item.u,item.v);p.stroke('#5341608a',1.5)
   }
   p.hits.push({pin:marker,box:[x-11*q,x+11*q,y-11*q,y+11*q]})
   p.disk(x,y,(active||here?7:5.3)*q,ink,paper,2.07*q)
   p.disk(x,y,(active||here?3.23:2.337)*q,here?'#ff8aba':paper)
 }
 for(const {box,pin,u,v,w,h,active,here} of spots){
   const q=p.u,[l,,n]=box
   p.box(l+1.3,n+2.264,w,h,6*q,'#583f533d')
   p.box(l,n,w,h,6*q,active||here?ink:paper,active?'#f7c866':'#483955',active?2.4:1.3)
   p.box(l+5*q,n+5*q,21*q,h-10*q,3.825*q,here?'#cf517b':themes[pin.country.name])
   p.text(l+15.5*q,v,titleCode[pin.country.name]||'JR',10.58*q,paper,900)
   p.text(u+11.385*q,v,pin.label,14.15*q,active||here?paper:ink,850)
 }
 if(present){
   const [x,y]=p.at(badge)
   p.disk(x,y,13*p.u,ink,paper,2.265)
   p.glyph(x,y,9.52*p.u,'rail','#ffdb72')
 }
 const shown=new Set<string>()
 for(const v of regionalLines){
   const {path,route}=v
   if(shown.has(route.line))continue
   const n=Math.max(0,Math.floor(path.length*.5)-1)
   if(Math.hypot(path[n][0]-path[n+1][0],path[n][1]-path[n+1][1])*p.s<20)continue
   const [x,y]=p.at([(path[n][0]+path[n+1][0])/2,(path[n][1]+path[n+1][1])/2])
   const box:Rect=[x-15,x+15,y-11,y+11]
   if(!p.free(box,8))continue
   shown.add(route.line);p.cover(box)
   p.box(x-12.5,y-8.2,25,16.4,4.4,'#'+route.color,paper,1.13)
   p.text(x,y,route.line,10.1,paper,900)
 }
}
function traces(p:Pen){
 const {trace,view:v}=p.state
 if(!trace.available)return
 for(let i=0;i<trace.legs.length;i++){
   const item=trace.legs[i],ps=item.points?.slice()
   if(!ps||!ps.length||item.layer!==v.layer)continue
   if(item.from!=='train'&&districtFor(item.from)?.name!==v.d.name)continue
   while(continuesOnPlan(trace.legs[i],trace.legs[i+1]))ps.push(...trace.legs[++i].points!)
   p.line(ps,'#fffdf1e9',6.19*p.u)
   p.line(ps,'#d74773',3.424*p.u)
   const c=p.ctx
   let next=19
   for(let j=1;j<ps.length;j++){
     const [x,y]=p.at(ps[j-1]),[u,z]=p.at(ps[j])
     const length=Math.hypot(x-u,y-z)
     while(next<length){
       const k=next/length
       c.save();c.translate(x+(u-x)*k,y+(z-y)*k);c.rotate(Math.atan2(z-y,u-x))
       c.beginPath();c.moveTo(-3.067,-3.411);c.lineTo(1.58,0);c.lineTo(-3.067,3.411)
       p.stroke('#ae2c60',3.367);p.stroke('#fffcea',1.486)
       c.restore()
       next+=79.58*p.u
     }
     next-=length
   }
   p.circle(ps[ps.length-1],4.299*p.u,rose,paper,1.691)
 }
}
export function trainDeck(p:Pen,words=true){
 const {g}=p.state,signal=g.traffic?.signal
 if(!signal)return
 const s=signal.side,side=signal.phase==='running'?0:-s
 if(side){
   p.tile([-50,50,1.68*side,5.77*side],'#e5c28f')
   p.line([[-50,2.24*side],[50,2.24*side]],'#fff6b9',Math.max(1,.113*p.s),[7.67,4.612])
   if(words)p.note([0,3.64*side],railNames[signal.at][1]+'站台',14,ink)
 }
 p.tile([-10.92,10.92,-1.641,1.641],'#595369','#332c45',2.49)
 for(const z of [1,-1])for(const x of doorXs){
   p.line([[x-.769,1.587*z],[x+.769,1.587*z]],z===side?'#099788':'#b4958a',Math.max(3,.28*p.s))
 }
}
function land(p:Pen){
 const {view:v,g,chosen,hover}=p.state,d=v.d,c=p.ctx,k=p.s
 const isStreet=v.layer===street,isCar=v.layer===car
 if(isCar)trainDeck(p)
 else if(d.town&&isStreet)paintStreet(p,d)
 if(!isStreet){
   if(!isCar){
     c.fillStyle='#f6ecd9c7'
     c.fillRect(0,0,p.w,p.h)
   }
   grid(p)
   paintLevel(p)
 }else if(k<1.17)grid(p)
 clouds(p)
 traces(p)
 const here=v.layer===hereLevel(g)&&(isCar||localize(g).name===d.name)
 const a=actual(g),foot=isCar?a.at:position(a)
 const yaw=(g.w.player.dir*Math.PI/4+g.screen.yaw+(isCar?0:g.w.frame.angle))+(p.k<0?Math.PI:0)
 if(here&&p.viewport(foot))p.player(foot,yaw)
 const candidates=isCar?cabinPins(g):localPins(g,d).filter(pin=>pin.layer===v.layer&&p.viewport(pin.mark))
 if(chosen.country.name===d.name&&chosen.layer===v.layer&&!candidates.some(q=>q.key===chosen.key))candidates.push(chosen)
 const priority=(q:Pin)=>q.key===chosen.key?2000:q.key===hover?1500:q.rank
 candidates.sort((a,b)=>priority(b)-priority(a))
 for(const pin of candidates){
   const selected=pin.key===chosen.key||pin.key===hover
   // Let a tabletop symbol breathe at normal zoom. Keep its dot
   // clickable and expose the name on hover, selection or close zoom.
   const label=isCar||pin.kind==='place'||pin.rank>=80||pin.kind==='door'&&k>7||
     k>=(isStreet?pin.kind==='spot'?12.5:6.65:pin.kind==='spot'?pin.rank>=45?41:68:16.11)
   if(here){
     const [x,y]=p.at(pin.mark),[u,z]=p.at(foot)
     if(Math.hypot(x-u,y-z)<25*p.u&&(!selected||pin.target.id===g.w.id))continue
   }
   if(!selected){
     if(pin.kind==='shop'&&k<3.317||pin.kind==='spot'&&k<(isStreet?pin.rank>=45?5.417:7.94:16.417))continue
     if((pin.kind==='door'||pin.kind==='stair')&&pin.rank<=75&&k<(isStreet?1.983:3.576))continue
   }
   const redundant=pin.kind==='door'&&layerOf(pin.target.id)===v.layer&&pin.rank<64
   p.pin(pin,label&&!redundant)
 }
 if(!isStreet&&!isCar&&k>17.7){
   const entries=leaf(d,v.layer)
   for(const id of entries){
     const at=position({id})
     if(!p.viewport(at)||!isPlatform(id))continue
     const [x,y]=p.at(at)
     const rect:Rect=[x-39,x+39,y+23,y+40]
     if(p.free(rect,5))p.text(x,y+31,railNames[id][3],11.6,ink,700,paper)
   }
 }
}
export function paintAtlas(canvas:HTMLCanvasElement,state:CanvasState):Hit[]{
 if(!canvas.clientWidth||!canvas.clientHeight)return []
 const p=new Pen(canvas,state)
 p.background(worldTint)
 const frame=canvas.getBoundingClientRect()
 for(const id of ['tools','scale','legend','layers','north']){
   const obstacle=canvas.parentElement?.querySelector<HTMLElement>('.am-'+id)
   if(!obstacle||obstacle.hidden)continue
   const r=obstacle.getBoundingClientRect()
   if(r.width&&r.height)p.cover([r.left-frame.left,r.right-frame.left,r.top-frame.top,r.bottom-frame.top])
 }
 if(state.view.regional)overview(p)
 else land(p)
 return p.hits
}
