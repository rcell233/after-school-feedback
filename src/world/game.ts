import {landingFor,restoreScrapbook} from './legacy'
import {needsExteriors} from '../city/altitude'
import {carrierAt} from '../city/conveyor'
import * as T from 'three'
import {Assets} from '../engine/art'
import {Screen} from '../engine/view'
import {enclosedRooms,World} from './world'
import {houseRooms} from './sections'
import {districtFor} from './layout'
import {contactAt} from './footfalls'
import {streetSheet} from '../city/build'
import {streetJobs,owner,tag} from '../city/pages'
import {Stream,nearby,streetOpenings} from './stream'
import {Survey} from './survey'
import {replay,type SceneData} from '../engine/packet'
import {Traffic} from './traffic'
import {isPlatform,type StopId} from './network'
import {Neighbourhood} from './district'
import type {End} from './seam'
import {names} from './actors'
import {pathTo} from './route'
import {Sound} from './sound'
import {Gig} from './gig'
import {atlas,route,modesText} from './stops'
import {modes,type Place,type Mode,type Hot} from './types'
import {scenes} from '../scenes'
import {mango} from '../scenes/venueProps'
import {clamp,type V2} from '../engine/math'
import {HUD} from '../ui/hud'
import {letters} from '../ui/pages/loading'
import {WalkGuide} from '../ui/walkGuide'
import type {Trace} from '../ui/atlasRoute'
import {atBase,centreOf,standable,shortName,type Target} from '../ui/cartography'
import {landingPoint} from './landingPoint'
import {Ahead} from './ahead'
import {returning} from './revive'
export type Arrival={base:boolean,station?:StopId,mode:Mode}

export type Panel='tickets'|'free'|'talk'|'map'|'photo'|'pause'|'concert'|'score'|'journal'|'arrival'|'title'|'settings'
type Page={who:number,title:string,lines:string[],at:number}
type Profile={stamps:Record<string,string>,visited:Place[],muted:boolean,quality:number,effects:boolean,autoFraming?:boolean,best:number,mode?:Mode,who:number,originalArt?:boolean}
const slot='after-school/v2'
function defaults():Profile{
  let save:Partial<Profile>={}
  try{save=JSON.parse(localStorage.getItem(slot)||'{}')}catch{}
  return {muted:false,quality:1,effects:true,best:0,who:0,...save,...restoreScrapbook(save?.visited,save?.stamps)}
}
const idle=[
 ['能、能听见吗？','刚才那句其实是说给吉他听的……'],
 ['大家的速度稍微放慢一点，再来一次吧。','只有四个人都在，才叫排练嘛。'],
 ['每次换弦都像在和钱包告别。','说到这里……能请我吃碗咖喱吗？'],
 ['下次也一起出来吧！','我刚才看了一下，这里的光超适合拍照。'],
 ['离开演还有一点时间。趁现在把线理好。'],
 ['返听还要大一点吗？我听得见，放轻松。'],
 ['别紧张。台下的人，都是来看你弹吉他的呀。'],
 ['好像听见了吉他的声音。'],
 ['姐姐今天要出门吗？带上吉米亨吧！'],
 ['稍等一下，点心马上就好。'],
 ['上次那段独奏，可以再弹一次给我听吗？']
]
export class Game {
  params=new URLSearchParams(location.search)
  profile=defaults()
  sound=new Sound(this.profile.muted)
  screen:Screen
  assets=new Assets()
  survey=new Survey()
  stream=new Stream(this)
  ui:HUD
  guide:WalkGuide
  w!:World
  area?:Neighbourhood
  traffic?:Traffic
  targetWorld?:World
  page?:Page
  gig?:Gig
  panel:Panel='free'
  selected:Place='stage'
  selectedGroup=0
  ready=false
  busy=false
  serial=0
  t=0
  stress=0
  collapse=0
  box?:T.Group
  boxShown=false
  frames:number[]=[]
  keys=new Set<string>()
  path:V2[]=[]
  requested?:Hot
  near?:Hot
  lookIndex=0
  stepMeter=0
  // A diagonal correction lasting one hardware frame must not flick the
  // sprite from face to backpack and back. Keep the input vector immediate.
  private facing=-1
  private faceSince=0
  quality:number
  paused=false
  last=0
  stick:V2=[0,0]
  musicBefore=0
  capture?:()=>void
  reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  autoMode=true
  startMode?:Mode
  fadeAt=0
  constructor(){
    const q=Number(this.params.get('q')??this.profile.quality)
    const style=this.params.get('cast')
    this.assets.originals.enabled=style===null?!!this.profile.originalArt:style==='raw'||style==='hd'
    this.quality=clamp(isFinite(q)?Math.round(q):1,0,2)
    this.screen=new Screen(document.querySelector('#world')!,this.quality)
    const lens=this.params.get('lens')
    this.screen.framing.mode=lens==='fixed'||lens==='auto'||lens==='guided'?lens:
      this.profile.autoFraming===undefined?'guided':this.profile.autoFraming?'auto':'fixed'
    this.screen.lens.effects=this.profile.effects
    this.ui=new HUD(this,document.querySelector('#ui')!)
    this.guide=new WalkGuide(this)
  }
  save(){try{localStorage.setItem(slot,JSON.stringify(this.profile))}catch{}}
  async init(){
    this.ui.loading(0)
    await Promise.all([
      letters(),
      this.assets.load(t=>this.ui.loading(.09+.623*t)),
      this.screen.prepareSections()
    ])
    // The five illustration sheets are shared by every district. A webp's
    // first GPU upload can include deferred image decoding on the main thread.
    // Pay it once with progress shown instead of at an arbitrary future station.
    const sheets=[...this.assets.maps.values()]
    for(const [i,tex] of sheets.entries()){
      this.screen.renderer.initTexture(tex)
      if((tex.image?.width??0)>760||i%14===13){
        this.ui.loading(.714+.132*(i+1)/sheets.length)
        await new Promise<void>(r=>requestAnimationFrame(()=>r()))
      }
    }
    const back=returning(),key=back?.id??landingFor(this.params.get('scene')),who=back?String(back.who):this.params.get('who')
    if(who!==null)this.profile.who=clamp(Math.floor(+who||0),0,3)
    const manual=this.params.get('mode') as Mode
    if(modes.includes(manual))this.startMode=manual
    if(!modes.includes(this.profile.mode as Mode))delete this.profile.mode
    this.autoMode=!this.startMode&&!this.profile.mode
    if(!key&&who===null)this.profile.who=0
    // A new walk begins by the fusuma, after a title in front of the stage. Named
    // scenes keep their original positions so comparison photos remain
    // reproducible, and a check starts right where it wants to be.
    this.opening=!key&&who===null&&!this.params.has('qa')
    if(key&&scenes[key])this.enter(key,undefined,back&&[back.x,back.z])
    else if(this.opening)this.enter('stage')
    else this.enter('room',undefined,[-.695,-1.336])
    this.sound.prepare(this.w.id)
    this.inputs()
    const cells=this.area?[...this.area.cells.values(),...this.area.panels.values()]:[this.w]
    for(const [i,w] of cells.entries()){
      this.screen.preflight(w,Math.min(i,2))
      this.ui.loading(.85+.108*(i+1)/cells.length)
      await new Promise<void>(r=>requestAnimationFrame(()=>r()))
    }
    this.ui.loading(.96)
    this.last=performance.now()
    if(this.opening)this.open('title')
    this.tick()
    this.ui.warm()
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      this.ui.reveal()
      this.ready=true
    }))
  }
  /** The first title is up: the walk has not begun. */
  opening=false
  /** Back to the letters in the street, wherever that is. */
  title(){
    if(this.busy)return
    if(this.panel==='concert')this.stopGig(false)
    if(this.boxShown)this.unbox()
    if(this.w.player.seated)this.w.stand()
    this.page=undefined;this.gig=undefined;this.collapse=0
    this.open('title')
  }
  /** Out into the street. The first time that leads home, and later back to where the walkers stood. */
  start(){
    if(this.panel!=='title'||this.busy||!this.ready)return
    this.sound.wake()
    if(this.opening)this.travel('room',[-.695,-1.336])
    else this.cross(this.w.id)
  }
  construct(id:Place,mode:Mode,data?:SceneData,panel?:string):World{
    if(data)return replay(data,()=>this.construct(id,mode,undefined,panel))
    const make=scenes[id]
    if(!make)throw new Error('Missing cell '+id)
    const w=new World(this.assets,id,mode,this.quality)
    w.active=false
    w.playNote=this.w.playNote;w.pluck=this.w.pluck
    if(panel)streetSheet(w,panel)
    else make(w)
    return w.finish(this.profile.who)
  }
  /** The page that stays up while a place is built again, for a new picture quality. */
  private keep?:Panel
  enter(id:Place,from?:Place,spawn?:V2,arrival?:Arrival){
    const fn=scenes[id]
    if(!fn)throw new Error('Scene unavailable: '+id)
    this.path=[];this.requested=this.near=undefined;this.stepMeter=0
    this.gig=undefined;this.stress=0;this.collapse=0
    const usual=id==='train'&&(from==='katase'||from==='island'||from==='bay')?'sunset':atlas[id].mode
    const mode=arrival?.mode??(this.autoMode?usual:this.startMode??this.profile.mode??usual)
    const next=new World(this.assets,id,mode,this.quality)
    next.arrivalsFrom=from
    next.pluck=(...args)=>this.sound.pluck(...args)
    next.playNote=(n,d=.474,v=.094)=>this.sound.note(440*2**((n-69)/12),d,v,1,0,'triangle')
    fn(next);next.finish(this.profile.who,from,spawn)
    if(arrival&&spawn){
      // A multi-storey target must set up its actual floor before collision
      // and placement. A seat or scripted arrival may not override the pin.
      if(id==='candle')next.onArrival?.(arrival.base?'summit':undefined)
      const at=landingPoint(next,spawn)
      if(!at){next.dispose();throw new Error('No clear landing near '+id)}
      next.player.place(...at)
      next.player.pos.y=next.player.ground=next.terrain(...at)
    }
    if(!next.player.seated&&!next.inside(next.player.x,next.player.z)){
      if(next.inside(next.entry.x,next.entry.z))next.player.place(next.entry.x,next.entry.z)
      else console.warn('Spawn intersects scenery',id,next.entry)
    }
    const travelling=arrival&&spawn&&this.area?.plan.name===districtFor(id)?.name?
      this.area?.bandmates?.team.map(m=>m.role):undefined
    this.stream.reset()
    this.traffic?.reset();this.traffic=undefined
    this.ui.strike()
    if(this.area)this.area.dispose()
    else this.w?.dispose()
    this.w=next
    const origin=id==='train'?(arrival?.station??'kk50'):id
    const plan=districtFor(origin)
    this.area=undefined
    this.targetWorld=undefined
    if(plan&&!this.params.has('solo')){
      const area=this.area=new Neighbourhood(plan,next,this.sound)
      area.onCross=(from,to,end)=>this.seam(from,to,end)
      for(const q of nearby(plan,origin,1)){
        const build=scenes[q]
        if(q===id||!build)continue
        area.add(this.construct(q,mode))
      }
      // The stair and living-room windows look onto real street parcels.
      // Prepare everything visible around the house under the loading screen.
      const house=houseRooms.has(origin)
      if(plan.town&&(next.city||house||needsExteriors(origin)&&!enclosedRooms.has(origin))&&!this.params.has('plain')){
        const centre=id==='train'?plan.frames[origin]!:next.frame
        const [x,z]=centre.global(next.player.x,next.player.z)
        if(next.city)for(const site of streetOpenings(plan,x,z,22.27)){
          if(!area.cells.has(site)&&scenes[site])area.add(this.construct(site,mode))
        }
        for(const q of streetJobs(plan.town,x,z,house?13.85:id==='train'?31.12:22.271)){
          if(typeof q==='string'&&(area.cells.has(q)||!scenes[q]))continue
          area.add(this.construct(owner(q),mode,undefined,tag(q)))
        }
      }
      const platform=(Object.keys(plan.frames) as Place[]).find(isPlatform)
      if(platform){
        const car=area.cells.get('train')??this.construct('train',mode)
        if(!area.cells.has('train'))area.add(car)
        const service=this.traffic=new Traffic(this,car)
        if(id==='train'){
          service.couple(isPlatform(origin)?origin:platform,1)
          const q=service.signal!
          q.phase='board';q.doors=1;q.showCar=true
          for(const p of service.doors)p.angle=p.target=1
        }else if(isPlatform(id))service.board(next)
      }
      area.prepare()
    }
    this.box=undefined;this.boxShown=false
    if(!this.opening&&!this.profile.visited.includes(id)){this.profile.visited.push(id);this.save()}
    this.selected=id;this.selectedGroup=route.findIndex(r=>r.includes(id))
    this.sound.set(next)
    this.screen.recenter();this.screen.reset();this.screen.photo=false
    this.screen.arrival(next)
    this.screen.track(next,0,this.t,true)
    if(arrival&&spawn)this.area?.bandmates?.arrive(this.screen.yaw,travelling)
    this.panel=this.keep??'free';this.keep=undefined
    this.near=this.nearest();this.ui.clearPing();this.ui.scene()
    this.ui.panel()
    this.frames=[]
    this.fadeAt=this.t
  }
  /** Enumerate one district, for floor-plan export and exhaustive entrance tests. */
  surveyDistrict(){
    const a=this.area
    if(!a)return
    this.stream.reset()
    for(const id of Object.keys(a.plan.frames) as Place[]){
      if(!a.cells.has(id)&&scenes[id])a.add(this.construct(id,this.w.mode))
    }
    a.prepare(false)
  }
  seam(prev:World,w:World,end:Pick<End,'into'>){
    // Transform queued path points as well as the camera. Keyboard, elapsed
    // time, stride, zoom and sound playback remain untouched.
    this.path=this.path.map(p=>end.into(...p))
    this.w=w
    this.screen.transfer(prev.frame,w.frame)
    if(!prev.city||!w.city)this.stream.quiet=this.t+.396
    this.near=this.nearest()
    this.selected=w.id
    this.selectedGroup=route.findIndex(r=>r.includes(w.id))
    if(!this.profile.visited.includes(w.id)){this.profile.visited.push(w.id);this.save()}
    this.box=undefined;this.boxShown=false
    this.sound.set(w)
    this.ui.scene(true)
  }
  fastTravel(target:Target,trace?:Trace){
    if(this.panel!=='map'||this.busy)return
    const id=target.id
    if(!scenes[id]){this.ui.toast('这个地点暂未开放','pin');return}
    const requested=target.at??centreOf(id,this)
    const at=standable(id,requested,atBase(target),1.43,this)??requested
    if(id===this.w.id&&!this.w.lift&&(id!=='candle'||atBase(target)===(this.w.height(0,0)<.1))){
      const landing=landingPoint(this.w,at)
      if(!landing){this.ui.toast('请选择附近的空地','pin');return}
      this.path=[];this.targetWorld=undefined;this.requested=undefined;this.ui.clearPing()
      if(this.boxShown)this.unbox()
      this.w.stand()
      this.stepMeter=0
      this.w.player.walk(0)
      this.w.player.place(...landing)
      this.w.player.pos.y=this.w.player.ground=this.w.terrain(...landing)
      this.screen.track(this.w,0,this.t,true)
      this.area?.bandmates?.arrive(this.screen.yaw)
      this.setDestination();this.free()
      this.near=this.nearest()
      this.ui.toast('已抵达　'+(target.title??shortName(id)),'pin')
      return
    }
    const station=trace?.legs.find(l=>l.gate==='board')?.from
    const arrival:Arrival={base:atBase(target),mode:this.w.mode,station:station&&isPlatform(station)?station:undefined}
    this.travel(id,at,arrival,target.title??shortName(id))
  }
  travel(id:Place,spawn?:V2,arrival?:Arrival,title?:string){
    if(this.busy||!scenes[id])return
    this.cross(id,spawn,arrival,title)
  }
  /** On the way to another place, or out of the title and back to this one. */
  private crossing?:{at:number,ready:number,next?:Ahead,id:Place,from:Place,spawn?:V2,arrival?:Arrival,title?:string,same:boolean}
  /** Places left behind. They are cleared away one at a time, once nobody is waiting. */
  private behind:World[]=[]
  private cross(id:Place,spawn?:V2,arrival?:Arrival,title?:string){
    const from=this.w.id,same=id===from&&!spawn&&!arrival&&this.panel==='title'
    this.busy=true;this.keys.clear();this.stick=[0,0];this.path=[];this.ui.clearPing()
    this.panel='arrival'
    // The next place is put together on the way there. One that stands
    // already, in the same district, only has to be stepped into.
    const near=!!arrival&&!!spawn&&!!this.area?.relocation(id)
    let next:Ahead|undefined
    if(!same&&!near)next=new Ahead(this,id,spawn,arrival,this.opening)
    const cover=this.ui.travel(id,title,next)
    this.ui.panel()
    this.crossing={at:this.t+cover,ready:this.t+15,next,id,from,spawn,arrival,title,same}
  }
  private stepOver(){
    const c=this.crossing
    if(!c){
      if(!this.busy&&!this.ui.walking)this.behind.shift()?.dispose()
      return
    }
    // Should a step fail, or the wait grow long, the place is built in one go.
    let fine=this.t<c.ready
    try{c.next?.tick()}catch(e){console.warn(e);fine=false}
    if(c.next&&!c.next.ready&&!fine){c.next.drop();c.next=undefined}
    if(this.t<c.at||c.next&&!c.next.ready)return
    this.crossing=undefined
    const {next,id,from,spawn,arrival}=c
    this.opening=false
    this.ui.swap(c.same)
    let failed=false
    try{
      const loaded=!next&&arrival&&spawn&&this.area?.relocation(id)
      if(c.same){this.panel='free';this.near=this.nearest();this.ui.panel()}
      else if(next)this.behind.push(...next.go())
      else if(loaded&&spawn&&this.area&&loaded!==this.w){
        const at=landingPoint(loaded,spawn)
        if(!at)throw Error('No clear landing near '+id)
        if(this.boxShown)this.unbox()
        if(this.w.player.seated)this.w.stand()
        this.area.relocate(loaded,at)
        this.requested=undefined;this.targetWorld=undefined
        this.screen.recenter();this.screen.reset();this.screen.arrival(loaded)
        this.screen.track(loaded,0,this.t,true)
        this.near=this.nearest();this.panel='free';this.ui.panel()
      }else this.enter(id,from,spawn,arrival)
      if(arrival)this.setDestination()
    }catch(e){
      console.error('Travel failed',e)
      failed=true;this.free()
    }
    setTimeout(()=>{
      this.busy=false;this.ui.arrived()
      if(failed)this.ui.toast('无法在此处落脚，请选择附近的空地','pin')
      else if(arrival)this.ui.toast('已抵达　'+(c.title??shortName(id)),'pin')
    },15)
  }
  nearest(){
    const a=this.w.player
    if(a.seated&&this.w.riseAction)return this.w.riseAction
    // A deliberate stride through a domestic doorway reserves the action
    // for its handle. Once open, let the player clear the sill without
    // offering "put on glasses", "sit down" or "close" mid-step. Stopping
    // or turning to the side restores ordinary selection. Direct taps on
    // the items still address those items.
    for(const end of this.w.exits){
      const door=end.passage
      if(!door.domestic||!end.handle||(!a.moving&&!door.shove&&!door.pressed))continue
      if(!end.withinReach(a.x,a.z))continue
      const face=a.dir*Math.PI/4+this.screen.yaw
      const toward=Math.sin(face)*end.nx+Math.cos(face)*end.nz
      if(toward>.65||door.shove||door.pressed){
        if(!door.target&&end.handle.r>0)return end.handle
        return
      }
      if(toward<-.65&&door.angle>0)return
    }
    let current:Hot|undefined,dist=Infinity
    let companion:Hot|undefined,reach=Infinity
    for(const spot of this.w.spots){
      if(spot.suppressed)continue
      const d=Math.hypot(a.x-spot.x,a.z-spot.z)
      if(d>spot.r)continue
      // A travelling friend is usually just behind the lead. Offer a
      // conversation when stopped and facing her. Leave the action key
      // available for the door, camera or train, and direct taps intact.
      const friend=spot.kind==='talk'&&spot.who!==undefined&&this.area?.bandmates?.companion(this.w,spot.who)
      if(friend){
        const face=a.dir*Math.PI/4+this.screen.yaw
        const dot=(spot.x-a.x)*Math.sin(face)+(spot.z-a.z)*Math.cos(face)
        if(!a.moving&&!friend.moving&&(this.w.id!=='train'||friend.seated)&&dot>d*.51&&d<reach){companion=spot;reach=d}
        continue
      }
      const score=d+(spot.kind==='door'?-.13:spot.kind==='play'?-.25:0)
      if(score<dist){dist=score;current=spot}
    }
    return current??this.traffic?.prompt()??companion
  }
  open(p:Panel){
    if(p!=='map'&&this.panel!=='map'){this.path=[];this.requested=undefined}
    this.back=this.panel==='pause'&&['map','journal','settings'].includes(p)?'pause':'free'
    this.panel=p;this.keys.clear();this.stick=[0,0];this.screen.controls(0,0)
    this.ui.panel()
  }
  private photoStamp?:string
  stamp(label?:string,afterPhoto=false){
    if(label&&!Object.values(this.profile.stamps).includes(label)){
      this.profile.stamps[this.w.id+'#'+label]=label;this.save()
      if(afterPhoto)this.photoStamp=label
      else this.ui.toast('拾到回忆　'+label,'star')
      this.sound.chord(5)
    }
  }
  say(title:string,lines:string[],who=-1){
    this.page={title,lines,who,at:0}
    this.open('talk')
  }
  advance(){
    const p=this.page
    if(!p)return
    if(this.ui.finishText())return
    this.sound.click()
    if(++p.at>=p.lines.length){
      this.page=undefined;this.open('free')
    }else this.ui.panel()
  }
  action(spot=this.near){
    if(this.panel==='talk'){this.advance();return}
    if(this.panel!=='free'||this.collapse>0)return
    if(this.boxShown){this.unbox();return}
    if(!spot){
      this.ui.toast('走近门口、物件或伙伴，再按 E 调查。','pin');return
    }
    this.path=[]
    this.stamp(spot.stamp,spot.kind==='snap')
    const modeAtStart=this.w.mode
    if(spot.kind==='snap'&&spot.bandPhoto&&this.area&&spot.effect)this.area.poseBand(spot.effect,spot.bandPhoto==='pair')
    else spot.effect?.()
    if(spot.kind==='door'&&spot.id?.startsWith('gate/'))return
    if(spot.kind==='snap'&&this.area&&this.w.mode!==modeAtStart){
      const w=this.w,area=this.area,end=w.endPhoto
      for(const tile of [...area.cells.values(),...area.panels.values()])if(tile!==w)tile.atmosphere(w.mode)
      w.endPhoto=()=>{end?.();area.weather(modeAtStart)}
    }
    if(spot.kind==='door'&&spot.to){this.travel(spot.to,spot.from);return}
    if(spot.kind==='play'){this.startGig();return}
    if(spot.kind==='snap'){this.photo();return}
    if(spot.kind==='ride'){
      if(this.w.lift)this.near=undefined
      if(!spot.effect)this.openMap('station')
      return
    }
    if(spot.kind==='box'){this.hide();return}
    if(spot.kind==='rest')this.stress=0
    if(spot.kind==='light'&&!spot.effect)this.weather()
    else if(spot.kind==='guitar'&&!spot.effect)this.sound.chord((this.t*5|0)%8)
    else this.sound.click()
    const who=spot.who??-1
    if(who>=0){
      const a=this.w.player,b=this.w.actors.find(a=>a.who===who)
      a.face(spot.x-a.x,spot.z-a.z)
      if(b&&!b.play)b.face(a.x-b.x,a.z-b.z)
      if(this.profile.who===0)this.stress=Math.min(1,this.stress+.32)
    }
    if(spot.lines||who>=0)this.say(who>=0?names[who]:spot.title,spot.lines??idle[who],who)
  }
  hide(){
    if(this.boxShown||this.panel!=='free')return
    if(this.w.player.who!==0){this.ui.toast('这只纸箱是一里的秘密基地。','star');return}
    if(this.w.player.seated)this.w.stand()
    if(!this.box)this.box=this.w.moving(b=>mango(b,0,0,0,.13,.90))
    const a=this.w.player
    this.boxShown=true;this.box.visible=true;this.box.position.copy(a.pos);a.root.visible=false
    this.stress=0;this.ui.toast('完熟芒果　·　外界音量降低了。','box')
    this.path=[];this.sound.box()
    this.stamp('纸箱吉他手');this.ui.scene()
  }
  unbox(){
    this.boxShown=false
    if(this.box)this.box.visible=false
    this.w.player.root.visible=true;this.ui.scene()
  }
  panic(){
    if(this.profile.who!==0||this.boxShown||this.panel!=='free'||this.collapse>0)return
    this.collapse=1.94;this.stress=1;this.keys.clear()
    this.sound.panic()
    this.ui.toast('意识正在离开身体……','heart')
    this.stamp('液态吉他手')
  }
  switchActor(n:number){
    if(this.boxShown)this.unbox()
    this.path=[];this.requested=undefined
    if(this.area)this.area.change(n);else this.w.switchTo(n)
    this.profile.who=n;this.stress=0;this.collapse=0
    this.near=this.nearest()
    this.ui.scene();this.ui.toast(names[n]+'　·　换人','swap')
    this.sound.click();this.save()
  }
  weather(auto=false,pick?:Mode){
    const w=this.w
    this.autoMode=auto
    this.startMode=undefined
    this.profile.mode=auto?undefined:pick??modes[(modes.indexOf(w.mode)+1)%4]
    const mode=this.profile.mode??atlas[w.id].mode
    if(mode!==w.mode)this.screen.lens.hold(this.t,.713)
    if(this.area)this.area.weather(mode);else w.atmosphere(mode)
    this.sound.set(w);this.ui.scene()
    if(this.panel!=='settings')this.ui.toast((auto?'随场景变化　':'锁定时段　')+modesText[w.mode],'sun')
    this.save()
  }
  async startGig(){
    if(!this.w.band||this.gig?.ready)return
    if(this.boxShown)this.unbox()
    if(this.w.player.seated)this.w.stand()
    this.collapse=0
    this.area?.bandmates?.performance(true)
    this.gig=new Gig(this.w,this.sound)
    this.open('concert')
    await this.gig.start()
  }
  stopGig(finished:boolean){
    const g=this.gig
    if(!g)return
    g.finish()
    this.area?.bandmates?.performance(false)
    if(finished){
      this.profile.best=Math.max(this.profile.best,g.percent)
      this.stamp(g.song.stamp);this.open('score');this.save()
    }else{this.open('free');this.gig=undefined}
  }
  /** Input and billboards use the same frame-relative bearing. It is
   * transformed exactly once with the camera on every boundary. */
  keyboardAngle(){
    const angle=this.screen.movementAngle()
    // A slight cinematic skew on board must not turn a held left/right
    // key into walking into the seats or off at an open platform door.
    // Keep manual orbits screen-relative.
    return this.w.id==='train'&&Math.abs(Math.sin(angle))<.254?Math.round(angle/Math.PI)*Math.PI:angle
  }
  destination?:Target
  cancelNavigation(){
    // A normal scene click sets targetWorld. Preserve it if the player
    // chooses to drop the itinerary while already exploring independently.
    if(this.destination&&!this.targetWorld)this.path=[]
    this.setDestination()
  }
  setDestination(dest?:Target,trace?:Trace){
    this.destination=dest
    this.guide.set(dest,trace)
    if(!dest)return
    this.path=[];this.requested=undefined;this.targetWorld=undefined
  }
  private controllerKey=0
  private controllerStick:V2=[0,0]
  private controllerRun=false
  private pollController(dt:number){
    const p=navigator.getGamepads?.()?.find(q=>q?.connected&&q.mapping==='standard')
    let keys=0
    if(p)for(let i=0;i<Math.min(p.buttons.length,17);i++)if(p.buttons[i]?.pressed)keys|=1<<i
    const pressed=keys&~this.controllerKey
    this.controllerKey=keys
    this.controllerStick[0]=this.controllerStick[1]=0
    this.controllerRun=false
    if(!p||this.busy||document.activeElement?.tagName==='INPUT')return
    const hit=(n:number)=>!!(pressed&(1<<n))
    const down=(n:number)=>+!!(keys&(1<<n))
    if(pressed)this.sound.wake()
    // Pages listen to keys, so the pad presses the matching ones.
    if(pressed&&this.panel!=='free'&&this.panel!=='talk'&&this.panel!=='photo'){
      const code=hit(0)?'Enter':hit(1)||hit(9)?'Escape':hit(12)?'ArrowUp':hit(13)?'ArrowDown':hit(14)?'ArrowLeft':hit(15)?'ArrowRight':''
      if(code&&this.ui.key(new KeyboardEvent('keydown',{code})))return
    }
    if(hit(1)||hit(9)){this.command('esc');return}
    if(this.panel==='tickets'){
      if(hit(0))this.command('depart')
      else if(hit(12)||hit(14))this.traffic?.shift(-1)
      else if(hit(13)||hit(15))this.traffic?.shift(1)
      return
    }
    if(hit(3)||hit(8)){if(this.panel==='free'||this.panel==='map')this.command('map');return}
    if(this.panel==='map'){
      if(hit(0))this.confirmMap()
      else if(hit(12)||hit(13)||hit(14)||hit(15))this.mapShift(down(15)-down(14),down(13)-down(12))
      return
    }
    if(this.panel==='concert'){if(hit(0))this.gig?.tap(1);if(hit(2))this.gig?.tap(0);return}
    if(hit(0)){if(this.panel==='free'||this.panel==='talk')this.action();else if(this.panel==='score')this.free()}
    if(this.panel!=='free')return
    const dead=(n:number)=>Math.abs(n)>.185?Math.sign(n)*(Math.abs(n)-.185)/.815:0
    const x=dead(p.axes[0]??0),z=dead(p.axes[1]??0)
    this.controllerStick[0]=x||down(15)-down(14)
    this.controllerStick[1]=z||down(13)-down(12)
    this.controllerRun=!!(down(2)||down(7))
    const left=dead(p.axes[2]??0),up=dead(p.axes[3]??0)
    if(left||up)this.screen.turn(this.w,left*dt*91,up*dt*31)
    if(hit(11))this.screen.recenter()
    if(hit(10))this.command('compose')
    this.screen.zoom=clamp(this.screen.zoom*Math.exp((down(5)-down(4))*.724*dt),.68,1.78)
  }
  private confirmMap(){
    const ui=this.ui as HUD&{mapConfirm?:()=>void}
    if(ui.mapConfirm)ui.mapConfirm()
    else this.setDestination({id:this.selected})
  }
  private roamZoom=1
  /** Where a page goes back to: the menu, if it was opened from there. */
  private back:Panel='free'
  free(){
    if(this.panel==='concert')return this.stopGig(false)
    if(this.panel==='photo'){
      const posed=!!this.w.endPhoto
      if(posed)this.screen.lens.hold(this.t,.287)
      this.w.endPhoto?.()
      this.screen.photo=false
      this.screen.reset()
      this.screen.zoom=this.roamZoom
      if(posed)this.screen.track(this.w,0,this.t,true)
      if(this.photoStamp){
        this.ui.toast('拾到回忆　'+this.photoStamp,'star')
        this.photoStamp=undefined
      }
    }
    this.page=undefined
    this.gig=undefined
    this.open('free')
  }
  openMap(id=this.w.id){
    this.selected=id;this.selectedGroup=route.findIndex(r=>r.includes(id));this.open('map')
  }
  mapShift(dx:number,dz:number){this.ui.mapShift(dx,dz)}
  photo(){
    if(this.panel==='photo')return this.free()
    this.roamZoom=this.screen.zoom
    this.screen.photo=true;this.open('photo')
    // A posed photograph exchanges both the blocking and the lens. A
    // distance-limited walking zoom can take seconds to reach the group
    // or return to the street, even when the two bearings happen to match.
    if(this.w.endPhoto){
      this.screen.lens.hold(this.t,.287)
      this.screen.reset()
      this.screen.track(this.w,0,this.t,true)
    }
  }
  photograph(){
    this.screen.lens.resume()
    this.screen.draw(this.w,this.t)
    this.ui.photographed()
    const a=document.createElement('a')
    const id=this.w.id
    this.screen.canvas.toBlob(blob=>{
      if(!blob)return
      const url=URL.createObjectURL(blob)
      a.download='残響-'+id+'-'+Date.now()+'.png'
      a.href=url;a.click()
      setTimeout(()=>URL.revokeObjectURL(url),1500)
      this.ui.toast('已保存无界面照片','cam')
    })
    this.sound.shutter()
  }
  command(cmd:string){
    if(this.busy||!this.ready)return
    this.sound.wake()
    const p=this.panel
    if(cmd==='mute'){
      this.profile.muted=!this.profile.muted
      this.sound.volume(!this.profile.muted);this.ui.scene()
      this.save();return
    }
    if(p==='title')return
    if(cmd==='close'||cmd==='esc'){
      if(p==='free'){
        if(this.boxShown)this.unbox();else this.open('pause')
      }else if(this.back==='pause'){this.back='free';this.open('pause')}
      else this.free()
      return
    }
    if(cmd==='title'){this.title();return}
    if(cmd==='settings'){p==='settings'?this.free():this.open('settings');return}
    if(p==='tickets'){
      const trip=this.traffic
      if(trip&&cmd==='depart')trip.depart(trip.options[trip.cursor])
      else if(cmd.startsWith('depart/'))trip?.depart(cmd.slice(7))
      return
    }
    if(cmd==='pickStation'&&p==='free'){this.traffic?.shorten();return}
    if(cmd==='pause'){this.open('pause');return}
    if(cmd==='compose'&&p==='free'){
      const on=this.screen.compose(this.w)
      if(this.ui.visible)this.ui.toast(on?(this.ui.touch?'再点一次构图可回正':'地点构图　·　Q 回到漫游视角'):'回到漫游视角','cam')
      return
    }
    if(cmd==='photo'){this.photo();return}
    if(cmd==='capture'){this.photograph();return}
    if(cmd==='resetLens'){this.screen.recenter();this.screen.reset();return}
    if(cmd==='hideUI'){this.ui.cleanPhoto();return}
    if(cmd==='auto'){this.weather(true);return}
    if(cmd==='time'){this.weather();return}
    if(cmd.startsWith('time/')){this.weather(false,cmd.slice(5) as Mode);return}
    if(cmd==='map'){p==='map'?this.free():this.openMap();return}
    if(cmd==='journal'){p==='journal'?this.free():this.open('journal');return}
    if(cmd==='go'){if(p==='map')this.ui.mapTravel();return}
    if(cmd==='next'){this.action();return}
    if(cmd==='again'){this.startGig();return}
    if(cmd==='hit0'||cmd==='hit1'){this.gig?.tap(Number(cmd.slice(-1)));return}
    if(cmd==='box'){this.boxShown?this.unbox():this.hide();return}
    if(cmd==='switch'){this.switchActor((this.profile.who+1)%4);return}
    if(cmd==='castStyle'){
      const art=this.assets.originals
      this.profile.originalArt=art.enabled=!art.enabled
      this.save()
      this.ui.scene()
      if(p==='free')this.ui.toast(art.enabled?'角色素材 · 原图':'角色素材 · 48 × 48')
      return
    }
    if(cmd==='framing'||cmd.startsWith('framing/')){
      const s=this.screen,list=['guided','auto','fixed'] as const
      const mode=s.framing.mode=list.find(m=>cmd.endsWith('/'+m))??list[(list.indexOf(s.framing.mode)+1)%3]
      this.profile.autoFraming=mode==='guided'?undefined:mode==='auto'
      s.framing.reset(this.w);s.recenter()
      this.save();return
    }
    if(cmd==='effects'){
      this.profile.effects=this.screen.lens.effects=!this.screen.lens.effects
      this.save();return
    }
    if(cmd==='quality'||cmd.startsWith('quality/')){
      const q=cmd==='quality'?(this.quality+1)%3:clamp(Math.floor(Number(cmd.slice(8))||0),0,2)
      if(q===this.quality)return
      this.quality=this.profile.quality=q;this.save()
      this.screen.quality=q
      this.screen.lens.setQuality(q)
      this.screen.resize()
      const a=this.w.player
      this.keep=p
      this.enter(this.w.id,undefined,[a.x,a.z])
      return
    }
    if(cmd==='fullscreen'){
      if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
      else document.documentElement.requestFullscreen().catch(()=>this.ui.toast('浏览器没有允许全屏。','pin'))
    }
  }
  inputs(){
    const key=(e:KeyboardEvent)=>{
      if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||e.isComposing)return
      if(!this.ready||this.busy||e.ctrlKey||e.metaKey||e.altKey)return
      const k=e.key.toLowerCase(),code=e.code
      if(['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space','Tab','Enter','Escape'].includes(code))e.preventDefault()
      if(this.ui.key(e)){this.sound.wake();return}
      if(e.repeat)return
      this.sound.wake()
      this.keys.add(code)
      const p=this.panel
      if(code==='KeyV'){this.command('mute');return}
      if(code==='KeyL'){this.command('fullscreen');return}
      if(p==='title')return
      if(code==='Escape'){this.command('esc');return}
      if(code==='KeyU'&&(p==='free'||p==='photo'||p==='pause'||p==='settings')){this.command('castStyle');return}
      if(p==='tickets'){
        if(['KeyW','ArrowUp','KeyA','ArrowLeft'].includes(code))this.traffic?.shift(-1)
        if(['KeyS','ArrowDown','KeyD','ArrowRight','Tab'].includes(code))this.traffic?.shift(e.shiftKey?-1:1)
        if(['Space','KeyE','Enter'].includes(code))this.command('depart')
        const trip=this.traffic
        if(trip&&/^Digit[1-4]$/.test(code))trip.depart(trip.options[Number(code[5])-1])
        return
      }
      if(p==='concert'){
        if(code==='KeyF'||code==='ArrowLeft')this.gig?.tap(0)
        if(code==='KeyJ'||code==='ArrowRight')this.gig?.tap(1)
        return
      }
      const use=['Space','KeyE','Enter'].includes(code)
      if(p==='score'){if(use)this.free();return}
      if(p==='talk'){if(use)this.advance();return}
      if(p==='photo'){
        if(code==='KeyP')this.free()
        if(code==='KeyH')this.ui.cleanPhoto()
        if(code==='KeyT')this.weather()
        if(code==='KeyR'){this.screen.recenter();this.screen.reset()}
        if(use)this.photograph()
        return
      }
      if(code==='KeyM'||code==='Tab'){this.command('map');return}
      if(code==='KeyN'){this.command('journal');return}
      if(p==='map'){
        if(use){this.confirmMap();return}
        if(['ArrowRight','KeyD'].includes(code))this.mapShift(1,0)
        if(['ArrowLeft','KeyA'].includes(code))this.mapShift(-1,0)
        if(['ArrowDown','KeyS'].includes(code))this.mapShift(0,1)
        if(['ArrowUp','KeyW'].includes(code))this.mapShift(0,-1)
        return
      }
      if(p!=='free')return
      if(code==='Space'&&this.traffic?.shorten())return
      if(use)this.action()
      if(k>='1'&&k<='4')this.switchActor(+k-1)
      if(code==='KeyI')this.ui.toggleMap()
      if(code==='KeyJ'&&this.destination)this.guide.follow()
      if(code==='KeyQ')this.screen.recenter()
      if(code==='KeyF')this.command('compose')
      if(code==='KeyC')this.command('switch')
      if(code==='KeyT')this.weather()
      if(code==='KeyB')this.command('box')
      if(code==='KeyG')this.panic()
      if(code==='KeyP')this.photo()
      if(code==='KeyR'&&this.w.band)this.startGig()
      if(code==='KeyH')this.ui.hideHud()
    }
    addEventListener('keydown',key)
    // A key may be released and pressed again between animation frames.
    // End its transported movement basis at the input boundary itself.
    addEventListener('keyup',e=>{
      if(this.keys.delete(e.code)&&/^(?:Key[WASD]|Arrow(?:Left|Right|Up|Down))$/.test(e.code))this.screen.controls(0,0)
    })
    addEventListener('blur',()=>{this.keys.clear();this.stick=[0,0];this.screen.controls(0,0)})
    document.addEventListener('visibilitychange',()=>{
      this.last=performance.now()
      this.sound.pause(document.hidden)
    })
    const canvas=this.screen.canvas
    let down:V2|undefined,last:V2=[0,0],drag=false,orbitStreet=false
    canvas.addEventListener('contextmenu',e=>e.preventDefault())
    canvas.addEventListener('pointerdown',e=>{
      if(!this.ready||this.busy)return
      this.sound.wake()
      orbitStreet=e.button===2&&this.panel==='free'
      if(e.button===1&&this.panel==='free'){this.screen.recenter();return}
      canvas.setPointerCapture(e.pointerId)
      down=last=[e.clientX,e.clientY];drag=false
    })
    canvas.addEventListener('pointermove',e=>{
      if(!down)return
      if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>7)drag=true
      if(orbitStreet&&this.panel==='free')this.screen.turn(this.w,(last[0]-e.clientX)*.272,(last[1]-e.clientY)*.116)
      if(this.panel==='photo'){
        const s=this.screen
        if(this.w.city&&!this.w.endPhoto)s.turn(this.w,(last[0]-e.clientX)*.243,(last[1]-e.clientY)*.106)
        else s.orbit=clamp(s.orbit-(e.clientX-last[0])*.12,-22,22)
        if(!this.w.city||this.w.endPhoto)s.elevation=clamp(s.elevation-(e.clientY-last[1])*.074,-12,18)
      }
      if(this.panel==='free'&&drag&&e.pointerType==='touch'){
        let x=e.clientX-down[0],y=e.clientY-down[1],len=Math.max(37,Math.hypot(x,y))
        this.stick=[x/len,y/len];this.ui.joy(down,this.stick)
      }
      last=[e.clientX,e.clientY]
    })
    const end=()=>{if(this.stick[0]||this.stick[1])this.screen.controls(0,0);this.stick=[0,0];down=undefined;this.ui.joy()}
    canvas.addEventListener('pointercancel',end)
    canvas.addEventListener('pointerup',e=>{
      if(down&&!drag&&this.panel==='photo')this.ui.restorePhotoControls()
      if(down&&!drag&&orbitStreet&&this.panel==='free')this.screen.recenter()
      if(down&&!drag&&!orbitStreet&&this.panel==='free'&&e.button===0)this.point(e.clientX,e.clientY)
      end()
    })
    canvas.addEventListener('wheel',e=>{
      if(this.panel!=='photo'&&this.panel!=='free')return
      e.preventDefault()
      this.screen.zoom=clamp(this.screen.zoom*Math.exp(-e.deltaY*.0011),this.panel==='photo'?.54:.68,this.panel==='photo'?2.5:1.78)
    },{passive:false})
  }
  /** A marker selects its precise opening, including the two classroom doors.
   * Walk to the far sill with normal collision, push and camera transfer. */
  walkThrough(e:End){
    const w=this.w
    if(this.panel!=='free'||this.busy||!this.area||e.world!==w||!w.exits.includes(e))return
    const cell=e.mate.world
    const [tx,tz]=e.mate.at(.64)
    const path=this.area.planTo(cell,tx,tz,.1,e)
    if(!path.length)return
    if(w.player.seated)w.stand()
    this.sound.wake()
    this.requested=undefined
    this.targetWorld=cell
    this.path=path
    const [x,z]=path[path.length-1]
    const [u,v]=e.into(x,z)
    this.ui.ping(cell,u,v)
  }
  point(x:number,y:number){
    const w=this.w,s=this.screen,a=w.player
    if(this.boxShown){this.unbox();return}
    const ray=new T.Raycaster()
    const pointer=new T.Vector2(x*2/innerWidth-1,1-y*2/innerHeight)
    const results:{world:World,spot?:Hot,x:number,z:number,score:number}[]=[]
    for(const cell of [w,...w.neighbours]){
      if(cell.visibleMix<.9||cell.panel)continue
      // The camera can see the backs of rooms which cannot be reached
      // directly, and several storeys may share the same ground plan.
      if(cell!==w&&!(w.city&&cell.city===w.city)&&
        !w.exits.some(e=>e.mate.world===cell&&e.passage.passable))continue
      const cam=s.cameraFor(w,cell)
      ray.setFromCamera(pointer,cam)
      const v=new T.Vector3()
      const floor=new T.Plane(new T.Vector3(0,1,0),0)
      const revealed=s.markerExposure(cell)>=.1
      for(const spot of cell.spots){
        if(!revealed&&spot.id!=='gate/porch')continue
        if(spot.r<=0||spot.suppressed||spot.id.startsWith('gate/')&&cell!==w)continue
        v.set(spot.x,cell.spotHeight(spot),spot.z).project(cam)
        if(v.z>1||v.z< -1)continue
        const d=Math.hypot((v.x-pointer.x)*innerWidth,(v.y-pointer.y)*innerHeight)*.5
        if(d<clamp(innerHeight*.057,28,73))results.push({world:cell,spot,x:spot.x,z:spot.z,score:d-92+(cell===w?0:5)})
      }
      if(w.city&&cell!==w&&cell.city===w.city)continue
      let best=Infinity,valid=false,tx=0,tz=0
      let h=a.ground+w.frame.y-cell.frame.y
      for(let i=0;i<7;i++){
        floor.constant=-h
        if(!ray.ray.intersectPlane(floor,v))break
        const ground=cell.terrain(v.x,v.z)
        const error=Math.abs(h-ground)
        if(error<best&&(cell===w||cell.inside(v.x,v.z))){
          best=error;valid=true;tx=v.x;tz=v.z
        }
        if(error<.018)break
        h=ground
      }
      if(valid&&(cell===w||cell.inside(tx,tz))){
        const distance=cam.position.distanceTo(v.set(tx,cell.terrain(tx,tz),tz))
        const cost=distance+(cell.inside(tx,tz)?0:80)
        results.push({world:cell,x:tx,z:tz,score:cost})
      }
    }
    const hit=results.sort((a,b)=>a.score-b.score)[0]
    if(!hit)return
    const spot=this.requested=hit.spot
    const cell=this.targetWorld=hit.world
    if(spot&&cell===w&&Math.hypot(a.x-spot.x,a.z-spot.z)<=spot.r){
      this.action(spot);this.requested=undefined;return
    }
    if(a.seated)w.stand()
    const stop=spot?spot.r*.72:.1
    this.path=this.area?this.area.planTo(cell,hit.x,hit.z,stop):pathTo(w,hit.x,hit.z,stop)
    if(this.path.length){
      const [px,pz]=this.path.at(-1)!
      const [u,v]=w.frame.into(cell.frame,px,pz)
      this.ui.ping(cell,u,v)
    }else this.requested=undefined
  }
  walk(dt:number){
    const w=this.w,a=w.player,wasMoving=a.moving
    a.walk(0)
    const held=(...cs:string[])=>+cs.some(k=>this.keys.has(k))
    let x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+this.stick[0]+(this.controllerStick?.[0]??0)
    let z=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')+this.stick[1]+(this.controllerStick?.[1]??0)
    const s=this.screen
    if(this.panel==='free'&&!this.busy){
      const analog=this.stick[0]||this.stick[1]||this.controllerStick?.[0]||this.controllerStick?.[1]
      s.controls(x,z,analog?undefined:w)
      const turn=held('KeyX')-held('KeyZ')
      if(turn)s.turn(w,turn*88*dt,0)
      const zoom=held('Equal','NumpadAdd')-held('Minus','NumpadSubtract')
      if(zoom)s.zoom=clamp(s.zoom*Math.exp(zoom*dt*.72),.68,1.78)
    }
    if(this.panel==='photo'){
      const scale=dt*3.8/s.zoom
      s.pan.x=clamp(s.pan.x+x*scale,-4.5,4.5)
      s.pan.z=clamp(s.pan.z+z*scale,-3.5,3.5)
      s.pan.y=clamp(s.pan.y+(held('KeyI')-held('KeyK'))*scale,-1.5,2)
      s.zoom=clamp(s.zoom+dt*(held('Equal','KeyZ')-held('Minus','KeyX')),.54,2.5)
      s.focusShift=clamp(s.focusShift+(held('BracketRight')-held('BracketLeft'))*dt*3,-5,5)
      return
    }
    if(this.panel!=='free'||this.busy||this.collapse>0)return
    if(w.lift){this.near=undefined;return}
    const pad=Math.abs(x)+Math.abs(z)>.05
    const basis=this.keyboardAngle()
    const cs=Math.cos(basis),sn=Math.sin(basis)
    let vx=x*cs+z*sn,vz=z*cs-x*sn
    let step=(held('ShiftLeft','ShiftRight')||this.controllerRun?4.17:2.42)*dt
    if(Math.abs(x)+Math.abs(z)>.05){this.path=[];this.requested=undefined}
    else if(this.path.length){
      const dest=this.path[0]
      vx=dest[0]-a.x;vz=dest[1]-a.z
      const d=Math.hypot(vx,vz)
      step=Math.min(step,d)
      if(d<=(w.city?Math.max(step,.0003):.041))this.path.shift()
    }
    let passiveLen=0
    const belts=w.city?.plan.conveyors
    if(belts&&this.area){
      const riding=carrierAt(belts,...w.frame.global(a.x,a.z))
      if(riding){
        const X=riding.u*w.frame.c-riding.v*w.frame.s,Z=riding.u*w.frame.s+riding.v*w.frame.c
        const len=Math.hypot(vx,vz)
        if(len>.00001){
          const along=vx*X+vz*Z
          if(along<0){vx-=along*X;vz-=along*Z}
          const ratio=Math.hypot(vx,vz)/len
          step*=ratio
        }else{
          a.face(X*Math.cos(s.yaw)-Z*Math.sin(s.yaw),X*Math.sin(s.yaw)+Z*Math.cos(s.yaw))
        }
        // Conveyance is independent of the footstep cycle. A stationary
        // passenger rides the ribbed tread without taking phantom steps.
        const displacement=dt*.607
        passiveLen=this.area.move(X*displacement,Z*displacement,true)
        if(!pad&&this.path.length&&vx*X+vz*Z>0)step=Math.max(0,step-displacement)
      }
    }
    const len=Math.hypot(vx,vz)
    if(len>(w.city?.0001:.01)&&step>0){
      if(this.boxShown)this.unbox()
      if(a.seated)w.stand()
      const cFace=Math.cos(s.yaw),sFace=Math.sin(s.yaw)
      const fx=vx*cFace-vz*sFace,fz=vx*sFace+vz*cFace
      const nextDir=(Math.round(Math.atan2(fx,fz)*4/Math.PI)+8)%8
      if(nextDir!==this.facing){this.facing=nextDir;this.faceSince=this.t}
      const turn=Math.abs(nextDir-a.dir)
      if(!wasMoving||turn>=2&&turn<=6||this.t-this.faceSince>=.037)a.face(fx,fz)
      const start:[number,number]=[a.x,a.z]
      const pieces=Math.max(1,Math.ceil(step/.05))
      let travelled=0
      for(let i=0;i<pieces;i++){
        const sub=step/(len*pieces)
        if(this.area){
          const b=this.w.frame,angle=w.frame.angle-b.angle
          const c=Math.cos(angle),s=Math.sin(angle)
          travelled+=this.area.move((vx*c+vz*s)*sub,(-vx*s+vz*c)*sub)
        }else w.move(a,vx*sub,vz*sub)
      }
      if(!this.area)travelled=Math.hypot(a.x-start[0],a.z-start[1])
      if(travelled+passiveLen<.0001&&!this.w.waitingForTrain&&!this.w.exits.some(e=>e.passage.pressed)){
        this.path=[];this.requested=undefined
      }
      this.stepMeter+=travelled
      const run=!!held('ShiftLeft','ShiftRight')||this.controllerRun
      const stride=run?.963:.784
      if(this.stepMeter>=stride){
        this.sound.step(contactAt(this.w,s.yaw,run))
        this.stepMeter-=stride
      }
    }
    const q=this.requested
    if(q&&this.targetWorld?.city&&this.w.city&&this.targetWorld!==this.w){
      const [u,v]=this.w.frame.into(this.targetWorld.frame,this.w.player.x,this.w.player.z)
      if(Math.hypot(q.x-u,q.z-v)<=q.r*.94)this.area?.setFocus(this.targetWorld)
    }
    if(q&&(!this.targetWorld||this.targetWorld===this.w)&&Math.hypot(q.x-this.w.player.x,q.z-this.w.player.z)<=q.r*.94){this.requested=undefined;this.path=[];this.action(q)}
    this.near=this.nearest()
    this.stress=Math.max(0,this.stress-dt*.022)
    if(this.stress>.95)this.panic()
  }
  tick=()=>{
    requestAnimationFrame(this.tick)
    if(this.paused||document.hidden)return
    const now=performance.now(),elapsed=now-this.last,dt=clamp(elapsed*.001,.0001,.05)
    this.last=now
    this.pollController(dt)
    // Behind a page that fills the picture the street stands still.
    if(this.panel==='map'||this.panel==='journal'){this.ui.frame(dt);return}
    this.t+=dt
    this.assets.originals.tick(this.t)
    if(this.t-this.fadeAt>.35&&!this.busy&&elapsed>0){
      this.frames.push(elapsed)
      if(this.frames.length>360)this.frames.shift()
    }
    this.walk(dt)
    this.traffic?.update(dt)
    this.stream.tick()
    const w=this.w
    if(this.panel==='concert'&&this.gig?.step())this.stopGig(true)
    if(this.collapse>0){
      this.collapse=Math.max(0,this.collapse-dt)
      if(this.collapse===0)this.stress=0
    }
    const panic=Math.sin(this.collapse/1.94*Math.PI)
    const beat=w.show&&this.gig?this.gig.clock:this.t*w.tempo/60
    const s=this.screen
    if(this.panel==='free'&&!this.busy)s.prepare(w,this.t)
    else s.controls(0,0)
    if(this.area)this.area.update(dt,this.t,beat,s,panic,this.panel==='free')
    else w.update(dt,this.t,beat,s.yaw,s.pitch,panic)
    s.track(w,dt,this.t)
    this.area?.cells.forEach(c=>s.learn(c))
    this.guide.update()
    this.ui.before(dt)
    s.draw(w,this.t,panic)
    this.ui.frame()
    s.hoard()
    this.stepOver()
  }
}
