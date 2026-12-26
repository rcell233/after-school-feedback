import {wallSide} from '../engine/roomSection'
import type { World } from '../world/world'
import type { Kit } from '../engine/geometry'
import { paint,metal,lit,sticker,repeat } from '../engine/art'
import { half,damp,rng,type V3 } from '../engine/math'
import { beam,dust,glow,star } from '../engine/effects'
import { books } from './dressing'
import { cushion } from './textiles'
import { guitarRest,scorePaper } from './homeProps'
import { tripod } from './instruments'

const strut=paint('755142','wood'),maple=paint('b37a54','wood'),ink='171623',silver=metal('a3a5ae')

function laptop(b:Kit){
  // Keyboard in JIS spacing, touchpad and hinges
  b.box(0,.038,0,1.083,.062,.746,metal('aea8b6',.3),.021)
  b.box(0,.063,-.106,.962,.014,.383,'3f3b51')
  for(let j=0;j<5;j++)for(let i=0;i<14;i++){
    if(j===4&&i>3&&i<10)continue
    const x=(i-6.5)*.067,z=-.248+j*.072
    b.box(x,.078,z,.058,.021,.061,'252335',.004)
    b.box(x-.011,.089,z-.01,.011,.002,.019,'beb3b4')
  }
  b.box(0,.078,.043,.384,.023,.061,'2e2b3f')
  b.box(0,.071,.215,.363,.007,.211,'767788',.003)
  b.box(0,.078,.215,.346,.008,.194,'afacb7',.003)
  b.disc(.433,.046,.372,.007,.009,lit('7bffd8',1.6))
  b.at(0,.064,-.333,[-.342,0,0],()=>{
    b.box(0,.353,0,1.068,.691,.04,'353344',.018)
    b.face(0,.359,.021,.975,.569,lit('ccf2ff',1.72))
    b.face(0,.359,.024,.963,.549,b.art.make('daw',192,110,d=>{
      const r=rng(12)
      d.fillStyle='#b5d4e4';d.fillRect(0,0,192,110)
      d.fillStyle='#46577f';d.fillRect(0,0,192,8)
      d.fillStyle='#e6f8ff';d.fillRect(0,8,192,12);d.fillRect(0,99,192,11)
      d.fillStyle='#596a86';d.font='bold 7px sans-serif';d.fillText('take_042     00:16',4,16)
      for(let j=0;j<3;j++){
        const y=22+25*j
        d.fillStyle=['#83abdb','#9a90cf','#6699ac'][j];d.fillRect(25,y,166,24)
        d.fillStyle='#eeffff'
        for(let i=0;i<163;i++){
          const h=1+(r()*10*(.6+.4*Math.cos(.41*i+j))|0)
          d.fillRect(26+i,y+12-h,1,h*2)
        }
        d.fillRect(2,y,20,24)
        d.fillStyle='#9dacbd';d.fillRect(4,y+6,15,3)
        d.fillStyle='#e76868';d.fillRect(4,y+15,3,3)
        d.fillStyle='#68c591';d.fillRect(10,y+15,3,3)
      }
      d.fillStyle='#ed6559';d.fillRect(133,20,1,80)
      d.fillStyle='#718bad'
      for(let i=0;i<7;i++)d.fillRect(82+i*7,12,4,4)
    },1.47))
    b.disc(0,.674,.024,.012,.01,ink)
  })
}
function headset(b:Kit){
  b.at(0,.143,0,[0,-.281,-.304],()=>{
    b.wire([[-.181,0,0],[-.219,.213,-.029],[0,.339,-.049],[.218,.213,-.029],[.18,0,0]],.032,ink,24)
    b.wire([[-.164,.277,-.029],[0,.359,-.041],[.164,.277,-.029]],.014,silver,13)
    for(let s of [-1,1]){
      b.cyl(s*.182,.018,0,.116,.078,ink,16,.118,[0,0,half])
      b.ring(s*.122,.018,0,.088,.037,paint('453d54','cloth'),[0,half,0],16)
      b.cyl(s*.224,.018,0,.081,.014,metal('49415e'),14,.083,[0,0,half])
    }
  })
}
function cans(b:Kit,x:number,y:number,z:number,c:string,label:string){
  b.cyl(x,y+.129,z,.067,.258,c,12,.071)
  b.cyl(x,y+.258,z,.061,.024,silver,12,.059)
  b.label(x,y+.138,z+.071,.104,.092,label,'ffefc8','',.1,0,-.161,'Impact',29)
}
function shelves(b:Kit){
  const grey=metal('7b7c8d')
  for(let s of [-1,1])for(let t of [-1,1]){
    b.cyl(s*.848,1.301,t*.292,.022,2.601,grey,8)
    for(let i=0;i<5;i++)b.cyl(s*.848,.221+i*.533,t*.292,.031,.073,ink,8)
  }
  for(let i=0;i<5;i++){
    const h=.214+i*.532
    b.box(0,h,0,1.717,.049,.631,grey,.008)
    b.box(0,h-.042,.314,1.731,.044,.035,metal('444354'))
    if(!i||i===2)books(b,-.033,h+.026,.077,1.57,9+i,1.26)
    if(i===1||i===4)for(let j=0;j<2;j++){
      b.box(-.37+.78*j,h+.221,.012,.729,.384,.506,j?'5e6f7d':'c09664',.019)
      b.box(-.37+.78*j,h+.396,.012,.746,.091,.529,j?'748393':'976e54',.014)
      b.label(-.37+.78*j,h+.232,.271,.432,.124,j?'CABLES':'楽譜 02','513c42','e4d2ad')
    }
  }
  b.box(0,1.959,-.01,1.291,.241,.406,'373146',.026)
  for(const x of [-.515,-.291,.403,.536])b.disc(x,1.955,.211,.046,.032,'777784')
  for(let i=0;i<7;i++)b.box(-.124+i*.053,1.958,.209,.026,.063,.012,lit(i<4?'75f6bc':'664256',i<4?1:.054))
  b.ao(0,0,0,2.012,.881,.744,true)
}

function enclosure(w:World){
  const b=w.kit
  // Finish under the shared track, flush with the first tatami.
  const lip=1.921
  b.box(0,-.186,(lip-2.3855)*.5,5.25,.368,lip+2.3855,strut)
  b.flat(0,0,(lip-2.0005)*.5,4.96,lip+2.0005,repeat('b48a69','wood',1.41,2.43,.12))
  const back=wallSide(w,'Practice nook: back panel','-z',[0,-1.82,5.27,.144,.24,3.5])
  const west=wallSide(w,'Practice nook: camera side','-x',[-2.457,-.08,.189,3.74,.34,3.28])
  const east=wallSide(w,'Practice nook: shelves','x',[2.291,-.08,.527,3.74,.34,3.28])
  back.part(()=>{
    b.box(0,1.857,-1.896,5.261,3.22,.141,repeat('937566','wood',1.351,1.151))
    for(let i=0;i<6;i++)b.box((i-2.5)*.951,1.633,-1.816,.024,3.221,.026,'574040')
    for(const h of [.116,.942,2.697])b.box(0,h,-1.794,5.029,.091,.097,strut)
  })
  for(const s of [-1,1]){
    const side=s>0?east:west
    side.part(()=>{
      for(const h of [.116,.942,2.697])b.box(2.409*s,h,-.102,.092,.086,3.667,strut)
      b.box(s*2.538,1.687,-.076,.174,2.88,3.657,repeat('927767','wood',2,2))
      b.box(s*2.407,1.366,-1.746,.153,2.931,.17,strut)
    })
    b.box(s*2.538,.102,-.079,.163,.218,3.644,maple)
    b.box(s*2.538,.223,-.079,.19,.046,3.653,strut)
  }
  b.box(0,.103,-1.896,5.244,.221,.137,maple)
  b.box(0,.223,-1.896,5.247,.047,.182,strut)
  // The ceiling still casts a shadow over the workbench.
  const ceiling=b.sight.register({label:'Practice nook: ceiling',boxes:[],permanent:true,
    open:()=>w.inPractice||Math.cos(w.streetYaw)<.81||w.streetPitch>.87})
  b.sight.part(ceiling,'shell',()=>{
    b.box(0,3.082,-.127,5.17,.176,3.633,maple)
    for(let i=0;i<4;i++)b.box(0,2.907,-1.663+i*1.077,5.081,.174,.152,strut)
  })
  for(let j=0;j<2;j++)b.box(0,.014,1.947+j*.121,4.892,.034,.051,strut)
  b.box(0,-.173,2.107,5.311,.29,.261,maple)
  b.box(0,-.229,2.418,6.429,.098,.632,paint('9d9471','tatami'))
  back.part(()=>{
  // Scarred posters, old hand-drawn practice sheets and tape.
  for(let [x,h,u,i,z] of [[-1.633,1.512,.737,7,.041],[-.749,1.761,.829,6,-.026],[.324,1.621,.623,0,.074],[1.665,1.607,.669,15,-.026]]){
    b.face(x,h,-1.723,u,u*1.317,sticker(i,.07,'b8c3d5'),0,z)
    b.box(x,h+.676*u,-1.71,.244,.053,.007,'d1b280',0,[0,0,z+.079])
  }
  b.face(.105,.987,-1.64,.459,.703,scorePaper(b),0,.178)
  b.face(-1.191,.722,-1.671,.288,.427,sticker(5),0,-.115)
  })
  east.part(()=>b.at(2.374,0,-.047,-half,()=>{
    b.face(-.837,1.589,.012,.873,1.26,sticker(4))
    b.face(-1.032,.666,.019,.466,.323,scorePaper(b))
    b.face(.482,1.397,.022,1.663,2.518,repeat('938993','wire',4,6))
  }))
  west.part(()=>b.at(-2.385,0,-.517,half,()=>{
    b.face(-.233,1.693,.053,.692,.913,sticker(16))
    b.face(.575,1.352,.057,.462,.682,scorePaper(b))
  }))
  east.part(()=>b.at(2.057,0,-.157,-half,()=>shelves(b)))
  b.at(-1.535,.008,-1.483,.096,()=>{
    b.box(0,.229,0,.801,.459,.548,'675475',.043)
    b.box(0,.446,0,.83,.083,.574,'8a7b89',.025)
    b.box(0,.27,.289,.239,.089,.009,'d4bb99')
    books(b,.017,.496,0,.679,63,.923)
  })
  const lab=[[-1.732,.079,.244],[-1.073,.051,.938],[.94,.165,.128]] as V3[]
  for(let j=0;j<lab.length;j++){
    const [x,,z]=lab[j]
    b.flat(x,.017,z,.441,.604,scorePaper(b),.19-j*.231)
  }
  b.box(-1.248,.032,.991,.018,.014,.27,'eabb9c',0,[0,-.442,0])
  b.at(.812,.011,.163,-.74,()=>laptop(b))
  b.at(.746,.021,1.171,0,()=>headset(b))
  b.wire([[.562,.029,1.232],[.198,.014,1.413],[.079,.01,.732],[.375,.014,.453]],.012,'272336')
  b.wire([[1.043,.031,.627],[1.298,.012,.929],[1.558,.015,.022],[1.362,.011,-1.293],[1.716,.053,-1.664],[1.665,.704,-1.707]],.015,ink)
  b.box(1.67,.744,-1.691,.165,.219,.074,'eed9be',.011)
  b.box(1.666,.704,-1.611,.097,.107,.128,ink,.014)
  b.wire([[-1.96,.813,1.115],[-1.92,.248,1.05],[-1.726,.019,.922],[-1.44,.019,1.274],[-.639,.016,1.494],[.513,.061,1.628]],.012,ink)
  cushion(b,-.469,.006,-.086,1.175,.142,1.164,'404776',.121)
  // Frame the seated player's hands from a low tripod in the corner.
  const rig=b.section('Practice nook: recording camera',()=>b.at(-1.968,0,1.09,-.776,()=>{
    tripod(b,0,0,0,.689,.272,ink)
    b.cyl(0,.688,0,.081,.119,'292331')
    b.at(0,.819,0,[.012,0,0],()=>{
      b.box(0,0,0,.328,.214,.193,'373442',.011)
      b.disc(0,0,-.108,.087,.077,ink)
      b.ring(0,0,-.153,.068,.009,'a9abb7')
      b.box(.265,.007,.016,.234,.171,.032,'484151',.014)
      b.face(.265,.007,.036,.202,.147,lit('6282a7',.334))
      b.disc(.11,.057,.104,.021,.012,lit('e73c49',.99))
    })
  }),{permanent:true})
  b.noCast(()=>{
    // This face shares the fusuma rails in the tatami room. All of the
    // equipment stops short of the runners, even with the door closed.
    b.section('Practice nook: amplifier',()=>b.at(1.853,0,1.211,-.078,()=>{
      b.box(0,.647,0,.963,1.291,.677,'211c2e',.049)
      b.face(0,.632,.355,.872,1.126,repeat('42374a','speaker',11,14))
      b.box(0,1.041,.401,.539,.122,.036,metal('735d52'))
      for(let i=0;i<7;i++)b.box(-.201+.066*i,1.037,.432,.029,.04,.064,'e9d4bf')
      for(let i=0;i<3;i++)b.box(.073,1.398+i*.119,0,.707,.104,.53,i===2?'564262':'373146',.015)
    }),{padding:.35,releasePadding:.149})
    b.disc(-1.519,1.31,1.764,.043,.087,ink)
    b.cyl(-1.519,.653,1.802,.019,1.35,ink)
    b.at(1.023,.012,1.441,.1,()=>{
      b.box(0,.117,0,.612,.235,.391,'252033',.017)
      b.box(0,.239,0,.562,.022,.337,'4f455b')
      for(let i=0;i<4;i++)b.cyl(i*.111-.197,.257,0,.033,.039,ink)
    })
    cans(b,.203,.013,1.664,'b7623b','ROCK')
  })
  return rig
}

export function closet(w:World){
  const b=w.kit
  w.entry={x:-.469,z:-.086,dir:1}
  w.bounds=[-1.412,1.648,-1.414,1.49]
  w.camera([.051,1.028,-.057],5.947,19,-8,{fov:24,followX:.287,followZ:.31,xMin:-.48,xMax:.418,zMin:-.498,zMax:.465})
  w.light.span=7.166
  const rig=enclosure(w)
  const gibson=w.moving(b=>b.foreground(.741,.719,-1.242,1.022,()=>guitarRest(b,.741,-1.242,0,.274)))
  w.block(.839,.16,.94,.819,.149)
  w.block(2.017,-.157,.691,1.788)
  w.block(.864,-1.227,.623,.543)
  w.block(-1.529,-1.491,.804,.548)
  w.block(-1.842,1.135,.504,1.565)
  w.block(.926,1.508,.723,.596,.139)
  w.block(1.875,1.23,1.038,.827)
  const lightHead=b.sight.register({label:'Practice nook: task lamp',
    boxes:[[1.149,-1.279,.768,1.14,1.928,2.904]],padding:.319,releasePadding:.143})
  const bulb=b.sight.part(lightHead,'shell',()=>{
  b.wire([[1.373,2.872,-1.776],[1.36,2.614,-1.095],[1.093,2.586,-.917],[1.011,2.386,-.944]],.041,metal('534851'),25)
  b.at(.987,2.289,-.893,[.367,0,-.493],()=>{
    b.cyl(0,.054,0,.102,.179,metal('ceb59d',.3))
    b.cyl(0,-.079,0,.203,.19,'c2ac93',16,.13)
    b.cyl(0,-.175,0,.196,.026,'aca89e',24)
    b.oval(0,-.169,0,.259,.112,.259,'b2a79c')
  })
  return w.moving(b=>b.at(.987,2.289,-.893,[.367,0,-.493],()=>{
    // Recess the luminous diffuser inside the metal bezel.
    b.cyl(0,-.185,0,.182,.021,lit('ffefcf',2.791),24)
    b.oval(0,-.174,0,.261,.112,.261,lit('fff6cd',3.17))
  }))
  })
  const lampAt:V3=[.872,2.071,-.824]
  const cap=star(w,lampAt,'ffecb3',1.681,.723)
  const cone=beam(w,lampAt,[-.221,-.424,.146],.138,1.045,'ffddbc',.102)
  const desk=w.light.lamp(lampAt,'ffe2bf',5.219,3.027).aim(-.003,.013,-.362,49)
  const bounce=w.light.lamp([.548,1.492,-.694],'ffcb8e',.89,1.917)
  const rec=w.light.lamp([.627,.51,-.144],'a9d4ff',2.882,2.115)
  const monitor=glow(w,[.629,.415,.059],2.244,'85d7ff',.563)
  const tally=star(w,[-1.965,.88,1.244],'ff415a',.576,.97)
  const standby=w.light.lamp([-1.986,.885,1.189],'e53263',.651,1.715)
  const cool=w.light.lamp([-1.494,2.22,1.568],'9fc1ff',.227,4.365)
  dust(w,[-.266,1.253,.121],[3.731,2.476,2.96],109,'ffe1c4',.394)
  w.tune(mode=>{
    const day=mode==='day',sun=mode==='sunset'
    cool.set(sun?'ffc575':day?'fff4db':'7597de',day?2.061:sun?1.761:mode==='night'?.475:.851)
    w.paint({top:day?'756d8b':'414669',bottom:'212740',sun:'a1b5ec',direction:[-4,8,2],power:.231,actor:.516,
      fog:'443747',fogNear:10,fogFar:18,focus:.62,falloff:.382,blur:1.527,vignette:.747,bloom:.351,exposure:1.086})
  })
  let first=w.active,litUp=true,recording=false,timer=0,last=-1,filament=1
  const take=w.hot('录一段吉他',.656,.151,{kind:'listen',stamp:'吉他英雄 · 第 42 次',r:1.33})
  take.effect=()=>{
    const a=w.player
    a.place(-.469,-.086);a.dir=1;a.seated='mat';a.lift=.078
    a.play=recording=true;timer=0;last=-1
    take.lines=['镜头调低一点……正好，拍不到脸。','红灯亮了。黑暗里只有绿灯在一格一格跳。']
  }
  const lamp=w.hot('关掉工作灯',.751,-1.203,{kind:'inspect',r:1.142})
  lamp.effect=()=>{
    litUp=!litUp
    lamp.title=litUp?'关掉工作灯':'打开工作灯'
  }
  w.frames.push((dt,t)=>{
    if(first){w.player.seated='mat';w.player.lift=.078;first=false}
    const a=w.player,vis=w.visibleMix
    const f=1+.031*Math.sin(t*12.21)+.013*Math.cos(t*7.15)
    gibson.visible=!(recording&&a.who===0)
    rec.dim(2.33*f)
    monitor.material.opacity=.439*f*vis
    filament=litUp?Math.min(1,filament+dt/.226):Math.max(0,filament-dt/.308)
    const light=filament*filament*(3-2*filament)
    bulb.visible=light>.019
    const lampVisibility=b.sight.visibility(lightHead)
    desk.dim(5.219*light);bounce.dim(.89*light)
    cap((.042+.958*light)*vis*lampVisibility)
    cone.gain.value=.102*light*vis*lampVisibility
    if(recording){
      const i=Math.floor(timer*4)
      if(i!==last&&i<24){
        const tone=[59,66,69,73,71,69,66,64,62,66,69,73,74,76,71,69,64,68,71,76,78,76,73,69][i]
        w.pluck(tone,i===23?1.27:.48,.17,0,0,i%8===2?.58:0,.113)
        if(i%4===0)w.pluck([47,47,50,50,52,45][i/4],.957,.125,.013,2,0,-.154)
        last=i
      }
      timer+=dt
      if(timer>6.392||a.moving){a.play=false;recording=false}
    }
    const red=recording?(Math.sin(timer*9)>-.33?1:.139):.014
    tally(red*vis*b.sight.visibility(rig));standby.dim(red*.22)
  })
  w.inspect('十六本吉他谱',-1.483,-1.337,['书脊已经被翻白了。每一页都记着那天练习了多久。','第一页只有三个字，「再来遍」。'],'每天六小时',1.093)
  w.inspect('相机的取景器',-1.685,.876,['画面里只露出一把琴和粉色的袖口。','下面有一条留言，「明天也想听你弹。」'],'屏幕另一端',.984)
  const leak=w.light.lamp([-.863,1.15,1.706],'ffd7a1',0,4.2)
  let leakTarget=1.15,leakSmooth=0
  w.tune(m=>{
    const day=m==='day',sun=m==='sunset'
    leakTarget=day?1.15:sun?1.30:m==='night'?.55:.80
    leak.set(sun?'ffc57a':day?'ffe8be':'9db7f0',leakSmooth*leakTarget)
  })
  w.frames.push(dt=>{
    const open=w.threshold('practice')?.angle??0
    leakSmooth=damp(leakSmooth,open,10,dt)
    leak.dim(leakSmooth*leakTarget)
  })
}
