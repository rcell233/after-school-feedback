import {leadMark} from './stageMarks'
import * as T from 'three'
import {batchSun} from '../engine/shadowBatch'
import {districtFor,singleFrame,type Frame as Layout} from './layout'
import {survey,type Ground} from '../city/surface'
import type {End} from './seam'
import {Actor} from './actors'
import {footSpace,stepsInto} from './feet'
import {Kit} from '../engine/geometry'
import {Lighting,studio,type Look} from '../engine/lighting'
import type {Assets} from '../engine/art'
import {hash,rng,type V2} from '../engine/math'
import type {Entry,View,Hot,Frame,Area,Place,Mode} from './types'

/** Enclosed indoor sets that never composite the distant street grid. */
export const enclosedRooms=new Set<Place>([
  'school','clinic','backstage','studio'
])

/** A live set owns its lights, collision footprint, captions and animated pieces. */
export class World {
  scene=new T.Scene()
  sky?:T.Object3D
  skyExposure=1
  surf?:T.Vector4[]
  reflections?:World[]
  frame:Layout=singleFrame
  city?:Ground
  // Optional scenery panels contain no independent walking or trigger space.
  panel?:string
  footprint?:Area
  readonly scenery:{node:T.Group,area:Area,detail?:string}[]=[]
  onStreet=false
  // Moving safety equipment can block motion temporarily without deleting
  // the street from navigation. The waiting click resumes when it opens.
  crossing?:(x:number,z:number)=>boolean
  stopLine?:(x:number,z:number)=>boolean
  waitingForTrain=false
  /** Only set between the call button and the doors reopening. */
  lift?:'up'|'down'
  boardingLift=false
  rightOfWay?:import('./network').Signal
  waterFlow=.16
  waterOnUntil=0
  cameraCut=false
  streetYaw=0
  turnAhead=0
  streetPitch=Math.PI/6
  exits:End[]=[]
  active=true
  /** Source room of the camera. A position projected onto a nearby
   * floor is not an entry event. */
  observer?:Place
  homeOpen=false
  outing=false
  coachSeats=new Map<number,V2>()
  // Streamed sets share the avatar's transform but only the active one draws it.
  linked=false
  get inPractice(){return !!this.threshold('practice')?.inPractice}
  threshold(id:string){ return this.exits.find(e=>e.id===id)?.passage }
  neighbours:World[]=[]
  followCamera=new T.PerspectiveCamera()
  visibleMix=1
  // Off-screen casters never participate in movement, reflections or picks.
  sunOccluders:World[]=[]
  castShadows=true
  shadowFocus:[number,number,number]=[0,0,0]
  boundsY:[number,number]=[-4,16]
  private shadowMeshes:{mesh:T.Mesh,center:T.Vector3,r:number,actor:boolean}[]=[]
  private shadowProbe=new T.Vector3()
  onFocus:((w:World)=>void)[]=[]
  terrain(x:number,z:number){
    for(const e of this.exits)if(e.distance(x,z)<.153){
      // A flight reaching the portal already lands at its exact datum.
      // Snapping its last 15 cm to the platform buries a descending
      // foot in the final riser. Keep the height curve up to the sill.
      if(!this.city&&e.passage.spec.type==='stairs'&&Math.abs(this.height(e.x,e.z)-e.level)<.012){
        const y=this.height(x,z)
        if(Math.abs(y-e.level)<.233)return y
      }
      return e.level
    }
    return this.height(x,z)
  }
  light:Lighting
  kit:Kit
  look:Look={...studio}
  view:View={target:[0,1,0],width:13,pitch:22,yaw:0,fov:23,followX:.64,followZ:.55,xMin:-5,xMax:5,zMin:-3,zMax:3}
  entry:Entry={x:0,z:1}
  arrivals:Partial<Record<Place,Entry>>={}
  bounds:Area=[-6,6,-3,3]
  barriers:Area[]=[]
  // Street sheets use district coordinates. Moving vehicles block only
  // their own footprint, never the full width of a red pedestrian signal.
  roadBlock?:(x:number,z:number,u:number,v:number)=>boolean
  restrict?:(x:number,z:number)=>boolean
  /** Travel tangent when a narrow turn blocks both requested axes. */
  slide?:(x:number,z:number,dx:number,dz:number)=>V2|undefined
  height:(x:number,z:number)=>number=()=>0
  actors:Actor[]=[]
  animals:{root:T.Group,radius:number}[]=[]
  /** Fixed occupants in a cutaway bay. Never assign the playable actor. */
  counterSections:{actor:Actor,slot:number,owner:number}[]=[]
  partners:{actor:Actor,role:number,talk?:Hot,original?:Pick<Hot,'title'|'lines'|'r'|'id'>}[]=[]
  player!:Actor
  groupSpots=new Map<number,V2>()
  // Authored walking line from the doorway to each reserved seat. Only
  // the final segment may enter the footprint of a bench or cushion.
  guestSeats=new Map<number,{path:V2[],pose:Actor['seated'],dir:number,lift:number}>()
  spots:Hot[]=[]
  frames:Frame[]=[]
  pluck:(midi:number,duration?:number,velocity?:number,delay?:number,tone?:number,bend?:number,pan?:number)=>void=()=>{}
  playNote:(midi:number,duration?:number,volume?:number)=>void=()=>{}
    clean:(()=>void)[]=[]
  /** Outside face of the club stairwell, shared with the street exposure. */
  streetWall:T.Group[]=[]
  beforeDraw:((renderer:T.WebGLRenderer,cam:T.PerspectiveCamera)=>void)[]=[]
  seatExit?:V2
  riseAction?:Hot
  endPhoto?:()=>void
  onArrival?:(from?:Place)=>void
  withCast?:()=>void
  invite?:(roles:number[],present:boolean)=>void
  welcoming=false
  arrange?:(party:boolean)=>void
  guestsHere?:()=>boolean
  cafeOpen=false
  openCafe?:(visible:boolean)=>void
  show=false
  band=false
  tempo=128
  rng:()=>number
  tuners:((mode:Mode)=>void)[]=[]
  arrivalsFrom?:Place
  constructor(public assets:Assets,public id:Place,public mode:Mode,quality:number){
    const district=districtFor(id)
    this.frame=district?.frames[id]??singleFrame
    this.linked=!!district
    const field=survey(district?.town)
    if(field?.sites.has(id)){
      this.city=field
      this.onStreet=true
      this.height=(x,z)=>field.height(...this.frame.global(x,z))-this.frame.y
    }
    this.light=new Lighting(assets,quality)
    this.kit=new Kit(this.light)
    this.rng=rng(hash(id))
  }
  camera(target:[number,number,number],width:number,pitch:number,yaw=0,rest:Partial<View>={}){
    this.view={...this.view,target,width,pitch,yaw,...rest}
  }
  paint(look:Partial<Look>){
    this.look={...this.look,...look}
    this.light.set(this.look)
  }
  tune(f:(m:Mode)=>void){
    this.tuners.push(f)
    f(this.mode)
  }
  atmosphere(mode:Mode){
    this.mode=mode
    this.tuners.forEach(f=>f(mode))
  }
  piece(parent:T.Object3D=this.scene){const g=new T.Group();parent.add(g);return g}
  /** An independent draw group for rigid motion. */
  moving(builder:(b:Kit)=>void,parent:T.Object3D=this.scene){
    const g=this.piece(parent)
    const b=new Kit(this.light)
    builder(b);b.finish(g)
    return g
  }
  /** Keep static strips with independent view bounds out of the large
   * common terrain batch. Bounds are taken from the final (or replayed)
   * vertices, including all nested kit transforms. */
  landscape(builder:(b:Kit)=>void){
    const node=this.moving(builder)
    const box=new T.Box3().setFromObject(node)
    if(!box.isEmpty())this.scenery.push({node,area:[box.min.x,box.max.x,box.min.z,box.max.z]})
  }
  block(x:number,z:number,w:number,d:number,pad=.21){
    this.barriers.push([x-w*.5-pad,x+w*.5+pad,z-d*.5-pad,z+d*.5+pad])
  }
  inside(x:number,z:number,press=false,tangent=false){
    for(const e of this.exits){
      if(tangent&&e.passage.spec.type==='rail')continue
      const v=e.accepts(x,z,press);if(v!==undefined)return v
    }
    if(this.city)return this.city.walkable(...this.frame.global(x,z))
    const [l,r,n,s]=this.bounds
    return x>=l&&x<=r&&z>=n&&z<=s&&(!this.restrict||this.restrict(x,z))&&
      !this.barriers.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
  }
  move(actor:Actor,dx:number,dz:number,passive=false){
    const {x,z}=actor
    this.waitingForTrain=false
    let normalX=0,normalZ=0
    const blocks=(cell:World,px:number,pz:number,ox:number,oz:number)=>{
      const level=cell===this?actor.ground:actor.ground+this.frame.y-cell.frame.y
      const hit=(cx:number,cz:number,r:number)=>{
        if(!stepsInto(ox,oz,px,pz,cx,cz,r))return false
        const [bx,bz]=cell===this?[cx,cz]:cell.frame.into(this.frame,cx,cz)
        const length=Math.hypot(x-bx,z-bz)||1
        normalX=(x-bx)/length;normalZ=(z-bz)/length
        return true
      }
      for(const a of cell.actors){
        if(a===actor||!a.solid||!a.root.visible||a.selected||Math.abs(a.ground-level)>.49)continue
        if(hit(a.x,a.z,footSpace))return true
      }
      for(const {root,radius} of cell.animals){
        const p=root.position
        if(root.visible&&Math.abs(p.y-level)<.39&&hit(p.x,p.z,radius))return true
      }
      return false
    }
    // The yellow strip runs along local X. A glancing movement (less
    // than 21 degrees across it) should keep sliding past an open door.
    // Deliberate diagonals still pass. Once in the threshold a player can
    // turn, including back onto the platform, without being locked in it.
    const tangent=!this.city&&Math.abs(dz)<.383*Math.abs(dx)
      &&z>=this.bounds[2]-.0001&&z<=this.bounds[3]+.0001
    const collides=(u:number,v:number)=>{
      if(!this.inside(u,v,true,tangent)||blocks(this,u,v,x,z))return true
      if(this.city){
        const [gx,gz]=this.frame.global(x,z),[gu,gv]=this.frame.global(u,v)
        if(this.city.clipsCorner(gx,gz,gu,gv))return true
        if(this.stopLine?.(u,v)){this.waitingForTrain=true;return true}
        if(Math.abs(this.terrain(u,v)-this.terrain(actor.x,actor.z))>.234)return true
        for(const cell of this.neighbours){
          if(cell.city!==this.city)continue
          if(cell.roadBlock?.(gx,gz,gu,gv))return true
          if(cell.panel||cell.actors.length<=1&&!cell.animals.length&&!cell.stopLine)continue
          const [px,pz]=this.frame.into(cell.frame,u,v),[ox,oz]=this.frame.into(cell.frame,x,z)
          if(cell.stopLine?.(px,pz)){this.waitingForTrain=true;return true}
          if(blocks(cell,px,pz,ox,oz))return true
        }
      }
      return false
    }
    // First try the actual line segment, especially at a diagonal tangent.
    // If it hits an obstacle retain the unobstructed component as a slide.
    if(!collides(x+dx,z+dz)){actor.pos.x+=dx;actor.pos.z+=dz}
    else{
      let slid=false
      if(normalX||normalZ){
        // A shoulder passing just off-centre follows the circular edge of
        // the person. A head-on approach can still stop for a conversation.
        const inward=normalX*dx+normalZ*dz
        const sx=dx-inward*normalX,sz=dz-inward*normalZ
        if(inward<0&&Math.hypot(sx,sz)>.12*Math.hypot(dx,dz)&&!collides(x+sx,z+sz)){
          actor.pos.x+=sx;actor.pos.z+=sz;slid=true
        }
      }
      if(!slid&&this.city&&!this.waitingForTrain&&!normalX&&!normalZ){
        const side=this.city.slide(...this.frame.global(x,z),...this.frame.global(x+dx,z+dz))
        if(side){
          const [u,v]=this.frame.local(...side)
          if(!collides(u,v)){actor.place(u,v);slid=true}
        }
      }
      if(!slid){
        // Try the local guide whenever a component hits. A rotated
        // entrance can have a nonzero tangent as small as cos(pi/2).
        // Even a successful tangent step must not suppress the guide.
        const stopX=!!dx&&collides(x+dx,z)
        if(!stopX)actor.pos.x+=dx
        const stopZ=!!dz&&collides(actor.x,z+dz)
        if(!stopZ)actor.pos.z+=dz
        if(stopX||stopZ){
          let side=this.slide?.(x,z,dx,dz)
          if(!side&&actor===this.player)for(const end of this.exits){
            if(this.city&&end.id!=='porch'&&!end.passage.spec.recessed)continue
            side=end.jamb(x,z,dx,dz)
            if(side)break
          }
          if(side&&!collides(x+side[0],z+side[1]))actor.place(x+side[0],z+side[1])
        }
      }
    }
    if(!passive)actor.walk(Math.hypot(actor.x-x,actor.z-z))
  }
  actor(who:number,x:number,z:number,dir=0,scale=1){
    const a=new Actor(this.light,who,x,z,dir)
    a.scale=scale
    if(['mural','street','ichiban','donguri','bend'].includes(this.id))a.wear('trip')
    if(['train','oe16','katase','island','approach','summit','escar','candle'].includes(this.id))a.wear('sea')
    if(['platform','bay','shrine','alley','seto','flowers','rotary','skywalk','kk50','m03','jc03'].includes(this.id))a.wear('commute')
    if(this.city&&this.city.plan.marks[0].id==='home')a.wear('commute')
    if(['home','genkan','upstairs','upperhall','room','living','closet'].includes(this.id))a.wear('visit')
    if(this.id==='park')a.wear('park')
    if(this.id==='festival')a.wear('show')
    a.indoor=['home','genkan','upstairs','upperhall','room','living','closet','bar','stage','backstage','studio','foyer','hall','clinic','flight','school','festival','guitars','guitars2','kurosawa','lachic','kaomise'].includes(this.id)
    this.actors.push(a);this.scene.add(a.root)
    return a
  }
  /** One world anchor for the visible glint and the pointer hit test. */
  spotHeight(spot:Hot){
    const height=spot.h??(spot.kind==='door'||spot.kind==='talk' ? .68 : .96)
    return this.terrain(spot.x,spot.z)+height
  }
  hot(title:string,x:number,z:number,data:Partial<Hot>={}){
    const spot:Hot={title,x,z,r:1.56,id:this.id+'/'+title,kind:'inspect',...data}
    this.spots.push(spot)
    return spot
  }
  door(title:string,x:number,z:number,to:Place,r=1.5,from?:V2){
    const q=this.hot(title,x,z,{kind:'door',to,r,from})
    if(this.linked&&districtFor(this.id)?.frames[to])this.spots.pop()
    return q
  }
  inspect(title:string,x:number,z:number,lines:string[],stamp?:string,r=1.62){
    return this.hot(title,x,z,{lines,stamp,r})
  }
  friend(who:number,x:number,z:number,dir:number,lines:string[]){
    const a=this.actor(who,x,z,dir)
    this.hot('聊聊',x,z,{kind:'talk',who,lines,id:this.id+'/npc'+who,h:1.24,r:1.56})
    return a
  }
  /** Provides one local representation for this travelling member. The role is
   * stable under changes of lead, including exchanges with Hitori. */
  companySlot(role:number){
    const found=this.partners.find(s=>s.role===role)
    if(found)return found
    const who=this.player.who===role?0:role
    const actor=this.actor(who,0,0)
    actor.root.visible=false;actor.solid=false
    const talk=this.hot('聊聊',0,0,{kind:'talk',who,id:this.id+'/npc'+who,h:1.24,r:1.23,suppressed:true})
    const original={title:'聊聊',lines:undefined,r:1.23,id:this.id+'/npc'+role}
    const item={actor,role,talk,original}
    this.partners.push(item)
    return item
  }
  finish(who=0,from?:Place,spawn?:V2){
    if(this.city)this.height=(x,z)=>this.city!.height(...this.frame.global(x,z))-this.frame.y
    this.kit.finish(this.scene)
    const v=from&&this.arrivals[from]||this.entry
    this.arrivalsFrom=from
    for(const actor of this.actors)if(actor.who>0&&actor.who<4){
      const role=actor.who,talk=this.spots.find(h=>h.kind==='talk'&&h.who===role)
      const original=talk?{title:talk.title,lines:talk.lines,r:talk.r,id:talk.id}:undefined
      this.partners.push({actor,role,talk,original})
    }
    this.player=this.actor(0,v.x,v.z,v.dir??0)
    if(this.city&&this.id==='home'){
      this.player.indoor=false
      this.player.wear('commute')
    }
    if(who!==0)this.switchTo(who)
    this.withCast?.()
    if(spawn)this.player.place(...spawn)
    else if(this.active)this.onArrival?.(from)
    this.player.selected=true
    for(const a of this.actors)a.ground=this.height(a.x,a.z)
    this.scene.updateMatrixWorld(true)
    batchSun(this.scene)
    this.shadowMeshes.length=0
    let minY=Infinity,maxY=-Infinity
    const box=new T.Box3()
    this.scene.traverse(o=>{
      if(!(o instanceof T.Mesh))return
      if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
      const bs=o.geometry.boundingSphere
      if(o!==this.sky&&(!bs||bs.radius<120)){
        if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
        const bb=o.geometry.boundingBox
        if(bb){
          box.copy(bb).applyMatrix4(o.matrixWorld)
          if(box.min.y<minY)minY=box.min.y
          if(box.max.y>maxY)maxY=box.max.y
        }
      }
      if((o.layers.mask&(1<<1))!==0){
        this.shadowMeshes.push({
          mesh:o,
          center:bs?bs.center.clone():new T.Vector3(),
          r:bs?bs.radius:0,
          actor:o.name.startsWith('actor/')
        })
      }
    })
    this.boundsY=minY<maxY?[minY,maxY]:[-4,16]
    this.syncShadowLayer()
    return this
  }
  private syncShadowLayer(){
    if(!this.castShadows){
      for(const s of this.shadowMeshes)s.mesh.layers.disable(1)
      return
    }
    if(!this.city){
      for(const s of this.shadowMeshes)s.mesh.layers.enable(1)
      return
    }
    const [fx,fy,fz]=this.shadowFocus,v=this.shadowProbe,land=this.panel==='land'
    const sun=this.light.common.sunDir.value
    for(const s of this.shadowMeshes){
      if(s.actor){s.mesh.layers.enable(1);continue}
      if(land&&s.r>120){s.mesh.layers.disable(1);continue}
      if(s.mesh.parent===this.scene)v.copy(s.center)
      else v.copy(s.center).applyMatrix4(s.mesh.matrixWorld)
      const dx=v.x-fx,dz=v.z-fz
      // Distance to the sunward segment, not the horizontal distance to
      // the camera. A long shadow must not switch off at the caster's LOD.
      const h=Math.max(0,v.y+s.r-fy+1.75)
      const t=Math.max(0,Math.min(36,h/Math.max(.07,sun.y),
        (dx*sun.x+dz*sun.z)/Math.max(.001,1-sun.y*sun.y)))
      const keep=(dx-t*sun.x)**2+(dz-t*sun.z)**2<=(16.75+s.r)**2
      if(keep)s.mesh.layers.enable(1)
      else s.mesh.layers.disable(1)
    }
  }
  /** Fixed chairs and benches have a way out even when the seat itself
   * is outside the reach of the original prompt. Keep its dialogue, stamp
   * and map pin at the approach. Standing is a separate local action. */
  restSeat(title:string,x:number,z:number,options:{
    seat:V2,exit:V2,lift:number,r:number,stamp?:string,lines?:string[],leave?:string
  }){
    const {seat,exit,lift,leave,...data}=options
    const rise:Hot={id:this.id+'/stand/'+title,title:leave??'起身',kind:'rest',
      x:seat[0],z:seat[1],r:.48,effect:()=>this.stand()}
    return this.hot(title,x,z,{...data,kind:'rest',effect:()=>{
      this.sit(...seat,0,exit,lift)
      this.riseAction=rise
    }})
  }
  sit(x:number,z:number,dir:number,exit:V2,lift=.326){
    this.riseAction=undefined
    const a=this.player
    this.seatExit=exit
    a.place(x,z);a.seated='bench';a.dir=dir;a.lift=lift;a.play=false
    a.contact.visible=false
  }
  stand(){
    const a=this.player
    if(this.seatExit)a.place(...this.seatExit)
    a.seated=false;a.play=false;a.lift=0;a.contact.visible=true
    this.seatExit=undefined
    this.riseAction=undefined
  }
  switchTo(id:number,keepFeet=false){
    const a=this.player
    if(a.who===id)return
    // NPC slots retain their scene-specific dialogue when the lead swaps back.
    const onStage=this.band&&a.z<.44
    const concert=this.id==='stage'||this.id==='festival'
    const origin=concert?leadMark(this.id,a.who):this.groupSpots.get(a.who)
    const atInstrument=!!origin&&Math.hypot(origin[0]-a.x,origin[1]-a.z)<.45
    for(const {actor,role,talk,original} of this.partners){
      const who=role===id?0:role
      if(actor.who===who)continue
      // A musician already at the kit or microphone belongs with her own
      // instrument even when the lead is walking elsewhere in the district.
      const before=concert&&actor.play&&this.groupSpots.get(actor.who)
      const planted=!!before&&Math.hypot(before[0]-actor.x,before[1]-actor.z)<.1
      actor.change(who)
      if(talk&&original){
        const h=who===0?{title:this.band?'一里的吉他':'聊聊',lines:this.band?['刚才那小节，能不能……再试一次？','我想让最后一个音多留一会儿。']:undefined,id:this.id+'/npc0'}:original
        const r=talk.r
        Object.assign(talk,h,{who,r:this.band?(who===0?1.56:original.r):r})
      }
      const at=this.groupSpots.get(who)
      if(at&&this.band&&(!keepFeet||planted)){
        actor.place(...at);actor.dir=0;actor.lift=who===1?.30:0
        actor.play=true
        if(talk){talk.x=actor.x;talk.z=actor.z}
      }
    }
    const overlaps=this.partners.some(({actor})=>Math.hypot(a.x-actor.x,a.z-actor.z)<.56)
    if(!keepFeet&&onStage&&(overlaps||atInstrument)){
      const at=this.groupSpots.get(id)
      if(at){a.place(...(concert?leadMark(this.id,id):at));a.dir=0}
    }
    a.change(id)
  }
  update(dt:number,t:number,beat:number,yaw:number,pitch:number,panic:number){
    this.syncShadowLayer()
    this.cameraCut=Math.cos(yaw-this.streetYaw)<.9689
    this.streetYaw=yaw;this.streetPitch=pitch
    this.light.common.clock.value=t
    for(const f of this.frames)f(dt,t,beat)
    // Sprite directions are screen-relative. The seat faces its aisle
    // even when the player orbits around the bench.
    if(this.riseAction&&this.seatExit&&this.player.seated){
      const x=this.seatExit[0]-this.riseAction.x,z=this.seatExit[1]-this.riseAction.z
      const c=Math.cos(yaw),s=Math.sin(yaw)
      this.player.face(c*x-s*z,s*x+c*z)
    }
    for(const a of this.actors){
      if(a!==this.player||this.active)a.ground=this.terrain(a.x,a.z)
      a.update(t,yaw,pitch,beat,panic)
      const spot=this.spots.find(s=>s.kind==='talk'&&s.who===a.who)
      if(spot&&!spot.anchored&&!a.selected){spot.x=a.x;spot.z=a.z}
    }
  }
  dispose(){
    const destroy=new Set<T.Material>()
    this.scene.traverse(o=>{
      if(o instanceof T.Mesh||o instanceof T.Points||o instanceof T.Sprite){
        if(!(o instanceof T.Sprite))o.geometry.dispose()
        if(Array.isArray(o.material))o.material.forEach(m=>destroy.add(m))
        else destroy.add(o.material)
      }
    })
    this.light.mats.forEach(m=>destroy.delete(m))
    destroy.forEach(m=>m.dispose())
    this.actors.forEach(a=>a.dispose())
    this.light.dispose()
    this.clean.forEach(f=>f())
    this.shadowMeshes.length=0
    this.scene.clear()
  }
}
