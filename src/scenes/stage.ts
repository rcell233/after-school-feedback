import {stageMarks,leadMark} from '../world/stageMarks'
import {wallSide} from '../engine/roomSection'
import {Kit} from '../engine/geometry'
import {flight,mango,bottle,chair,cafeTable,deskMixer} from './venueProps'
import {half,PI,TAU,rng,smoothstep,damp,type V3} from '../engine/math'
import {lit,metal,repeat,sticker,paint,type Dye} from '../engine/art'
import {beam,glow,star,dust,cutaway} from '../engine/effects'
import type {World} from '../world/world'
import {kitDrums,cabinet,headAmp,microphone,monitor,pedalboard} from './instruments'
import {facing} from './crowd'

const red=paint('cb4247',undefined,.474,.107),pipe=paint('942c42',undefined,.42,.092),bolt=metal('d59b8a',.63),rack=metal('343249'),black='171526'

export function truss(b:Kit,x:number,y:number,z:number,w:number,h=.34){
  for(let i of [-1,1]){
    b.rod([x-w/2,y+h*i/2,z],[x+w/2,y+h*i/2,z],.044,red)
    b.rod([x-w/2,y+h*i/2,z-.23],[x+w/2,y+h*i/2,z-.23],.037,pipe)
  }
  const seg=Math.ceil(w/.58)
  for(let i=0;i<seg;i++){
    let a=x-w/2+i*w/seg,k=i%2?1:-1
    b.rod([a,y+k*h/2,z],[a+w/seg,y-k*h/2,z],.024,red)
    b.rod([a,y+k*h/2,z],[a,y+k*h/2,z-.23],.032,pipe)
    if(i%3===0)b.disc(a,y+k*h/2,z+.028,.035,.042,bolt,8)
  }
}
function web(b:Kit,sign:number){
  const back:V3[]=[[5.7,0,0],[5.42,1.33,0],[5.18,2.58,0],[4.82,3.85,0],[4.54,4.32,0],[3.2,4.41,0],[1.7,4.4,0],[0,4.4,0]]
  const front:V3[]=[[5.08,0,.06],[4.88,1.32,.06],[4.64,2.42,.06],[4.18,3.05,.06],[3.56,3.36,.06],[2.65,3.72,.06],[1.3,4.08,.06],[0,4.14,.06]]
  b.at(0,.62,-4.25,0,()=>{
    for(const strip of [back,front])b.line(strip,.064,red,10)
    for(let i=1;i<front.length;i++){
      b.rod(front[i-1],back[i],.036,red)
      b.rod(back[i],front[i],.03,pipe)
      if(i===3||i===4)b.rod(back[i-1],front[i],.037,red)
      const [x,y]=front[i]
      b.disc(x,y,.12,.066,.027,bolt,8)
      b.disc(x,y,.15,.038,.031,pipe,8)
    }
    b.cyl(5.46,.22,0,.064,.45,pipe)
  },[sign,1,1])
}
function lampHead(b:Kit,x:number,y:number,z:number,c:string,gain:number,tilt=.43){
  b.at(x,y,z,[tilt,0,0],()=>{
    b.disc(0,0,0,.165,.4,metal('312b47'),14)
    b.disc(0,0,.188,.201,.105,'241f39',14)
    b.disc(0,0,.246,.154,.014,lit(c,gain))
    b.ring(0,0,.25,.175,.016,metal('746784'),[0,0,0],16)
    for(const j of [-1,1]){
      b.box(.185*j,.14,0,.031,.343,.072,rack)
      b.box(.184*j,0,.274,.025,.28,.16,black,0,[0,.16*j,0])
    }
    b.box(0,.306,0,.405,.042,.08,rack)
    b.wire([[-.08,0,-.2],[.03,-.24,-.28],[.134,.22,-.4],[.12,.37,-.02]],.014,'0d1021',12)
  })
}

/** The house opens with warm work lights and a three-point soundcheck.
 * Crossfade the physical lamps, lenses, haze and feet of the beams together.
 * Their shadows and cutaway owners stay at the mounting points. */
function lightingShow(w:World){
  const b=w.kit,h=4.98,front=-3.28
  const colors=['ff587d','8fd8ff','c7bbff','fff3d9','ada3ff','7beffa','ff5978']
  // From behind the band the truss is right below the lens and leaves the
  // picture. Its lamps go with it, or they would hang there on nothing.
  const fromBehind=()=>!w.show&&Math.cos(w.streetYaw)<-.45
  let music=0
  w.frames.push(dt=>{
    music=damp(music,w.show?1:0,w.show?4.56:3.393,dt)
    w.light.common.neon.value=.181+.819*music
  })
  for(let i=-6;i<=6;i++){
    const on=i%2===0
    const x=i*.785,j=(i+6)/2,y=h-.024*Math.abs(i),z=front
    const c=on?colors[j]:i%4===-1?'ec4977':'394dda'
    const head=b.section('Stage: overhead fixture '+i,()=>lampHead(b,x,y,z,c,on?-5.37:-.79),
      {padding:.618,releasePadding:.236,supporting:()=>!!w.show,open:fromBehind})
    if(!on)continue
    const source:V3=[x,y-.13,z+.231],target:V3=[x*.73-.18,.12,-2.06]
    const l=w.light.lamp(source,c,5,7.4).aim(...target,20)
    const cone=beam(w,source,target,.05,1.35,c,.16)
    const bright=star(w,source,colors[j],1.52,1.26)
    const halo=glow(w,source,3.5,colors[j],.42)
    w.frames.push((dt,t,beat)=>{
      const fx=beat*TAU
      const check=j===3?.936:j===1||j===5?.593:j===0||j===6?.271:.174
      const pulse=Math.pow(.5+.5*Math.cos(fx*.5),4)
      const energy=check+music*(1.286-check+.226*pulse+.179*Math.cos(fx/16-j*1.58))
      const a=target[0]+Math.sin(t*.47+j*2)*.37+music*.99*Math.sin(fx/8+j)
      const d=target[2]+Math.cos(.26*t+j*2)*.31+music*.5*Math.sin(fx/8)
      l.aim(a,target[1],d,21)
      l.dim((i===0?5.7:8.4)*energy)
      cone.aim(a,target[1],d)
      const visible=energy*b.sight.visibility(head)*(.584+.416*music)
      cone.gain.value=(.114+.028*Math.sin(t*1.41+j))*visible
      bright(visible*(.96+.056*Math.sin(t*1.76+j)))
      halo.material.opacity=.28*visible
    })
  }
  for(const i of [-1,1]){
    const l=w.light.lamp([i*4.9,1.3,-1.62],i===1?'ff4b66':'426dff',3.82,3.95)
    w.frames.push((dt,t,beat)=>l.dim(1.437+music*(2.44+1.47*Math.cos(beat*PI+i))))
    // Side-rake the red arch. The light sources sit below the crossbar,
    // out of the silhouette of the band and the overhead lens row.
    const arch=w.light.lamp([i*3.913,3.21,-2.027],i>0?'ffdbb7':'c8d9ff',2.72,4.358)
    arch.aim(i*3.58,3.51,-4.35,47)
    w.frames.push(()=>arch.dim(2.624-2.012*music))
  }
  const face=w.light.lamp([-.09,4.178,.83],'fff1dd',2.747,7.317).aim(0,1.37,-2.61,52)
  w.frames.push(()=>face.dim(3.284-1.872*music))
  dust(w,[0,2.35,-1.35],[12,4.55,5.8],360,'ffbce8',.89)
}
export function showProps(w:World,platform:number){
  const b=w.kit
  const marks=stageMarks(w.id)
  const drum=marks[1][0],vocal=marks[3][0]
  b.at(0,platform,0,0,()=>{
    const playing=()=>!!w.show||!!w.endPhoto
    b.section('Stage: drum kit',()=>kitDrums(b,drum,0,-3.01),{padding:.536,releasePadding:.216,supporting:playing})
    for(const s of [-1,1]){
      b.section('Stage: amplifier '+s,()=>{
        b.at(s*4.62,0,-2.63,-s*.23,()=>{
          cabinet(b,0,.034,0,1.00,.92,s===1)
          cabinet(b,0,.97,0,1.00,.82,s===1)
          headAmp(b,0,1.79,0,.88)
          b.wire([[.34,1.88,.22],[.66,1.69,.58],[.64,.12,.68],[.66,.02,1.15],[-.22,.014,1.34]],.018,black,26)
        })
      },{padding:.519,releasePadding:.26,supporting:playing})
      b.wire([[s*5,.013,-2.57],[s*4.29,.012,-1.17],[s*3.72,.017,-1.12],[s*3.65,.016,-.42],[s*3.03,.013,-.48],[s*2.77,.016,-.27]],.016,black,32)
      b.wire([[s*3.13,.018,-.12],[s*2.27,.013,-.32],[s*1.31,.013,-.52],[s*1.55,.014,-.92],[s*1.89,.012,-.41],[s*1.05,.013,.15]],.013,'272039',30)
    }
    ;[-3.8,-1.43,.96,3.74].forEach((x,i)=>{
      b.foreground(x,.236,.225,.734,()=>monitor(b,x,0,.225,(i-1.5)*.145))
    })
    microphone(b,-3.72,0,-.68,1,.82)
    microphone(b,vocal-.70,0,-.58,1,.80)
    microphone(b,3.24,0,-.66,-1,.84)
    pedalboard(b,2.28,0,-.273,-.091)
    pedalboard(b,-2.77,0,-.26,.12)
    for(const x of [-2.17,1.8])b.flat(x,.019,-1.3,.24,.049,'e0b871')
    for(let i=0;i<3;i++){
      b.ring(4.08+i*.045,.026+i*.018,-.84,.33+i*.023,.012,'161422',[half,.04,0],24)
      b.ring(-4.8,.022+i*.014,-1.47,.28+i*.022,.014,'282034',[half,.04,0],24)
    }
    b.flat(-.36,.012,-.21,.334,.456,b.art.label('SET LIST','5a3548','fff1d7',.24,1.5,32),.2)
  })
  for(const x of [-3.8,-1.43,.96,3.74])w.block(x,.225,.88,.48,.12)
  for(const x of [-4.62,4.62])w.block(x,-2.63,1.04,.66)
  w.block(drum,-3.04,1.96,1.15,.14)
  for(const who of [2,3]){
    const a=w.actor(who,...marks[who])
    a.play=true
  }
  w.actor(1,...marks[1]).play=true
  w.actors.at(-1)!.lift=.30
  w.entry={x:marks[0][0],z:marks[0][1]}
  w.band=true
  marks.forEach((at,id)=>w.groupSpots.set(id,at))
  const perform=w.hot('合奏一曲',1.85,-1.26,{r:2.13,kind:'play',h:1.75})
  w.hot('听听节拍',drum,-2.43,{r:1.12,kind:'play',h:1.45,id:w.id+'/drum'})
  w.hot('凉的贝斯',...marks[2],{kind:'talk',who:2,lines:['这里的低音，再往前推一点。','嗯？今天晚饭？……先让我把这小节弹完。']})
  w.hot('喜多的麦克风',...marks[3],{kind:'talk',who:3,lines:['再来一遍吧！这次副歌的时候，我会回头看你的。','不用一直盯着踏板啦。我会给你信号的。']})
  w.hot('虹夏的鼓',...marks[1],{kind:'talk',who:1,r:1.84,lines:['我敲四下。最后一下落下来，大家一起进。','听不清的时候，看看我的鼓棒就好！']})
  let settle=0
  w.frames.push((dt,t,beat)=>{
    const a=w.player
    const place=leadMark(w.id,a.who)
    perform.x=a.who===0?1.85:place[0]
    perform.z=a.who===0?-1.26:place[1]
    perform.r=a.who===0?2.13:1.27
    if(!w.show){
      const atMark=w.active&&!a.moving&&Math.hypot(a.x-place[0],a.z-place[1])<.45
      settle=atMark?settle+dt:0
      if(settle>.286)a.dir=0
      a.play=atMark&&a.dir===0
    }else a.play=true
  })
}
/** Intimate live-house silhouettes for STARRY gig mode: back-facing fans with
 * warm stage-rim hair highlights, occasional raised cheering hands, and soft
 * foreground bokeh motes that stay hidden during quiet rehearsal exploration. */
function starryFan(b:Kit,j:number):Dye{
  const hairCol=['#1f1c31','#2a1f36','#34253b','#24243d','#392734','#1c1f35'][j%6]
  const coatCol=['#26243a','#35273e','#243045','#3c2a3a','#2c2842','#333046'][j%6]
  const rimCol=['#ff9eb8','#ffd08e','#9ad6ff','#e5a6ff'][j%4]
  const ink='#110e21'
  return b.art.make('starry-fan/'+j,42,64,d=>{
    d.translate(21,0)
    const p=(c:string,x:number,y:number,w:number,h:number)=>{d.fillStyle=c;d.fillRect(x,y,w,h)}
    const oval=(c:string,x:number,y:number,w:number,h:number)=>{
      for(let i=-h;i<=h;i++){
        const n=Math.round(w*Math.sqrt(1-i*i/(h*h)))
        p(c,x-n,y+i,1+2*n,1)
      }
    }
    const raised=j%3===0,side=j%2?1:-1
    // Torso & shoulders silhouette
    for(const s of [-1,1]){
      p(ink,4*s-3,40,7,23);p('#1e1c30',4*s-2,41,5,21)
      if(!raised||s!==side){
        p(ink,9*s-3,27,6,15);p(coatCol,9*s-2,28,4,13)
      }
    }
    if(raised){
      // Raised cheering rock-fan arm
      p(ink,side*10-2,10,5,20);p(coatCol,side*10-1,13,3,16)
      p(ink,side*10-2,7,5,5);p('#b98a82',side*10-1,8,3,3)
      p(rimCol,side*10-1,7,3,1)
    }
    oval(ink,0,28,12,6);oval(coatCol,0,28,11,5)
    p(ink,-9,31,19,14);p(coatCol,-8,30,17,14)
    // Rim highlight across top of shoulders
    p(rimCol,-9,24,5,1);p(rimCol,5,24,5,1)
    // Head & varied hair silhouettes
    p('#8f6868',-3,18,7,5)
    oval(ink,0,15,10,10);oval(hairCol,0,15,9,9)
    if(j%4===1){
      for(let i=0;i<14;i++){
        const u=9-(i>>3)
        p(ink,-u,16+i,2*u+1,1);p(hairCol,-u+1,16+i,2*u-1,1)
      }
    }else if(j%4===2){
      oval(ink,7,10,4,5);oval(hairCol,7,10,3,4)
    }
    // Stage spotlight rim along crown of head
    for(let i=-8;i<=8;i++){
      const y=6+Math.round(i*i/13)
      p(rimCol,i,y,1,Math.abs(i)<5?2:1)
    }
  })
}
function starryCrowd(w:World){
  const b=w.kit,r=rng(412),root=w.piece()
  const rows:Array<[number,number,number,Dye]>[]=Array.from({length:5},()=>[])
  const motes:[number,number,number,string,number][] =[]
  const rowZ=[1.62,2.24,2.88,3.52,4.08]
  for(let row=0;row<rowZ.length;row++){
    const zBase=rowZ[row]
    const cols=row<2?9:row<4?7:5
    for(let k=0;k<cols;k++){
      const span=row<2?4.55:row<4?4.15:3.4
      const x=(k/(cols-1)*2-1)*span+(r()-.5)*.34
      const z=zBase+(r()-.5)*.22
      // Keep clear of Seika/PA-san's table (back-left) and flight cases (back-right).
      if(x<-2.15&&z>2.65)continue
      if(x>2.35&&z>3.75)continue
      if(Math.abs(x)<1.25&&z<1.68)continue
      const h=1.34+.22*r()+(row>=3?.06:0)
      const p=starryFan(b,Math.floor(r()*18))
      const tint=['c6bdd4','d8c1cb','b8c7dc','d4c4ba'][Math.floor(r()*4)]
      rows[Math.floor(r()*5)].push([x,z,h,{...p,c:tint,glow:.28,noShadow:true}])
      if((row+k)%3===0){
        const c=['ffbe73','ff84b3','8cd6ff','ffd58c'][(row*3+k)%4]
        motes.push([x+(r()-.5)*.28,h*.94+.08,z+.05,c,.72+r()*.48])
      }
    }
  }
  for(const [k,line] of rows.entries()){
    const g=w.moving(q=>{
      q.noCast(()=>{
        for(const [x,z] of line){
          q.ao(x,.003,z,.88,.72,.65)
        }
      })
    },root)
    facing(w,g,(q,turn)=>q.noCast(()=>{
      for(const [x,z,h,p] of line)q.face(x,h*.5,z,h*42/64,h,p,turn+.06*Math.sin(x*41+z*17))
    }))
    w.frames.push((_dt,_t,beat)=>{
      if(!w.show)return
      g.position.y=.085*Math.max(0,Math.cos(beat*PI*2+k*.74))**2
      g.position.x=.048*Math.cos(beat*PI*.5+.63*k)
    })
  }
  const halos=motes.map(([x,y,z,c,size],i)=>({g:glow(w,[x,y,z],size,c,.22,'glow',root),i}))
  w.frames.push((_dt,t,beat)=>{
    root.visible=w.show
    if(!w.show)return
    const pulse=.68+.32*Math.pow(Math.cos(beat*PI*.5),4)
    for(const {g,i} of halos)g.material.opacity=(.14+.09*Math.sin(t*1.9+i*1.7))*pulse
  })
}
export function stage(w:World){
  const b=w.kit
  w.camera([0,1.69,-.85],16.05,17.5,-8,{followX:.143,followZ:.66,xMin:-1.3,xMax:1.3,zMin:-2.03,zMax:1.73})
  w.bounds=[-6,6.013,-3.94,4.56]
  w.restrict=(x,z)=>x<5.829||z< -1.297&&z> -2.842||z>2.184&&z<3.819
  w.height=(x,z)=>z<.57?.65:Math.abs(x)<1.12&&z<1.41?Math.max(0,.65-.1625*Math.ceil((z-.57)/.21)):0
  w.block(-3.92,.622,5.57,.08,.045);w.block(3.92,.622,5.57,.08,.045)
  for(const s of [-1,1])w.block(1.081*s,.877,.082,.514,.058)
  w.arrivals.bar={x:5.437,z:2.786,dir:6}
  w.arrivals.backstage={x:5.76,z:-2.082,dir:7}
  w.light.span=17
  w.tune(mode=>{
    const day=mode==='day',cold=mode==='rain'
    w.paint({top:day?'afa1c1':'575887',bottom:cold?'34345a':'412244',sun:day?'fff2df':'d6e2ff',
      power:day?.947:.688,direction:[-4,8,-3],fog:'423f69',fogNear:21,fogFar:39,
      actor:.975,lights:1,exposure:1.055,bloom:day?.246:.291,vignette:.581,blur:1.172,focus:2.061,tint:'fffaff'})
  })
  b.base(0,-.42,.748,13.24,.408,11.317,'1e1c2e')
  b.flat(0,.001,.82,13.24,11.183,repeat('4a4258','concrete',5,4.4,.32))
  b.base(0,0,-2.115,13.24,.64,5.37,'211f31')
  b.flat(0,.65,-2.115,13.24,5.37,repeat('c7b4b9','check',6.4,2.5,.32))
  b.face(0,.3,.58,13.4,.505,repeat('3f354a','mesh',41,3,.1))
  b.box(0,.619,.59,13.74,.082,.093,rack,.012)
  for(let i=0;i<3;i++){
    b.base(0,0,.69+i*.21,2.09,.4875-.1625*i,.223,rack)
    b.box(0,.49-.1625*i,.787+i*.21,2.08,.017,.043,metal('b0a6ad'))
    for(const s of [-1,1])b.box(s*.927,.49-.1625*i,.715+i*.21,.08,.021,.14,'d2a14d')
  }
  // One rear assembly owns the sign, cross braces, hanging cables,
  // practical lights and their halos. Side doors belong to the wings.
  const rear=wallSide(w,'Stage: back cloth','-z',[0,-4.179,13.653,1.163,.556,5.917],.687,.532)
  rear.part(()=>{
    for(let i=-3;i<=3;i++){
      b.box(i*1.962,2.95,-4.583,1.958,5.91,.24,'292739')
      b.face(i*1.962,2.81,-4.446,1.915,4.53,repeat('867984','mesh',7.66,32.524,.105,.132))
      b.box(i*1.962-.966,2.81,-4.41,.052,4.9,.07,rack)
      for(const y of [1.05,2.42,3.74,4.95])b.box(i*1.962,y,-4.437,1.92,.037,.036,rack)
    }
  })
  for(const s of [-1,1]){
    const panels=wallSide(w,'Stage: side '+s,s<0?'-x':'x',[s*6.35,.85,1.08,11.022,.623,5.53],.739,.81)
    rear.part(()=>web(b,s))
    w.moving(b=>panels.part(()=>b.at(s*6.69,0,0,-s*half,()=>{
      const panel=(a:number,d:number,h=0)=>{
        const l=d-a,x=(a+d)*.5,y=(5.47+h)*.5
        b.box(x,y,0,l,5.47-h,.198,'262439')
        b.face(x,y,.115,l,5.47-h,repeat('837388','mesh',l*3.84,(5.47-h)*7.07,.109,.079))
        if(!h)b.box(x,1.1,.157,l,.12,.115,black)
        b.box(x,4.829,.134,l,.065,.075,rack)
      }
      if(s===1){
        panel(-4.647,-2.799)
        panel(-2.799,-1.455,3.189)
        panel(-1.455,2.224)
        panel(2.224,3.836,3.328)
        // The near drum of the portal is a genuine low cutaway with a cap.
        b.box(5.085,.278,0,2.499,.556,.21,'2c2939')
        b.box(5.085,.576,0,2.528,.058,.237,rack)
      }else panel(-6.337,4.659)
      for(const x of (s===1?[-4.24,-2.899,-1.36,.74,2.127]:[-4.24,-2,.64,2.95,4.151])){
        b.box(x,2.58,.154,.127,5.4,.154,rack)
        b.cyl(x+.056,2.58,.239,.034,5.4,pipe,8)
      }
      for(let i=0;i<10;i++){
        b.face((i%5-2)*.572+(s===1?.308:1.43),2.13+Math.floor(i/5)*.836,.278,.536,.804,sticker((i+7*(s+1))%18,.21),0,(w.rng()-.5)*.08)
      }
      if(s===1)truss(b,-.571,4.75,.428,7.776,.35)
      else truss(b,.34,4.75,.428,9.598,.35)
      if(s===1){
        b.label(3.041,3.536,.234,1.322,.336,'BAR ▶','fff6cf','93253e',.862)
        b.label(-2.123,3.362,.189,1.293,.278,'楽 屋','e9f4df','393342',.594)
      }
    })))
    // The side partition need not vanish to use its two actual doors.
    // Only restore the high return and corner rig from behind the stage.
    if(s===1){
      const near=w.moving(g=>panels.part(()=>g.at(6.69,0,0,-half,()=>{
        g.box(5.085,3.021,0,2.499,4.898,.198,'262439')
        g.face(5.085,3.02,.115,2.495,4.892,repeat('514552','mesh',7.534,20.7))
        for(const x of [3.932,5.14])g.box(x,2.915,.154,.127,4.68,.154,rack)
        truss(g,4.223,4.75,.428,1.792,.35)
        g.at(5.23,0,.667,half,()=>{
          for(const i of [-1,1])g.cyl(i*.215,2.64,0,.067,5.3,red,10)
          for(let j=0;j<8;j++)g.rod([j%2?.215:-.215,j*.67,0],[j%2?-.215:.215,(j+1)*.67,0],.031,red)
        })
      })))
      cutaway(w,near,()=>1-smoothstep(Math.cos(w.streetYaw),-.08,.42))
    }
    panels.part(()=>{
      for(let z of (s===1?[-3.53,1.8]:[-3.53,1.8,5.23])){
        b.at(s*6.03,0,z,0,()=>{
          for(const i of [-1,1])b.cyl(i*.215,2.64,0,.067,5.3,red,10)
          for(let j=0;j<8;j++)b.rod([j%2?.215:-.215,j*.67,0],[j%2?-.215:.215,(j+1)*.67,0],.031,red)
        })
      }
    })
    b.section('Wing: main PA '+s,()=>b.at(s*5.63,.65,.021,-s*.18,()=>{
      cabinet(b,0,0,0,1.014,1.08,false)
      cabinet(b,0,1.10,0,1.014,1.08,false)
      b.box(0,2.3,0,.974,.22,.49,'1b1929',.036)
      b.face(0,2.31,.252,.64,.116,repeat('464055','speaker',5,1))
    }),{padding:.91,releasePadding:.38})
    w.block(s*5.65,0,1.041,.72)
    panels.part(()=>{
    b.rod([s*6.23,5.28,-3.67],[s*6.23,5.28,s===1?2.18:5.35],.112,pipe,12)
    for(let j=0;j<4;j++)b.wire([[s*6.05,4.98,-4],[s*5.45,4.13-j*.095,-2.66],[s*5.89,4.52-j*.04,-1.83],[s*6.13,4.94,.15]],.018,black,19)
    })
  }
  b.section('Stage: rear truss',()=>{
    truss(b,0,5.36,-3.25,12.6,.34)
  },.747)
  rear.part(()=>{
    for(const s of [-1,1]){
      b.rod([1.627*s,4.414,-4.077],[1.627*s,4.965,-4.19],.019,bolt,5)
      for(const y of [3.584,4.501])b.rod([0,y,-3.953],[s*1.777,y,-3.953],.013,pipe,5)
    }
    b.box(0,4.035,-4.053,3.595,.93,.163,'201d30',.025)
    const name=b.art.make('STARRY',448,106,d=>{
      d.fillStyle='#1d1928';d.fillRect(0,0,448,106)
      d.fillStyle='#ffefdc';d.font='900 91px Impact, Arial Black, sans-serif'
      d.textBaseline='middle';d.textAlign='center'
      for(let i=0;i<6;i++){
        const x=47+71*i
        d.fillText('STARRY'[i],x,58,57)
      }
      d.fillStyle='#ffeaca'
      for(let i=0;i<2;i++){
        d.save();d.translate(i?425:85,i?28:39);d.rotate(.24)
        d.beginPath()
        for(let j=0;j<10;j++){
          let a=j*PI/5-half,r=j%2?4:10
          d.lineTo(Math.cos(a)*r,Math.sin(a)*r)
        }
        d.fill();d.restore()
      }
    },.712)
    b.face(0,4.047,-3.966,3.53,.872,name)
    for(let i of [-1,1]){
      b.disc(1.744*i,4.38,-3.962,.035,.021,bolt)
      for(let j=0;j<2;j++){
        const x=i*(2.64+j*1.48),c=j?'ff4b36':'ff8551'
        lampHead(b,x,4.10-j*.28,-3.98,c,-2.613,.2)
        const fixture=glow(w,[x,4.042-j*.28,-3.69],1.52,c,.72)
        w.frames.push(()=>fixture.material.opacity=.72*rear.weight*w.light.common.neon.value)
      }
    }
    b.box(-5.798,1.84,-4.26,1.018,2.37,.276,black,.023)
    b.label(-5.8,3.22,-4,.937,.291,'◀  EXIT','e4ffcf','1db476',3.1)
    const exit=glow(w,[-5.72,3.23,-3.94],1.7,'56ffb2',.47)
    w.frames.push(()=>exit.material.opacity=.47*rear.weight)
  })
  // Scuffs and tape at the lip of the black-and-white riser.
  const rand=rng(116)
  for(let i=0;i<126;i++){
    const x=rand()*10.6-5.3,z=rand()*3.95-3.56
    b.flat(x,.651,z,.018+rand()*.086,.009+rand()*.016,rand()>.5?'7c6976':'39394f',rand()*.4)
  }
  for(const s of [-1,1]){
    flight(b,3.167*s,.655,-3.84,1.34,.65,.77,-s*.04,s===-1?9:11)
    flight(b,3.08*s,1.31,-3.81,1.17,.447,.592,-s*.11)
    rear.part(()=>{
      for(let i=0;i<4;i++){
        const x=(2.82+i*.188)*s
        b.box(x,2.44,-4.24,.094,.32,.152,'28263b')
        b.rod([x,2.47,-4.2],[x,2.51,-3.92],.021,metal('8e7a80'))
        b.ring(x,2.213,-3.99,.22+i*.036,.019,i%2?'221722':'282236',[0,.9,0])
      }
    })
    bottle(b,4.02*s,.656,-1.98,'51a5be','d1faf9',1.22)
    rear.part(()=>{
      for(let i=0;i<3;i++){
        const x=s*(2.575+i*.452)
        b.rod([x,4.73,-4.175],[x+.07,4.52,-4.013],.017,'161229')
        b.wire([[x,4.73,-4.175],[x+.068,4.25,-4.117],[x-.16,4.02,-4.117],[x-.27,4.56,-4.122]],.016,'1b1829')
      }
      b.cyl(s*1.77,3,-4.351,.021,4.43,rack)
      b.wire([[s*5.16,4.57,-4.17],[s*3.68,3.68,-4.1],[s*1.78,3.15,-4.215],[s*.47,3.177,-4.29],[0,3.77,-4.338]],.015,'282339',32)
    })
  }
  showProps(w,.65)
  lightingShow(w)
  starryCrowd(w)
  // Front of house. Foreground elements are excluded from the directional pass.
  b.noCast(()=>{
    for(const s of [-1,1]){
      b.foreground(s*5.58,.817,s===1?5.728:4.86,1.828,()=>b.at(s*5.58,0,s===1?5.728:4.86,s*.28,()=>{
        b.box(0,.23,0,2.44,.46,1.7,black)
        b.box(0,.47,0,2.5,.07,1.7,rack)
        b.box(0,s>0?.667:.985,-.37,2.37,s>0?.349:1.01,.962,paint('332e44','cloth'),.025)
        b.box(0,s>0?.865:1.53,-.37,2.44,.12,1.063,black,.04)
        for(let j=0;j<6;j++)b.cyl(-1.1+j*.42,s>0?.936:1.602,-.653,.064,.036,lit(j%3===0?'ffd570':'b07ca4',.84))
      }))
      w.block(s*5.6,s===1?5.397:4.85,2.5,1.75)
      b.section('Stage: cable stand '+s,()=>{
        b.at(s*6.25,0,s===1?5.741:3.25,0,()=>{
          for(let i=0;i<3;i++){
            b.cyl(i*.105,s===1?.746:1.94,0,.043,s===1?1.492:3.88,i===1?rack:pipe)
            if(s<0)b.ring(0,3.71,i*.076,.54+i*.045,.026,black)
          }
        })
      },.518)
    }
    b.foreground(-1.96,.729,6,2.344,()=>b.at(-1.96,0,6,0,()=>{
      b.box(0,.329,0,3.87,.656,1.5,black)
      b.box(0,1,0,3.85,.305,1.51,rack,.074,[.18,0,0])
      for(let i=0;i<27;i++){
        const x=i*.133-1.72
        b.box(x,1.174,0,.047,.026,.81,black)
        b.box(x,1.249,.14-w.rng()*.43,.069,.085,.104,'cbc1ac')
        b.box(x,1.3,-.52,.063,.021,.112,lit(i%5?'ff8e72':'60e4c7',1.92))
      }
    }))
    for(let i=0;i<2;i++){
      b.box(4.4+i*.02,.7+i*.36,5.883,1.55,.329,.9,'221f30',.048)
      b.box(4.4,.857+i*.36,5.883,1.55,.031,.925,metal('817988'))
    }
  })
  // Listening post and ready-to-roll cases at the front of house.
  b.noCast(()=>{
    cafeTable(b,-3.62,0,3.526,2.25,1.12)
    bottle(b,-3.02,.819,3.26,'82b2db','eefbf9',1.41)
    bottle(b,-4.285,.819,3.34,'74b499','b8cecc',1.24)
    b.flat(-3.55,.822,3.5,.476,.565,sticker(8),-.167)
    for(const x of [-4.08,-3.126])chair(b,x,0,4.237,PI+(x+3.68)*-.57)
    b.section('Stage: merch cases',()=>{
    flight(b,4.94,0,4.733,1.89,.67,.88,-.11,3)
    mango(b,5.341,.679,4.699,-.092,.692)
    },.86)
    b.section('Stage: mixer trunk',()=>flight(b,3.327,0,4.57,1.33,.8,.81,.17,5),.76)
    b.foreground(.455,.636,5.61,1.925,()=>{
      deskMixer(b,.455,.815,5.61,3.12)
      for(let s of [-1,1])b.box(.455+s*1.36,.368,5.61,.297,.702,.721,rack)
    })
    for(let i=0;i<3;i++){
      const x=1.336+i*.221
      b.wire([[x,1,5.3],[x+.56,.26,5.15],[x+.84,.021,4.03],[x+.11,.021,3.17],[x+.54,.019,2.67],[x+1.16,.016,2.62],[x+2.46,.017,.62]],.014,i===1?'652535':'181229',50)
    }
  })
  const a=w.actor(4,-4.083,4.228,4,.96)
  const p=w.actor(5,-3.117,4.25,4,.951)
  for(const v of [a,p]){v.lift=.10;v.tone=.32;v.contact.visible=false}
  w.hot('和店长说话',-4.083,3.061,{kind:'talk',who:4,h:1.10,anchored:true,r:1.423,lines:['刚才进副歌的时候，贝斯和鼓对上了。','把这段记住。下次上台，还能再来一遍吗？']})
  w.hot('和 PA 桑说话',-3.117,3.061,{kind:'talk',who:5,h:1.10,anchored:true,r:1.362,lines:['一里的返听想再大一点？','举手指一下自己，再把手往上抬，我就知道啦。']})
  w.block(-3.62,3.91,2.34,1.87)
  w.block(4.94,4.733,1.95,.88)
  w.block(3.327,4.57,1.33,.86)
  w.light.lamp([-4.2,2.58,3.8],'ffac5f',2.56,4.92)
  w.light.lamp([4.72,2,4.18],'ba5362',2.32,4.18)
  // The bar opens directly onto the floor. Backstage has a separate door in the wing.
  b.flat(6.548,.008,3.027,.191,1.596,metal('837479'))
  b.flat(6.509,.654,-2.126,.261,1.33,metal('827179'))
  w.frames.push(dt=>{
    if(w.endPhoto||w.show)return
    const p=w.player,v=w.view,k=smoothstep(p.x,2.69,5.681)
    v.xMax=5.964
    v.target[0]=damp(v.target[0],k*4.813,4.131,dt)
    v.width=damp(v.width,16.05-4.177*k,4.292,dt)
    v.pitch=damp(v.pitch,17.5+5.728*k,4.74,dt)
  })
  w.inspect('返听音箱',.96,.81,['站在这条线后面，听见的自己和台下听见的完全不同。','胶带上写着四个字。别踢到线。'],'台前的胶带',1.19)
  w.inspect('调音台',.21,4.97,['推子旁贴着四种颜色的胶带。粉色那路的音量，比彩排时高了一格。'],'粉色推子',1.45)
  w.hot('完熟芒果',4.4,4.155,{kind:'box',stamp:'纸箱吉他手',r:1.57})
}
