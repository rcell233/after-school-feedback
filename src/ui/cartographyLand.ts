import type {Pen} from './cartographyPen'
import {printGrove,printLot,printWing,tree} from './cartographyRoof'
import {pinFor} from './cartographyPlaces'
import {printDoors} from './cartographyPorts'
import {printRoom,printCoach} from './cartographyInterior'
import type {District} from '../world/layout'
import type {V2} from '../engine/math'
import type {Place} from '../world/types'
import {shape,bounds,type Footprint,type Rect,type StreetPlan} from '../city/blueprint'
import {platformZ,railAxis} from '../city/shimoPorts'
import {survey} from '../city/surface'
import {street,car,leaf,towerBase,global,planFor} from './cartography'
import {roomSurvey} from './cartographyFloors'
import {pathOf,isPlatform} from '../world/network'

const ground='#f2e4c9',water='#a2d7d5',wave='#86bdc2',shore='#72b2bc',garden='#c6dba8',hills='#b7ce9d'
const road='#fffbed',walk='#faefd6',step='#e3bc86',deep='#726871'
const surface:Record<string,string>={
 works:'#d4c2ac',forecourt:walk,photo:walk,arcade:'#ffefc3',alley:walk,service:'#f6eed9',park:garden,templewalk:'#e4ceae',
 avenue:road,lane:road,asphalt:road,paved:'#fff6df',walk:walk,plaza:walk,entry:'#f2e2c7',walkcourt:walk,
 citywalk:'#ffeec7',station:'#f9e8c6',garden:'#c4d9af',yard:'#f6e5bf',stair:step,flight:step,
 slope:'#f8f1dd',promenade:'#ffedc5',gravel:'#f0dec5',ramp:'#f4e2c9',national:road,boulevard:road,quay:'#dacaad',
 planted:garden,wood:'#e0bc91',stone:'#f8e8c9',wharf:'#edd5ac',bridge:'#edd6ac',sand:'#f6dcaa',
 'ocha.paving':'#f0dfc5','ocha.road':road,'ocha.bridge':'#f8f4e9','ocha.bank':walk,
 'enoshima.causeway':'#fdf1d1','enoshima.station':'#fbe8cc','enoshima.katase':road,'enoshima.benten':walk,
 'enoshima.river':'#edd5ae','enoshima.approach':'#fff3d4','enoshima.sand':'#ffe7ae','enoshima.west':walk
}
function groundColor(key:string){
 return surface[key]??(/trail|shrine|park|garden|summit/.test(key)?garden:/stair|step|escar|flight/.test(key)?step:walk)
}
function hydro(p:Pen,area:Footprint){
 const c=p.ctx
 p.tile(area,water,shore,1.65)
 c.save();c.clip()
 const dx=Math.max(36,Math.min(95,p.s*7)),dz=dx*.497
 const col=Math.floor(-p.x/dx),row=Math.floor(-p.z/dz)
 c.lineWidth=1.4
 for(let i=row;i<row+p.h/dz+2;i++){
   const z=p.z+i*dz,shift=(i%2)*dx/2
   for(let j=col-1;j<col+p.w/dx+2;j++){
     if((i*7+13*j)%5===1)continue
     const x=p.x+j*dx+shift,r=Math.abs((i*19+j*13)%9)+6
     c.beginPath();c.moveTo(x-r,z);c.quadraticCurveTo(x-r/2,z+4,x,z);c.quadraticCurveTo(x+r/2,z+4,x+r,z)
     p.stroke((i*3+j*13)%4===0?'#fafefb82':wave+'9e',1.36)
   }
 }
 c.restore()
}
function waterfront(p:Pen,d:District){
 const k=d.name
 if(k==='ochano'){
   hydro(p,[-500,500,-55.361,-31.9])
   p.tile([-160,160,-31.9,-3.58],'#d2c9be')
   p.tile([-150,150,-63.9,-55.361],hills)
 }else if(k==='hakkei'){
   hydro(p,[[-51.32,-500],[500,-500],[500,38.6],[72.1,38.6],[68.42,12.18],[59.03,18.69],[46.79,18.69],[46.79,73.9],[37.42,73.9],[37.42,-36.562],[-51.32,-36.562]])
   p.tile([-223,-128,-97,45],hills)
   p.tile([-102.4,-58.96,-111,-51.7],'#cfddaf')
 }else if(k==='enoshima'){
   hydro(p,[-480,480,-546,-20.12])
   hydro(p,[[-27.27,-26.345],[-8.84,-26.345],[-8.84,54.125],[-26.58,67.259]])
   // The unpaved slopes between public paths are continuous forest.
   p.tile([[-84,-133],[-30,-132],[-7,-157],[5,-193],[11,-222],[-7,-238],[-37,-247],[-64,-234],[-82,-211],[-95,-172]],hills,shore,2.1)
 }
}
const trackLines:Record<string,[Place,number,number]>={
 hakkei:['kk50',-145,127],
 shimokita:['platform',-75,96],
 koenji:['m03',-150,119],
 ochano:['jc03',-170,170],
 enoshima:['oe16',-12.2,95]
}
function rails(p:Pen,id:Place,a:number,b:number,ghost=false){
 const lines=id==='platform'?[-1,1]:id==='m03'?[-4.34]:id==='jc03'?[4.34]:[-4.34,4.34]
 for(const line of lines)railway(p,id,a,b,line,ghost)
}
function railway(p:Pen,id:Place,a:number,b:number,z:number,ghost=false){
 // The west crossing sits one track width south of the side platform.
 const path:V2[]=id==='platform'
   ?[a,-28.246,-26,-24,-22,-20,-18,-15.954,b].filter(x=>x>=a&&x<=b).map(x=>global(id,[x,railAxis(-x,z)-platformZ]))
   :[global(id,[a,z]),global(id,[b,z])]
 const width=Math.max(1.45,Math.min(15,p.s*1.21))
 const color=isPlatform(id)?'#'+pathOf(id).color:deep
 if(ghost){
   p.line(path,color+'43',Math.min(2.28,width),[6.5,4.8])
   return
 }
 p.line(path,'#776d78',width+2.2)
 p.line(path,'#f8f2d9',width,[Math.max(3.6,width*1.3),Math.max(2.85,width*.89)])
}
function tracks(p:Pen,d:District,buried=false){
 const line=trackLines[d.name]
 if(line&&(line[0]==='m03')===buried)rails(p,...line,buried)
}
function engrave(p:Pen,area:Footprint,spacing:number,cross:boolean){
 const r=bounds(area),v=shape(area)
 if(!p.visible(r)||p.s*spacing<1.285||v.length!==4)return
 const dist=(a:V2,b:V2)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const mid=(a:V2,b:V2,t:number):V2=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 const [a,b,c,d]=dist(v[0],v[1])>=dist(v[1],v[2])?v:[v[1],v[2],v[3],v[0]]
 const n=Math.min(100,Math.floor(Math.max(dist(a,b),dist(c,d))/spacing))
 // A bounding-box hatch can fork across the rotated pedestrian crossing.
 // Interpolate the actual opposite curbs. The centre island stays clear.
 if(cross)p.tile(area,'#d9c9ad')
 for(let i=0;i<n;i++){
   const t=(i+.5)/n,u=mid(a,b,t),w=mid(d,c,t)
   p.line([mid(u,w,.09),mid(u,w,.91)],cross?'#fff9e8':'#785e4d70',
     Math.min(cross?6.124:2.046,p.s*(cross?.317:.082)))
 }
}
function paving(p:Pen,t:StreetPlan){
 const rank=(key:string)=>/zebra|crossing|stair|escar|flight/.test(key)?6:/avenue|lane|curve|asphalt|boulevard|national|service|ocha.road/.test(key)?5:
 /walkcourt|garden|yard|park/.test(key)?0:2
 for(const q of t.land)p.tile(q,ground)
 for(let order=0;order<=6;order++){
   if(order===1||order===3||order===4)continue
   if(order===5)for(const q of t.paving)if(rank(q.kind)===5)p.tile(q.area,'#eadcc2','#c1a990',1.4)
   for(const q of t.paving){
     if(rank(q.kind)!==order)continue
     const color=groundColor(q.kind)
     if(/crossing|zebra/.test(q.kind))continue
     p.tile(q.area,color)
   }
 }
 for(const q of t.paving)if(/zebra|crossing|stairs|stair|steps|flight|escar|bridge/.test(q.kind)){
   const cross=/zebra|crossing/.test(q.kind)
   engrave(p,q.area,cross?.757:.475,cross)
 }
 for(const w of t.walls){
   if(!p.visible(bounds([w.a,w.b])))continue
   const wood=['bamboo','hedge','trunk'].includes(w.style)
   p.line([w.a,w.b],wood?'#80a280':'#9d8e82',Math.min(5,Math.max(.81,w.thickness*p.s)))
 }
}
/** Show the campus behind the Gakkou gate without suggesting a shortcut
 * through its fence. The classroom, gym and galleries use their live survey
 * outlines. Posters, stalls and stair details belong on the individual floors. */
function schoolGround(p:Pen,area:Footprint){
 const c=p.ctx
 p.tile(area,'#d9c5a4','#9a8075',1.41)
 c.save();c.clip()
 // East practice lanes follow campusSurround's stair coordinate system.
 const patch=(id:Place,r:Rect,tint:string)=>p.tile(roomPaths(id,r),tint)
 patch('flight',[4.7,9.7,4.953,40.62],'#afbf88')
 for(let j=0;j<3;j++){
   const x=12.2+j*1.6
   p.line([global('flight',[x,7]),global('flight',[x,41])],'#fff7de',Math.max(.65,p.s*.119))
 }
 p.tile(roomPaths('flight',[-14.4,-2,.1,15.5]),'#c2b6a0','#ac9481',1.06)
 for(const id of ['yard','fair','foyer','gallery','flight','hall','school','clinic','rooftop','festival'] as const){
   const room=roomSurvey[id]
   if(!room?.b)continue
   const pts=roomPaths(id,room.b)
   if(id==='fair'||id==='yard'||id==='rooftop'){
     p.tile(pts,id==='fair'?'#f9e6c7':id==='yard'?'#ddbc8a':'#bcb9ae','#a08677',.911)
     if(id==='rooftop')for(const k of [-3,0,3])patch(id,[-11.86,-1.09,k,k+.071],'#fdf5e4')
   }else if(id==='hall'){
     for(const piece of room.floor??[room.b])patch(id,piece,'#e5b287')
   }else if(!printWing(p,'秀華高校',pts))p.tile(pts,'#dcaf8d','#a28474',.865)
 }
 for(const [x,z,len,tint] of [[-7.247,1.936,3.115,'#ce7066'],[-7.247,5.135,3.125,'#cc9361'],
   [7.448,2.384,4.426,'#6baca9'],[7.448,6.889,4.441,'#7583a4']] as const)
   patch('fair',[x-1.21,x+1.21,z-len/2,z+len/2],tint)
 for(const x of [-9.429,-7.996,7.996,9.429])tree(p,...global('fair',[x,11.941]),p.s*1.64)
 for(const z of [18,24,30,36])tree(p,...global('flight',[7.216,z]),p.s*2.297)
 if(p.s>=4.354){
   for(const id of ['school','festival'] as const){
     const pin=pinFor(p.state.g,id)
     const mark=global(id,id==='school'?[0,.084]:[.086,4.047])
     const [x,z]=p.at(mark),box:Rect=[x-25,x+25,z-12,z+12]
     if(!p.free(box))continue
     const active=p.state.hover===pin.key||p.state.chosen.key===pin.key
     p.note(mark,id==='school'?'教 学 楼':'体 育 馆',12.01,active?'#ba3258':'#754c41',0,active?'#fff5d6':'#f4d6b7')
     p.cover(box,{...pin,mark})
   }
 }
 c.restore()
}
function structures(p:Pen,t:StreetPlan){
 for(const q of t.lots)printLot(p,t,q)
 for(const o of t.solids){
   const r=bounds(o.area),[l,h,n,s]=r
   if(!p.visible(r)||Math.max(h-l,s-n)*p.s<1.95)continue
   const tall=Math.min(h-l,s-n)>2.1
   const leafy=/flower|pine|tree|garden|hedge|bed|植|木|林|欅|花壇|生垣|アジサイ/.test(o.kind)
   if(leafy&&tall){printGrove(p,o.area);continue}
   if(tall&&printWing(p,o.kind,o.area))continue
   const c=leafy?'#91b087':tall?'#d7b9a4':'#b09d8b'
   if(o.kind.includes('秀華高校')){
     schoolGround(p,o.area)
     continue
   }
   if(tall)p.tile(o.area,'#71596644',undefined,1,1.75,1.97)
   p.tile(o.area,c,tall?'#a48675':undefined,1)
 }
 for(const v of survey(t)?.counters??[]){
   const e=v.access!
   if(!p.visible(v.lot.bounds))continue
   p.tile(v.patch(-v.width/2,v.width/2,-e.counter,0),'#e9f0cd')
   if(p.s>=6.36){
     for(const k of v.masks.slice(1))p.tile(k,'#50887d')
     p.line([v.point(-v.width/2,-e.counter),v.point(v.width/2,-e.counter)],'#467b73',1.46)
   }
 }
 for(const o of t.street){
   if(!p.viewport([o.x,o.z]))continue
   if(['tree','bloom','elm','pine','hedge'].includes(o.style)){
     tree(p,o.x,o.z,Math.max(1.55,Math.min(22,p.s*o.size*(o.style==='tree'?1.047:.63))))
   }else if(o.obstacle&&p.s>5.178)p.tile(o.obstacle,'#9f968d')
 }
 for(const belt of t.conveyors??[]){
   p.line([belt.a,belt.b],'#c99c6a',Math.max(p.s*1.1,2))
   if(p.s<1.45)continue
   const [u,z]=p.at(belt.a),[v,w]=p.at(belt.b),n=Math.ceil(Math.hypot(u-v,z-w)/17.6)
   const a=Math.atan2(w-z,v-u),c=p.ctx
   for(let i=0;i<n;i++){
     const k=(i+.41)/n
     c.save();c.translate(u+(v-u)*k,z+(w-z)*k);c.rotate(a);c.beginPath();c.moveTo(-1.346,-2.827);c.lineTo(1.426,0);c.lineTo(-1.346,2.827)
     p.stroke('#fff7d2',1.66);c.restore()
   }
 }
}
const districtWords:Record<string,[number,number,string,number?][]>={
 hakkei:[[1.69,-56.41,'平　潟　湾'],[-150,-50.86,'権現山'],[42.07,15.19,'水門',Math.PI*.5],[-109.08,-49.68,'京急本線',-Math.PI*.5]],
 koenji:[[11.48,-6.5,'青　梅　街　道'],[-71.49,-6.5,'青　梅　街　道'],[-72.36,27.72,'五日市街道',-.344],[-27.121,-46.82,'ルック',Math.PI*.5]],
 shimokita:[[42,-28.05,'北　沢　二 丁 目'],[-30,-3.662,'京王井の頭線'],[33.4,39.52,'劇　場　裏'],[-32,11.88,'西 口 通 り']],
 ochano:[[-20.047,-40.4,'神　田　川'],[29.64,-40.71,'神　田　川'],[.602,28.228,'明　大　通',Math.PI*.5],[.602,65.586,'明　大　通',Math.PI*.5]],
 enoshima:[[-83.34,-82.57,'相　模　湾'],[7.186,-65.416,'片瀬海岸'],[-16.108,-5.561,'境　川',Math.PI*.5],[-56.243,-167.638,'江 の 島']]
}
export function paintStreet(p:Pen,d:District,words=true){
 const t=d.town
 if(!t)return
 if(words){
   const c=p.ctx,step=Math.min(19,Math.max(11,p.s*2.17))
   p.background('#dfd7ca')
   // Mark only the unsurveyed paper outside the connected ground.
   const offset=(p.x+p.z)%step
   c.beginPath()
   for(let i=offset-step;i<p.w+p.h+step;i+=step){
     c.moveTo(i,0);c.lineTo(i-p.h,p.h)
   }
   p.stroke('#b6a9954a',.628)
 }
 waterfront(p,d)
 paving(p,t);tracks(p,d,true);structures(p,t);tracks(p,d)
 if(!words||p.state.view.layer!==street)return
 for(const [x,z,label,r]of districtWords[d.name]??[]){
   if(p.s<1.014||!p.viewport([x,z]))continue
   const wet=/湾|川/.test(label)
   p.note([x,z],label,Math.min(18,Math.max(11,p.s*2.81)),wet?'#397f89':'#917f6c',r??0,wet?'#b6e3dc':'#fff8e99f')
 }
}
function roomPaths(id:Place,r:Rect,train=false):V2[]{
 return shape(r).map(pt=>train?pt:global(id,pt))
}
function outline(p:Pen,id:Place,lower=false){
 const room=planFor(id,p.state.g),train=id==='train'
 if(!room?.b)return
 if(train){printCoach(p);return}
 const c=p.ctx
 const floor=(lower?room.ground:room.floor)??[room.b]
 // Filled stroke unions leave no seams between the sampled strips.
 const all=new Path2D()
 for(const r of floor){
   const pts=roomPaths(id,r,train)
   for(let j=0;j<pts.length;j++){
     const [x,z]=p.at(pts[j])
     if(!j)all.moveTo(x,z);else all.lineTo(x,z)
   }
   all.closePath()
 }
 c.save()
 c.strokeStyle='#75607040';c.lineWidth=Math.max(4,Math.min(15,p.s*.448))
 c.translate(1.661,3.242);c.stroke(all);c.restore()
 c.strokeStyle='#665674';c.lineWidth=Math.max(2.7,Math.min(11,p.s*.234));c.stroke(all)
 const station=isPlatform(id)
 const domestic=['room','living','upperhall','closet','genkan','upstairs'].includes(id)
 const stair=['upstairs','steps','flight','lachicsteps'].includes(id)
 c.fillStyle=station?'#fff3cc':domestic?'#fff0ca':stair?'#efc59d':'#fff9e7';c.fill(all)
 c.save();c.clip(all)
 const [l,h,n,s]=room.b
 if(p.s>7.836){
   const spacing=stair?.364:domestic?.918:1.382
   for(let z=n;z<=s;z+=spacing){
     p.line([global(id,[l,z]),global(id,[h,z])],stair?'#be926e':'#d2ae823b',stair?1.17:.73)
   }
   if(!stair)for(let x=l;x<=h;x+=spacing)p.line([global(id,[x,n]),global(id,[x,s])],'#c8975a28',.76)
 }
 const illustrated=p.s>=9.2&&['room','stage','living','school','bar','genkan','closet'].includes(id)
 if(illustrated)c.globalAlpha*=.428
 for(const b of room.blocks??[]){
   const ps=roomPaths(id,b,train)
   p.tile(ps,'#6d564750',undefined,0,1,1.83)
   p.tile(ps,domestic?'#cc9b7c':station?'#ad9d96':'#cfb6a3','#977d72',Math.min(1.6,p.s*.05))
   if(p.s>26){
     const [[x1,z1],[x2,z2]]=ps
     p.line([[x1,z1],[x2,z2]],'#fff3ce9a',1.69)
   }
 }
 if(illustrated){
   c.globalAlpha=1
   printRoom(p,id,room)
 }
 c.restore()
}
export function paintLevel(p:Pen){
 const {d,layer}=p.state.view
 const here=leaf(d,layer)
 if(layer!==car){
   for(const id of here)if(isPlatform(id)){
     const [l,r]=roomSurvey[id]!.b!
     rails(p,id,l-12,r+12)
   }
   if(!d.town)for(const id of Object.keys(d.frames) as Place[]){
     if(here.includes(id))continue
     const q=roomSurvey[id]
     if(q?.b)for(const r of q.floor??[q.b])p.tile(roomPaths(id,r),'#a186891f')
   }
 }
 for(const id of here)outline(p,id,layer===towerBase)
 if(layer!==car)printDoors(p,here)
}
