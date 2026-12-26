import {isPlatform} from './network'
import {stepAcousticsFor} from './stepAcoustics'
import type {Place} from './types'
import type {World} from './world'
import {shoreAt} from './shore'
import {clamp} from '../engine/math'
import {sole,surfaceAt,type Contact,type Surface} from './footfalls'
import {
  tracks,STEP_LEVEL,STEP_TAKES,SFX_FILES,GTR_ZONES,BASS_ZONES,KEYS_ZONES,AMB_FILES,
  type Track,type StepBank,type EnvKey,type Zone
} from './soundFiles'

type Song={source:AudioBufferSourceNode,gain:GainNode,track:Track}
type SfxJob={id:string,file:string,urgent?:boolean}
type AmbChannel={
  gain:GainNode,filter:BiquadFilterNode,source?:AudioBufferSourceNode
  loading:boolean,retry:number,target:number,cutoff:number
}
type RehearsalLoop={source:AudioBufferSourceNode,filter:BiquadFilterNode,pan:StereoPannerNode,level:GainNode,send:GainNode,nodes:AudioNode[],started:number,bpm:number,theme:Track}

const SHORE_PLACES:Place[]=[
  'home','genkan','living','upstairs','upperhall','room','closet','alley','saka','canal',
  'boatyard','sento','market','minami','ocean','mill','seto','flowers','rotary','skywalk',
  'school','hall','bay','shrine','island','katase','approach','summit','escar','candle',
  'train','park','matsu','itsuka','ome','shuka','fair','gallery','yard','flight','clinic',
  'foyer','festival','umeone','m03'
]
const REHEARSAL_PLACES:Place[]=['stage','bar','steps','backstage','studio','bend','fair','gallery','yard','festival']
const ROOFTOP_PLACES:Place[]=['fair','gallery','yard','festival']
const METAL_DOOR_PLACES:Place[]=['train','stage','bar','backstage','steps','studio','festival','flight','gallery']

function makeDriveCurve(amount:number):Float32Array<ArrayBuffer>{
  const n=512,curve=new Float32Array(new ArrayBuffer(n*4))
  for(let i=0;i<n;i++){
    const x=i*2/(n-1)-1
    curve[i]=Math.tanh(x*amount)/Math.tanh(amount)
  }
  return curve
}

export class Sound {
  ctx?:AudioContext
  private primed?:AudioContext
  master!:GainNode
  private limiter!:DynamicsCompressorNode
  private bed!:GainNode
  private sfxBus!:GainNode
  private reverbSend!:GainNode
  private shore?:number
  private ambChannels?:Record<EnvKey,AmbChannel>
  private driveCurve?:Float32Array<ArrayBuffer>
  private loop?:RehearsalLoop
  private loading=false
  private rehearsalSerial=0
  private sfxPreloaded=false
  private sfxQueue:SfxJob[]=[]
  private sfxQueued=new Set<string>()
  private sfxActive=0
  private sfxPumpTimer=0
  private warmedBanks=new WeakSet<Zone[]>()
  private nextMix=0
  private here:Place='street'
  private roomMusic=1
  private stepAcoustics=stepAcousticsFor(this.here,false)
  private get wet(){return this.stepAcoustics.space==='outdoor_wet'}
  private get roomSend(){
    const space=this.stepAcoustics.space
    if(space==='outdoor_open'||space==='outdoor_wet')return 0
    return space==='cozy_indoor'?.28:.68
  }
  private stepFoot=0
  private entrySurface:Surface='stone'
  private lastStepAt=-1
  private lastContact?:Contact
  private lastStep:Record<StepBank,number>={stone:-1,wood:-1,tatami:-1,sand:-1,wet:-1}
  private lastTalk=-1
  private nextTalkAt=0
  private sfx=new Map<string,AudioBuffer>()
  private sfxPending=new Map<string,Promise<AudioBuffer|undefined>>()
  get rehearsalBeat(){return this.loop?(this.now-this.loop.started)*this.loop.bpm/60:undefined}
  bank=new Map<string,Promise<AudioBuffer>>()
  playing?:Song
  amb?:GainNode
  muted=false
  track:Track='neon'
  private env:'rain'|'rail'|''=''
  startAt=0
  serial=0
  concert=false
  unavailable=false
  constructor(muted:boolean){this.muted=muted}
  get now(){return this.ctx?.currentTime??performance.now()/1000}
  /** Opening the device can block the first key event for several frames.
   * Keep the prepared context separate from the live mix. Nothing is
   * attached to its destination, played or resumed until an input gesture. */
  prepare(place:Place){
    if(this.ctx||this.primed||this.unavailable||document.hidden)return
    try{
      const c=this.primed=new AudioContext({latencyHint:'interactive'})
      if(c.state==='running')void c.suspend().catch(()=>{})
      if(!this.muted){
        // A door can be used immediately, before the walking preload queue.
        const jobs=this.placeCoreJobs(place)
        void (async()=>{
          for(let i=0;i<jobs.length&&!this.ctx;i+=3){
            await Promise.all(jobs.slice(i,i+3).map(job=>this.loadSfx(job.id,job.file)))
          }
        })()
      }
    }catch{
      // Browsers that require a gesture even for construction retry in wake().
    }
  }
  wake(){
    if(this.unavailable)return
    try{
      if(!this.ctx){
        const ready=this.primed
        this.primed=undefined
        const c=this.ctx=ready&&ready.state!=='closed'?ready:new AudioContext({latencyHint:'interactive'})
        this.master=c.createGain()
        this.master.gain.value=this.muted?0:.60
        this.limiter=c.createDynamicsCompressor()
        this.limiter.threshold.value=-2
        this.limiter.knee.value=8
        this.limiter.ratio.value=10
        this.limiter.attack.value=.003
        this.limiter.release.value=.09
        this.master.connect(this.limiter)
        this.limiter.connect(c.destination)
        this.bed=c.createGain();this.bed.connect(this.master)
        this.sfxBus=c.createGain();this.sfxBus.connect(this.master)
        this.setupReverb(c)
        this.setupAmbience(c)
        this.preloadSfx()
        this.background()
      }
      if(this.ctx.state==='suspended'&&!document.hidden)this.ctx.resume().catch(()=>{})
    }catch{this.unavailable=true}
  }
  private setupReverb(c:AudioContext){
    this.reverbSend=c.createGain()
    this.reverbSend.gain.value=this.roomSend
    const taps:[number,number,number,number][]=[
      [.029,-.68,.20,3800],
      [.047,.64,.18,3400],
      [.073,-.42,.15,2900],
      [.109,.48,.13,2500],
    ]
    for(const [time,panVal,level,cutoff] of taps){
      const delay=c.createDelay(.25)
      delay.delayTime.value=time
      const lp=c.createBiquadFilter()
      lp.type='lowpass';lp.frequency.value=cutoff
      const fb=c.createGain();fb.gain.value=.22
      const pan=c.createStereoPanner();pan.pan.value=panVal
      const out=c.createGain();out.gain.value=level
      this.reverbSend.connect(delay)
      delay.connect(lp)
      lp.connect(fb);fb.connect(delay)
      lp.connect(pan);pan.connect(out);out.connect(this.master)
    }
  }
  private setupAmbience(c:AudioContext){
    this.amb=c.createGain()
    this.amb.gain.value=1
    this.amb.connect(this.master)
    const make=():AmbChannel=>{
      const gain=c.createGain(),filter=c.createBiquadFilter()
      gain.gain.value=0
      filter.type='lowpass';filter.Q.value=.5
      filter.frequency.value=1500
      filter.connect(gain);gain.connect(this.amb!)
      return {gain,filter,loading:false,retry:0,target:0,cutoff:1500}
    }
    this.ambChannels={rain:make(),sea:make(),rail:make()}
  }
  private loadSfx(id:string,file:string){
    const hit=this.sfx.get(id)
    if(hit)return Promise.resolve(hit)
    const pending=this.sfxPending.get(id)
    if(pending)return pending
    const c=this.ctx??this.primed
    if(!c)return Promise.resolve(undefined)
    const path=import.meta.env.BASE_URL+'audio/sfx/'+file
    const task=fetch(path)
      .then(r=>{if(!r.ok)throw new Error(String(r.status));return r.arrayBuffer()})
      .then(b=>c.decodeAudioData(b))
      .then(buf=>{this.sfx.set(id,buf);this.sfxPending.delete(id);return buf})
      .catch(()=>{this.sfxPending.delete(id);return undefined})
    this.sfxPending.set(id,task)
    return task
  }
  private enqueueSfx(jobs:SfxJob[],front=false){
    const added:SfxJob[]=[]
    for(const job of jobs){
      if(this.sfx.has(job.id)||this.sfxPending.has(job.id))continue
      if(this.sfxQueued.has(job.id)){
        if(front&&job.urgent){
          const idx=this.sfxQueue.findIndex(q=>q.id===job.id)
          if(idx>0){
            const [item]=this.sfxQueue.splice(idx,1)
            item.urgent=true
            added.push(item)
          }
        }
        continue
      }
      this.sfxQueued.add(job.id)
      added.push(job)
    }
    if(added.length){
      if(front)this.sfxQueue.unshift(...added)
      else this.sfxQueue.push(...added)
    }
    if(this.ctx&&!this.unavailable&&(front||!this.sfxPumpTimer))this.pumpSfx()
  }
  private schedulePump(delayMs:number){
    if(this.sfxPumpTimer||!this.sfxQueue.length)return
    this.sfxPumpTimer=window.setTimeout(()=>{
      this.sfxPumpTimer=0
      this.pumpSfx()
    },delayMs)
  }
  private pumpSfx(){
    if(!this.ctx||this.unavailable)return
    while(this.sfxQueue.length){
      const next=this.sfxQueue[0]
      const limit=next.urgent?3:2
      if(this.sfxActive>=limit)return
      this.sfxQueue.shift()
      this.sfxQueued.delete(next.id)
      if(this.sfx.has(next.id)||this.sfxPending.has(next.id))continue
      this.sfxActive++
      const urgent=!!next.urgent
      void this.loadSfx(next.id,next.file).finally(()=>{
        this.sfxActive--
        if(!this.sfxQueue.length)return
        if(urgent&&this.sfxQueue[0]?.urgent)this.pumpSfx()
        else this.schedulePump(urgent?120:50)
      })
      if(!urgent&&this.sfxActive>=limit)return
    }
  }
  private sfxJob(id:string,urgent=false):SfxJob|undefined{
    const def=SFX_FILES[id]
    return def?{id,file:def.file,urgent}:undefined
  }
  private placeCoreJobs(id:Place):SfxJob[]{
    const surf=this.stepBank(this.entrySurface)
    const door=isPlatform(id)||METAL_DOOR_PLACES.includes(id)?'door_metal':'door_wood'
    const ids=[...STEP_TAKES.map(i=>`step_${surf}_${i}`),door]
    if(id==='steps'||id==='bar')ids.push('genkan_open','genkan_shut')
    if(['home','room','closet','upperhall','upstairs','living','genkan'].includes(id))
      ids.push('fusuma_rail','fusuma_stop','genkan_open','genkan_shut')
    return ids.map(k=>this.sfxJob(k,true)).filter((j):j is SfxJob=>!!j)
  }
  private warmZones(zones:Zone[]){
    if(!this.ctx||this.warmedBanks.has(zones))return
    this.warmedBanks.add(zones)
    this.enqueueSfx(zones.map(z=>({id:z.id,file:z.file})))
  }
  private preloadSfx(){
    if(this.sfxPreloaded||!this.ctx)return
    this.sfxPreloaded=true
    // Tier 1: core UI + current surface footsteps + current door (tiny, immediate, concurrency <= 3)
    const tier1Ids=['ui_click','ui_latch','ui_talk_0','ui_talk_1','ui_talk_2','ui_talk_3']
    const tier1:SfxJob[]=[
      ...this.placeCoreJobs(this.here),
      ...tier1Ids.map(id=>this.sfxJob(id,true)).filter((j):j is SfxJob=>!!j),
    ]
    // Tier 2: remaining gameplay SFX, other surface footsteps, and 1 anchor sample per instrument
    // (throttled background queue, concurrency <= 2; full multi-sample zones load lazily on-demand)
    const tier1Set=new Set(tier1.map(j=>j.id))
    const tier2:SfxJob[]=[]
    for(const [id,def] of Object.entries(SFX_FILES)){
      if(!tier1Set.has(id))tier2.push({id,file:def.file})
    }
    for(const anchor of [GTR_ZONES.find(z=>z.midi===60),BASS_ZONES[1],KEYS_ZONES[1]]){
      if(anchor)tier2.push({id:anchor.id,file:anchor.file})
    }
    this.enqueueSfx([...tier1,...tier2])
  }
  private ensureAmbience(key:EnvKey){
    const c=this.ctx,ch=this.ambChannels?.[key]
    if(!c||!ch||ch.source||ch.loading||this.now<ch.retry)return
    ch.loading=true
    void this.loadSfx('amb_'+key,AMB_FILES[key].file).then(buf=>{
      ch.loading=false
      if(!buf){ch.retry=this.now+8;return}
      if(!this.ctx||ch.source)return
      const src=this.ctx.createBufferSource()
      src.buffer=buf;src.loop=true
      src.connect(ch.filter)
      const start=this.now+.02
      // Never let a gain ramp finish while its sample is still decoding.
      // A cold start at the water or a late LAN response also fades in.
      ch.gain.gain.setValueAtTime(0,start)
      ch.gain.gain.setTargetAtTime(ch.target,start,key==='sea'?.84:.35)
      ch.filter.frequency.setValueAtTime(ch.cutoff,start)
      src.start(start)
      ch.source=src
    })
  }
  shoreLevel(level:number|undefined){this.shore=level}
  private updateAmbience(tau=.36){
    if(!this.ctx||!this.amb||!this.ambChannels)return
    const at=this.now
    // The busker stays on the same waterfront through the count-in.
    // Duck the scene behind the band without interrupting the loop or
    // fading up two separate gain stages when the performance ends.
    const outside=this.here==='bay'
    const quiet=this.concert&&!outside
    const active=quiet?'':this.env
    const duct=clamp(.32+.68*this.roomMusic,.32,1)
    const level=this.concert?(outside?.23:0):duct
    this.amb.gain.setTargetAtTime(level,at,outside?.43:this.concert?.1:tau)
    const water=quiet?0:this.shore??0
    for(const key of ['rain','sea','rail'] as const){
      const ch=this.ambChannels[key],sample=AMB_FILES[key]
      const level=key==='sea'?water*(active==='rain'?.67:.86):
        key===active?1-(key==='rain'?.12*water:0):0
      const target=sample.gain*level
      const base=key==='sea'?1550+Math.sqrt(water)*11450:sample.cutoff
      const cutoff=Math.min(base,1800+base*this.roomMusic)
      // The coast and rain have separate filters and never restart at a
      // place-name seam. A distant wave loses treble before it dies away.
      if(ch.cutoff!==cutoff){
        ch.cutoff=cutoff
        if(ch.source)ch.filter.frequency.setTargetAtTime(cutoff,at,.31)
      }
      if(ch.target!==target){
        ch.target=target
        if(ch.source)ch.gain.gain.setTargetAtTime(target,at,this.concert?.1:key==='sea'?.32:tau)
      }
      if(target>0||key==='sea'&&this.shore!==undefined)this.ensureAmbience(key)
    }
  }
  volume(on:boolean){
    this.muted=!on
    this.wake()
    this.master?.gain.setTargetAtTime(on?.60:0,this.now,.033)
  }
  set(world:World){
    const {id,mode,player}=world
    this.shore=shoreAt(world,...world.frame.global(player.x,player.z))
    this.here=id
    this.entrySurface=surfaceAt(world)
    this.lastContact=undefined
    this.stepAcoustics=stepAcousticsFor(id,mode==='rain')
    this.reverbSend?.gain.setTargetAtTime(this.roomSend,this.now,.035)
    if(!REHEARSAL_PLACES.includes(id))this.room(0,134,0,1,0,true)
    if(this.track!=='shore'&&this.track!=='neon'||!isPlatform(id)&&!['train'].includes(id)){
      this.track=SHORE_PLACES.includes(id)?'shore':'neon'
    }
    this.env=this.wet?'rain':id==='train'?'rail':''
    if(this.ctx)this.enqueueSfx(this.placeCoreJobs(id),true)
    this.background()
  }
  background(){
    if(!this.ctx||this.concert)return
    this.updateAmbience(.36)
    if(this.playing?.track===this.track)return
    this.start(this.track,true,.337).catch(()=>{this.unavailable=true})
  }
  private load(name:Track){
    if(!this.bank.has(name)){
      const path=import.meta.env.BASE_URL+'audio/'+tracks[name]
      this.bank.set(name,fetch(path).then(r=>r.arrayBuffer()).then(b=>this.ctx!.decodeAudioData(b)))
    }
    return this.bank.get(name)!
  }
  private async start(track:Track,loop:boolean,volume:number){
    const serial=++this.serial
    const c=this.ctx!
    const buf=await this.load(track)
    if(serial!==this.serial)return
    this.fade(loop?.48:.085)
    const source=c.createBufferSource(),gain=c.createGain()
    source.buffer=buf;source.loop=loop
    // Exploration tracks are cut to their loop boundaries. Only rehearsal
    // has a count-in and coda to exclude from playback.
    source.connect(gain);gain.connect(loop?this.bed:this.master)
    const start=c.currentTime+(loop?.045:.29)
    gain.gain.value=0;gain.gain.setValueAtTime(0,c.currentTime)
    gain.gain.linearRampToValueAtTime(volume,loop?start+.97:start)
    source.start(start)
    this.playing={source,gain,track}
    if(!loop)this.startAt=start
  }
  private fade(sec:number){
    const song=this.playing
    if(song){
      const par=song.gain.gain
      par.cancelScheduledValues(this.now);par.setValueAtTime(par.value,this.now)
      par.linearRampToValueAtTime(0,this.now+sec)
      song.source.stop(this.now+sec+.02)
      song.source.onended=()=>{song.source.disconnect();song.gain.disconnect()}
      this.playing=undefined
    }
  }
  private disposeLoop(q:RehearsalLoop,at=this.now){
    q.level.gain.setTargetAtTime(0,at,.082)
    q.send.gain.setTargetAtTime(0,at,.082)
    const cleanup=()=>{
      q.source.onended=null
      for(const n of q.nodes){try{n.disconnect()}catch{}}
    }
    q.source.onended=cleanup
    try{q.source.stop(at+.447)}catch{cleanup()}
  }
  /** One continuous rehearsal tape for the entire neighbourhood. Two early
   * reflections give the landing a small hard echo, without an imported IR. */
  private async rehearsal(theme:Track){
    if(this.loop||this.loading||!this.ctx)return
    const serial=++this.rehearsalSerial
    this.loading=true
    try{
      const c=this.ctx,bpm=theme==='rooftop'?162:144,buf=await this.load(theme)
      const want=ROOFTOP_PLACES.includes(this.here)?'rooftop':'signal'
      if(serial!==this.rehearsalSerial||this.loop||!this.ctx||want!==theme)return
      const source=c.createBufferSource(),filter=c.createBiquadFilter(),pan=c.createStereoPanner()
      const level=c.createGain(),send=c.createGain()
      const nodes:AudioNode[]=[source,filter,pan,level,send]
      source.buffer=buf;source.loop=true
      source.loopStart=4*60/bpm
      source.loopEnd=Math.min(68*60/bpm,buf.duration)
      filter.type='lowpass';filter.frequency.value=145;filter.Q.value=-.62
      level.gain.value=0;send.gain.value=0
      source.connect(filter).connect(pan).connect(level)
      level.connect(this.master);level.connect(send)
      for(const side of [-1,1]){
        const delay=c.createDelay(.2),lp=c.createBiquadFilter(),balance=c.createStereoPanner(),vol=c.createGain()
        lp.frequency.value=4320
        delay.delayTime.value=side<0?.0347:.066
        balance.pan.value=side*.42;vol.gain.value=side<0?.524:.336
        send.connect(delay).connect(lp).connect(balance).connect(vol).connect(this.master)
        nodes.push(delay,lp,balance,vol)
      }
      const started=this.now+.014
      source.start(started,source.loopStart)
      this.loop={source,filter,pan,level,send,nodes,started,bpm,theme}
    }catch{this.unavailable=true}finally{this.loading=false}
  }
  room(volume:number,cutoff:number,pan:number,music:number,space:number,force=false){
    if(!this.ctx||this.unavailable)return
    const at=this.now
    if(!force&&at<this.nextMix)return
    this.nextMix=at+.026
    this.roomMusic=music
    this.bed.gain.setTargetAtTime(music,at,.127)
    this.updateAmbience(.22)
    const q=this.loop
    const theme=ROOFTOP_PLACES.includes(this.here)?'rooftop':'signal'
    if(!q){if(volume>.0004&&!this.concert)this.rehearsal(theme);return}
    if(volume>.0004&&q.theme!==theme){
      this.rehearsalSerial++
      this.disposeLoop(q,at)
      this.loop=undefined
      this.rehearsal(theme)
      return
    }
    q.level.gain.setTargetAtTime(this.concert?0:volume,at,this.concert?.031:.096)
    q.pan.pan.setTargetAtTime(pan,at,.133)
    q.filter.frequency.setTargetAtTime(cutoff,at,.113)
    q.send.gain.setTargetAtTime(space,at,.219)
  }
  async perform(track:Track='signal'){
    this.wake()
    this.concert=true
    this.updateAmbience(.10)
    if(this.ctx){
      const gigJobs=['gig_hit_f','gig_hit_j','gig_miss'].map(id=>this.sfxJob(id,true)).filter((j):j is SfxJob=>!!j)
      this.enqueueSfx(gigJobs,true)
      try{await this.start(track,false,.85);return}catch{this.unavailable=true}
    }
    this.startAt=this.now+.28
  }
  leave(){
    this.serial++;this.fade(.4);this.concert=false;this.background()
  }
  private playSample(id:string,opts:{gain?:number,rate?:number,delay?:number,pan?:number,reverb?:number,dur?:number,lowpass?:number,warmth?:number,contact?:Contact,attack?:number}={}){
    const c=this.ctx
    if(!c||this.muted)return
    const def=SFX_FILES[id]
    const buf=this.sfx.get(id)
    if(!buf){
      if(def)void this.loadSfx(id,def.file)
      return
    }
    const when=c.currentTime+Math.max(0,opts.delay??0)
    const src=c.createBufferSource()
    src.buffer=buf
    const rate=clamp(opts.rate??1,.25,4)
    src.playbackRate.setValueAtTime(rate,when)
    const nodes:AudioNode[]=[src]
    let head:AudioNode=src
    if(opts.warmth&&Math.abs(opts.warmth)>.05){
      const shelf=c.createBiquadFilter()
      shelf.type='lowshelf'
      shelf.frequency.value=230
      shelf.gain.value=clamp(opts.warmth,-6,6)
      head.connect(shelf)
      head=shelf
      nodes.push(shelf)
    }
    if(opts.lowpass&&opts.lowpass>120){
      const lp=c.createBiquadFilter()
      lp.type='lowpass'
      lp.frequency.value=clamp(opts.lowpass,240,18000)
      lp.Q.value=.62
      head.connect(lp)
      head=lp
      nodes.push(lp)
    }
    const gain=c.createGain()
    const vol=clamp(opts.gain??def?.gain??.5,0,1.25)
    if(opts.attack){
      gain.gain.setValueAtTime(0,when)
      gain.gain.linearRampToValueAtTime(vol,when+opts.attack)
    }else gain.gain.setValueAtTime(vol,when)
    head.connect(gain)
    nodes.push(gain)
    let tail:AudioNode=gain
    if(opts.contact&&opts.pan){
      // A compact binaural direct path. Offset the far ear by the extra
      // path around the head, in addition to the small level difference.
      // Everything here is relative to the camera's left/right axis.
      const ears=c.createChannelMerger(2),side=clamp(opts.pan,-1,1)
      for(let i=0;i<2;i++){
        const level=c.createGain(),d=c.createDelay(.002)
        const lateral=(i?1:-1)*side
        level.gain.value=Math.sqrt(.5+.5*lateral)
        d.delayTime.value=Math.max(0,-lateral)*.00064
        gain.connect(d);d.connect(level);level.connect(ears,0,i)
        nodes.push(d,level)
      }
      tail=ears;nodes.push(ears)
    }else if(opts.pan){
      const panner=c.createStereoPanner()
      panner.pan.value=clamp(opts.pan,-1,1)
      gain.connect(panner)
      tail=panner
      nodes.push(panner)
    }
    tail.connect(this.sfxBus)
    if(opts.reverb&&opts.reverb>0){
      const send=c.createGain()
      send.gain.value=opts.reverb
      tail.connect(send)
      send.connect(this.reverbSend)
      nodes.push(send)
    }
    let tailSeconds=0
    for(const reflection of opts.contact?.reflections??[]){
      const delay=c.createDelay(.08),pan=c.createStereoPanner(),level=c.createGain()
      delay.delayTime.value=reflection.delay
      level.gain.value=reflection.gain
      pan.pan.value=reflection.pan
      gain.connect(level);level.connect(delay);delay.connect(pan);pan.connect(this.sfxBus)
      nodes.push(level,delay,pan);tailSeconds=Math.max(tailSeconds,reflection.delay)
    }
    const release=()=>{for(const n of nodes)n.disconnect()}
    src.onended=()=>{if(tailSeconds)setTimeout(release,Math.ceil(tailSeconds*1000)+16);else release()}
    src.start(when)
    if(opts.dur&&opts.dur>0&&opts.dur<buf.duration/rate){
      const end=when+opts.dur
      gain.gain.setValueAtTime(vol,Math.max(when+.01,end-.04))
      gain.gain.exponentialRampToValueAtTime(.0001,end+.08)
      src.stop(end+.09)
    }
    return ()=>{
      const at=c.currentTime
      gain.gain.cancelScheduledValues(at)
      gain.gain.setTargetAtTime(0,at,.008)
      src.stop(at+.044)
    }
  }
  private nearestZone(zones:Zone[],midi:number):Zone|undefined{
    let best:Zone|undefined,dist=Infinity
    for(const z of zones){
      if(!this.sfx.has(z.id))continue
      const d=Math.abs(midi-z.midi)
      if(d<dist){dist=d;best=z}
    }
    return best
  }
  private pickZone(zones:Zone[],midi:number):Zone|undefined{
    const hit=this.nearestZone(zones,midi)
    if(!hit){
      let closest=zones[0],dist=Infinity
      for(const z of zones){
        const d=Math.abs(midi-z.midi)
        if(d<dist){dist=d;closest=z}
      }
      if(closest)void this.loadSfx(closest.id,closest.file)
    }
    this.warmZones(zones)
    return hit
  }
  note(f=440,d=.081,amp=.094,r=1.01,at=0,_wave:OscillatorType='sine'){
    const c=this.ctx
    if(!c||this.muted||amp<=0)return
    const freq=Math.max(24,f)
    const midi=69+12*Math.log2(freq/440)
    const zones=freq<140?BASS_ZONES:KEYS_ZONES
    const zone=this.pickZone(zones,midi)??this.nearestZone(GTR_ZONES,midi)
    if(!zone)return
    const buf=this.sfx.get(zone.id)
    if(!buf)return
    const rate=clamp(freq/zone.freq,.25,4)
    const when=c.currentTime+Math.max(0,at)
    const src=c.createBufferSource()
    src.buffer=buf
    src.playbackRate.setValueAtTime(rate,when)
    if(r>0&&Math.abs(r-1)>.005){
      src.playbackRate.exponentialRampToValueAtTime(clamp(rate*r,.25,4),when+Math.max(.025,d))
    }
    const g=c.createGain()
    const level=clamp(amp*3.4*zone.gain,.0001,.85)
    const hold=Math.max(.06,d)
    const release=Math.min(.42,Math.max(.14,d*.45))
    g.gain.setValueAtTime(.0001,when)
    g.gain.linearRampToValueAtTime(level,when+.006)
    g.gain.setValueAtTime(level,when+hold)
    g.gain.exponentialRampToValueAtTime(.0001,when+hold+release)
    const send=c.createGain();send.gain.value=.22
    src.connect(g)
    g.connect(this.sfxBus)
    g.connect(send);send.connect(this.reverbSend)
    src.start(when)
    src.stop(when+Math.min(buf.duration/rate+.02,hold+release+.04))
    src.onended=()=>{src.disconnect();g.disconnect();send.disconnect()}
  }
  pluck(midi:number,duration=.91,velocity=.127,delay=0,tone=0,bend=0,pan=0){
    const c=this.ctx
    if(!c||this.muted)return
    const freq=440*2**((midi-69)/12)
    const useBass=freq<165||(tone>.2&&tone<.35&&midi<56)
    const primary=useBass?BASS_ZONES:GTR_ZONES
    const fallback=useBass?GTR_ZONES:BASS_ZONES
    const zone=this.pickZone(primary,midi)??this.nearestZone(fallback,midi)
    if(!zone)return
    const buf=this.sfx.get(zone.id)
    if(!buf)return
    const baseRate=clamp(freq/zone.freq,.25,4)
    const when=c.currentTime+Math.max(0,delay)
    const src=c.createBufferSource()
    src.buffer=buf
    src.playbackRate.setValueAtTime(baseRate,when)
    if(bend){
      src.playbackRate.setValueAtTime(baseRate,when+.042)
      src.playbackRate.exponentialRampToValueAtTime(clamp(baseRate*2**(bend/12),.25,4),when+Math.min(duration*.62,.318))
    }
    const nodes:AudioNode[]=[src]
    let head:AudioNode=src
    if(tone>=2.5){
      const shaper=c.createWaveShaper()
      if(!this.driveCurve)this.driveCurve=makeDriveCurve(3.4)
      shaper.curve=this.driveCurve
      shaper.oversample='2x'
      const cab=c.createBiquadFilter()
      cab.type='lowpass';cab.frequency.value=4600;cab.Q.value=.7
      head.connect(shaper);shaper.connect(cab)
      head=cab;nodes.push(shaper,cab)
    }else if(tone>0&&tone<.5&&!useBass){
      const warm=c.createBiquadFilter()
      warm.type='lowpass';warm.frequency.value=4200
      head.connect(warm);head=warm;nodes.push(warm)
    }
    const amp=c.createGain()
    const level=clamp(velocity*3.8*zone.gain,.04,.92)
    const hold=Math.max(.08,duration-.04)
    const release=Math.min(.48,Math.max(.16,duration*.25))
    amp.gain.setValueAtTime(.0001,when)
    amp.gain.linearRampToValueAtTime(level,when+.004)
    amp.gain.setValueAtTime(level,when+hold)
    amp.gain.exponentialRampToValueAtTime(.0001,when+hold+release)
    const bal=c.createStereoPanner()
    bal.pan.value=clamp(pan,-1,1)
    const send=c.createGain()
    send.gain.value=tone>=2.5?.26:.18
    head.connect(amp);amp.connect(bal)
    bal.connect(this.sfxBus)
    bal.connect(send);send.connect(this.reverbSend)
    nodes.push(amp,bal,send)
    src.start(when)
    src.stop(when+Math.min(buf.duration/baseRate+.04,hold+release+.05))
    src.onended=()=>{for(const n of nodes)n.disconnect()}
  }
  chord(offset=0){
    const c=this.ctx
    if(!c||this.muted)return
    if(this.sfx.has('stamp_chord')){
      const semi=offset===5?0:clamp((offset%5)-2,-3,3)
      this.playSample('stamp_chord',{rate:2**(semi/12),reverb:.20})
      return
    }
    void this.loadSfx('stamp_chord',SFX_FILES.stamp_chord.file)
    for(const [i,n] of [62,69,73,78].entries()){
      this.pluck(n+offset,.88,.14,i*.055,0,0,(i-1.5)*.18)
    }
  }
  get stepProfile(){
    return {surface:this.lastContact?.surface??this.entrySurface,...this.stepAcoustics,contact:this.lastContact}
  }
  private stepBank(surface:Surface):StepBank{
    return this.wet&&surface==='stone'?'wet':surface
  }
  step(context?:Contact|Surface){
    const now=this.now
    if(now-this.lastStepAt<.19)return
    this.lastStepAt=now
    const contact=this.lastContact=typeof context==='object'?context:undefined
    if(!this.ctx||this.muted)return
    const surf=typeof context==='string'?context:contact?.surface??this.entrySurface
    const bank=this.stepBank(surf)
    const loaded=STEP_TAKES.filter(i=>this.sfx.has(`step_${bank}_${i}`))
    const foot=this.stepFoot
    this.stepFoot=1-foot
    const ac=this.stepAcoustics
    let id:string
    let level=STEP_LEVEL[bank]
    if(!loaded.length){
      // Only use the procedural contact during a cold load or network failure.
      void this.loadSfx(`step_${bank}_0`,`step_${bank}_0.mp3`)
      if(!contact)return
      id=`sole_${contact.ground}_${foot}_${+this.wet}`
      if(!this.sfx.has(id))this.sfx.set(id,sole(this.ctx,contact.ground,foot,this.wet))
      level*=1.9
    }else{
      const choices=loaded.length>1?loaded.filter(i=>i!==this.lastStep[bank]):loaded
      const idx=choices[Math.floor(Math.random()*choices.length)]
      this.lastStep[bank]=idx
      id=`step_${bank}_${idx}`
    }
    const run=!!contact?.run
    const rate=(contact?.rate??.97)*(.972+Math.random()*.056)*(run?1.052:1)*(foot?.989:1.011)
    const lowpass=ac.cutoff*(contact?.tone??1.2)*(1.31+Math.random()*.19)
    const gain=level*ac.level*(contact?.gain??.72)*(run?1.14:1)*(foot?.96:1.02)*(.92+Math.random()*.16)
    const pan=(contact?.pan??0)+(foot?1:-1)*ac.spread*(1.58+Math.random()*.22)
    // Footfalls only use the short wall paths in contactAt. The feedback
    // delays used for instruments and doors would turn each heel into a repeat.
    this.playSample(id,{gain,rate,pan,lowpass,warmth:contact?.ground==='asphalt'?-1.7:ac.warmth*.38,attack:surf==='tatami'?.012:.003,contact})
  }
  private slides=new Map<string,()=>void>()
  houseDoor(id:string,kind:'open'|'close'|'opened'|'closed',seconds:number,distance:number,side=0){
    const moving=kind==='open'||kind==='close'
    this.slides.get(id)?.()
    this.slides.delete(id)
    // Locate the movement at the track, including a door closing behind
    // the player. Near-centre sources keep a narrow, mono-safe image.
    const level=clamp((9-distance)/7.8,0,1)
    const pan=.39*side/Math.max(1.4,distance)
    if(level<.015)return
    if(id==='porch'){
      if(kind==='open'||kind==='closed')
        this.playSample(kind==='open'?'genkan_open':'genkan_shut',{gain:(kind==='open'?.66:.64)*level,reverb:.05,pan})
      return
    }
    const light=id==='practice'
    if(moving){
      if(seconds<.065)return
      const rate=clamp(.433/seconds,.69,1.246)
      const strength=clamp(seconds/.38,.28,1)
      const stop=this.playSample('fusuma_rail',{gain:level*strength*(light?.372:.416),rate,pan,
        lowpass:(light?5480:4350)*(kind==='open'?1:.81),attack:.024,reverb:.046})
      if(stop)this.slides.set(id,stop)
    }else{
      const closed=kind==='closed'
      this.playSample('fusuma_stop',{gain:level*(closed?.337:.294)*(light?.89:1),
        rate:(light?1.18:id==='tatami'?1.019:.912)*(closed?.93:1),lowpass:3690,reverb:.054,pan})
    }
  }
  clubDoor(kind:'open'|'close'|'opened'|'closed',distance:number){
    const level=1-clamp((distance-1.4)/8,0,1)
    if(level<=0)return
    if(kind==='open')this.playSample('genkan_open',{gain:.634*level,rate:.791,lowpass:3550,warmth:1.3,reverb:.18})
    else if(kind==='closed')this.playSample('genkan_shut',{gain:.42*level,rate:.831,lowpass:2070,reverb:.21})
  }
  latch(){
    this.playSample('ui_latch',{rate:.97+Math.random()*.06})
  }
  click(){
    this.playSample('ui_click',{rate:.98+Math.random()*.04})
  }
  door(metal?:boolean){
    const useMetal=metal??(isPlatform(this.here)||METAL_DOOR_PLACES.includes(this.here))
    this.playSample(useMetal?'door_metal':'door_wood',{reverb:.14})
  }
  train(){
    this.playSample('train_chime',{reverb:.22})
  }
  tick(side:number){
    this.playSample(side?'gig_hit_j':'gig_hit_f',{rate:.985+Math.random()*.03})
  }
  miss(){
    this.playSample('gig_miss',{rate:.97+Math.random()*.06})
  }
  talk(){
    const now=this.now
    if(now<this.nextTalkAt)return
    this.nextTalkAt=now+.109+Math.random()*.068
    let idx=Math.floor(Math.random()*4)
    if(idx===this.lastTalk)idx=(idx+1+Math.floor(Math.random()*3))%4
    this.lastTalk=idx
    this.playSample(`ui_talk_${idx}`,{rate:.94+Math.random()*.12,lowpass:3400})
  }
  box(){
    this.playSample('cardboard_box',{rate:.97+Math.random()*.06})
  }
  shutter(){
    this.playSample('photo_shutter')
  }
  panic(){
    this.playSample('panic_melt',{reverb:.16})
  }
  pause(b:boolean){
    if(!this.ctx)return
    if(b)this.ctx.suspend().catch(()=>{})
    else this.ctx.resume().catch(()=>{})
  }
}
