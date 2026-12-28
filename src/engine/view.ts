import * as T from 'three'
import type {World} from '../world/world'
import {color,rad,clamp,v3} from './math'
import {houseRooms} from '../world/sections'
import {club,type Frame} from '../world/layout'
import {studio,type Look} from './lighting'
import {riseAboveRoofs} from '../city/altitude'
import {urbanLight} from '../city/exposure'
import {planSurfaces,type SurfacePlan} from './surfacePlan'
import {departure} from '../city/streetBearing'
import {streetView} from '../city/lens'
import {seatingPitch,walkFrame} from './walkCamera'
import {Framing} from './framing'
import {Lens} from './post'
import {cutFloor} from './levels'
import {HomeSurround} from '../scenes/homeSurround'
import {CampusSurround} from '../scenes/campusSurround'
import {lightAtThreshold} from './thresholdLight'
import {LightWell} from './lightWell'
import {StreetClip} from './streetClip'
import {RoomShadows} from './roomShadows'

const Y=new T.Vector3(0,1,0)
// Survey rays through the door, landing, turn, stairwell and tatami.
// Street panels share the district metre basis.
const houseSurvey=[[2.678,.443,-2.307],[3.11,.632,-4.43],[5.52,1.122,-5.031],
  [5.52,2.11,-7.11],[5.529,3.756,-9.84],[2.39,.632,-6.17],[3.142,3.862,-5.188],
  [-.934,3.862,-5.186],[.7,.632,-10.421]] as const
interface Front {w:World,draw(target:T.WebGLRenderTarget,fading:readonly T.WebGLRenderTarget[],last:boolean):void}
export class Screen {
  renderer:T.WebGLRenderer
  lens:Lens
  well=new LightWell()
  private streetSun=new StreetClip()
  private roomSun=new RoomShadows()
  private porchExposure?:number
  // Collision changes owner on the door plane. The facade finishes its
  // own transition later, especially if the walker stops on the sill.
  markerExposure(cell:World){
    if(this.porchExposure===undefined)return 1
    if(cell.id==='genkan')return T.MathUtils.smoothstep(1-this.porchExposure,.42,.95)
    if(cell.id==='home')return T.MathUtils.smoothstep(this.porchExposure,.42,.95)
    return 1
  }
  private streetColour=new StreetClip()
  cam=new T.PerspectiveCamera(23,16/9,.75,326)
  aim=new T.Vector3()
  goal=new T.Vector3()
  yaw=0
  pitch=0
  zoom=1
  distance=16
  focus=16
  pan=new T.Vector3()
  orbit=0
  // An optional compass bearing in the street frame. Keep it stable when
  // turning a corner or changing the landmark that owns the foreground.
  bearing?:number
  lift=0
  private framed?:{place:string,x:number,z:number,dx:number,dy:number,dz:number,width:number,pitch:number,fov:number}
  private adjust=false
  readonly framing=new Framing()
  private movement?:{x:number,z:number,offset:number}
  private homeSurround?:HomeSurround
  private campusSurround?:CampusSurround
  // Next bearing in the same coordinate frame. Collision avoidance and
  // the roof test anticipate the same eased swing as the optical camera.
  turnWithin(seconds:number){
    const turn=this.yawCut
    if(!turn)return 0
    const u=Math.min(1,(turn.elapsed+seconds)/turn.duration)
    return turn.total*u*u*(3-2*u)-turn.applied
  }
  private yawCut?:{total:number,applied:number,elapsed:number,duration:number,dirCarry:number,cardinal:boolean}
  lastEdit?:{at:number,id:string,angle:number,from:number,to:number,x:number,z:number}
  arrival(w:World){
    this.framing.reset(w);this.movement=undefined;this.yawCut=undefined
    this.lastEdit=undefined
    this.trimShadows=true
    if(!this.well.active(w))this.well.release()
  }
  /** Latch the movement basis across a cut while the *same* input is held.
   * Release or a direction change immediately returns to screen axes. */
  controls(x:number,z:number,digital?:World){
    const length=Math.hypot(x,z)
    if(length<.084){this.movement=undefined;return}
    x/=length;z/=length
    const h=this.movement
    if(!h||h.x*x+h.z*z<.936){
      const street=digital&&this.bearing===undefined&&!this.reference&&!this.photo
      // Re-pressing a key during a right angle turn must never latch a
      // diagonal for the rest of the walk. Use the nearer of the two
      // pictured axes. Continuous input still keeps its original course.
      const turn=this.yawCut
      const offset=turn?.cardinal?
        (turn.elapsed<turn.duration*.5?0:turn.total)-turn.applied:
        street?departure(digital,x,z,this.yaw):0
      this.movement={x,z,offset}
    }
  }
  movementAngle(){return this.yaw+(this.movement?.offset??0)}
  /** Schedule a time-based cubic ease between fixed-space room
   * or landmark setups while keeping held directional input locked smoothly
   * across the transition and zero continuous walk-yaw spin on flat streets. */
  prepare(w:World,t:number){
    if(this.photo||w.endPhoto||w.show||this.reference)return
    const changed=this.framing.step(w,t)
    // A manual angle lasts until the next place that turns the lens by
    // itself, such as the foot of the stairs at home. From there on the
    // guided turns go on as if nobody had touched it.
    if(changed&&this.bearing!==undefined&&!this.adjust){this.framed=undefined;this.bearing=undefined;this.lift=0}
    if(!changed&&!this.adjust)return
    const target=this.bearing??this.framing.bearing(w)
    const raw=rad(target-w.frame.yaw)-this.yaw
    const delta=Math.atan2(Math.sin(raw),Math.cos(raw))
    if(Math.abs(delta)<rad(.02)){this.adjust=false;this.yawCut=undefined;return}
    const a=w.player,from=this.yaw+w.frame.angle
    const angle=Math.abs(delta)/Math.PI
    const duration=changed&&w.lift?4.326:changed&&houseRooms.has(w.id)?
      clamp(.286+angle*1.171,.362,1.452):Math.max(.31,.26+angle*.69,angle*2.17)
    this.yawCut={total:delta,applied:0,elapsed:0,duration,dirCarry:0,cardinal:changed&&(houseRooms.has(w.id)||this.framing.mode==='guided')}
    this.adjust=false
    this.lastEdit={at:t,id:w.id,angle:delta,from,to:from+delta,x:a.x,z:a.z}
  }
  /** Explicit location shot. Sample the authored lens once at button-down.
   * Moving away releases only its offset and field of view. Heading stays
   * under the player's control, just like a right-stick adjustment. */
  compose(w:World){
    if(w.endPhoto||w.show||this.reference)return false
    const a=w.player,v=w.view
    if(this.framed?.place===w.id&&Math.hypot(a.x-this.framed.x,a.z-this.framed.z)<2.45){
      this.recenter()
      return false
    }
    const aim=new T.Vector3(
      clamp(v.target[0]+(a.x-w.entry.x)*v.followX,v.xMin,v.xMax),
      v.target[1]+(a.ground-w.height(w.entry.x,w.entry.z))*.59,
      clamp(v.target[2]+(a.z-w.entry.z)*v.followZ,v.zMin,v.zMax))
    const shot=w.city?streetView(w,aim):v
    const normal=walkFrame(w,new T.Vector3(),this.framing.bearing(w),0)
    const width=clamp(shot.width,normal.width*.743,normal.width*1.045)
    const pitch=clamp(shot.pitch,w.city?16:18,46)
    const limit=width*.137
    const dx=aim.x-a.x,dz=aim.z-a.z
    const k=Math.min(1,limit/(Math.hypot(dx,dz)||1))
    this.framed={place:w.id,x:a.x,z:a.z,dx:dx*k,dy:clamp(aim.y-a.ground,.793,2.012),dz:dz*k,
      width,pitch,fov:clamp(shot.fov,22.5,27.4)}
    this.bearing=shot.yaw+w.frame.yaw
    this.lift=0;this.adjust=true
    return true
  }
  // Representative shots used for side-by-side editing remain opt-in.
  reference=new URLSearchParams(location.search).get('lens')==='reference'
  // The last line change is the only place where the railway can change
  // axis. Cut between the two coaches under the passing carriage, never on
  // a walk or while stepping through a door. Keep manual framing untouched.
  boardConnection(w:World){
    this.framing.reset(w)
    if(this.bearing!==undefined||this.photo||this.reference)return
    const yaw=rad(this.framing.bearing(w)-w.frame.yaw)
    if(Math.cos(yaw-this.yaw)>.99999)return
    this.yaw=yaw;this.yawCut=undefined;this.adjust=false;this.movement=undefined
    const frame=walkFrame(w,this.aim,this.framing.bearing(w),this.lift)
    this.pitch=rad(frame.pitch)
  }
  /** A new compressed rail segment may use a rotated grid at the far end.
   * Keep the lens fixed to the carriage through the grid change. */
  rebaseTrip(previous:Frame,next:Frame){
    this.framed=undefined
    this.framing.rebase(next.yaw-previous.yaw)
    if(this.bearing!==undefined)this.bearing+=next.yaw-previous.yaw
  }
  turn(w:World,dx:number,dy:number){
    if(w.endPhoto||w.show)return
    if(this.framed){
      this.lift=clamp(this.pitch*180/Math.PI-seatingPitch(w,this.yaw)-walkFrame(w,this.goal,0,0).pitch,-12,26)
      this.bearing=this.yaw*180/Math.PI+w.frame.yaw
      this.framed=undefined
    }
    this.adjust=false
    this.yawCut=undefined
    if(this.movement)this.movement.offset=0
    this.bearing=(this.bearing??(this.yaw*180/Math.PI+w.frame.yaw))+dx
    this.lift=T.MathUtils.clamp(this.lift+dy,-12,26)
  }
  recenter(){this.framed=undefined;this.bearing=undefined;this.lift=0;this.adjust=true}
  elevation=0
  focusShift=0
  photo=false
  shop=0
  look:Look={...studio}
  private atmosphere=new T.Color()
  private grade=new T.Color()
  // Resolve the geometric edges in the main HDR pass. Do not allocate a
  // second set of multisample buffers for every dissolve, shadow or lens pass.
  private readonly samples:number[]
  scale=1
  viewport=new T.Vector2()
  constructor(public canvas:HTMLCanvasElement,public quality:number){
    this.renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false,preserveDrawingBuffer:false})
    canvas.addEventListener('webglcontextrestored',()=>this.roomSun.reset())
    this.renderer.info.autoReset=false
    this.renderer.setClearColor(0x1e1a31)
    this.lens=new Lens(quality)
    const gl=this.renderer.getContext() as WebGL2RenderingContext
    const memory=(navigator as Navigator&{deviceMemory?:number}).deviceMemory
    const light=matchMedia('(pointer: coarse)').matches||memory!==undefined&&memory<=4
    const formats=[gl.RGBA16F,gl.DEPTH_COMPONENT24]
    const levels=light?[]:formats.map(f=>Array.from<number>(gl.getInternalformatParameter(gl.RENDERBUFFER,f,gl.SAMPLES)??[]))
    this.samples=levels.length?[4,2].filter(n=>levels.every(list=>list.includes(n))):[]
    this.resize()
    window.addEventListener('resize',()=>this.resize())
  }
  resize(){
    const w=innerWidth,h=innerHeight
    const s=Math.min(window.devicePixelRatio||1.0,[1280,1920,2880][this.quality]/Math.max(w,h),Math.sqrt([1.03,2.2,4.25][this.quality]*1e6/(w*h)))*this.scale
    this.viewport.set(Math.ceil(w*s),Math.ceil(h*s))
    this.renderer.setSize(this.viewport.x,this.viewport.y,false)
    const target=this.lens.beauty
    // Bound the extra colour and depth storage to about 102 MiB at any
    // aspect ratio. Small devices and the light preset use filtered detail.
    const count=this.quality?this.samples.find(n=>this.viewport.x*this.viewport.y*n<=8_850_000)??0:0
    if(target.samples!==count){target.dispose();target.samples=count}
    this.lens.resize(this.viewport.x,this.viewport.y)
    this.cam.aspect=w/h;this.cam.updateProjectionMatrix()
    this.syncShadowQuality()
  }
  reset(){
    this.pan.set(0,0,0);this.orbit=this.elevation=this.focusShift=0;this.zoom=1
  }
  /** Rigid change of basis. An actor standing on the seam must project to
   * precisely the same pixel in the two local systems. No view reset here. */
  transfer(a:Frame,b:Frame){
    for(const v of [this.aim,this.goal,this.cam.position])v.set(...a.point(b,v.x,v.y,v.z))
    this.yaw+=a.angle-b.angle
    this.cam.lookAt(this.aim);this.cam.updateMatrixWorld()
  }
  cameraFor(a:World,b:World){
    if(a===b)return this.cam
    const c=b.followCamera,source=this.cam
    c.copy(source,false)
    c.position.set(...a.frame.point(b.frame,source.position.x,source.position.y,source.position.z))
    c.rotateOnWorldAxis(Y,a.frame.angle-b.frame.angle)
    c.updateMatrixWorld()
    return c
  }
  /** A title is composed for the spot where its place is entered, with the
   * lens the place was made with. A walk moves both: the lens follows whoever
   * leads, and some places change theirs on the way. While this is set, a
   * place is seen as if nobody had moved in it yet. */
  titled=false
  /** Drawn last into the finished set, before the lens: what lies in a place
   * but must never be hidden by it, such as the road of the menu. */
  readonly front:Front[]=[]
  private authored=new WeakMap<World,World['view']>()
  learn(w:World){if(!this.authored.has(w))this.authored.set(w,{...w.view,target:[...w.view.target]})}
  track(w:World,dt:number,t:number,snap=false){
    this.learn(w)
    if(!this.titled)return this.follow(w,dt,t,snap)
    const a=w.player,at=a.root.position,{x,z}=at,{ground}=a,{view}=w
    at.x=w.entry.x;at.z=w.entry.z;a.ground=w.height(at.x,at.z);w.view=this.authored.get(w)!
    this.follow(w,dt,t,snap)
    at.x=x;at.z=z;a.ground=ground;w.view=view
  }
  private follow(w:World,dt:number,t:number,snap=false){
    const v=w.view,a=w.player
    const x=clamp(v.target[0]+(a.x-w.entry.x)*v.followX,v.xMin,v.xMax)
    const z=clamp(v.target[2]+(a.z-w.entry.z)*v.followZ,v.zMin,v.zMax)
    this.goal.set(x,v.target[1]+(a.ground-w.height(w.entry.x,w.entry.z))*.59,z)
    let yaw=v.yaw,pitch=v.pitch,width=v.width,fov=v.fov,shop=0
    const walking=!w.endPhoto&&!w.show&&!this.reference
    if(walking){
      const view=walkFrame(w,this.goal,this.bearing??this.framing.bearing(w),this.lift,this.cam.aspect)
      yaw=view.yaw;pitch=view.pitch;width=view.width;fov=view.fov;shop=view.inside
      const shot=this.framed
      if(shot){
        const d=shot.place===w.id?Math.hypot(a.x-shot.x,a.z-shot.z):Infinity
        const mix=1-T.MathUtils.smoothstep(d,.42,3.89)
        if(mix<=0)this.framed=undefined
        else{
          this.goal.x+=mix*(a.x+shot.dx-this.goal.x)
          this.goal.y+=mix*(a.ground+shot.dy-this.goal.y)
          this.goal.z+=mix*(a.z+shot.dz-this.goal.z)
          width+=(shot.width-width)*mix;pitch+=(shot.pitch-pitch)*mix;fov+=(shot.fov-fov)*mix
        }
      }
    }else if(w.city&&!w.endPhoto&&!w.show){
      const view=streetView(w,this.goal)
      yaw=view.yaw;pitch=view.pitch;width=view.width;fov=view.fov;shop=view.inside
    }
    if(this.reference&&!this.photo&&!w.endPhoto&&!w.show){
      let weight=.0001
      let edge
      for(const end of w.exits){
        const k=end.weight(a.x,a.z)
        if(k>weight&&end.passage.spec.shot){
          edge=end;weight=k
        }
      }
      if(edge){
        const s=edge.passage.spec.shot!
        const [u,h,d]=s.target
        const [px,pz]=w.frame.local(u,d)
        const k=weight
        const slide=clamp(edge.side(a.x,a.z),-edge.span,edge.span)
        this.goal.x=T.MathUtils.lerp(this.goal.x,px+slide*edge.nz*.636,k)
        this.goal.z=T.MathUtils.lerp(this.goal.z,pz-slide*edge.nx*.636,k)
        this.goal.y=T.MathUtils.lerp(this.goal.y,h-w.frame.y,k)
        width=T.MathUtils.lerp(width,s.width,k)
        pitch=T.MathUtils.lerp(pitch,s.pitch,k)
        fov=T.MathUtils.lerp(fov,s.fov,k)
        yaw+=T.MathUtils.euclideanModulo(s.yaw-w.frame.yaw-yaw+180,360)*k-180*k
      }
    }
    if(w.show&&w.band&&!this.photo){
      const timer=t*.56,harbour=w.id==='bay'
      this.goal.set(Math.sin(timer*.6)*.32,v.target[1]-(harbour?.119:.22),harbour?-.278:-1.79)
      width*=.842+.057*Math.sin(timer)
      yaw+=8*Math.sin(.73*timer)
      pitch-=3+Math.sin(.49*timer)*2.8
      // The performance camera moves, even with the walking lens locked.
      // Keep the full lineup inside a narrow viewport throughout the
      // pan. The two buskers occupy much less space than the stage quartet.
      const narrow=1-T.MathUtils.smoothstep(this.cam.aspect,.46,.76)
      const centre=harbour?-.194:-.26
      this.goal.x=T.MathUtils.lerp(this.goal.x,centre+.073*Math.sin(timer*.6),narrow)
      const span=harbour?4.16:7.863
      width=Math.max(width,Math.min(harbour?12.49:21.84,span*1.12/this.cam.aspect))
    }
    if(this.reference&&w.city&&!w.endPhoto&&!w.show&&this.bearing!==undefined){
      yaw=this.bearing-w.frame.yaw
      pitch=T.MathUtils.clamp(Math.max(25.6,pitch)+this.lift,18,56)
      this.goal.set(a.x,a.ground+1.22,a.z)
      width=Math.max(width,11.316)
    }
    this.goal.add(this.pan)
    if(snap)this.yawCut=undefined
    const k=snap?1:1-Math.exp(-dt*6)
    const lensK=snap?1:walking&&!this.photo?1-Math.exp(-dt*2.31):k
    this.shop=T.MathUtils.lerp(this.shop,shop,k)
    if(this.yawCut&&!snap&&walking&&!this.photo){
      const cut=this.yawCut
      // Bound optical motion per displayed frame as well as per second.
      // A slow frame must advance the same easing curve rather than skip
      // its centre. The maximum derivative of smoothstep is 1.5.
      const turnTime=rad(1.93)*cut.duration/(1.5*Math.abs(cut.total))
      cut.elapsed=Math.min(cut.duration,cut.elapsed+Math.min(dt,turnTime))
      const u=cut.elapsed/cut.duration
      const eased=u*u*(3-2*u)
      const next=cut.total*eased
      const step=next-cut.applied
      cut.applied=next
      const c=Math.cos(step),s=Math.sin(step)
      const dx=this.aim.x-a.x,dz=this.aim.z-a.z
      this.aim.x=a.x+c*dx+s*dz;this.aim.z=a.z-s*dx+c*dz
      this.yaw+=step
      if(this.movement)this.movement.offset-=step
      if(!a.seated&&!a.moving){
        cut.dirCarry+=step
        const q=Math.trunc(cut.dirCarry*4/Math.PI)
        if(q){a.dir=((a.dir-q)%8+8)%8;cut.dirCarry-=q*Math.PI/4}
      }
      if(u>=1)this.yawCut=undefined
    }else{
      const dy=rad(yaw+this.orbit)-this.yaw
      const delta=Math.atan2(Math.sin(dy),Math.cos(dy))*k
      const motion=snap||!w.endPhoto&&(!walking||this.photo)?delta:clamp(delta,-rad(1.93),rad(1.93))
      this.yaw+=motion
      if(Math.abs(motion)<.0001||snap)this.adjust=false
    }
    this.aim.lerp(this.goal,k)
    // The bridge is barely above the water. When a photo is taken here
    // a negative tilt would put the camera under the span or the sea.
    const coast=w.city?.plan.marks[0]?.id==='katase'
    const minimum=coast&&!w.endPhoto?Math.atan2(.76-this.aim.y-w.frame.y,Math.max(3,this.distance)):-Math.PI*.467
    if(walking&&!this.photo&&!this.framed)pitch=Math.min(58,pitch+seatingPitch(w,this.yaw))
    const tilt=T.MathUtils.lerp(this.pitch,Math.max(minimum,rad(pitch+this.elevation)),this.bearing===undefined?lensK:k)
    this.pitch=snap||!walking||this.photo?tilt:this.pitch+clamp(tilt-this.pitch,-rad(1.26),rad(1.26))
    const aspect=this.cam.aspect
    // Preserve vertical coverage on ultrawide screens, and room to move on narrow ones.
    const visibleHeight=width/Math.min(1.9,Math.max(1.12,aspect))
    const d=visibleHeight/(2*Math.tan(rad(fov)*.5))
    const nook=walking&&!this.photo&&!snap&&(w.id==='room'||w.id==='closet')
    const slide=walking&&!this.photo&&!snap?Math.max(.01,dt*this.distance*(nook?1.19:.178)):Infinity
    this.distance+=clamp((d-this.distance)*(nook?k:lensK),-slide,slide)
    this.cam.fov=T.MathUtils.lerp(this.cam.fov,fov,k)
    this.cam.zoom=T.MathUtils.lerp(this.cam.zoom,this.zoom,k)
    this.cam.updateProjectionMatrix()
    this.cam.position.setFromSphericalCoords(this.distance,Math.PI/2-this.pitch,this.yaw).add(this.aim)
    this.cam.lookAt(this.aim);this.cam.updateMatrixWorld()
    // Limits describe the desired lens, never a clamp on the current
    // exposure. A one-frame jump from 1.35 to 2.05 at the front door
    // used to pull the entire far hall into focus, even on a toe tap.
    const street=!!w.city
    for(const key of ['exposure','vignette','bloom'] as const)this.look[key]=T.MathUtils.lerp(this.look[key],w.look[key],k)
    let {focus,falloff,blur}=w.look
    let farBlur=Math.min(w.look.farBlur??.82,walking&&street?.74:walking?.78:.86)
    if(walking){
      focus=Math.max(street?2.05:1.35,focus)
      falloff=Math.max(street?.92:.82,falloff)
      blur=Math.min(street?1.58:1.65,blur)
    }
    if(walking&&(w.id==='steps'||w.city?.sites.has('bend'))){
      const [px,pz]=w.frame.into(club,a.x,a.z)
      const well=1-T.MathUtils.smoothstep(Math.hypot(px-13.536,pz-7.96),3.89,8.26)
      focus=Math.max(focus,5.64*well)
      farBlur=Math.min(farBlur,.74-.406*well)
    }
    this.look.focus=T.MathUtils.lerp(this.look.focus,focus,k)
    this.look.falloff=T.MathUtils.lerp(this.look.falloff,falloff,k)
    this.look.blur=T.MathUtils.lerp(this.look.blur,blur,k)
    this.look.farBlur=T.MathUtils.lerp(this.look.farBlur??.82,farBlur,k)
    this.look.tint=w.look.tint
    this.atmosphere.lerp(color(w.look.fog),k)
    this.grade.lerp(color(w.look.tint),k)
    const focusTarget=v3([a.x,a.ground+.66,a.z]).applyMatrix4(this.cam.matrixWorldInverse)
    this.focus=T.MathUtils.lerp(this.focus,(this.photo||w.show?this.distance:-focusTarget.z)+this.focusShift,k)
  }
  project(x:number,y:number,z:number){
    const p=new T.Vector3(x,y,z).project(this.cam)
    return [(p.x*.5+.5)*innerWidth,(.5-p.y*.5)*innerHeight]
  }
  // One map per simultaneous view, not one per room retained in the block.
  private shadows:T.WebGLRenderTarget[]=[]
  private shadowSize=0
  private trimShadows=false
  private dummy=new T.WebGLRenderTarget(16,9,{type:T.HalfFloatType})
  private shadowResolution(){return this.quality===2?2048:this.quality?1536:1024}
  private disposeShadow(rt?:T.WebGLRenderTarget){
    if(!rt)return
    rt.depthTexture?.dispose()
    rt.dispose()
  }
  private syncShadowQuality(){
    const s=this.shadowResolution()
    if(this.shadowSize===s)return
    this.shadowSize=s
    for(const rt of this.shadows)this.disposeShadow(rt)
    this.shadows.length=0
  }
  private pruneShadows(used:number){
    const s=this.shadowResolution()
    for(let i=this.shadows.length-1;i>=used;i--){
      const rt=this.shadows[i]
      if(this.trimShadows||!rt||rt.width!==s){
        this.disposeShadow(rt)
        this.shadows.splice(i,1)
      }
    }
    this.trimShadows=false
  }
  private shadow(index:number,room=false){
    this.syncShadowQuality()
    const s=this.shadowSize
    const previous=this.shadows[index]
    if(previous?.width===s){
      if(!room)this.roomSun.invalidate(previous)
      return previous
    }
    this.disposeShadow(previous)
    const depthTexture=new T.DepthTexture(s,s,T.UnsignedIntType)
    return this.shadows[index]=new T.WebGLRenderTarget(s,s,{depthTexture})
  }
  prepareSections(){
    return this.well.prepare(this.renderer,this.dummy)
  }
  /** Issue link commands now and poll KHR_parallel_shader_compile on future
   * turns. The first draw won't have to wait for a new scenery shader. */
  link(w:World){
    const r=this.renderer,saved=r.getRenderTarget()
    let left:Set<T.Material>
    try{
      r.setRenderTarget(this.dummy)
      left=r.compile(w.scene,this.cam)
    }finally{r.setRenderTarget(saved)}
    // Who hurries on may leave a place while its programs are still being
    // linked. Its materials are given back then, and compileAsync breaks off
    // on that without ever settling. A material that is gone needs no wait.
    return new Promise<void>(done=>{
      const look=()=>{
        for(const m of left){
          const p=(r.properties.get(m) as {currentProgram?:{isReady():boolean}}).currentProgram
          if(p?.isReady()??true)left.delete(m)
        }
        if(left.size)setTimeout(look,10)
        else done()
      }
      look()
    })
  }
  private kept=new WeakSet<object>()
  /** A program is made once. Leaving a place would throw its programs away,
   * and coming back would wait for them again. */
  hoard(){
    for(const p of this.renderer.info.programs??[])if(!this.kept.has(p)){
      this.kept.add(p);(p as unknown as {usedTimes:number}).usedTimes++
    }
  }
  /** Split the GPU upload by texture, then by a soft vertex/index budget.
   * Do not disturb the live scene or retain the offscreen list between jobs. */
  *stage(w:World){
    const r=this.renderer
    const textures=new Set<T.Texture>([w.light.signs.atlas])
    const parts:T.Object3D[][]=[]
    let part:T.Object3D[]=[],budget=0
    w.scene.traverse(o=>{
      if(!(o instanceof T.Mesh||o instanceof T.Points||o instanceof T.Sprite))return
      const g=o.geometry
      const size=(g?.getAttribute('position')?.count??4)*58+(g?.index?.array.byteLength??0)
      if((budget+size>812*1024||part.length>24)&&part.length){parts.push(part);part=[];budget=0}
      part.push(o);budget+=size
      const mat=o.material
      if(mat instanceof T.ShaderMaterial)for(const u of Object.values(mat.uniforms)){
        const t=u.value
        if(t instanceof T.Texture&&t.image&&!t.isRenderTargetTexture&&t.version)textures.add(t)
      }
    })
    if(part.length)parts.push(part)
    let cost=0
    yield // traversal and the first atlas upload must not share a frame
    for(const t of textures){
      if(r.properties.has(t))continue
      r.initTexture(t)
      cost+=(t.image as HTMLCanvasElement)?.width*(t.image as HTMLCanvasElement)?.height||0
      if(cost>138000){cost=0;yield}
    }
    const dummy=new T.Scene(),c=new T.PerspectiveCamera(65,16/9,.6,120)
    c.position.set(w.entry.x,12,w.entry.z+16);c.lookAt(w.entry.x,1,w.entry.z)
    c.updateMatrixWorld()
    c.layers.enableAll()
    for(const group of parts){
      const saved=r.getRenderTarget(),coverage=w.light.common.party,old=coverage.value
      try{
        if(w.light.projection)coverage.value=1
        for(const source of group){
          const sample=source.clone(false)
          sample.visible=true;sample.frustumCulled=false
          sample.position.copy(source.position)
          dummy.add(sample)
        }
        r.setRenderTarget(this.dummy)
        r.render(dummy,c)
      }finally{
        dummy.clear()
        coverage.value=old
        r.setRenderTarget(saved)
      }
      yield
    }
  }
  /** Exercise the actual material variants and upload sign atlases once while
   * loading. Geometry/frustum warmup draws into a tiny offscreen framebuffer. */
  preflight(w:World,slot=0){
    const r=this.renderer
    const c=new T.PerspectiveCamera(65,16/9,.6,120)
    c.position.set(w.entry.x,12,w.entry.z+16);c.lookAt(w.entry.x,1,w.entry.z)
    c.updateMatrixWorld()
    const saved=r.getRenderTarget()
    const hidden:T.Object3D[]=[]
    const projection=w.light.common.party
    const old=projection.value
    try{
      // Invitations and gig changes can reveal a group that never appeared in
      // the initial camera. Compile these variants while the loader is present.
      w.scene.traverse(o=>{if(!o.visible){hidden.push(o);o.visible=true}})
      r.initTexture(w.light.signs.atlas)
      if(w.light.projection)projection.value=1
      w.light.cast(r,w.scene,this.shadow(slot))
      r.setRenderTarget(this.dummy)
      r.render(w.scene,c)
    }finally{
      for(const o of hidden)o.visible=false
      projection.value=old
      r.setRenderTarget(saved)
    }
  }
  draw(w:World,t:number,stress=0){
    const r=this.renderer
    r.info.reset()
    const a=w.player
    w.light.common.floorY.value=a.pos.y+.153
    const renderSets=[w,...w.neighbours]
    const town=renderSets.filter(b=>b.city)
    const concourse=this.well.station(w),platformDeck=!!concourse
    // The well has an L-shaped return over the left cheek. Asking the
    // street sight solver to dismantle the whole building in the last
    // 40 cm of the landing double-cuts the already sectioned upper floor.
    const insideWell=w.id==='steps'&&a.ground<1.16&&Math.sin(this.yaw)>-.064&&Math.cos(this.yaw)>.35
    // Keep the outdoor sightline active on the part of the stair where
    // lamps and poles stand at the same elevation as the emerging player.
    const underDeck=platformDeck&&w.id!=='umeone'&&!w.city&&w.id!=='platform'&&
      !(w.id==='westmb'&&a.ground>1.16)
    const underground=underDeck||w.id==='bar'||insideWell||w.id==='steps'&&w.neighbours.some(b=>b.id==='bar')
    const activeSection=this.well.active(w)
    // The two basement levels are partitioned by the light-well plate.
    // Never re-submit a fading street flight over the already closed slab.
    const partitioned=(cell:World)=>activeSection&&!platformDeck&&cell!==w&&
      (cell.id==='steps'||cell.id==='bar'||cell.id==='stage')
    // Keep aerial perspective continuous across a city. At the top of a
    // climb the visible horizon recedes gradually towards the far shore.
    const plan=town[0]?.city?.plan
    const h=riseAboveRoofs(plan,a.ground+w.frame.y)
    const seaway=plan?.marks[0].id==='katase'
    const rise=T.MathUtils.smoothstep(h,2.26,12.16)
    const hazeLength=(w.mode==='rain'? .667:w.mode==='night'?.801:1)
    const aerial=town.length?this.atmosphere:undefined
    const reach=(seaway?304+rise*68.2:55.72+rise*146.821)*hazeLength
    const near=(seaway?49.3+rise*29.631:21.9+rise*14.714)*hazeLength
    // A roof can cross the entire sprite in one tenth of a second during
    // an orbit. Pass the upcoming angle, in the same basis, to all sites.
    const sweep=this.turnWithin(.195)
    let slot=town.length?1:0
    for(const other of renderSets){
      const u=other.light.common
      if(other!==w){
        this.cameraFor(w,other)
        u.floorY.value=a.pos.y+w.frame.y-other.frame.y+.153
      }
      if(other.city){
        // Fog is measured beyond the point of focus. Changing dolly or
        // zoom must not wash the playable ground out into the horizon.
        const offset=this.reference?0:Math.max(0,this.focus-16.346)
        u.mist.value.set(near+offset,reach+offset)
        if(aerial)u.haze.value.copy(aerial)
      }else{
        const look=other.look
        // A phone dolly can put the lens beyond the club's entire fog
        // range. Keep the haze behind the performers as the camera pans.
        const clear=w.show||this.titled?this.distance+.68:this.focus+2.11
        const offset=(this.titled||!this.reference)&&!w.endPhoto?Math.max(0,clear-look.fogNear):0
        u.mist.value.set(look.fogNear+offset,look.fogFar+offset)
      }
      if(other.id==='living'||other.id==='genkan'){
        // The floor joists are at 3.63m globally. A tall shadow card
        // behind a lower window must never enter the upstairs tatami.
        u.sectionTop.value=3.627-other.frame.y
      }
      cutFloor(w,other,this.yaw+w.frame.angle-other.frame.angle)
      // A clipped shop is still a live world. Keep actors, their contact
      // patches and equipment supported by the same side of the landing.
      // Never change the logical visibility used by movement and dialogue.
      if(other.id==='guitars2'){
        const plane=u.floorPlane.value
        for(const actor of other.actors){
          const onFloor=actor===other.player||plane.w!==1||
            actor.x*plane.x+actor.z*plane.y<=plane.z
          actor.body.visible=onFloor
          if(onFloor)actor.contact.layers.enable(0)
          else actor.contact.layers.disable(0)
        }
      }
      u.surfacePass.value=0
      u.multisample.value=this.lens.beauty.samples>0
      const playerHere=w.frame.into(other.frame,a.x,a.z)
      const interior=houseRooms.has(other.id)
      // From the road, an open front door or the edge of a hedge should
      // never lower the whole house. The rear approach still needs a cut.
      const porch=!other.panel&&other.id==='home'&&(w.homeOpen||Math.cos(other.streetYaw)>.12&&playerHere[1]> -3.32)
      const showroom=other.id==='guitars'||other.id==='guitars2'||other.id==='kurosawa'
      const exact=interior||porch||showroom
      // The face in the seated tatami art is lower, even after the
      // cushion lift. Use the current pose consistently in other rooms.
      const pose=a.scale*(a.seated==='mat'?.776:a.seated==='bench'?.86:1)
      other.light.sight.solve(other===w?this.cam:other.followCamera,playerHere[0],u.floorY.value-.153,playerHere[1],t,!(underground&&other.city),other.panel&&w.homeOpen?houseSurvey:undefined,sweep,w.id==='train'&&w!==other,exact,pose)
      u.shopView.value=this.shop
      // The stairwell plate owns the exposure of the entire station hall.
      // The neighbourhood retires sets at .002, while .999 and up use
      // the solid pass. Spend the entire exposure range between those
      // two limits, so either endpoint meets its adjacent pass exactly.
      u.setAlpha.value=partitioned(other)||other===concourse||other.visibleMix>=.999?1:
        Math.max(0,(other.visibleMix-.002)/.998)
      if(!other.city){
        const q=other.player
        other.light.select(q.x,q.ground+.92,q.z)
        // Skip shadow-map pass for barely visible far-edge non-city neighbours outdoors.
        if(other===w||!w.city||other.visibleMix>=.08){
          const map=this.shadow(slot++,interior)
          if(interior)other.light.cast(r,other.scene,map,this.streetSun,this.roomSun)
          else other.light.cast(r,other.scene,map)
        }else{
          other.light.common.shadow.value=null
          other.light.common.shadowStep.value.set(0,0)
        }
      }
      if(other.panel==='land')other.reflections=town
    }
    if(town.length){
      const shadowTown:World[]=w.sunOccluders.slice()
      const farTown:World[]=[]
      for(const cell of town){
        if(cell.castShadows)shadowTown.push(cell)
        else farTown.push(cell)
      }
      const casters=shadowTown.length?shadowTown:town
      const shadowMap=this.shadow(0)
      const throughWindow=houseRooms.has(w.id)
      if(throughWindow)for(const panel of w.sunOccluders)this.cameraFor(w,panel)
      urbanLight(casters,w,this.aim,r,shadowMap,this.streetSun,throughWindow)
      if(farTown.length&&casters.length){
        // Far city blocks outside the 34m shadow frustum skip shadow-casting draw calls
        // while keeping synchronized shadow matrices and cleared far lamp slots.
        const ref=casters[0]
        const [cx,cz]=ref.frame.global(ref.light.center.x,ref.light.center.z)
        const cy=ref.light.center.y+ref.frame.y,span=ref.light.span,hs=span/2
        const step=ref.light.common.shadowStep.value
        for(const far of farTown){
          const rig=far.light,f=far.frame,u=rig.common,buf=rig.window()
          const [mx,mz]=f.local(cx,cz)
          rig.span=span;rig.center.set(mx,cy-f.y,mz)
          const sc=rig.shadowCam
          sc.left=sc.bottom=-hs;sc.right=sc.top=hs;sc.updateProjectionMatrix()
          sc.position.copy(rig.center).addScaledVector(u.sunDir.value,34)
          sc.lookAt(rig.center);sc.updateMatrixWorld()
          u.shadowMatrix.value.multiplyMatrices(sc.projectionMatrix,sc.matrixWorldInverse)
          u.shadowStep.value.copy(step)
          u.shadow.value=shadowMap.depthTexture
          if(rig.lamps.length>buf.source.length){
            rig.select(mx,cy-f.y,mz)
          }else{
            for(let i=0;i<rig.lamps.length;i++){
              const l=rig.lamps[i]
              buf.source[i].copy(l.p);buf.power[i].copy(l.power);buf.target[i].copy(l.target)
            }
            for(let i=rig.lamps.length;i<buf.source.length;i++)buf.source[i].w=0
          }
        }
      }
    }
    this.pruneShadows(Math.max(slot,town.length?1:0))
    for(const other of renderSets){
      if(!other.panel)lightAtThreshold(other)
      for(const render of other.beforeDraw)render(r,other===w?this.cam:other.followCamera)
      if(other.reflections)other.reflections=undefined
    }
    // Indoor partitions use the same depth field as streets. Otherwise
    // a door behind a side wall becomes a tiny circular hole in the wall.
    // Optical transitions on the upper pavement cannot be composited
    // in front of the lower plate, even if the two share a camera.
    const candidates=platformDeck?renderSets.filter(b=>{
      if(b===w||b.id==='train')return true
      return !!b.city
    }):activeSection?renderSets.filter(b=>!b.city&&!partitioned(b)):w.show||this.reference?town:renderSets
    // Only the entry uses both sides of a full building. Solve movement,
    // shadows, doors and mirrors once, even during a reversal at the sill.
    const house=w.id==='home'||w.id==='genkan'?renderSets.find(s=>s.id==='home'&&!s.panel)?.light.sight:undefined
    const shell=house?.exterior
    this.porchExposure=shell
    const stair=house&&renderSets.find(s=>s.id==='upstairs')
    const paint=(closed:boolean)=>{
      // The gallery wall spans both storeys in the cutaway. Through the
      // exterior door only the part under the ceiling of the hall is visible.
      const top=stair?.light.common.sectionTop,prior=top?.value
      if(closed&&stair&&top)top.value=3.627-stair.frame.y
      try{this.surfaces(w,t,stress,candidates)}
      finally{if(top&&prior!==undefined)top.value=prior}
    }
    if(house&&shell!==undefined&&shell>0&&shell<1){
      this.lens.threshold(shell,closed=>house.withExterior(closed,()=>paint(closed)))
    }else paint(shell===1)
  }
  private surfaces(w:World,t:number,stress:number,candidates:World[]){
    const r=this.renderer
    const rooms:SurfacePlan[]=[],parts:SurfacePlan[]=[],opaque:SurfacePlan['opaque']=[]
    const restore:T.Object3D[]=[],contacts:[T.MeshBasicMaterial,number][]=[]
    for(const site of candidates){
      site.light.common.surfacePass.value=0
      const plan=planSurfaces(site)
      if(site.visibleMix<.999)rooms.push(plan)
      else for(const item of plan.opaque)opaque.push(item)
      if(plan.moving.length)parts.push(plan)
      // Shadow, reflections and the ordinary camera have separate masks.
      // Suppress only this colour submission, even for entire closed sets.
      for(const mesh of plan.skipStable)if(mesh.layers.isEnabled(0)){
        mesh.layers.disable(0);restore.push(mesh)
      }
    }
    const front=rooms.length+parts.length>0
    // An extra optical pass is needed only across distinct exposures.
    // Reject whole batches without a stronger surface before submission.
    let minimum=1,maximum=0
    for(const plan of parts){
      minimum=Math.min(minimum,plan.minimum)
      maximum=Math.max(maximum,plan.maximum)
    }
    const stacked=maximum>minimum+.0006
    const [roomTarget,partTarget,underTarget]=this.lens.sectionTargets(!!rooms.length,!!parts.length,stacked)
    this.lens.finish.uniforms.front.value=front
    const colour=()=>{
      for(const p of opaque)p.mesh.geometry=p.geometry
      try{this.renderColour(w,t,stress)}finally{for(const p of opaque)p.mesh.geometry=p.source}
    }
    if(!front){
      try{colour()}finally{for(const mesh of restore)mesh.layers.enable(0)}
      return
    }

    // A floor, its occupants and the furniture resting on it must dissolve
    // together. Draw these complete sets first. Occluders peeling off them
    // then use a separate pass with premultiplied source-over, NOT a second
    // opaque depth write which would replace an entire house with tinted air.
    const background=r.getClearColor(new T.Color()),alpha=r.getClearAlpha()
    const drawLayer=(site:World,pass:number,skip:T.Mesh[])=>{
      for(const mesh of skip)mesh.layers.disable(3)
      const c=site===w?this.cam:site.followCamera,mask=c.layers.mask
      c.layers.set(3)
      const alpha=site.light.common.setAlpha,initial=alpha.value
      site.light.common.surfacePass.value=pass
      try{r.render(site.scene,c)}finally{
        for(const mesh of skip)mesh.layers.enable(3)
        alpha.value=initial
        site.light.common.surfacePass.value=1
        c.layers.mask=mask
      }
    }
    r.setRenderTarget(roomTarget)
    r.setClearColor(0,0);r.clear();r.autoClear=false
    try{
      try{
        for(const {site,batches,details,skipStable,opaque} of rooms){
          const actors:T.Mesh[]=[]
          for(const a of site.actors){
            if(!a.root.visible||!a.body.layers.isEnabled(0))continue
            actors.push(a.body);a.body.layers.enable(3)
            contacts.push([a.contact.material,a.contact.material.opacity])
            a.contact.material.opacity*=site.light.common.setAlpha.value
          }
          for(const detail of details)if(detail.layers.isEnabled(0))detail.layers.enable(3)
          for(const p of opaque)p.mesh.geometry=p.geometry
          try{drawLayer(site,3,skipStable)}finally{
            for(const p of opaque)p.mesh.geometry=p.source
            for(const body of actors){body.layers.disable(3);body.layers.disable(0);restore.push(body)}
            for(const detail of details)if(detail.layers.isEnabled(0)){
              detail.layers.disable(3);detail.layers.disable(0);restore.push(detail)
            }
          }
          // Layer 3 was just submitted in full. Do not submit the same
          // triangles to the solid pass where all would be discarded.
          for(const {mesh} of batches){
            if(mesh.visible&&mesh.layers.isEnabled(3)&&mesh.layers.isEnabled(0)){
              mesh.layers.disable(0);restore.push(mesh)
            }
          }
        }
        if(partTarget!==roomTarget){
          r.setRenderTarget(partTarget)
          r.clear()
        }
        for(const {ranges} of parts)for(const p of ranges)p.mesh.geometry=p.geometry
        for(const {site,occupants,skipMoving} of parts){
          for(const body of occupants)body.layers.enable(3)
          drawLayer(site,2,skipMoving)
        }
        if(stacked){
          r.setRenderTarget(underTarget)
          r.clear()
          for(const {site,maximum,skipMoving,moving,upper} of parts){
            if(maximum<=minimum+.0006)continue
            for(let i=0;i<moving.length;i++)if(upper[i]<=minimum+.0006)skipMoving.push(moving[i])
            const source=site.light.common.firstExposure
            source.value=partTarget.texture
            try{drawLayer(site,4,skipMoving)}finally{source.value=null}
          }
        }
      }finally{
        for(const {occupants,ranges} of parts){
          for(const body of occupants)body.layers.disable(3)
          for(const p of ranges)p.mesh.geometry=p.source
        }
        r.autoClear=true;r.setClearColor(background,alpha)
      }
      colour()
    }finally{
      for(const mesh of restore)mesh.layers.enable(0)
      for(const [mat,opacity] of contacts)mat.opacity=opacity
    }
  }
  private renderColour(w:World,t:number,stress:number){
    const r=this.renderer
    const campus=w.id==='flight'||w.id==='foyer'||w.id==='hall'||w.id==='school'||w.id==='clinic'||w.id==='shuka'
    const indoor=houseRooms.has(w.id)
    const realStreet=indoor&&w.neighbours.some(b=>b.panel==='land'&&b.visibleMix>=.999)
    const setting=indoor&&!realStreet?(this.homeSurround??=new HomeSurround()).at(w):
      campus?(this.campusSurround??=new CampusSurround(w)).at(w):undefined
    const layers=[w,...w.neighbours],front=this.front.filter(f=>f.w===w)
    if(indoor||w.id==='home'){
      // A lamp halo has transparent colour and no depth. Rendering the
      // active room before an exterior halo, then after it on the next
      // step, used to light up one side of the practice nook in one frame.
      // Finish all exterior colour first, then the permanent storeys.
      layers.sort((a,b)=>Number(!a.city)-Number(!b.city)||a.frame.y-b.frame.y||a.scene.id-b.scene.id)
    }
    // Three sorts opaque and transparent draws within a scene, not
    // across scenes. Shared pavement must receive the contact shadows
    // and lamp pools of *every* street. If the land sheet draws last its
    // opaque surface erases those transparent pixels. Keep the depth test
    // and physical position of every sprite, including at a cutaway.
    const land=layers.findIndex(site=>site.panel==='land')
    if(land>0)layers.unshift(...layers.splice(land,1))
    try{
      // Clip only whole street batches beyond the physical camera. The
      // upper deck uses this same camera even when the well is composed.
      for(const b of layers)if(b.city)this.streetColour.collect(b.scene,b===w?this.cam:b.followCamera,realStreet)
      const composed=this.well.draw(r,this.lens.beauty,w,this.cam,layers,front.length>0)
      this.lens.render(r,w.scene,this.cam,this.focus,this.look,t,stress,layers,composed,setting,this.grade,front)
    }finally{this.streetColour.reset()}
  }
}
