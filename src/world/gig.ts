import type {World} from './world'
import type {Actor} from './actors'
import type {Sound} from './sound'
import type {Track} from './soundFiles'

export type Note={beat:number,side:number,hit:number}
type Arrangement={track:Track,title:string,bpm:number,stamp:string}
const underground:Arrangement={track:'signal',title:'余晖信号',bpm:144,stamp:'最后一拍'}
const matinee:Arrangement={track:'rooftop',title:'屋顶的晴空',bpm:162,stamp:'秀华祭安可'}
const harbour:Arrangement={track:'postcard',title:'海风明信片',bpm:108,stamp:'第一张票'}
export class Gig {
  notes:Note[]=[]
  score=0
  chain=0
  best=0
  good=0
  perfect=0
  result=''
  statusAt=-1
  clock=-2
  ready=false
  song:Arrangement
  states:{a:Actor,who:number,x:number,z:number,dir:number,playing:boolean,lift:number,costume:Actor['costume']}[]=[]
  constructor(readonly w:World,readonly sound:Sound){
    this.song=w.id==='bay'?harbour:w.id==='festival'?matinee:underground
    for(let i=0;i<16;i++){
      const pattern=w.id==='bay'?(i%4===3?[0,1,2.5,3.5]:i<4?[0,1.5,3]:i%2===0?[0,.5,2,3.5]:[0,1,1.5,2.5,3]):w.id==='festival'?(i%4===3?[0,.75,1.5,2,3.5]:i<4?[0,1,2,3]:i%2?[0,1,1.5,2.5,3.5]:[0,.5,1.5,2,3]):i%4===3?[0,1,2,2.5,3.5]:i<4?[0,2]:i<8?[0,1,2]:i<12?[0,.5,2,3]:[0,1,2,3]
      for(const [j,at] of pattern.entries())this.notes.push({beat:i*4+4+at,side:(i+j+(i>=8?1:0))%2,hit:0})
    }
  }
  async start(){
    const w=this.w
    for(const a of w.actors){
      const lead=w.id==='bay'&&a===w.player
      const loc=w.groupSpots.get(lead?0:a.who)
      if(!loc)continue
      this.states.push({a,who:a.who,x:a.x,z:a.z,dir:a.dir,playing:a.play,lift:a.lift,costume:a.costume})
      if(lead)a.change(0)
      if(w.id!=='bay')a.wear('show')
      a.place(...loc);a.dir=0;a.play=true;a.walk(0);a.lift=a.who===1?.30:0
    }
    w.show=true
    await this.sound.perform(this.song.track)
    this.ready=true
  }
  finish(){
    for(const q of this.states){
      if(q.a.who!==q.who)q.a.change(q.who)
      q.a.place(q.x,q.z);q.a.dir=q.dir;q.a.play=q.playing;q.a.lift=q.lift;q.a.wear(q.costume)
    }
    this.sound.leave();this.w.show=false;this.ready=false
  }
  get beat(){return (this.sound.now-this.sound.startAt)*this.song.bpm/60}
  get percent(){return Math.round(100*this.score/(this.notes.length*2))}
  tap(side:number){
    if(!this.ready)return
    const b=this.beat
    const n=this.notes.find(v=>v.hit===0&&Math.abs(v.beat-b)<.45)
    if(!n||side!==n.side)return
    n.hit=Math.abs(n.beat-b)<.23?2:1
    this.chain++;this.best=Math.max(this.best,this.chain)
    this.score+=n.hit
    if(n.hit===2)this.perfect++
    else this.good++
    this.statusAt=b;this.result=n.hit===2?'PERFECT':'GOOD'
    this.sound.tick(side)
  }
  step(){
    if(!this.ready)return false
    this.clock=this.beat
    for(const n of this.notes){
      if(n.hit===0&&this.clock>n.beat+.47){
        n.hit=-1;this.chain=0;this.result='MISS';this.statusAt=this.clock;this.sound.miss()
      }
    }
    return this.clock>74.9
  }
}
