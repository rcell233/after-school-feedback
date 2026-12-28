import type {World} from '../world/world'
import type {Place} from '../world/types'
import {districtFor} from '../world/layout'
import {railState,currentPart} from '../world/network'
import {rad} from './math'

/** Degrees in the district survey, never in the coordinate system of the
 * current streaming tile. Rooms that share a sight line share a setup.
 * The director decides when a new shot is safe. The view eases between
 * these stable headings on a clock, independent of walking speed. */
const compass={
  home:0, tatami:90, biwa:-84, seto:80, keikyu:90,
  shimo:0, theatre:0, counter:-11, artwork:0, izakaya:0, cafe:0,
  keio:0,
  matsu:0, school:0, entrance:76, underground:0, subway:-90,
  coast:5, ryugu:-84, lantern:170, seasideRail:0,
  ochano:-79, backstreet:-9, workshop:46, chuo:180
} as const
export type Setup=keyof typeof compass
const main:Record<string,Setup>={
  hakkei:'home',shimokita:'shimo',koenji:'matsu',enoshima:'coast',ochano:'ochano',
}
const fixed:Record<string,number>={
  // Face the guitar shops across Meidai-dori. Keep this same straight
  // sight line through the bridge gate, both shop doors and the platform.
  hakkei:0,shimokita:0,koenji:0,enoshima:0,ochano:-90,
}
const interior:Partial<Record<string,Setup>>={
  room:'tatami',upperhall:'tatami',closet:'tatami',genkan:'home',living:'home',upstairs:'tatami',
  kk50:'keikyu',platform:'keio',westmb:'keio',eastin:'keio',
  steps:'shimo',stage:'shimo',backstage:'shimo',studio:'shimo',
  kaomise:'izakaya',lachic:'cafe',lachicsteps:'cafe',
  guitars:'ochano',guitars2:'ochano',kurosawa:'ochano',
  jc03:'chuo',ochagate:'chuo',
  m03:'underground',umeone:'underground',
  oe16:'seasideRail',school:'school',foyer:'school',hall:'school',clinic:'school',
  flight:'school',festival:'school',fair:'school',gallery:'school',yard:'school',rooftop:'school'
}
function district(id:Place){return districtFor(id)?.name??''}
function defaultSetup(id:Place){return interior[id]??main[district(id)]??'home'}

/** Enter the smaller rectangle and leave through the larger one. A step
 * back from a shop, the name of a neighbour, a streaming change or a
 * collision with a door are never sufficient to trigger a reverse cut. */
function setup(w:World,last?:Setup):Setup{
  const p=w.player,id=w.id
  const [x,z]=w.frame.global(p.x,p.z)
  const area=(key:Setup,l:number,r:number,n:number,s:number,margin=1.45)=>{
    const e=last===key?margin:0
    return x>=l-e&&x<=r+e&&z>=n-e&&z<=s+e
  }
  if(id==='bar'){
    // The landing, route past the tables and the stage form one clear
    // axis. Only visitors walking up to the service counter face the bar.
    // The public aisle crosses z=1.02 even on the way *back*. Do not
    // count the foot of the stairs as a visit. Hold through conversation.
    const service=last==='counter'
      ?p.x>-2.395&&p.z<2.633
      :p.x>-1.901&&p.z<.522||p.x>.634&&p.z<1.768||!last&&p.x>-1.81&&p.z<1.181
    return service?'counter':'shimo'
  }
  if(id==='foyer'&&last==='entrance'&&p.x>-.192)return 'entrance'
  // Start the orbit as the doors close. Waiting for mid-height leaves
  // less than a second to swing past the ocean and the entire town.
  if(id==='candle')return (w.lift?w.lift==='up':p.ground>9.34)?'lantern':'coast'
  if(!w.city)return defaultSetup(id)
  switch(district(id)){
    case 'ochano':{
      // Establish the lane first. Its orientation is shared by the coffee
      // house, scores and repair shop. Commit to the shop only inside the
      // actual doorway. Keep this shot for a short step back onto the mat.
      for(const m of w.city.counters){
        if(!m.lot.interior)continue
        const [l,r,n,s]=m.lot.bounds
        if(x>l&&x<=r+(last==='workshop'?.91:-.484)&&z>n&&z<s)return 'workshop'
      }
      const lane=last==='workshop'||last==='backstreet'?1.69:0
      if(x< -26.18+lane&&z>3.16-lane&&z<41.52+lane||
         x>30.035-lane&&z>22.928-lane&&z<75.632+lane)return 'backstreet'
      return 'ochano'
    }
    case 'hakkei':
      if(area('biwa',-59.13,-39.53,-61.54,-46.03,1.94))return 'biwa'
      if(area('seto',-91.36,-74.25,-60.61,-49.236,1.744))return 'seto'
      // Use the same approach and exit boundaries at both street and
      // concourse level. The camera must already be across the rails
      // before the walker reaches the stair.
      if(court(w,'hakkei',last)?.key==='keikyu')return 'keikyu'
      return 'home'
    case 'shimokita':
      return 'shimo'
    case 'enoshima':
      // The first fare reader marks the change of axis. Looking down the
      // arcade at that point keeps the ticket windows out of the exit.
      if(area('ryugu',-9.24,12.224,-5.623,5.735,1.821))return 'ryugu'
      return 'coast'
    case 'koenji':
      // Seen along the festival path from the gate, not by passers-by
      // on the adjacent street. Perspective returns inside the vestibule.
      if(area('entrance',-49.57,-37.603,56.278,65.34,1.674))return 'entrance'
      // The rail alignment, crossings, LOOK arcade and Matsunoki all
      // share the street grid. Exiting either stair should reveal the
      // shopping gate straight ahead without turning across the zebra.
      return 'matsu'
    default:return defaultSetup(id)
  }
}

type Choice={key:Setup,bearing:number}
/** A railway is looked at from the side, on its platforms and in its halls:
 * the rails run across the picture and the train to board stands behind the
 * platform, doors towards the lens. The lines through Shimokitazawa, Koenji
 * and Enoshima already lie across the view of their towns. */
const across:Partial<Record<Place,Choice>>={
  kk50:{key:'keikyu',bearing:90},
  ochagate:{key:'chuo',bearing:180},jc03:{key:'chuo',bearing:180}
}
/** Fixed preserves one bearing over a district. Guided follows local
 * approaches. Auto also frames individual rooms and shop counters. */
export type FramingMode='guided'|'fixed'|'auto'
// From the fusuma to the bottom riser, the stair runs across the picture.
// Going down, keep this axis through all 17 steps. On the way back a toe
// on the first riser is still an ordinary turn in the lower hall.
function houseSetup(w:World,last?:Setup):Setup|undefined{
  if(w.id==='upstairs'){
    const height=w.terrain(w.player.x,w.player.z)
    return height>(last==='home'?.20:.01)?'tatami':'home'
  }
  if(w.id==='room'||w.id==='upperhall'||w.id==='closet')return 'tatami'
  if(w.id==='genkan'||w.id==='living'||w.id==='home')return 'home'
}
// Only spaces whose main subject is edge-on or whose street is hidden
// behind the foreground block get an alternate walking axis. The smaller
// survey court commits a visit. The larger one holds it into the exit,
// including both sides of the same glass door. Independent of streamed id.
type Bounds=readonly [left:number,right:number,north:number,south:number]
type Court=Choice&{enter:Bounds,hold:Bounds}
const courts:Partial<Record<string,readonly Court[]>>={
  hakkei:[
    // The Keikyu line runs north to south. The deck over it, both flights
    // and the whole station square share the view across the platforms,
    // with the station ahead. The hedge and the opening in the paving
    // mark the entry. The street of the florist keeps its own axis.
    {key:'keikyu',bearing:90,enter:[-128,-92.1,-36.3,-12.3],hold:[-129.4,-89,-38,-11]},
    // The pavement of Route 16 is east of x=-73.15. Turn only on the
    // approach beyond the base of the flight to the shrine.
    {key:'seto',bearing:90,enter:[-94.9,-75.47,-60.58,-48.2],hold:[-97.5,-73.58,-65.85,-45.85]}
  ],
  enoshima:[
    // Look back at the tiled arch from the ticket hall and forecourt.
    // The open river crossing gives the next turn room before the corner.
    {key:'ryugu',bearing:-90,enter:[-13.81,8.16,-9.42,11.47],hold:[-18.93,10.87,-10.64,14]}
  ],
  ochano:[
    // Look along the two parallel side streets. Keep the record shop,
    // repair shop and café with their lanes instead of turning again at
    // each counter. Meidai-dori and both guitar stores retain -90.
    {key:'backstreet',bearing:0,enter:[-44.01,-28.253,4.8,71.71],hold:[-48.18,-25.12,2.56,73.74]},
    {key:'backstreet',bearing:0,enter:[25.09,40.72,28.32,71.98],hold:[24.02,44.81,26.11,74.09]}
  ]
}
function court(w:World,name:string,last?:Setup){
  const choices=courts[name]
  if(!choices||!w.city)return
  const [x,z]=w.frame.global(w.player.x,w.player.z)
  for(const slot of choices){
    const [l,r,n,s]=last===slot.key?slot.hold:slot.enter
    if(x>=l&&x<=r&&z>=n&&z<=s)return {key:slot.key,bearing:slot.bearing}
  }
}
function choice(w:World,mode:FramingMode,last?:Setup):Choice{
  const automatic=mode==='auto'
  const house=mode!=='fixed'&&!w.city&&houseSetup(w,last)
  if(house)return {key:house,bearing:compass[house]}
  const q=w.id==='train'?railState(w):undefined
  if(q){
    const ref=q.arrival||currentPart(q.leg,q.progress).index===q.leg.sections.length-1?q.leg.to:q.at
    const key=defaultSetup(ref),d=districtFor(ref)
    const target=automatic?compass[key]:(mode==='guided'?across[ref]?.bearing:undefined)??fixed[d?.name??'']??-9
    return {key,bearing:target-(d?.frames[ref]?.yaw??0)+w.frame.yaw}
  }
  const name=district(w.id)
  if(mode==='guided'){
    const shot=across[w.id]??court(w,name,last)
    if(shot)return shot
  }
  const key=automatic?setup(w,last):main[name]??'home'
  return {key,bearing:automatic?compass[key]:fixed[name]??-9}
}

export class Framing {
  mode:FramingMode='guided'
  get automatic(){return this.mode==='auto'}
  key?:Setup
  private desired?:Choice
  private pending?:string
  private since=0
  private lastEdit=-Infinity
  revision=0
  reset(w:World){
    this.pending=undefined;this.lastEdit=-Infinity
    this.desired=choice(w,this.mode)
    this.key=this.desired.key
  }
  bearing(w:World){
    return this.desired?.bearing??choice(w,this.mode).bearing
  }
  /** Rebase the angle with the coach, not with the current stop marker. */
  rebase(delta:number){
    if(this.desired)this.desired.bearing+=delta
  }
  step(w:World,t:number){
    if(!this.desired)this.reset(w)
    // Keep the actual boarding view, including the user's last adjustment.
    // rebaseTrip has already transferred it when the distant survey changes.
    if(w.id==='train'||this.mode==='fixed'){this.pending=undefined;return false}
    const next=choice(w,this.mode,this.key)
    const angle=rad(next.bearing-this.desired!.bearing)
    if(this.key===next.key&&Math.cos(angle)>.999999){
      this.pending=undefined
      return false
    }
    const token=next.key+' '+next.bearing
    if(token!==this.pending){this.pending=token;this.since=t}
    const delay=this.mode==='guided'&&w.city ? .214 : .114
    if(t-this.since<delay||t-this.lastEdit<.72)return false
    this.desired=next
    this.key=next.key
    this.pending=undefined
    if(Math.cos(angle)>.999999)return false
    this.lastEdit=t;this.revision++
    return true
  }
}
