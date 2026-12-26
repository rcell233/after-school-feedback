import type {V2} from '../engine/math'
import {type Rect,shape,type Footprint} from '../city/blueprint'
import type {District} from '../world/layout'
import type {Game} from '../world/game'
import type {Trace} from './atlasRoute'
import type {Pin} from './cartographyPlaces'
import {ink,rose} from './cartographyPlaces'
import {car} from './cartography'
import {north} from './cartographyRail'

export type Camera={d:District,layer:string,regional:boolean,centre:V2,scale:number}
export type CanvasState={g:Game,view:Camera,chosen:Pin,trace:Trace,hover?:string,selected:boolean}
export type Hit={pin:Pin,box:Rect}
export const paper='#fffaf0'
export const glyph:Record<string,string>={
 home:'M2 11L12 3L22 11M5 9V21H10V15H14V21H19V9',
 music:'M9 18V6L20 3V15M9 9L20 6M9 18A3.4 2.8 0 1 1 2.2 18A3.4 2.8 0 1 1 9 18M20 15A3.4 2.8 0 1 1 13.2 15A3.4 2.8 0 1 1 20 15',
 pin:'M12 22Q20 14 20 10A8 8 0 1 0 4 10Q4 14 12 22M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
 rail:'M7 3H17Q20 3 20 6V15Q20 18 17 18H7Q4 18 4 15V6Q4 3 7 3M4 11H20M7 14H8M16 14H17M9 18L5 22M15 18L19 22',
 camera:'M3 8H8L10 5H15L17 8H21V20H3ZM16 14A4 4 0 1 1 8 14A4 4 0 1 1 16 14',
 shop:'M4 10V21H20V10M2 10L5 4H19L22 10Q21 15 17 11Q14 15 12 11Q9 15 7 11Q3 15 2 10M10 21V16H14V21',
 exit:'M3 12H16M11 7L16 12L11 17M14 3H21V21H14',
 cup:'M4 7H17V13Q17 19 10 19Q4 19 4 13ZM17 9H20Q23 12 20 14H17M3 22H19M8 4V2M13 4V2',
 school:'M2 10L12 4L22 10L12 16ZM6 13V18Q12 22 18 18V13M22 10V17',
 tree:'M12 21V15M12 4Q7 2 7 8Q2 8 4 14Q7 18 12 15Q18 18 20 13Q22 8 17 8Q17 2 12 4',
 down:'M2 20H9V15H14V10H19V5H23M3 11L10 4M4 4H10V10',
 wave:'M2 8Q5 4 9 8T16 8T23 8M2 14Q5 10 9 14T16 14T23 14M2 20Q5 16 9 20T16 20T23 20',
 tower:'M8 10L6 21H18L16 10M5 6H19V10H5ZM9 6L12 1L15 6M10 15H14',
 star:'M12 2Q13.5 11 22 12Q13.5 13.5 12 22Q10.5 13.5 2 12Q10.5 11 12 2Z'
}
const glyphPath:Record<string,Path2D>={}
const rgba=(hex:string,a:string)=>hex+a
export const font=(size:number,weight=750)=>weight+' '+size+'px "Noto Sans SC","Microsoft YaHei","Yu Gothic",sans-serif'
export const orient=(v:Camera)=>v.regional||v.layer===car?1:north(v.d)
export const toPixel=(v:Camera,w:number,h:number,p:V2):V2=>{
 const k=v.scale*orient(v),x=p[0]-v.centre[0],z=p[1]-v.centre[1]
 return [x*k+w/2,z*k+h/2]
}
export const fromPixel=(v:Camera,w:number,h:number,p:V2):V2=>{
 const k=v.scale*orient(v),x=p[0]-w/2,z=p[1]-h/2
 return [x/k+v.centre[0],z/k+v.centre[1]]
}
export class Pen{
 readonly ctx:CanvasRenderingContext2D
 readonly w:number
 readonly h:number
 readonly s:number
 readonly k:number
 readonly x:number
 readonly z:number
 readonly u:number
 readonly hits:Hit[]=[]
 readonly occupied:Rect[]=[]
 constructor(canvas:HTMLCanvasElement,readonly state:CanvasState,side?:number){
   const w=this.w=side??canvas.clientWidth,h=this.h=side??canvas.clientHeight
   const ratio=side?2:Math.min(2,window.devicePixelRatio||1)
   const width=Math.round(w*ratio),height=Math.round(h*ratio)
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
   const ctx=this.ctx=canvas.getContext('2d',{alpha:!!side})!
   ctx.setTransform(ratio,0,0,ratio,0,0)
   ctx.lineJoin='round';ctx.lineCap='round';ctx.textAlign='center';ctx.textBaseline='middle'
   const v=state.view
   this.s=v.scale;this.k=this.s*orient(v)
   this.x=w/2-v.centre[0]*this.k
   this.z=h/2-v.centre[1]*this.k
   this.u=Math.min(1.35,Math.max(.9,w/1090))
 }
 at(p:V2):V2{return [this.x+p[0]*this.k,this.z+p[1]*this.k]}
 viewport(p:V2,margin=70){
   const [x,z]=this.at(p)
   return x>=-margin&&x<=this.w+margin&&z>=-margin&&z<=this.h+margin
 }
 visible(r:Rect,extra=16){
   const [a,b,n,s]=r
   const [x,y]=this.at([(a+b)*.5,(n+s)*.5])
   const hw=this.s*(b-a)*.5+extra,hh=this.s*(s-n)*.5+extra
   return x>=-hw&&x<=this.w+hw&&y>=-hh&&y<=this.h+hh
 }
 background(c:string){this.ctx.fillStyle=c;this.ctx.fillRect(0,0,this.w,this.h)}
 path(ps:V2[],closed=false,ox=0,oy=0){
   const c=this.ctx
   c.beginPath()
   for(let i=0;i<ps.length;i++){
     const [x,y]=ps[i],a=this.x+x*this.k+ox,b=this.z+y*this.k+oy
     if(i===0)c.moveTo(a,b);else c.lineTo(a,b)
   }
   if(closed)c.closePath()
 }
 fill(color:string){this.ctx.fillStyle=color;this.ctx.fill()}
 stroke(color:string,w=1){this.ctx.strokeStyle=color;this.ctx.lineWidth=w;this.ctx.stroke()}
 tile(area:Footprint,color:string,border?:string,width=1,ox=0,oy=0){
   if(typeof area[0]==='number'&&!this.visible(area as Rect))return
   this.path(shape(area),true,ox,oy);this.fill(color)
   if(border)this.stroke(border,width)
 }
 line(p:V2[],color:string,width:number,dash:number[]=[]){
   const c=this.ctx
   this.path(p)
   if(dash.length)c.setLineDash(dash)
   this.stroke(color,width)
   if(dash.length)c.setLineDash([])
 }
 disk(x:number,y:number,r:number,color:string,border?:string,width=1){
   this.ctx.beginPath();this.ctx.arc(x,y,r,0,Math.PI*2);this.fill(color)
   if(border)this.stroke(border,width)
 }
 circle(p:V2,r:number,c:string,line?:string,t=1){
   const [x,y]=this.at(p)
   this.disk(x,y,r,c,line,t)
 }
 box(x:number,y:number,w:number,h:number,r:number,color:string,border?:string,width=1){
   const c=this.ctx
   c.beginPath();c.roundRect(x,y,w,h,r);this.fill(color)
   if(border)this.stroke(border,width)
 }
 glyph(x:number,y:number,r:number,id:string,color:string){
   const c=this.ctx
   const p=glyphPath[id]??(glyphPath[id]=new Path2D(glyph[id]??glyph.pin))
   c.save();c.translate(x-r,y-r);c.scale(r/12,r/12);c.lineWidth=2.58
   c.strokeStyle=color;c.stroke(p);c.restore()
 }
 text(x:number,y:number,label:string,size:number,c:string,weight=750,border?:string,thick=3.5){
   const b=this.ctx;b.font=font(size,weight)
   if(border){b.strokeStyle=border;b.lineWidth=thick;b.strokeText(label,x,y)}
   b.fillStyle=c;b.fillText(label,x,y)
 }
 note(p:V2,label:string,size:number,c:string,angle=0,border?:string){
   const [x,y]=this.at(p),b=this.ctx
   b.save();b.translate(x,y);b.rotate(angle);this.text(0,0,label,size,c,700,border);b.restore()
 }
 free(box:Rect,pad=2.5){
   const [l,r,n,s]=box
   return l>6&&r<this.w-6&&n>6&&s<this.h-6&&!this.occupied.some(([a,b,u,v])=>a<r+pad&&b>l-pad&&u<s+pad&&v>n-pad)
 }
 cover(box:Rect,pin?:Pin){
   this.occupied.push(box)
   if(pin)this.hits.push({box,pin})
 }
 pin(pin:Pin,show:boolean,preference?:V2){
   const {chosen,hover}=this.state
   const selected=chosen.key===pin.key
   const active=selected||pin.key===hover
   const [x,y]=this.at(pin.mark),u=this.u
   const tiny=pin.kind==='spot'||pin.kind==='shop'
   const portal=pin.kind==='door'||pin.kind==='stair'
   const r=(active?13.5:tiny?7.75:portal?9.15:11.2)*u
   const b:Rect=[x-r,x+r,y-r,y+r]
   if(!this.free(b,.75)&&!active){
     if(!tiny&&!this.occupied.some(a=>x>=a[0]-3&&x<=a[1]+3&&y>=a[2]-3&&y<=a[3]+3)){
       this.disk(x,y,3.4,pin.tone,paper,1.45)
       this.hits.push({box:[x-6,x+6,y-6,y+6],pin})
     }
     return
   }
   if(x<-r||x>this.w+r||y<-r||y>this.h+r)return
   const base=active?ink:pin.tone
   if(active)this.disk(x,y,r+7.25,rgba(rose,'39'))
   this.disk(x+.6,y+2,r+1.4,'#3f304939')
   this.disk(x,y,r,base,active?'#ffcb65':paper,active?2.9:1.9)
   this.glyph(x,y,r*.716,pin.icon,paper)
   this.cover([x-r-1.5,x+r+1.5,y-r-1.5,y+r+1.5],pin)
   if(!show&&!active)return
   const size=(active?14.3:tiny?11.65:portal?12.6:13.5)*u
   const ctx=this.ctx;ctx.font=font(size)
   const w=Math.ceil(ctx.measureText(pin.label).width)+14*u,h=size+8*u
   const choices:V2[]=[[1,0],[-1,0],[0,-1],[0,1],[.93,-.94],[-.93,-.94],[.93,.94],[-.93,.94]]
   if(preference)choices.unshift(preference)
   for(const [hx,hz]of choices){
     const a=x+hx*(r+5+w/2),v=y+hz*(r+4.5+h/2)
     const box:Rect=[a-w/2,a+w/2,v-h/2,v+h/2]
     if(!this.free(box,1.26))continue
     if(active){
       this.box(box[0],box[2]+2,w,h,5,'#44344642')
       this.box(box[0],box[2],w,h,5,ink)
       this.text(a,v,pin.label,size,paper)
     }else{
       this.text(a,v,pin.label,size,tiny?tealInk:portal?portalInk:ink,800,'#fffdf3f5',4.8)
     }
     this.cover(box,pin)
     return
   }
 }
 player(p:V2,angle:number){
   const [x,y]=this.at(p),r=12*this.u,c=this.ctx
   this.cover([x-r*1.3,x+r*1.3,y-r*1.3,y+r*1.3])
   c.save();c.translate(x,y);c.rotate(-angle)
   const hue=('#'+['dc447d','c57f17','3567bf','df4e47'][this.state.g.w.player.who])
   const fade=c.createRadialGradient(0,0,0,0,0,r*5)
   fade.addColorStop(0,hue+'9f');fade.addColorStop(1,hue+'00')
   c.beginPath();c.moveTo(0,0);c.arc(0,0,r*5,.949,2.192);c.closePath()
   c.fillStyle=fade;c.fill()
   this.disk(0,0,r+6,hue+'3b')
   this.disk(0,1.65,r+1.9,'#41314869')
   this.disk(0,0,r,hue,'#ffffff',3.15)
   c.beginPath();c.moveTo(0,r*.728);c.lineTo(-r*.541,-r*.51);c.lineTo(0,-r*.252);c.lineTo(r*.541,-r*.51);c.closePath()
   this.fill('#ffffff')
   c.restore()
 }
}
const tealInk='#205a5b',portalInk='#413f68'
