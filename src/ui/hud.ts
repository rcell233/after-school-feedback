import {destinations,railNames,ride,transferLabel,pathOf} from '../world/network'
import * as T from 'three'
import type {End} from '../world/seam'
import type {Game} from '../world/game'
import type {Hot,Place} from '../world/types'
import {atlas,route,modesText,times} from '../world/stops'
import {accent,names} from '../world/actors'
import {fullPortrait} from '../engine/extraCast'
import {detailColumns,detailLayout} from '../engine/castLayout'
import {ico,cap,button} from './icons'
import {clamp,smoothstep,type V2} from '../engine/math'
import './style.css'
import {AtlasPanel} from './atlasPanel'
function frame(n:number,original:boolean){
  const key=String(n)
  const src=original?fullPortrait(key):import.meta.env.BASE_URL+'cast/'+key+'.png'
  const size=original?'background-size:'+detailColumns*100+'% '+detailLayout(key).rows*100+'%;image-rendering:auto;':''
  return '<i class="portrait" style="'+size+'background-image:url('+src+')"></i>'
}
const close=()=>button('esc',ico('close'),'close','返回 · Esc')
const actionIcon:Record<string,string>={door:'enter',talk:'talk',play:'note',ride:'rail',box:'box',snap:'cam'}
const film='<i class="film"></i>'
const heading=(n:string,title:string)=>'<div class="heading"><b>'+n+'</b><h1>'+title+'</h1></div>'
const num=(n:number)=>String(n).padStart(2,'0')
type Box=[number,number,number,number]
type Waypoint={spot:Hot,exit?:End,el:HTMLElement,isDoor:boolean,hasLabel:boolean,hw:number,hh:number}
const DOOR_LABEL_OVERRIDE:Partial<Record<Place,string>>={
  home:'出门',
  room:'和室',
  upperhall:'走廊',
  living:'客厅',
  genkan:'玄关',
  closet:'壁橱', upstairs:'楼梯', stage:'舞台', bar:'吧台', backstage:'后台', studio:'排练室',
  flight:'楼梯',foyer:'换鞋处',hall:'走廊',school:'教室',rooftop:'天台',clinic:'保健室',
}
const PING_DURATION=.95
export class HUD {
  private el:Record<string,HTMLElement>={}
  private mapView?:AtlasPanel
  private lastId=''
  private phrase=''
  private since=0
  private shown=0
  private toastUntil=0
  private hidden=false
  private lastStop=''
  private keys:Waypoint[]=[]
  private doors:Waypoint[]=[]
  private hints:Waypoint[]=[]
  private keyMap=new Map<Hot,Waypoint>()
  private openSigns=new WeakMap<End,Hot>()
  private syncedWorld?:Game['w']
  private pingWorld=new T.Vector3()
  private pingAt=-1
  private pingActive=false
  private hudBoxes:Box[]=[]
  private hudBoxesDirty=true
  private lastViewport:[number,number]=[0,0]
  private lastTransferHidden=true
  private lastRadarHidden=true
  constructor(readonly g:Game,readonly root:HTMLElement){
    root.innerHTML=`
      <div id="trainpass" aria-hidden="true" hidden><i></i></div>
      <section id="hud">
        <header id="location"></header>
        <nav id="top"></nav>
        <div id="transfer" hidden><i></i><b id="direction"></b><span id="rideinfo"></span><em></em></div>
        <div id="persona"></div>
        <div id="quick"></div>
        <div id="prompt"></div>
        <div id="waypoints"></div>
        <div id="arrow"><i></i></div><div id="ping" hidden></div>
        <div id="stick"><i></i></div>
      </section>
      <section id="overlay"></section>
      <div id="toast" role="status"></div>
      <div id="transition"></div>
      <div id="loader"><div class="load-print">${film}
        <div class="bandwave">${[.34,.46,.84,1,.7,.33,.68,.23,.5,.78,.24,.5,1,.8,.4,.67,.2,.4].map((n,i)=>'<i style="--i:'+i+';--h:'+(n*100)+'%"></i>').join('')}</div>
        <div class="loadingLogo"><span>放课后</span>残响${ico('shine')}</div>
        <div class="subLogo">KESSOKU BAND　 /　 AFTER SCHOOL</div>
        <div class="loadLine"><b id="progress"></b></div>
        <small id="loadtext">正在连接效果器</small></div></div>`
    for(const e of root.querySelectorAll<HTMLElement>('[id]'))this.el[e.id]=e
    root.addEventListener('pointerdown',e=>{
      this.g.sound.wake()
      const btn=(e.target as HTMLElement).closest<HTMLElement>('[data-cmd^="hit"]')
      if(btn)this.g.command(btn.dataset.cmd!)
    })
    root.addEventListener('click',e=>{
      const target=e.target as HTMLElement
      const btn=target.closest<HTMLElement>('[data-cmd]')
      if(btn&&!btn.dataset.cmd!.startsWith('hit'))this.g.command(btn.dataset.cmd!)
      else if(this.g.panel==='talk')this.g.advance()
    })
    window.addEventListener('resize',()=>{this.hudBoxesDirty=true})
  }
  loading(n:number){
    this.el.progress.style.width=Math.round(n*100)+'%'
    this.el.loadtext.textContent=(n<.27?'连接效果器':n<.7?'试一试麦克风':'舞台灯就绪')+'　/　'+Math.round(n*100)+'%'
  }
  reveal(){
    this.loading(1)
    this.el.loader.classList.add('hide')
    setTimeout(()=>this.el.loader.remove(),720)
  }
  private place?:Place
  private announceAt=0
  private announce(){
    const w=this.g.w,meta=atlas[w.id]
    this.announceAt=0
    if(this.place===w.id)return
    this.place=w.id
    this.el.location.innerHTML=`<div class="placename">${ico('pin')}${w.id==='train'?'沿 線':meta.region}<i></i>${meta.num}</div>
      <div class="place ${w.id==='stage'?'english':''}">${meta.title}</div><div class="slashmark"><i></i><i></i><i></i><i></i></div>`
    this.hudBoxesDirty=true
  }
  scene(crossing=false){
    const {w,profile:p}=this.g,id=w.player.who
    this.root.style.setProperty('--accent','#'+accent[id])
    // The control cell changes at the sill. A room name should only
    // change once the visitor has stayed on the other side for a moment.
    if(crossing&&this.place!==w.id)this.announceAt=this.g.t+.387
    else this.announce()
    this.el.top.innerHTML=button('time',ico(w.mode)+'<strong>'+times[w.mode]+'</strong>','clock',modesText[w.mode]+' · T 切换时段')+
      button('mute',ico(p.muted?'off':'sound'),'round',p.muted?'开启声音 · V':'静音 · V')+button('pause',ico('menu'),'round','暂停菜单 · Esc')
    this.el.persona.innerHTML=button('switch',`<div class="record">${frame(id,this.g.assets.originals.enabled)}</div><div class="nametag"><small>${['GUITAR','DRUMS','BASS','VOCAL'][id]}</small>
      <b>${names[id]}</b></div><div class="swap">${ico('swap')}</div>`,'who','切换角色 · C')
    this.el.quick.innerHTML=button('compose',ico('frame')+'<span>构图</span>'+cap('F'),'keyhint','按当前位置取景 · Q 回正')+button('map',ico('map')+'<span>地图</span>'+cap('M'),'keyhint')+button('photo',ico('cam')+'<span>摄影</span>'+cap('P'),'keyhint')
    this.lastId=''
    this.syncWaypoints(true)
    this.updatePrompt()
    this.hudBoxesDirty=true
  }
  private doorLabel(h:Hot):string{
    const w=this.g.w
    if(h.kind!=='door')return ''
    if(w.city)return w.id==='home'&&h.id==='gate/porch'?'回家':''
    const end=w.exits.find(e=>e.handle===h||this.openSigns.get(e)===h)
    if(end?.id==='front'||end?.id==='rear')return (w.id==='hall'?'教室':'走廊')+(end.id==='front'?'前门':'后门')
    if(end?.id==='flight'&&w.id==='genkan'||end?.id==='firstFlight'&&w.id==='foyer')return '上楼'
    if(end?.id==='south'&&w.id==='upperhall'||end?.id==='secondFlight'&&w.id==='hall')return '下楼'
    const to=h.to??end?.mate.world.id
    if(to){
      const mapped=DOOR_LABEL_OVERRIDE[to]
      if(mapped)return mapped
      const title=atlas[to]?.title
      if(title)return title.length>5?title.slice(0,5):title
    }
    return h.title.length>5?h.title.slice(0,5):h.title
  }
  private syncWaypoints(force=false){
    const w=this.g.w,spots=w.spots.slice()
    // Permanent stair and floor connections have no interaction Hot. These
    // signs belong only to the HUD and can never compete for the E prompt.
    if(!w.city)for(const e of w.exits){
      if(!e.passage.permanent||!['flight','south','firstFlight','secondFlight','floor','corner','pavillion'].includes(e.id))continue
      let sign=this.openSigns.get(e)
      if(!sign){
        sign={kind:'door',id:'way/'+e.id,x:e.x,z:e.z,h:.48,r:0,title:'',to:e.mate.world.id}
        this.openSigns.set(e,sign)
      }
      spots.push(sign)
    }
    const len=spots.length
    if(!force&&this.syncedWorld===w&&this.keys.length===len){
      let same=true
      for(let i=0;i<len;i++){if(this.keys[i].spot!==spots[i]){same=false;break}}
      if(same)return
    }
    if(force||this.syncedWorld!==w){
      this.el.waypoints.replaceChildren()
      this.keyMap.clear()
      this.keys=[]
    }
    const live=new Set<Hot>(spots)
    for(const [spot,wp] of this.keyMap){
      if(!live.has(spot)){
        wp.el.remove()
        this.keyMap.delete(spot)
      }
    }
    const ordered:Waypoint[]=[]
    for(let i=0;i<len;i++){
      const h=spots[i]
      let wp=this.keyMap.get(h)
      if(!wp){
        const isDoor=h.kind==='door'
        const label=isDoor?this.doorLabel(h):''
        const hasLabel=label.length>0
        const exit=isDoor?w.exits.find(e=>e.handle===h||this.openSigns.get(e)===h):undefined
        const a=document.createElement(exit?'button':'i')
        if(exit){
          a.setAttribute('aria-label','走向'+(label||h.title))
          a.dataset.passage=exit.id
          a.addEventListener('click',ev=>{ev.stopPropagation();this.g.walkThrough(exit)})
        }
        a.className='sparkle'+(isDoor?' exitMark':'')+(hasLabel?' doorLabel':'')
        a.innerHTML=ico(isDoor?'enter':'shine')+(hasLabel?'<span>'+label+'</span>':'')
        a.style.animationDelay=-i*.36+'s'
        a.hidden=true
        this.el.waypoints.append(a)
        wp={
          spot:h,exit,
          el:a,
          isDoor,
          hasLabel,
          hw:hasLabel?Math.max(30,18+label.length*7.5):isDoor?16:10,
          hh:isDoor?15:10,
        }
        this.keyMap.set(h,wp)
      }
      ordered.push(wp)
    }
    this.keys=ordered
    this.doors=ordered.filter(k=>k.isDoor)
    this.hints=ordered.filter(k=>!k.isDoor&&k.spot.kind!=='talk')
    this.syncedWorld=w
  }
  private updatePrompt(){
    const g=this.g,q=g.near
    const key=g.boxShown?'box':q?q.id+q.title:'-'
    if(this.lastId===key)return
    this.lastId=key
    let html=''
    if(g.boxShown)html=button('next',cap('E')+'离开纸箱'+ico('box'),'interact')
    else if(q){
      const label=q.kind==='talk'?'对话 · '+names[q.who??0]:q.title
      html=button('next',cap('E')+'<span>'+label+'</span>'+ico(actionIcon[q.kind]??'glass'),'interact')
    }
    this.el.prompt.innerHTML=html
    this.hudBoxesDirty=true
  }
  private refreshHudBoxes(radar:HTMLElement|null){
    const boxes:Box[]=[]
    const elems=[this.el.location,this.el.top,this.el.transfer,this.el.persona,this.el.quick,this.el.prompt,radar]
    for(const el of elems){
      if(!el||el.hidden)continue
      const r=el.getBoundingClientRect()
      if(r.width>1&&r.height>1)boxes.push([r.left,r.top,r.right,r.bottom])
    }
    this.hudBoxes=boxes
  }
  toast(label:string,icon='shine'){
    this.el.toast.innerHTML=ico(icon)+'<span>'+label+'</span>'
    this.el.toast.classList.add('visible');this.toastUntil=this.g.t+2.65
  }
  travel(id:Place,title?:string){
    const a=atlas[id]
    this.el.transition.innerHTML='<div><small>'+a.region+'　/　'+a.num+'</small><b>'+a.title+'</b><s></s></div>'
    if(title)this.el.transition.querySelector('b')!.textContent=title
    this.el.transition.classList.add('moving')
    this.el.hud.hidden=true;this.el.overlay.hidden=true
  }
  arrived(){
    this.el.transition.classList.remove('moving')
    this.el.overlay.hidden=false
    this.el.hud.hidden=this.hidden
    this.hudBoxesDirty=true
  }
  selectTicket(index:number){
    this.el.overlay.querySelectorAll<HTMLButtonElement>('.ticket-choice').forEach((item,i)=>{
      item.classList.toggle('selected',index===i)
      item.setAttribute('aria-pressed',String(index===i))
      if(i===index)item.scrollIntoView({block:'nearest'})
    })
  }
  panel(){
    this.mapView?.destroy();this.mapView=undefined
    const g=this.g,area=this.el.overlay,p=g.panel
    this.el.hud.hidden=p!=='free'||this.hidden
    if(p==='free')this.hudBoxesDirty=true
    area.dataset.view=p;area.hidden=false
    area.className=p==='free'?'':p==='photo'||p==='concert'?'modal-light':'modal'
    area.innerHTML=''
    if(p==='free'||p==='arrival')return
    if(p==='talk'){
      const q=g.page!,ink=q.who<0?'ffd976':accent[q.who]
      this.phrase=q.lines[q.at];this.since=g.t;this.shown=0
      area.innerHTML=`<div class="dialog" style="--voice:#${ink}">
        ${q.who<0?'':'<div class="bust">'+frame(q.who,g.assets.originals.enabled)+'</div>'}
        <b>${q.title}</b><p id="subtitle"></p><div class="advance">${num(q.at+1)} / ${num(q.lines.length)}　${cap('E')}${ico('arrow')}</div></div>`
      this.el.subtitle=area.querySelector('#subtitle')!
    }else if(p==='tickets'){
      const service=g.traffic!,from=service.signal!.at,recommended=service.recommended
      const choices=service.options.map((to,i)=>{
        const trip=ride(from,to)
        const badge='<i style="--stop:#'+pathOf(to).color+'">'+railNames[to][3]+'</i>'
        const marked=recommended===to?'<strong>导航</strong>':''
        const title='<b>'+railNames[to][1]+marked+'</b><small>'+destinations[to]+'</small>'
        return button('depart/'+to,badge+'<span>'+title+'</span><em>'+transferLabel(trip)+'</em>'+cap(String(i+1)),'ticket-choice')
      }).join('')
      area.innerHTML='<div class="paper tickets" role="dialog" aria-label="选择目的地">'+film+close()+
        heading(railNames[from][1]+'　/　'+pathOf(from).title,'想去哪里？')+
        '<div class="itineraries">'+choices+'</div><footer><span>途中自动换乘，到站后走下车。</span><b>↑ ↓　选择　'+cap('E')+' 出发</b></footer></div>'
      this.selectTicket(service.cursor)
    }else if(p==='map'){
      this.mapView=new AtlasPanel(g,area)
    }else if(p==='pause'){
      // Identify the actual loaded entry script, including a tab left
      // open across LAN updates. This is displayed locally only.
      const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/index-"]')
      const build=entry?.src.match(/\/index-([\w-]+)\.js/)?.[1]??'DEV'
      const {canvas,lens}=g.screen,msaa=lens.beauty.samples
      const display=[build,canvas.width+' × '+canvas.height,'DPR '+Number(devicePixelRatio.toFixed(2)),msaa?msaa+'× MSAA':'FXAA']
      const buttons=[
        ['esc','继续漫游','Esc'],['map','漫游地图','M'],['journal','回忆手册','N'],['photo','摄影模式','P'],['fullscreen','全屏显示','L'],
        ['castStyle','角色素材',g.assets.originals.enabled?'原图':'48 × 48'],
        ['quality','画质',['轻量','标准','精细'][g.quality]],['framing','漫游视角',({guided:'场景默认',auto:'自动构图',fixed:'固定方向'})[g.screen.framing.mode]],['effects','镜头特效',g.profile.effects?'开':'关'],['mute','声音',g.profile.muted?'关':'开'],['auto','时段',g.autoMode?'随场景':'恢复自动']
      ]
      area.innerHTML=`<div class="paper options">${film}${close()}${heading('02　/　INTERMISSION','幕间休息')}
      <div class="columns"><div class="settings">${buttons.map(x=>button(x[0],x[1]+'<b>'+(this.touch&&/^(Esc|[A-Z])$/.test(x[2])?ico('arrow'):x[2])+'</b>')).join('')}</div>
      <div class="controls"><h2>操作</h2>
      ${this.touch?`<div><b>拖动</b><span>控制步行方向，松开停步</span></div>
      <div><b>点地面</b><span>走到落点</span></div>
      <div><b>点门标</b><span>走过去开门</span></div>
      <div><b>点头像</b><span>切换角色</span></div>
      <div><b>点时钟</b><span>切换时段与天气</span></div>
      <p>靠近物件后，点下方的提示互动。右下角依次是构图、地图和摄影。摄影时拖动取景，净屏后轻点画面恢复按钮。</p>`:`
      ${[['W A S D','移动 / 方向键'],['Shift','按住快走'],['E','互动 / 确认'],['C','换人 / 数字 1–4'],['U','切换角色素材'],['T','昼夜与雨天'],['B','一里的纸箱'],['G','社恐大爆发'],['R','舞台合奏'],['H','隐藏界面']].map(([k,t])=>'<div>'+cap(k)+'<span>'+t+'</span></div>').join('')}
      <p>M 打开地图，点选即导航。I 隐藏小地图，J 沿路线走一段。F 取景，Q 回正，右键拖动或 Z / X 转向，滚轮缩放。手柄右摇杆环视，按下左摇杆取景，A 互动，Y 地图。</p>`}</div></div>
      <small class="build-info">版本 ${display.join('　·　')}</small></div>`
    }else if(p==='journal'){
      const list=Object.entries(g.profile.stamps)
      area.innerHTML=`<div class="paper journal">${film}${close()}${heading('03　/　SOUND CHECK','回忆手册')}
        <div class="totals"><span>走过的地点 <b>${num(g.profile.visited.length)}</b> / ${route.flat().length}</span><span>收集的回忆 <b>${num(list.length)}</b></span><span>合奏最佳 <b>${g.profile.best}</b> %</span></div>
        <div class="scraps">${list.length?list.reverse().map(([key,s],i)=>{
          const loc=atlas[key.split('#')[0] as Place]
          return '<article style="--local:#'+loc.theme+'"><em>'+num(list.length-i)+'</em><strong>'+s+'</strong><small>'+loc.region+'　/　'+loc.title+'</small></article>'
        }).join(''):'<p>手册还是空的。调查纸箱、海报和路旁的小物件，就能在这里留下回忆。</p>'}</div>
        <footer><span>记录保存在当前浏览器</span>${button('map',ico('map')+' 打开地图','link')}</footer></div>`
    }else if(p==='photo'){
      area.innerHTML=`<div class="photoHud"><div class="finder"><span>◉　PHOTO</span></div>
        <div class="photoBar">${button('esc',ico('close'),'',this.touch?'返回':'返回 · Esc')}<span>拖动转向　 滚轮变焦　 WASD 移镜　 I K 升降　 [ ] 对焦</span>
        ${button('resetLens',cap('R')+'复位')}${button('hideUI',cap('H')+'净屏')}${button('capture',ico('cam')+' 保存照片','savePhoto')}
        ${this.touch?'<small>拖动取景　净屏后轻点画面恢复</small>':''}</div></div>`
    }else if(p==='concert'){
      area.innerHTML=`<div class="performing"><div class="live">● LIVE <span>${g.gig!.song.title}　/　${g.gig!.song.bpm} BPM</span></div>
      ${close()}<div class="rtrack"><div id="combo"></div><div class="rail"><i></i><div id="notes"></div></div>
      <div class="hitkeys">${button('hit0','F')}${button('hit1','J')}</div>
      <div id="signal">音符抵达中线时，按 F 或 J</div></div></div>`
      for(const id of ['combo','notes','signal'])this.el[id]=area.querySelector('#'+id)!
    }else if(p==='score'){
      const a=g.gig!
      area.innerHTML=`<div class="paper score">${film}${close()}${heading('04　/　ENCORE',a.song.title)}
        <div class="rating">${a.percent}<small>%</small></div>
        <div class="totals"><span>PERFECT <b>${a.perfect}</b></span><span>GOOD <b>${a.good}</b></span><span>最大连击 <b>${a.best}</b></span></div>
        <p>${g.w.id==='bay'?'观众慢慢围了过来。两个穿浴衣的女孩举起了手。':a.percent>=85?'虹夏举起了鼓棒。台下有人在喊「再来一首」！':'最后一个音落下，大家都在笑。下次也一起弹吧。'}</p>
        <div class="scoreBtns">${button('esc',g.w.id==='bay'?'回到海堤':'回到舞台')}${button('again',ico('play')+' 再来一遍','savePhoto')}</div></div>`
    }
  }
  mapShift(dx:number,dz:number){this.mapView?.shift(dx,dz)}
  mapConfirm(){this.mapView?.confirm()}
  mapTravel(){this.mapView?.travel()}
  get touch(){return matchMedia('(pointer: coarse)').matches}
  get visible(){return !this.hidden&&!this.el.hud.hidden}
  finishText(){
    if(this.shown>=this.phrase.length)return false
    this.shown=this.phrase.length
    this.el.subtitle.textContent=this.phrase
    return true
  }
  hideHud(){this.hidden=!this.hidden;this.el.hud.hidden=this.hidden}
  restorePhotoControls(){this.el.overlay.classList.remove('clean')}
  cleanPhoto(){this.el.overlay.classList.toggle('clean');this.el.toast.classList.remove('visible')}
  /** Anchor the ground click ripple in 3D world space (current room local metres).
   *  Stored in district-global coordinates so it stays locked across camera motion and seams. */
  ping(x:number,y:number,z:number){
    const f=this.g.w.frame
    const [gx,gz]=f.global(x,z)
    this.pingWorld.set(gx,y+f.y,gz)
    this.pingAt=this.g.t
    this.pingActive=true
    this.updatePing()
  }
  clearPing(){
    this.pingActive=false
    const p=this.el.ping
    if(p){p.hidden=true;p.style.opacity='0'}
  }
  get pingTarget():{x:number,y:number,z:number}|null{
    if(!this.pingActive)return null
    const f=this.g.w.frame
    const [lx,lz]=f.local(this.pingWorld.x,this.pingWorld.z)
    return {x:lx,y:this.pingWorld.y-f.y,z:lz}
  }
  private updatePing(){
    const p=this.el.ping
    if(!this.pingActive){if(!p.hidden)p.hidden=true;return}
    const g=this.g,elapsed=g.t-this.pingAt
    if(elapsed<0||elapsed>=PING_DURATION||g.panel!=='free'||this.hidden||g.busy){
      if(elapsed>=PING_DURATION||elapsed<0)this.pingActive=false
      p.hidden=true;p.style.opacity='0'
      return
    }
    const w=g.w,s=g.screen,f=w.frame
    const [lx,lz]=f.local(this.pingWorld.x,this.pingWorld.z)
    const ly=this.pingWorld.y-f.y
    const camEl=s.cam.matrixWorld.elements,camPos=s.cam.position
    const forward=-(lx-camPos.x)*camEl[8]-(ly-camPos.y)*camEl[9]-(lz-camPos.z)*camEl[10]
    if(forward<=s.cam.near){p.hidden=true;return}
    const [mx,my]=s.project(lx,ly,lz)
    if(!Number.isFinite(mx)||!Number.isFinite(my)||mx<-64||mx>innerWidth+64||my<-64||my>innerHeight+64){
      p.hidden=true;return
    }
    const u=elapsed/PING_DURATION
    const ease=1-(1-u)*(1-u)
    const sc=.46+ease*1.08
    const alpha=Math.max(0,(1-u)*(1-u*.25))*.94
    const aspectY=clamp(Math.sin(s.pitch)/.48,.74,1.34)
    p.hidden=false
    p.style.left=mx.toFixed(2)+'px'
    p.style.top=my.toFixed(2)+'px'
    p.style.transform=`translate(-50%,-50%) scale(${sc.toFixed(3)},${(sc*aspectY).toFixed(3)})`
    p.style.opacity=alpha.toFixed(3)
  }
  joy(p?:V2,d?:V2){
    const b=this.el.stick
    b.style.display=p?'block':'none'
    if(!p||!d)return
    b.style.left=p[0]+'px';b.style.top=p[1]+'px'
    const k=b.children[0] as HTMLElement
    k.style.transform='translate('+d[0]*32+'px,'+d[1]*32+'px)'
  }
  frame(){
    const g=this.g,w=g.w,t=g.t,a=w.player,s=g.screen
    if(this.toastUntil&&t>this.toastUntil){this.el.toast.classList.remove('visible');this.toastUntil=0}
    if(g.panel==='talk'&&this.shown<this.phrase.length){
      const n=Math.floor((t-this.since)*37)
      if(n>this.shown){
        this.el.subtitle.textContent=this.phrase.slice(0,n);this.shown=n
        if(n<=this.phrase.length&&!/[\s，。！？、…「」]/.test(this.phrase[n-1]))g.sound.talk()
      }
    }
    if(g.panel==='concert'&&g.gig){
      const k=g.gig
      const b=k.clock
      this.el.notes.innerHTML=k.notes.filter(n=>n.hit===0&&n.beat-b<4.4&&n.beat-b>-.5).map(n=>'<b style="left:'+(50+(n.beat-b)*11.5)+'%" class="lane'+n.side+'">'+(n.side?'J':'F')+'</b>').join('')
      this.el.combo.textContent=k.chain>1?k.chain+' COMBO':''
      this.el.signal.textContent=b<0?'音符抵达中线时，按 F 或 J':b<3.6?'预备　'+Math.max(1,4-Math.floor(b)):b>68?'谢谢大家！':b-k.statusAt<.87?k.result:''
    }
    // The passing car belongs to the journey even in a clean recording.
    const ride=g.traffic?.hint,pass=this.el.trainpass
    if(ride?.passing!==undefined){
      pass.hidden=false
      ;(pass.firstElementChild as HTMLElement).style.transform='translate3d('+ride.passing.toFixed(3)+'vw,0,0)'
    }else if(!pass.hidden)pass.hidden=true
    if(g.panel!=='free'||this.hidden||g.busy){
      if(this.pingActive)this.el.ping.hidden=true
      return
    }
    if(this.announceAt&&t>=this.announceAt)this.announce()
    this.updatePing()
    this.syncWaypoints()
    const exposure=s.markerExposure(w),markers=this.el.waypoints
    const opacity=exposure===1?'':exposure.toFixed(3)
    if(markers.style.opacity!==opacity)markers.style.opacity=opacity
    if(markers.inert!==(exposure<.1))markers.inert=exposure<.1
    this.updatePrompt()
    const scope=this.el.transfer
    if(!ride){if(!scope.hidden)scope.hidden=true}
    else{
      const choose=g.w.id==='train'&&g.traffic?.signal?.phase==='board'
      scope.classList.toggle('changing',ride.change)
      scope.classList.toggle('can-select',choose)
      if(choose)scope.dataset.cmd='pickStation'
      else delete scope.dataset.cmd
      const key=ride.name+ride.sub
      if(this.lastStop!==key||scope.hidden){
        this.el.direction.textContent=ride.name
        this.el.rideinfo.textContent=ride.sub
        scope.style.setProperty('--rail','#'+ride.color)
        scope.hidden=false
        this.lastStop=key
      }
      scope.style.setProperty('--travel',String(Math.round(ride.progress*500)/500))
    }
    const radar=this.root.querySelector<HTMLElement>('#radar')
    const radarHidden=!radar||radar.hidden
    const transferHidden=scope.hidden
    const vw=innerWidth,vh=innerHeight
    if(this.hudBoxesDirty||this.lastViewport[0]!==vw||this.lastViewport[1]!==vh||this.lastTransferHidden!==transferHidden||this.lastRadarHidden!==radarHidden){
      this.refreshHudBoxes(radar)
      this.lastViewport=[vw,vh]
      this.lastTransferHidden=transferHidden
      this.lastRadarHidden=radarHidden
      this.hudBoxesDirty=false
    }
    const arrow=this.el.arrow
    const [pxHead,pyHead]=s.project(a.x,a.pos.y+(g.boxShown?.92:1.46),a.z)
    arrow.style.transform='translate('+Math.round(pxHead)+'px,'+Math.round(pyHead)+'px)'
    arrow.style.opacity=a.moving||t-g.fadeAt<3||g.boxShown?'1':'0'
    const [pxFeet,pyFeet]=s.project(a.x,a.pos.y,a.z)
    const spriteH=Math.max(40,pyFeet-pyHead)
    const pcx=(pxHead+pxFeet)*.5
    const pcy=pyHead+spriteH*.54
    const pRxBase=Math.max(30,spriteH*.36)
    const pRyBase=Math.max(38,spriteH*.54)
    const camEl=s.cam.matrixWorld.elements,camPos=s.cam.position,camNear=s.cam.near
    const placedDoors:[number,number,number,number][] = []
    for(const wp of this.doors){
      const h=wp.spot,k=wp.el
      const d=Math.hypot(a.x-h.x,a.z-h.z)
      const guide=wp.exit&&d<=(w.city?4.8:w.id==='hall'?10:13)
      let visible=!h.suppressed&&!g.boxShown&&(!!guide||h.r>0&&h!==g.near)
      let edgePinned=false
      if(visible){
        // The moving stile sits directly under the centre of the exit.
        // Suspend its sign above the frame even during a long stop.
        const mark=wp.exit?.passage.domestic?(wp.exit.id==='porch'?2.634:2.946):1.12
        const wy=(wp.exit?.level??w.height(h.x,h.z))+(h.h??mark)
        const dxW=h.x-camPos.x,dyW=wy-camPos.y,dzW=h.z-camPos.z
        const forward=-dxW*camEl[8]-dyW*camEl[9]-dzW*camEl[10]
        const interiorDoor=!w.city
        const hw=wp.hw,hh=wp.hh
        const edgeX=hw+12,edgeY=hh+12
        let mx=0,my=0
        if(forward<=camNear){
          if(!interiorDoor){
            visible=false
          }else{
            // Foreground cutaway doorway behind near plane: pin along its camera-space direction
            const right=dxW*camEl[0]+dyW*camEl[1]+dzW*camEl[2]
            const up=dxW*camEl[4]+dyW*camEl[5]+dzW*camEl[6]
            let vx=right,vy=-up
            const vlen=Math.hypot(vx,vy)
            if(vlen<.001){vx=0;vy=1}else{vx/=vlen;vy/=vlen}
            const halfW=vw*.5-edgeX,halfH=vh*.5-edgeY
            const scale=Math.min(
              Math.abs(vx)>1e-4?halfW/Math.abs(vx):Infinity,
              Math.abs(vy)>1e-4?halfH/Math.abs(vy):Infinity
            )
            mx=vw*.5+vx*scale
            my=vh*.5+vy*scale
            edgePinned=true
          }
        }else{
          ;[mx,my]=s.project(h.x,wy,h.z)
          const outOfView=mx<-hw*1.5||mx>vw+hw*1.5||my<-hh*1.5||my>vh+hh*1.5
          if(outOfView){
            if(!interiorDoor){
              visible=false
            }else{
              // Keep real interior room doorways visible by pinning cleanly onto the viewport edge
              const cx=vw*.5,cy=vh*.5
              const vx=mx-cx,vy=my-cy
              const halfW=cx-edgeX,halfH=cy-edgeY
              const scale=Math.min(
                Math.abs(vx)>1e-4?halfW/Math.abs(vx):Infinity,
                Math.abs(vy)>1e-4?halfH/Math.abs(vy):Infinity
              )
              mx=cx+vx*scale
              my=cy+vy*scale
              edgePinned=true
            }
          }
        }
        if(visible){
          mx=clamp(mx,edgeX,vw-edgeX)
          my=clamp(my,edgeY,vh-edgeY)
          // Keep projected markers clear of the player sprite silhouette (face/body)
          // Anchor a crossed doorway above the opening on both sides.
          // Radially pushing it away at zero distance swapped left and
          // right across the face with each tiny reversal on the sill.
          const rx=pRxBase+hw+8,ry=pRyBase+hh+8
          if(wp.exit){
            const gap=wp.exit.distance(a.x,a.z)
            if(gap<1.17){
              const q=clamp((1.17-gap)/.86,0,1),lock=q*q*(3-2*q)
              my=Math.min(my,my+(pcy-ry-6-my)*lock)
            }
            const faded=wp.exit.passage.passable&&gap<.61
            k.classList.toggle('onSill',faded)
          }
          const dx=mx-pcx,dy=my-pcy
          const nx=dx/rx,ny=dy/ry
          if(nx*nx+ny*ny<1){
            const len=Math.hypot(nx,ny)
            if(len>.001){
              mx=pcx+(nx/len)*rx
              my=pcy+(ny/len)*ry
            }else{
              mx=pcx
              my=pcy-ry
            }
            mx=clamp(mx,edgeX,vw-edgeX)
            my=clamp(my,edgeY,vh-edgeY)
          }
          // Keep projected markers clear of HUD chrome (#persona, #location, #top, #quick, #prompt, #transfer, #radar)
          const padX=hw+10,padY=hh+10
          for(let pass=0;pass<2;pass++){
            let moved=false
            for(const b of this.hudBoxes){
              const l=b[0]-padX,t0=b[1]-padY,r0=b[2]+padX,bt=b[3]+padY
              if(mx>l&&mx<r0&&my>t0&&my<bt){
                const candidates:[number,number][]=[[l,my],[r0,my],[mx,t0],[mx,bt]]
                let bestX=mx,bestY=my,bestCost=Infinity
                for(const [cx,cy] of candidates){
                  if(cx<edgeX||cx>vw-edgeX||cy<edgeY||cy>vh-edgeY)continue
                  let cost=Math.hypot(cx-mx,cy-my)
                  for(const o of this.hudBoxes){
                    if(o===b)continue
                    if(cx>o[0]-padX&&cx<o[2]+padX&&cy>o[1]-padY&&cy<o[3]+padY)cost+=1000
                  }
                  const pdx=(cx-pcx)/rx,pdy=(cy-pcy)/ry
                  if(pdx*pdx+pdy*pdy<1)cost+=600
                  if(cost<bestCost){bestCost=cost;bestX=cx;bestY=cy}
                }
                if(bestCost<Infinity){mx=bestX;my=bestY;moved=true}
              }
            }
            if(!moved)break
          }
          // Gently separate overlapping door markers from one another
          for(const [ox,oy,ohw,ohh] of placedDoors){
            const minX=hw+ohw+6,minY=hh+ohh+6
            if(Math.abs(mx-ox)<minX&&Math.abs(my-oy)<minY){
              const pushY=my>=oy?oy+minY:oy-minY
              if(pushY>=edgeY&&pushY<=vh-edgeY)my=pushY
              else mx=clamp(mx>=ox?ox+minX:ox-minX,edgeX,vw-edgeX)
            }
          }
          placedDoors.push([mx,my,hw,hh])
          mx=clamp(mx,edgeX,vw-edgeX)
          my=clamp(my,edgeY,vh-edgeY)
          k.classList.toggle('edge',edgePinned)
          k.style.transform='translate('+Math.round(mx)+'px,'+Math.round(my)+'px)'
        }
      }
      k.hidden=!visible
    }
    // Only exits are signposts. A sparkle must stay on the actual prop.
    // Dim it when covered rather than sliding it onto a different object.
    for(const {el,spot:h} of this.hints){
      const d=Math.hypot(a.x-h.x,a.z-h.z)
      if(h.suppressed||g.boxShown||w.band||h.r<=0||d>=3.6||d<=1.21){el.hidden=true;continue}
      const height=w.spotHeight(h)
      if((h.x-camPos.x)*camEl[8]+(height-camPos.y)*camEl[9]+(h.z-camPos.z)*camEl[10]>=-camNear){
        el.hidden=true;continue
      }
      const [x,y]=s.project(h.x,height,h.z)
      let clearance=Math.min(x,y,vw-x,vh-y)
      if(clearance<=0){el.hidden=true;continue}
      for(const [l,t,r,b] of this.hudBoxes)clearance=Math.min(clearance,Math.max(l-x,x-r,t-y,y-b))
      for(const [u,v,hw,hh] of placedDoors)clearance=Math.min(clearance,Math.max(Math.abs(x-u)-hw,Math.abs(y-v)-hh))
      const outside=Math.hypot((x-pcx)/pRxBase,(y-pcy)/pRyBase)
      const range=smoothstep(d,1.21,1.57)*(1-smoothstep(d,3.12,3.6))
      const opacity=h===g.near?0:range*smoothstep(outside,1,1.35)*smoothstep(clearance,5,22)
      el.style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px)'
      el.style.opacity=opacity.toFixed(2)
      el.hidden=false
    }
  }
}
