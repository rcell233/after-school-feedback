import type { World } from '../world/world'
import {Passing} from '../world/passing'
import {footSpace,stepsInto} from '../world/feet'
import {Stride} from '../world/stride'
import type { Actor } from '../world/actors'
import type { Place } from '../world/types'
import { isPlatform } from '../world/network'
import { TAU, hash, type V2 } from '../engine/math'
import type { Paint } from '../engine/art'

/** Indoor rooms, underground/covered station concourses, underpasses & covered skywalks. */
const SHELTERED=new Set<Place>([
  'stage','bar','backstage','studio','home','living','room','closet',
  'school','hall','festival','train','guitars','guitars2','kurosawa','escar',
  'genkan','upstairs','upperhall','foyer','flight','gallery','clinic','kaomise','lachic',

  'umeone','skywalk','ochagate'
])
const isOpenAir=(id:Place)=>!SHELTERED.has(id)&&!isPlatform(id)

type UmbrellaStyle={
  canopy:Paint,rim:string,rib:string,shaft:string,handle:string,vinyl?:boolean
}
const UMBRELLAS:UmbrellaStyle[]=[
  // Classic Tokyo konbini clear vinyl (biniiru-gasa)
  {canopy:{c:'d6ecff',blend:true,glow:.42,noShadow:true},rim:'eaf3fb',rib:'8c99ac',shaft:'7e8794',handle:'f0f3f7',vinyl:true},
  // Pastel sakura pink
  {canopy:{c:'f2a2bc',gloss:.24,noShadow:true},rim:'fff2f6',rib:'d8c8cf',shaft:'7f8690',handle:'dec19b'},
  // Classic commuter navy
  {canopy:{c:'2d4570',gloss:.26,noShadow:true},rim:'8ea3c4',rib:'556070',shaft:'474c58',handle:'543b2c'},
  // Warm mist clear vinyl
  {canopy:{c:'e8f3ff',blend:true,glow:.46,noShadow:true},rim:'e2ebf4',rib:'8492a6',shaft:'76808e',handle:'e0e4ec',vinyl:true},
  // Pastel seafoam mint
  {canopy:{c:'86cfc5',gloss:.24,noShadow:true},rim:'f4fbf9',rib:'c8d8d5',shaft:'7b868e',handle:'dcbf98'},
  // Sunny butter yellow
  {canopy:{c:'f2cc62',gloss:.24,noShadow:true},rim:'fff9e3',rib:'d8ccb0',shaft:'7e8590',handle:'c89a68'},
  // Soft pastel lavender
  {canopy:{c:'b29edb',gloss:.24,noShadow:true},rim:'f5f1ff',rib:'cec7dc',shaft:'7c8390',handle:'ebe4ef'},
  // Classic berry burgundy
  {canopy:{c:'a63a58',gloss:.26,noShadow:true},rim:'ebc8d2',rib:'6a515a',shaft:'4c4854',handle:'5c342e'}
]
const COMMUTER_UMBRELLAS=[0,2,3,2,0,7]
const DOME:V2[]=[[.014,.255],[.136,.234],[.274,.182],[.406,.102],[.495,0]]
const TEXEL=1.22/41

function attachRainUmbrella(w:World,a:Actor,who:number,seed:number){
  const idx=who===11?COMMUTER_UMBRELLAS[seed%COMMUTER_UMBRELLAS.length]:seed%UMBRELLAS.length
  const style=UMBRELLAS[idx]
  const side=(seed&1)?1:-1
  const s=a.scale
  const shaftPaint:Paint={c:style.shaft,gloss:.45,noShadow:true}
  const ribPaint:Paint={c:style.rib,gloss:.3,noShadow:true}
  const rimPaint:Paint={c:style.rim,gloss:.2,noShadow:true}
  const handlePaint:Paint={c:style.handle,gloss:.22,noShadow:true}

  const umb=w.moving(b=>{
    b.at(0,0,0,0,()=>{
      // Curved 8-panel Japanese umbrella canopy (rim at y=0, apex at y=0.255)
      b.lathe(0,0,0,DOME,style.canopy,8)
      // Ferrule tip & crisp ribs (visible silver-grey ribs inside clear vinyl)
      b.cyl(0,.288,0,.012,.072,shaftPaint,6,.004)
      for(let k=0;k<8;k++){
        const ang=k*TAU/8,nx=Math.sin(ang),nz=Math.cos(ang)
        const ang2=(k+1)*TAU/8
        if(style.vinyl){
          b.rod([0,.252,0],[nx*.270,.178,nz*.270],.008,ribPaint,4)
          b.rod([nx*.270,.178,nz*.270],[nx*.492,-.002,nz*.492],.008,ribPaint,4)
        }
        // Subtle octagonal rim piping
        b.rod([nx*.493,-.002,nz*.493],[Math.sin(ang2)*.493,-.002,Math.cos(ang2)*.493],.01,rimPaint,4)
      }
      // Crisp thin shaft angled slightly outward to pedestrian's hand beside body (zero face overlap)
      b.cyl(0,-.26,0,.014,.94,shaftPaint,6)
      // Cute curved J-hook handle held cleanly beside outer hand
      b.wire([[0,-.725,0],[0,-.785,0],[side*.028,-.824,0],[side*.072,-.806,0],[side*.082,-.764,0]],.018,handlePaint,8,5)
    },s)
  },a.root)
  umb.visible=false

  const baseZ=side*.195
  const baseX=-.135
  const update=()=>{
    const show=w.mode==='rain'&&w.look.rain>.01&&a.root.visible&&!a.indoor&&!a.seated
    umb.visible=show
    if(!show)return
    // Track pitch-compensated sprite crown height so canopy hugs cleanly above head with zero face clipping
    const cosP=Math.max(.5,Math.cos(w.streetPitch))
    const sy=TEXEL*a.scale*(1+.42*(1/cosP-1))
    const crownY=41*sy+.005
    const bob=a.moving?Math.abs(Math.sin(a.phase*TAU))*.022*a.scale:0
    const sway=a.moving?Math.sin(a.phase*TAU)*.032:0
    umb.position.set(side*.095*a.scale,crownY+.068*a.scale+bob,-.068*a.scale)
    umb.rotation.set(baseX,0,baseZ+sway)
  }
  update()
  w.frames.push(()=>update())
}

/** Repeating background choreography, with stops and facing at shop windows. */
export function passer(w:World,who:number,route:[number,number,number?,number?][],speed=1.07,scale=.961){
  let i=0
  const [x,z,delay=0,dir=0]=route[0]
  const a=w.actor(who,x,z,dir,scale)
  if(isOpenAir(w.id)){
    const seed=Math.abs(hash(`${w.id}:${who}:${x.toFixed(2)}:${z.toFixed(2)}`))
    attachRainUmbrella(w,a,who,seed)
  }
  let wait=delay
  const pass=new Passing(who%2?1:-1),gait=new Stride()
  const clear=(u:number,v:number)=>{
    if(w.exits.some(e=>e.distance(u,v)<.65)||!w.inside(u,v)||Math.abs(w.terrain(u,v)-a.ground)>.2)return false
    return !w.city||w.city.clear(...w.frame.global(a.x,a.z),...w.frame.global(u,v))
  }
  w.frames.push(dt=>{
    if(wait>0||route.length<2){
      wait=Math.max(0,wait-dt);a.walk(0);return
    }
    // The route clock is the walker's feet. A pause or a detour can
    // delay arrival. There is no invisible point racing ahead of them.
    const next=(i+1)%route.length
    const [tx,tz,pause,dir]=route[next]
    const d=Math.hypot(tx-a.x,tz-a.z)
    if(d<.021){
      i=next
      if(dir!==undefined)a.dir=dir
      wait=pause??0
      a.walk(0)
      return
    }
    const p=w.player,c=Math.cos(w.streetYaw),s=Math.sin(w.streetYaw)
    const same=Math.abs(a.ground-p.ground)<.47
    const [u,v]=same?pass.toward(a.x,a.z,tx,tz,p.x,p.z,clear):[tx,tz]
    const [dx,dz]=gait.step(dt,u-a.x,v-a.z,d,speed)
    const step=Math.hypot(dx,dz)
    if(step<dt*.055||same&&stepsInto(a.x,a.z,a.x+dx,a.z+dz,p.x,p.z,footSpace+.018)){
      a.walk(0);return
    }
    a.dir=gait.face(dt,a.dir,dx*c-dz*s,dx*s+dz*c)
    a.place(a.x+dx,a.z+dz);a.walk(step)
  })
  return a
}

/** Temporary group blocking for a photograph. Each actor keeps its identity.
 * This is also safe when a companion has been selected as the lead. */
type PortraitView=Pick<World['view'],'target'|'width'|'pitch'|'yaw'>&{fov?:number}
type Standing=[x:number,z:number,dir:number]

/** Keep the current lead on the original mark. Use only the companions
 * present in this location. Tight flashbacks use a separate cast. */
export function leadPortrait(w:World,lead:Standing,marks:Standing[],view:PortraitView,wide?:PortraitView){
  w.endPhoto?.()
  const cast=w.actors.filter(a=>a!==w.player&&a.who<4&&a.root.visible)
  const poses:Standing[]=[]
  poses[w.player.who]=lead
  const extras=cast.slice(marks.length)
  for(const a of extras)a.root.visible=false
  cast.slice(0,marks.length).forEach((a,i)=>poses[a.who]=marks[i])
  groupPortrait(w,poses,cast.length&&wide?wide:view)
  const end=w.endPhoto!
  w.endPhoto=()=>{
    end()
    for(const a of extras)a.root.visible=true
  }
}

export function groupPortrait(w:World,poses:[number,number,number?,('bench'|'mat'|'nap'|false)?,number?][],
    view:PortraitView,hide?:{visible:boolean}){
  w.endPhoto?.()
  const saved=w.actors.filter(a=>a.who<4&&poses[a.who]&&a.root.visible).map(a=>{
    const {x,z,dir,seated,lift,play,moving,resting,ground}=a,contact=a.contact.visible
    const [u,v,face=0,pose=false,height=0]=poses[a.who]
    a.walk(0);a.place(u,v);a.ground=w.terrain(u,v);a.dir=face;a.seated=pose;a.lift=height;a.play=false;a.resting=false
    a.contact.visible=height===0
    return ()=>{a.place(x,z);Object.assign(a,{dir,seated,lift,play,moving,resting,ground});a.contact.visible=contact}
  })
  const prev=w.view
  w.view={...prev,...view,followX:0,followZ:0,xMin:-100,xMax:100,zMin:-100,zMax:100}
  const shown=hide?.visible
  if(hide)hide.visible=false
  w.endPhoto=()=>{
    saved.forEach(reset=>reset())
    if(hide)hide.visible=shown!
    w.view=prev;w.endPhoto=undefined
  }
}
