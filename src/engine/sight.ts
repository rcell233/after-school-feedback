import {DataTexture,NearestFilter,NoColorSpace,type PerspectiveCamera} from 'three'
import {checkSection} from './packet'
import {SightFaces,type Cutout} from './sightFaces'

/**
 * Structural cuts belong to physical volumes. Small furnishings retain
 * their footprint and write ordinary depth. Boxes use the
 * same frame as the owning room or street sheet. A building may have a
 * concave plan made of more than one brick. slot 0 is ordinary opaque
 * geometry. A slot survives material batching, atlas pages and worker replay.
 */
export type Brick=[x:number,z:number,width:number,depth:number,base:number,top:number,yaw?:number]
export type LayerPart='shell'|'store'|'cap'|'trim'
export type Identity=[number,number,number,number]
export interface Address {
  label:string
  boxes:Brick[]
  /** True only after physically entering. Never drive this from radius. */
  entered?:()=>boolean
  /** Test projecting eaves along the next stride without opening a shop. */
  anticipate?:boolean
  /** Authored section plane such as a shared roof over a stairwell. */
  open?:()=>boolean
  /** A roof close below the lens fills a corner of the picture without ever
   * covering the walker. It yields like one that does and keeps its floor. */
  yields?:()=>boolean
  /** A bridge may open for a pedestrian underneath, never for a rider on it. */
  below?:number
  permanent?:boolean
  /** A single measured furnishing, as distinct from a building envelope. */
  measured?:boolean
  /** A wall shared by rooms or a fixed opaque stair profile. */
  partition?:boolean
  /** A solid sliding or hinged panel with a live, tightly fitted box. */
  leaf?:boolean
  /** Time to let a real slider travel before fading a stationary panel. */
  delay?:number
  /** A passing train has an opaque underframe. Only its upper body
   * can obscure a face. A rail crossing the line to the feet is normal. */
  rollingStock?:boolean
  /** Retain the foreground material and its outline on a severe hit. */
  minOpacity?:number
  /** The inner face of an exterior door lives with the visible interior. */
  doorwayOf?:number
  /** Jambs and fittings visible from either side of a hinged entrance. */
  vestibule?:boolean
  /** A panel, canopy or overhead lintel. Its thickness doesn't describe
   * the area it covers. Reveal both the walker and their landing surface. */
  overhead?:boolean
  /** A projecting sign can yield without taking down the shop. If the
   * shop itself is cut, the sign follows its support's exposure. */
  attachedTo?:number
  /** A vertical closure exposed by cutting a larger, earlier assembly.
   * It must clear the walker in its own right, even with its roof open. */
  revealUnder?:number
  /** Public bays open in place. Let the occupant and its fixtures catch up
   * together when the sight test has already peeled off the exterior. */
  walkIn?:'room'|'kiosk'
  /** A public room can be visible through a cut before its door opens.
   * Retire the artificial foundation as the real floor comes into view. */
  interior?:()=>number
  /** Keep an occupied elevated surface and its foundation together. */
  supporting?:()=>boolean
  padding?:number
  /** Additional clearance needed to reinstate a grazing shell. */
  releasePadding?:number
  /** Hold after a ray misses, in seconds. Authored cuts may opt out. */
  hold?:number
}
type PartState={definition:Address,reason?:'entry'|'plane'|'structure'|'hold',hidden:boolean,inside:boolean,store:number,plinth:boolean,clock:number,hitSince?:number,weight:number,lastSeen:number,revisions:number}
const layers:Record<LayerPart,number>={shell:0,store:1,cap:2,trim:3}
const count=256
const R=Math.min
const cap=(x:number)=>Math.min(1,Math.max(0,x))

/** Horizontal SAT between an oriented block and the finite sight corridor.
 * Truncate the corridor against base/eave heights. The corridor is wide
 * perpendicular to the ray, but never extends behind the player. */
export function intersects(box:Brick,x:number,y:number,z:number,dx:number,dz:number,slope:number,distance:number,margin:number,crown=1.811){
  const [u,v,w,d,base,top,yaw=0]=box
  if(top<y+.13||base>y+distance*slope+crown+.001)return false
  const s=Math.sin(yaw),c=Math.cos(yaw)
  const lx=(x-u)*c-(z-v)*s,lz=(z-v)*c+(x-u)*s
  const vx=dx*c-dz*s,vz=dz*c+dx*s
  const ax=Math.abs(vx),az=Math.abs(vz),a=w*.5,b=d*.5
  // A near-parallel edge still covers the side of a sprite. Testing the
  // sign of the ray here used to flip a building on and off when a tiny
  // amount of camera lag crossed zero. Truncate on the longitudinal
  // axis below and keep the same finite width on both lateral axes.
  const start=Math.max(.039,(base-y-crown)/slope)
  const end=R(distance,(top-y+.112+.34*margin)/slope)
  if(start>=end)return false
  const t=-lx*vx-lz*vz,len=a*ax+b*az
  if(t+len<=start||t-len>=end)return false
  const lateral=Math.abs(lx*vz-lz*vx)
  if(lateral>=a*az+b*ax+margin)return false
  const half=.5*(end-start),mid=.5*(start+end)
  return Math.abs(lx+mid*vx)<a+ax*half+az*margin&&Math.abs(lz+mid*vz)<b+az*half+ax*margin
}

/** Test an actual panel at eye and chin height. A sliding edge or the
 * back of the leaf may cover a sleeve without opening a cut. The panel
 * remains lightly visible even when its broad face conceals the head. */
export function coversFace(b:Brick,x:number,y:number,z:number,dx:number,dz:number,eyeHeight:number,distance:number,held=false,pose=1){
  const [u,v,w,d,base,top,yaw=0]=b,c=Math.cos(yaw),s=Math.sin(yaw)
  const vx=c*dx-s*dz,vz=s*dx+c*dz
  const bx=(x-u)*c-(z-v)*s,bz=(x-u)*s+(z-v)*c
  const axisX=w<d
  const nx=axisX?vx:vz,nz=axisX?vz:vx
  if(Math.abs(nx)<.035)return false
  const span=(axisX?d:w)*.5
  let covered=0
  for(let i=-2;i<=2;i++){
    const r=i*.121,px=bx+vz*r,pz=bz-vx*r
    const t=-(axisX?px:pz)/nx
    if(t<.022||t>distance||Math.abs((axisX?pz:px)+nz*t)>span)continue
    for(let k=0;k<4;k++){
      const h=(.417+k*.234)*pose,at=y+h+(eyeHeight-h)*t/distance
      if(at>=base&&at<=top)covered++
    }
  }
  return covered>=(held?5:9)
}

function compact(box:Brick){
  const w=box[2],d=box[3],h=box[5]-box[4]
  return h<2.31||Math.max(w,d)<4.58&&Math.min(w,d)<1.84
}

function blocksCore(b:Brick,x:number,y:number,z:number,dx:number,dz:number,slope:number,distance:number,margin:number,train:boolean){
  if(train)return intersects(b,x,y,z,dx,dz,slope,distance,margin)
  // Only solid architecture needs to clear the line to the pavement.
  // A roof cutting across both heels reads as the ground they stand on.
  const wall=b[4]<y+1.73&&b[5]>y+2.55&&Math.min(b[2],b[3])>1.965
  return wall?intersects(b,x,y-.115,z,dx,dz,slope,distance,margin,1.762):
    intersects(b,x,y+.635,z,dx,dz,slope,distance,margin,1.012)
}

export class Sight {
  readonly slots:PartState[]=[]
  private faces:SightFaces[]=[]
  bind(root:Int16Array|undefined,points:ArrayLike<number>,indices:ArrayLike<number>|undefined,cutout?:Cutout){
    if(!root||!indices)return
    for(let i=0;i<indices.length;i+=3){
      const j:number=4*indices[i]
      if(root[j+3]!==-300||root[j+1]!==0)continue
      const id=root[j]/100,d=this.slots[id]?.definition
      if(!d||!(d.measured||d.partition||d.attachedTo!==undefined||d.overhead||d.walkIn==='room'))continue
      const shape=this.faces[id]??=new SightFaces()
      shape.add(points,indices,i,cutout)
    }
  }
  private values=new Uint8Array(count*4)
  readonly texture=new DataTexture(this.values,count,1)
  active?:Identity
  transient=false
  private lookX=0
  private lookZ=0
  private arc:number[]=[]
  private lastX=0
  private lastZ=0
  constructor(){
    const t=this.texture
    t.colorSpace=NoColorSpace;t.minFilter=t.magFilter=NearestFilter;t.generateMipmaps=false
    this.values.fill(255)
    t.needsUpdate=true
  }
  /** Normalised byte sampled by the matching GPU address channel. */
  opacity(channel:number){return this.values[channel]/255}
  private entrySlot=-1
  // A real room under a returning exterior needs both complete depth
  // fields. This scope overrides the render address only, never the
  // section clock, door animation or the player's line of sight.
  get exterior(){
    const i=this.entrySlot
    return i>=0&&!this.slots[i].plinth?this.visibility(i):undefined
  }
  withExterior(closed:boolean,draw:()=>void){
    const i=4*this.entrySlot
    if(i<0)throw Error('Missing doorway')
    const saved=this.values[i]
    this.values[i]=closed?255:0
    this.texture.needsUpdate=true
    try{draw()}finally{
      this.values[i]=saved
      this.texture.needsUpdate=true
    }
  }
  register(definition:Address){
    const i=this.slots.length
    if(definition.doorwayOf!==undefined&&!this.slots[definition.doorwayOf])
      throw Error('Missing entrance for '+definition.label)
    if(definition.revealUnder!==undefined&&!this.slots[definition.revealUnder])
      throw Error('Missing covering assembly for '+definition.label)
    if(definition.attachedTo!==undefined&&!this.slots[definition.attachedTo])
      throw Error('Missing supporting assembly for '+definition.label)
    if(i>=count)throw new Error('Structural groups overflow in '+definition.label)
    checkSection(i,definition.label)
    this.slots.push({definition,hidden:false,inside:false,store:0,plinth:false,clock:0,weight:1,lastSeen:-10,revisions:0})
    if(definition.vestibule)this.entrySlot=i
    this.values[4*i+2]=0
    return i
  }
  visibility(slot:number,role:LayerPart='shell'){return this.opacity(slot*4+layers[role])}
  /** Keep a supporting surface (e.g. an occupied chair) independent of
   * the foreground assembly that contains it. */
  fixed<T>(draw:()=>T):T{
    const prev=this.active
    this.active=undefined
    try{return draw()}finally{this.active=prev}
  }
  part<T>(slot:number,role:LayerPart,draw:()=>T):T{
    const prev=this.active
    // Reserved negative type tag. Keep identity all the way through
    // nested transforms, moving signs, displays and independently lit props.
    this.active=[slot,layers[role],0,-3]
    try{return draw()}finally{this.active=prev}
  }
  solve(cam:PerspectiveCamera,x:number,y:number,z:number,t:number,walkableLayer=true,coverage?:ReadonlyArray<readonly [number,number,number]>,sweep=0,fromTrain=false,keepFixtures=false,pose=1){
    if(!this.slots.length)return
    const length=Math.hypot(cam.position.x-x,cam.position.z-z)||1
    const axis=cam.matrixWorld.elements,horizontal=Math.hypot(axis[8],axis[10])||1
    const dx=coverage?axis[8]/horizontal:(cam.position.x-x)/length,dz=coverage?axis[10]/horizontal:(cam.position.z-z)/length
    const reset=axis[8]/horizontal*this.lookX+axis[10]/horizontal*this.lookZ<.866
    // Test the arc followed by a timed camera turn before the moving
    // sightline reaches the corner. Use a short extrapolation while orbiting
    // manually. Reset immediately for a teleport / different camera.
    if(!sweep&&!reset){
      const sin=(axis[8]*this.lookZ-axis[10]*this.lookX)/horizontal
      const delta=t-this.slots[0].lastSeen
      if(delta>0&&delta<.12)sweep=Math.max(-.33,Math.min(.33,.142*sin/delta))
    }
    const samples=coverage||Math.abs(sweep)<.011?0:Math.ceil(Math.abs(sweep)/.075)
    for(let i=1;i<=samples;i++){
      const c=Math.cos(sweep*i/samples),s=Math.sin(sweep*i/samples)
      this.arc[i*2-2]=dx*c+dz*s;this.arc[i*2-1]=dz*c-dx*s
    }
    this.lookX=axis[8]/horizontal;this.lookZ=axis[10]/horizontal
    // Also sweep translations. At a run the lead covers 70 cm during
    // one fade, even with the camera bearing completely locked. Cast from
    // the next footfall as well as the current one. Reject a cell warp.
    const elapsed=t-this.slots[0].lastSeen
    const mx=x-this.lastX,mz=z-this.lastZ
    this.lastX=x;this.lastZ=z
    const d2=mx*mx+mz*mz
    const moving=!reset&&!coverage&&elapsed>0&&elapsed<.09&&
      d2<elapsed*elapsed*(fromTrain?96*96:26)&&d2>elapsed*elapsed*.36
    const lead=moving?(fromTrain?.235:.191)/elapsed:0
    // During departure a thin platform sign can cross the entire window
    // within one fade. Sweep the interval, not just the next endpoint.
    const strides=fromTrain&&moving?Math.ceil(Math.sqrt(d2)*lead/.657):1
    const slope=Math.max(.114,coverage?axis[9]/horizontal:(cam.position.y-y-.811)/length)
    let dirty=false
    this.transient=false
    for(let j=0;j<this.slots.length;j++){
      const state=this.slots[j],m=state.definition
      const dt=t-state.lastSeen
      const cold=reset||dt>.43||dt<0
      state.lastSeen=t
      const inside=!!m.entered?.(),explicit=!!m.open?.()
      const leaving=state.inside&&!inside
      const supported=!!m.supporting?.()
      let hit=false
      // Never carve an outline in an occluder. A moving door has a
      // dedicated plane with a tighter test than the surrounding wall.
      const shape=this.faces[j],box=m.boxes[0]
      const overhead=!!m.overhead||!!(m.measured&&shape?.canopy&&box[4]>y+1.61&&
        Math.min(box[2],box[3])>.82&&box[2]*box[3]>2.48)
      const prop=m.measured&&!overhead&&!m.entered&&m.below===undefined&&compact(box)
      // Entering a public room opens its real shell. Outside, confirm a
      // substantial overlap with that shell before exposing a whole shop.
      const precise=!!shape&&(!!prop||shape.hasLeaves&&!!m.measured&&!overhead||!!m.partition||m.walkIn==='room'||m.minOpacity!==undefined||keepFixtures&&!!m.measured)
      if(m.leaf&&!inside&&!explicit&&!supported&&walkableLayer){
        hit=coversFace(box,x,y,z,dx,dz,cam.position.y-y,length,!cold&&state.hidden,pose)
      }else if(!m.leaf&&(!keepFixtures&&!prop||precise)&&!(coverage&&m.minOpacity!==undefined)&&!supported&&(walkableLayer||m.below!==undefined)&&y<(m.below??Infinity)&&!m.permanent&&!inside&&!explicit){
        // A structure must cut across the centre of the body. A loose
        // radius around the feet lets an eave behind the head or a low
        // curb switch off an entire facade. Keep the train window sweep.
        const radius=(fromTrain?m.padding??.984:overhead?.345:Math.min(.124,m.padding??.124))+
          (!cold&&!leaving&&state.hidden?Math.min(.279,m.releasePadding??.214):0)
        for(let k=0;k<m.boxes.length;k++){
          if(coverage){
            // In a furnished house the exterior is one persistent section.
            // Keep the same adjacent roofline while walking from room to room.
            for(const pt of coverage){
              if(intersects(m.boxes[k],pt[0],pt[1],pt[2],dx,dz,slope,38,m.padding??.716)){hit=true;break}
            }
            if(hit)break
          }else{
            hit=m.rollingStock&&!fromTrain
              ?intersects(m.boxes[k],x,y+1.034*pose,z,dx,dz,slope,length,radius,.261)
              :overhead&&!fromTrain
              ?intersects(m.boxes[k],x,y-.26,z,dx,dz,slope,length,radius,1.986)
              :blocksCore(m.boxes[k],x,y,z,dx,dz,slope,length,radius,fromTrain)
            if(!hit&&fromTrain&&moving&&(!m.entered||m.anticipate)){
              for(let i=1;i<=strides&&!hit;i++){
                const dt=lead*i/strides
                hit=intersects(m.boxes[k],x+mx*dt,y,z+mz*dt,dx,dz,slope,length,radius)
              }
            }
            for(let i=0;fromTrain&&!hit&&i<samples*2;i+=2)
              hit=intersects(m.boxes[k],x,y,z,this.arc[i],this.arc[i+1],slope,length,radius)
            if(hit)break
          }
        }
      }
      if(hit&&shape&&precise&&!coverage&&!fromTrain){
        hit=shape.obscures(x,y,z,dx,dz,cam.position.y-y,length,!cold&&state.hidden,pose)
      }else if(hit&&shape&&!coverage&&!fromTrain&&m.below===undefined&&
        (overhead||m.attachedTo!==undefined||m.measured&&!m.open&&!m.entered)){
        hit=shape.crosses(x,y,z,dx,dz,cam.position.y-y,length,overhead,!cold&&state.hidden)
      }
      if(!hit&&!inside&&!explicit&&m.yields?.())hit=true
      if(m.delay){
        if(!hit||cold)state.hitSince=undefined
        if(hit&&!cold&&!state.hidden){
          state.hitSince??=t
          if(t-state.hitSince<m.delay)hit=false
        }
      }
      const covered=hit||inside||explicit
      if(covered)state.clock=t
      else if(leaving)state.clock=-Infinity
      // A release hold prevents a single grazing frame from repeatedly
      // rebuilding a silhouette while stopping, strafing or turning back.
      const hidden=covered||(!supported&&!cold&&state.hidden&&t-state.clock<(m.hold??.207))
      if(state.hidden!==hidden)state.revisions++
      state.reason=inside?'entry':explicit?'plane':hit?'structure':hidden?'hold':undefined
      state.hidden=hidden
      state.inside=inside
      const duration=m.vestibule?(hidden?.251:.374):hidden?.168:m.entered?.192:.284
      const step=cold?1:Math.min(.081,dt)/duration
      state.weight=cap(state.weight+(hidden?-step:step))
      const v=state.weight
      const exposure=m.doorwayOf!==undefined?this.values[4*m.doorwayOf+1]:
        m.attachedTo!==undefined?this.values[4*m.attachedTo]:
        m.revealUnder===undefined?255:255-this.values[4*m.revealUnder]
      const curve=v*v*(3-2*v)
      const minimum=m.minOpacity??(m.leaf?.29:0)
      const w=Math.round(exposure*(minimum+(1-minimum)*curve))
      // A solid cap belongs only under an obstructing exterior. Closing a
      // house after a threshold crossing must not insert a temporary slab
      // across the occupied room while the actual facade is returning.
      if(inside||explicit||w===255)state.plinth=false
      else if(hit&&m.attachedTo===undefined)state.plinth=true
      // A doorway shared by both sides of the sill stays in solid depth.
      // Only a genuine exterior cut from behind may take down the jambs.
      let store=inside||m.vestibule&&!state.plinth?255:w
      let capWeight=state.plinth?Math.round(255*(1-cap(m.interior?.()??0))):0
      if(m.walkIn==='room'){
        // A complete room has its own sight-tested fixtures and floor.
        // Leave the real interior under the shell even after a U-turn.
        store=255;capWeight=0
      }else if(m.walkIn==='kiosk'){
        const delta=cold?1:Math.min(.081,dt)/.221
        // Walking into a bay from behind the building can start with w=0.
        // Never flip it to fully furnished (or empty) in a single frame.
        const k=state.store=cap(state.store+(inside?delta:-delta))
        store=Math.round(w+(255-w)*k*k*(3-2*k))
        capWeight=255-store
      }
      const i=4*j
      if(w>0&&w<255||capWeight>0&&capWeight<255||store>0&&store<255)this.transient=true
      if(this.values[i]!==w||this.values[i+1]!==store||this.values[i+2]!==capWeight||this.values[i+3]!== (inside?0:w)){
        this.values[i]=w;this.values[i+1]=store;this.values[i+2]=capWeight
        this.values[i+3]=inside?0:w;dirty=true
      }
    }
    if(dirty)this.texture.needsUpdate=true
  }
  dispose(){this.texture.dispose()}
}
