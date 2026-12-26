import type {Game} from '../world/game'
import {clamp,type V2} from '../engine/math'
import {actual,car,districtOf,gap,global,furnishing,planFor,hereLevel,leaf,position,street,towerBase} from './cartography'
import {pinFor} from './cartographyPlaces'
import {printDoors} from './cartographyPorts'
import {orient,Pen} from './cartographyPen'
import {isPlatform} from '../world/network'
import {lotArea,shape,type Rect} from '../city/blueprint'
import './radar.css'

const W=232,H=178,tile=394
const ink='#20192f',paper='#fff4de',amber='#ffda69'
const wrap=(x:number)=>Math.atan2(Math.sin(x),Math.cos(x))
/** A small, quiet ink plan. Use exactly the floors and street footprints
 * of the atlas without shrinking printed labels, hatching or card icons. */
function inkPlan(p:Pen){
  const {g,view:{d,layer}}=p.state,t=d.town
  const train=layer===car
  p.ctx.clearRect(0,0,p.w,p.h)
  if(layer===street&&t){
    p.background(ink)
    if(d.name==='hakkei'||d.name==='enoshima')p.background('#345467')
    if(d.name==='ochano')p.tile([-500,500,-55.361,-31.9],'#345467')
    for(const a of t.land)p.tile(a,'#554e61')
    for(const road of t.paving){
      const k=road.kind
      if(/crossing|zebra/.test(k))continue
      p.tile(road.area,/river|sea|water/.test(k)?'#365975':/tree|park|garden|yard/.test(k)?'#607c79':
        /bridge|stair|escar|flight/.test(k)?'#c49886':'#ada4ad')
    }
    for(const lot of t.lots)p.tile(lotArea(lot),'#37314a','#eacdc092',1.26)
    for(const o of t.solids)p.tile(o.area,'#453d56')
    for(const edge of t.walls)p.line([edge.a,edge.b],'#29263a',clamp(edge.thickness*p.s,1.3,4))
    for(const j of d.joins){
      if(!p.viewport([j.x,j.z])||!(t.marks.some(m=>m.id===j.from||m.id===j.to)))continue
      p.circle([j.x,j.z],3.38,paper,ink,1.5)
    }
    return
  }
  const rooms=leaf(d,layer)
  const c=p.ctx
  if(train){
    const q=g.traffic?.signal
    if(q&&q.phase!=='running'){
      p.tile([-50,50,-1.68*q.side,-5.77*q.side],'#735567',paper,1.03)
      p.line([[-48,-2.126*q.side],[48,-2.126*q.side]],amber,1.6,[3.2,2.6])
    }
    p.tile([-10.73,10.73,-1.633,1.633],ink,paper,2.46)
    p.tile([-10.38,10.38,-1.41,1.41],'#9b8292')
    for(const x of [-6.416,0,6.416])for(const s of [-1,1])
      p.tile([x-2.164,x+2.164,s*1.042-.318,s*1.042+.318],'#584766','#96ccc7',1.28)
    if(q)for(const x of [-9.624,-3.208,3.208,9.624])
      p.line([[x-.71,-q.side*1.555],[x+.71,-q.side*1.555]],'#82e4ca',3.72)
    return
  }
  for(const id of rooms){
    const r=planFor(id,g)
    if(!r?.b)continue
    const xp=(r:Rect)=>shape(r).map(q=>train?q:global(id,q))
    const all=new Path2D()
    for(const rect of (layer===towerBase?r.ground:r.floor)??[r.b]){
      let start=true
      for(const q of xp(rect)){
        const [x,z]=p.at(q)
        if(start)all.moveTo(x,z)
        else all.lineTo(x,z)
        start=false
      }
      all.closePath()
    }
    const current=id===g.w.id
    c.strokeStyle='#20192ff3';c.lineWidth=current?6.24:4.721;c.stroke(all)
    c.strokeStyle=current?'#ffedd3':'#c9b3c2';c.lineWidth=current?3.368:2.84;c.stroke(all)
    c.fillStyle=current?'#75607a':'#4d435f';c.fill(all)
    c.save();c.clip(all)
    if(id==='room'&&p.s>10){
      const line=(x:number,z:number,u:number,v:number)=>p.line([global(id,[x,z]),global(id,[u,v])],'#f6d4b044',.912)
      for(const side of [-1,1]){
        line(-3.78,1.58*side,3.78,1.58*side)
        line(1.887*side,-1.58,1.887*side,1.58)
      }
      line(-1.887,0,1.887,0)
    }
    for(const rct of r.blocks??[])p.tile(xp(rct),'#382b48','#c39893',1.079)
    c.restore()
  }
  printDoors(p,rooms,true)
}
export class Radar{
  private button=document.createElement('button')
  private canvas=document.createElement('canvas')
  private ctx:CanvasRenderingContext2D
  private sheet=document.createElement('canvas')
  private origin:V2=[0,0]
  private last:V2=[Infinity,Infinity]
  private yaw=NaN
  private face=-1
  private timer=0
  private depth=0
  private tileId=''
  private route?:V2[]
  constructor(private g:Game){
    const b=this.button
    b.id='radar';b.type='button'
    b.setAttribute('aria-label','小地图，点击打开地图')
    this.canvas.width=2*W;this.canvas.height=2*H
    b.append(this.canvas)
    this.ctx=this.canvas.getContext('2d')!
    b.onclick=()=>g.command('map')
    b.addEventListener('wheel',e=>{
      e.stopPropagation();e.preventDefault()
      this.depth=clamp(this.depth-Math.sign(e.deltaY),-2,2);this.tileId=''
    },{passive:false})
    document.querySelector('#hud')!.append(b)
  }
  toggle(){this.button.hidden=!this.button.hidden}
  update(trail?:V2[]){
    const g=this.g,w=g.w
    if(this.button.hidden||g.panel!=='free'||g.busy||!g.ui.visible||g.t<this.timer)return
    const level=hereLevel(g),train=level===car,outside=level===street
    const d=districtOf(g,w.id),q=train?g.traffic?.signal:undefined
    const span=outside?56:train?29:isPlatform(w.id)?37:level.includes('后藤家')?15.7:22
    const k=W/span*Math.pow(1.42,this.depth)
    const current=actual(g),here=train?current.at:position(current)
    const view={centre:here,scale:k,d,layer:level,regional:false}
    const turn=g.screen.yaw+(train?0:w.frame.angle)+(orient(view)<0?Math.PI:0)
    const id=d.name+level+(outside?'':w.id)+span+'/'+furnishing(g)+(train?'/'+q?.at+'/'+q?.phase+'/'+q?.side:'')
    if(this.tileId!==id||gap(here,this.origin)*k>48){
      this.tileId=id;this.origin=here;this.yaw=NaN
      const p=new Pen(this.sheet,{view,g,trace:{legs:[],available:true},selected:false,chosen:pinFor(g,w.id)},tile)
      inkPlan(p)
      this.canvas.dataset.layer=level
      this.canvas.dataset.district=d.name
    }
    const face=w.player.dir
    if(this.face===face&&Math.abs(wrap(turn-this.yaw))<.002&&gap(here,this.last)*k<.13&&this.route===trail)return
    this.face=face;this.yaw=turn;this.last=here;this.route=trail;this.timer=g.t+.024
    const c=this.ctx,o=orient(view)
    c.setTransform(2,0,0,2,W,H)
    c.clearRect(-W/2,-H/2,W,H)
    c.lineCap='round';c.lineJoin='round'
    c.save();c.rotate(turn)
    c.drawImage(this.sheet,(this.origin[0]-here[0])*k*o-tile/2,(this.origin[1]-here[1])*k*o-tile/2,tile,tile)
    c.restore()
    // Soften just the ink at the edge. The route and player keep crisp,
    // opaque silhouettes over bright water as well as over a dark stage.
    c.save();c.scale(W/H,1)
    c.globalCompositeOperation='destination-in'
    const mask=c.createRadialGradient(0,0,0,0,0,H/2)
    mask.addColorStop(0,'#000000fa');mask.addColorStop(outside?.52:.708,'#000000ee')
    mask.addColorStop(outside?.814:.872,'#00000093');mask.addColorStop(1,'#00000000')
    c.fillStyle=mask;c.fillRect(-H/2,-H/2,H,H);c.restore()
    const cs=Math.cos(turn),sn=Math.sin(turn)
    const toScreen=([x,z]:V2):V2=>[(cs*(x-here[0])-sn*(z-here[1]))*o*k,(sn*(x-here[0])+cs*(z-here[1]))*o*k]
    const paint=(fill:string,line=ink,border=2.3)=>{
      c.fillStyle=fill;c.fill();c.lineWidth=border;c.strokeStyle=line;c.stroke()
    }
    if(trail?.length){
      let last:V2=[0,0],beyond=false
      const radius=([x,y]:V2)=>Math.hypot(x/90,y/68)
      c.beginPath();c.moveTo(0,0)
      for(const pt of trail){
        const a=toScreen(pt)
        if(radius(a)>1){
          let l=0,h=1
          const between=(t:number):V2=>[last[0]+(a[0]-last[0])*t,last[1]+(a[1]-last[1])*t]
          for(let i=0;i<10;i++){const t=(l+h)*.5;if(radius(between(t))>1)h=t;else l=t}
          last=between(l);c.lineTo(...last);beyond=true;break
        }
        last=a;c.lineTo(...a)
      }
      c.strokeStyle='#302136c7';c.lineWidth=6.4;c.stroke()
      c.strokeStyle=amber;c.lineWidth=3.8;c.stroke()
      if(Math.hypot(...last)>11){
        c.save();c.translate(...last)
        if(beyond){
          c.rotate(Math.atan2(last[0],-last[1]))
          c.beginPath();c.moveTo(0,-9);c.lineTo(6,4);c.lineTo(-6,4);c.closePath()
        }else{
          c.rotate(Math.PI/4);c.beginPath();c.rect(-5.3,-5.3,10.6,10.6)
        }
        paint(amber);c.restore()
      }
    }
    c.save();c.rotate(-face*Math.PI/4)
    c.beginPath();c.moveTo(0,11.7);c.lineTo(-8.5,-8);c.lineTo(0,-4.45);c.lineTo(8.5,-8);c.closePath()
    c.strokeStyle=ink;c.lineWidth=5.7;c.stroke()
    paint('#ff75ac',paper,2.45);c.restore()
  }
}
