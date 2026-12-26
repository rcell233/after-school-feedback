import type {World} from './world'
import {clamp,rng} from '../engine/math.ts'
import {stepAcousticsFor} from './stepAcoustics.ts'

export type Surface='stone'|'wood'|'tatami'|'sand'
type Ground='asphalt'|'tile'|'wood'|'mat'|'sand'|'grass'|'carpet'
export interface Contact {
  surface:Surface
  ground:Ground
  gain:number
  rate:number
  tone:number
  run:boolean
  pan:number
  reflections:{pan:number,delay:number,gain:number}[]
}

// Keep impact and scuff distinct. These multipliers act on the room's
// acoustic profile, not the music volume or the ambience mix.
const feet:Record<Ground,[Surface,number,number,number]>={
  asphalt:['stone',.634,.948,1.079],tile:['stone',.663,1,1.535],
  wood:['wood',.694,.97,1.55],mat:['tatami',.586,.963,1.196],
  carpet:['tatami',.617,.94,1.37],sand:['sand',.694,.91,1.62],
  grass:['sand',.593,.921,1.5]
}
function groundAt(w:World):Ground{
  const {x,z}=w.player
  if(w.city){
    // Compare in the street survey coordinates even at a rotated seam.
    const tile=w.city.footing(...w.frame.global(x,z))
    switch(tile){
      case 'wood':case 'shop':return 'wood'
      case 'bridge':return w.city.sites.has('canal')?'wood':'tile'
      case 'sand':case 'gravel':return 'sand'
      case 'park':case 'garden':case 'planted':return 'grass'
      case 'national':case 'zebra':case 'street':case 'boulevard':return 'asphalt'
      default:return 'tile'
    }
  }
  switch(w.id){
    case 'room':case 'closet':return 'mat'
    case 'genkan':return z> -3.789?'tile':'wood'
    case 'living':case 'upperhall':case 'upstairs':case 'stage':case 'hall':
    case 'school':case 'festival':case 'guitars':case 'guitars2':case 'kurosawa':
    case 'lachic':case 'kaomise':case 'backstage':return 'wood'
    case 'bar':case 'studio':case 'clinic':return 'carpet'
    case 'foyer':return z<1.4?'tile':'wood'
    default:return 'tile'
  }
}

/** Warm the same surface the first walking contact will actually use. */
export function surfaceAt(w:World):Surface{
  return feet[groundAt(w)][0]
}

/** Only nearby walls of an enclosed room return a step. Neither the
 * navigation mesh nor the furniture marks a reflecting wall outdoors. */
export function contactAt(w:World,yaw:number,run:boolean):Contact{
  const ground=groundAt(w),[surface,gain,rate,tone]=feet[ground]
  const {x,z,dir}=w.player
  const reflections:Contact['reflections']=[]
  const {wallGain}=stepAcousticsFor(w.id,w.mode==='rain')
  if(wallGain>0){
    const [left,right,back,front]=w.bounds
    const c=Math.cos(yaw),s=Math.sin(yaw)
    for(const side of [-1,1]){
      const dx=c*side*.958+s*.286,dz=-s*side*.958+c*.286
      const tx=dx===0?Infinity:((dx>0?right:left)-x)/dx
      const tz=dz===0?Infinity:((dz>0?front:back)-z)/dz
      const d=Math.min(tx,tz)
      if(d<0||d>=3||w.inside(x+dx*(d+.04),z+dz*(d+.04)))continue
      // Delay is the additional path beyond the direct foot-to-ear path.
      const delay=(Math.hypot(2*d,1.42)-1.42)/343
      reflections.push({pan:side*.48,delay,gain:wallGain*(1-d/3)})
    }
  }
  const pan=clamp(Math.sin(dir*Math.PI/4)*.055,-.06,.06)
  return {surface,ground,gain,rate,tone,run,pan,reflections}
}


// Render a short mono contact once per variant, then use normal Web Audio
// voices for position, occlusion, reflection and release. The body and
// the scuff come from independent noise bands, with individual grains at
// the two pressure peaks. Only the hard floors ring after impact.
const material:Record<Ground,[body:number,brush:number,grains:number,resonance:number]>={
  asphalt:[.214,.932,.43,0],tile:[.651,.506,.14,.147],wood:[.614,.426,.092,.198],
  mat:[.178,.934,.031,0],carpet:[.351,.51,.042,0],sand:[.37,.81,1.1,0],grass:[.39,.81,.77,0]
}
export function sole(c:BaseAudioContext,ground:Ground,index:number,wet:boolean){
  const rate=24000,buffer=c.createBuffer(1,Math.round(.262*rate),rate),dst=buffer.getChannelData(0)
  const rand=rng(721+index*317+(wet?84:0))
  const [body,brush,grains,ring]=material[ground]
  const soft=ground==='mat'||ground==='carpet',road=ground==='asphalt'
  // A sock rolls onto a woven surface. Outdoors, the toe leaves a
  // short scrape after the quieter heel, with no regular second click.
  const toe=(soft?.057:.032)+(soft?.055:.039)*rand()
  const weight=(road?.27:.33)+.318*rand()
  const duration=(soft?1.51:road?1.14:1)*(.86+.26*rand())
  const step=(t:number,rise:number,decay:number)=>t>0?(1-Math.exp(-t/rise))*Math.exp(-t/decay):0
  const noise=()=>rand()+rand()-1
  // Scatter short deposits of grit along the sole. Water produces a
  // slightly wider fan behind the heel, dry pavement a shorter brush.
  const count=Math.floor((wet?130:51)*(1+grains))
  for(let j=0;j<count;j++){
    const t=rand()**2*.069+(rand()>.52?toe:.006),start=Math.round(t*rate)
    const a=(.05+rand()**3*.41)*(grains+(wet?.52:0))
    const size=18+rand()*84
    let prev=0
    for(let k=0;k<size;k++){
      const v=noise()
      dst[start+k]+=(v-prev*.25)*a*(1-k/size)**2
      prev=v
    }
  }
  const coeff=(hz:number)=>1-Math.exp(-Math.PI*2*hz/rate)
  const k0=coeff(soft?56:89),k1=coeff((soft?176:232)+rand()*62)
  const k2=coeff(soft?557:956),k3=coeff(wet?4926:soft?1612:3340)
  const pitch=166+rand()*49
  let sub=0,bass=0,mid=0,bright=0,energy=0,peak=0,res=0
  for(let i=0;i<dst.length;i++){
    const t=i/rate,r=noise()
    bright+=k3*(r-bright);mid+=k2*(bright-mid)
    bass+=k1*(mid-bass);sub+=k0*(bass-sub)
    const impact=step(t-.009,soft?.019:road?.012:.007,.028*duration)
      +weight*step(t-toe,.014,.033*duration)
    const glide=step(t-.002,soft?.027:.014,.029*duration)
      +(.51+.98*weight)*step(t-toe+.018,.023,.047*duration)
    const grain=(bright-mid)*.373+(mid-bass)*.438
    const hit=(bass-sub)*4.66+.374*(mid-bass)
    res+=2*Math.PI*pitch*(1-.152*Math.min(1,t/.039))/rate
    const voice=body*impact*hit+brush*glide*grain+ring*impact*Math.sin(res)*.54
    dst[i]=(voice+dst[i])*clamp((.261-t)/.048,0,1)
    peak=Math.max(peak,Math.abs(dst[i]));energy+=dst[i]*dst[i]
  }
  const level=Math.min(.417/peak,.064/Math.sqrt(energy/dst.length))
  for(let i=0;i<dst.length;i++)dst[i]*=level
  return buffer
}
