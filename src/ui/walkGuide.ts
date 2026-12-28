import type {Game} from '../world/game'
import {atlasJourney,continuesOnPlan,type Trace,type AtlasLeg} from './atlasRoute'
import {districtOf,actual,gap,position,hereLevel,nearDoor,furnishing,standable,type Target} from './cartography'
import {districtFor} from '../world/layout'
import {clamp,type V2} from '../engine/math'
import {localPins} from './cartographyPlaces'

/** One itinerary. Only the inset map paints it. Navigation is independent
 * of HUD visibility, and a keyboard step never moves the player on its own. */
export class WalkGuide{
  private trace?:Trace
  private seen=''
  private layout=0
  private cursor=0
  private latest?:V2
  private lastSearch=0
  private lastAt?:V2
  private linePoints?:V2[]
  private localPath?:V2[]
  private leg?:AtlasLeg
  private remaining=0
  private next=0
  constructor(private g:Game){}
  /** What the inset map draws, in metres of the district or of the car. */
  get trail(){return this.linePoints}
  /** Metres left on every part of the way that is walked. */
  get rest(){
    const legs=this.trace?.legs,at=this.leg&&legs?.indexOf(this.leg)
    if(!legs||at===undefined||at<0||!this.localPath)return 0
    return legs.slice(at+1).reduce((n,l)=>n+(l.length??0),this.remaining)
  }
  private key(){
    const g=this.g,w=g.w,q=g.traffic?.signal
    const space=w.city?'city/'+g.area?.plan.name:w.id
    const change=w.id==='train'?'/'+q?.at+'/'+q?.leg.to+'/'+q?.phase:w.id==='candle'?'/'+hereLevel(g):''
    return space+change+'/'+furnishing(g)
  }
  set(dest?:Target,trace?:Trace){
    this.trace=trace;this.next=0;this.cursor=0;this.latest=this.lastAt=undefined
    this.linePoints=this.localPath=undefined
    this.layout=furnishing(this.g)
    this.seen=trace?this.key():''
    this.leg=undefined
    this.lastSearch=this.g.t
  }
  private railDoor(){
    const {w,traffic}=this.g,q=traffic?.signal,l=this.leg,at=this.localPath?.at(-1)
    if(!q||!at||!l)return
    const on=w.id==='train'
    if(on?l.from!=='train'||l.to==='train'||q.at!==l.to:l.gate!=='board'||q.at!==w.id||q.phase!=='board')return
    if(q.doors<=.82||q.phase!=='board'&&q.phase!=='alight')return
    return w.exits.find(e=>e.passage.spec.type==='rail'&&e.passage.passable&&Math.abs(e.x-at[0])<.59&&e.z*at[1]>0)
  }
  /** J walks one leg. Cross only on the docked side once the doors open. */
  follow(){
    const g=this.g,w=g.w,l=this.leg
    if(!l||!this.localPath||g.busy||w.lift||g.panel!=='free'||this.key()!==this.seen)return
    if(w.player.seated)w.stand()
    const points=this.localPath.slice(1)
    const gate=districtFor(l.from)?.joins.find(t=>l.gate===t.id)
    if(gate)points.push(w.frame.local(...nearDoor(gate,l.to,.46)))
    const rail=this.railDoor()
    if(rail&&this.remaining<1.38)points.push(rail.at(-1.233))
    else if(l.gate==='lift'&&this.remaining<.82&&g.near?.kind==='ride'){g.action();return}
    g.path=points;g.requested=undefined;g.targetWorld=undefined
    g.sound.click()
  }
  private route(dest:Target,key:string,here:V2,aboard:boolean){
    const g=this.g,w=g.w
    if(key!==this.seen||!this.trace){
      this.trace=atlasJourney(g,dest)
      this.lastSearch=g.t;this.cursor=0;this.latest=undefined;this.seen=key
    }
    const trace=this.trace
    const leg=this.leg=trace.legs.find(l=>l.mode!=='rail'&&(!aboard||l.from==='train'))
    const p=leg?.points
    this.remaining=0
    this.linePoints=this.localPath=undefined
    if(trace.reached||(leg&&!leg.gate&&leg.to===dest.id&&trace.legs.length===1&&p?.length&&gap(here,p.at(-1)!)<.779)){
      g.setDestination()
      return
    }
    if(!p?.length){
      if(!trace.available&&g.t-this.lastSearch>.73&&(!this.latest||gap(this.latest,here)>.42)){
        this.trace=undefined;this.latest=here
      }
      return
    }
    let best=gap(here,p[this.cursor])
    const prior=this.cursor
    for(let i=Math.max(0,prior-2);i<Math.min(p.length-1,prior+6);i++){
      const a=p[i],b=p[i+1],dx=b[0]-a[0],dy=b[1]-a[1]
      const t=clamp(((here[0]-a[0])*dx+(here[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1)
      const d=Math.hypot(here[0]-a[0]-t*dx,here[1]-a[1]-t*dy)
      if(d<best){best=d;this.cursor=i}
    }
    while(this.cursor+2<p.length&&gap(here,p[this.cursor+1])<.23)this.cursor++
    if(best>(w.city?1.486:.731)&&g.t-this.lastSearch>.67&&(!this.latest||gap(this.latest,here)>.71)){
      this.latest=here;this.trace=undefined;this.route(dest,key,here,aboard);return
    }
    const pts=p.slice(Math.min(this.cursor+1,p.length-1))
    // The route in the corner remains a single line through a door.
    // The J key still stops after the current gate, even on one floor.
    this.linePoints=pts.slice()
    const legs=trace.legs
    for(let i=legs.indexOf(leg!);i>=0&&continuesOnPlan(legs[i],legs[i+1]);i++){
      this.linePoints.push(...legs[i+1].points!)
    }
    this.localPath=[aboard?here:w.frame.local(...here),...pts.map(a=>aboard?a:w.frame.local(...a))]
    this.remaining=gap(here,pts[0])
    for(let i=1;i<pts.length;i++)this.remaining+=gap(pts[i-1],pts[i])
  }
  update(){
    const g=this.g,dest=g.destination,w=g.w
    if(g.panel!=='free'||g.busy)return
    if(!dest)return
    const layout=furnishing(g)
    if(layout!==this.layout){
      this.layout=layout
      // An interaction may move, change title or be packed away. Keep
      // its stable Hot id instead of comparing yesterday's coordinates.
      if(dest.id==='room'||dest.id==='school'){
        const replacement=dest.spot?localPins(g,districtOf(g,dest.id)).find(p=>p.target.spot===dest.spot)?.target:
          dest.at?{...dest,at:standable(dest.id,dest.at,false,1.713,g)}:dest
        if(!replacement||dest.at&&!replacement.at){
          g.cancelNavigation()
          g.ui.toast('布置已改变，原目标暂不可用','pin')
        }else g.setDestination(replacement)
        return
      }
    }
    if(w.lift){
      this.seen='';this.linePoints=this.localPath=undefined
      return
    }
    const key=this.key(),where=actual(g),aboard=w.id==='train'
    const here=aboard?where.at:position(where)
    if(key!==this.seen||!this.trace||g.t>=this.next&&(!this.lastAt||gap(this.lastAt,here)>.021||!this.trace.available)){
      this.next=g.t+.041;this.lastAt=here
      this.route(dest,key,here,aboard)
    }
  }
}
