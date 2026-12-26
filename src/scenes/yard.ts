import {wallSide} from '../engine/roomSection'
import type {Kit} from '../engine/geometry'
import type {World} from '../world/world'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,PI,TAU,smoothstep,damp,clamp,rng} from '../engine/math'
import {cutaway,occluder} from '../engine/effects'
import {outdoor,sunShaft} from './outside'
import {verge,canopyShade,hedge} from './green'
import {gutter,manhole} from './road'
import {ink,aluminium} from './schoolTrim'
import {spout} from './architecture'

const bottom=-.516,step=.172,run=.279,land=1.016,cap=1.23
const trim=metal('586862',.317),rail=metal('858d8b',.241)
const concrete=paint('aaa9a4','concrete',.113)
function bin(b:Kit,x:number,z:number,a:number,s=1){
  const marine=paint('417390','steel',.327),dark=metal('194963',.363),light=metal('6594ab',.348)
  b.at(x,bottom,z,a,()=>{
    b.ao(0,.012,0,1.522,1.334,.812)
    b.lathe(0,.006,0,[[0,.023],[.296,.023],[.331,.074],[.377,.837],[.419,.864],[.419,.939],[.387,.943],[.292,.062]],marine,16)
    b.cyl(0,.061,0,.335,.047,dark,16)
    for(let i=0;i<12;i++){
      const y=i*TAU/12
      b.at(0,0,0,y,()=>{
        b.box(0,.463,.351,.067,.691,.027,dark,.009,[.061,0,0])
        b.box(.033,.456,.357,.019,.712,.042,marine,.007,[.061,0,0])
      })
    }
    b.cyl(0,.881,0,.407,.046,dark,16)
    b.cyl(0,.934,0,.423,.081,marine,16,.41)
    b.cyl(0,.997,0,.401,.081,marine,16,.283)
    b.cyl(0,1.052,0,.138,.068,light,12)
    b.ring(0,.973,0,.411,.014,light,[half,0,0],16)
    b.line([[-.102,1.053,0],[-.102,1.151,0],[-.071,1.178,0],[.082,1.178,0],[.102,1.156,0],[.102,1.068,0]],.021,light,6)
    for(let j=0;j<8;j++)b.at(0,0,0,j*PI/4,()=>{
      b.rod([0,1.042,.137],[0,1.014,.333],.015,dark,5)
      b.rod([-.027,1.046,.142],[-.027,1.018,.335],.014,light,5)
    })
    for(let s of [-1,1])b.line([[s*.379,.865,.11],[s*.476,.824,.11],[s*.476,.824,-.11],[s*.379,.869,-.11]],.025,marine,6)
  },s)
}
function sack(b:Kit,x:number,z:number,a:number,s:number){
  const shadow=metal('26343d',.436),high=metal('566068',.628)
  b.at(x,bottom,z,a,()=>{
    b.ao(0,.012,0,1.062,.978,.751)
    b.lathe(0,.014,0,[[.01,.027],[.241,.027],[.349,.157],[.324,.392],[.261,.452],[.072,.606],[.191,.754],[.008,.706]],shadow,9)
    for(let j=0;j<6;j++)b.at(0,0,0,1.047*j,()=>{
      b.line([[0,.559,.112],[.096,.427,.27],[.119,.319,.304]],.013,high,4)
      b.line([[0,.622,.072],[.033,.696,.139],[.074,.749,.191]],.016,high,5)
    })
    b.ring(0,.626,0,.077,.015,rail,[half,.14,0],8)
  },s)
}
function tools(b:Kit){
  b.at(-1.919,bottom,.313,0,()=>{
    b.base(0,0,.056,.934,.817,.694,trim,.013)
    b.box(0,.842,.071,1.031,.107,.729,rail,.019)
    b.box(0,.892,.069,.901,.059,.617,ink)
    let r=rng(332)
    for(let j=0;j<3;j++){
      b.at((j-1)*.251,.867,-.097+j*.074,[.036,j*.327,(1-j)*.197-.036],()=>{
        b.cyl(0,.392,0,.021,.957,'8b6e52',7)
        for(let k=0;k<27;k++){
          const u=r()-.5,v=r()-.5,h=.747+.372*r()
          const dye=['ad8253','dfbd84','836344','cfaf7d'][k%4]
          b.rod([.063*u,.563,.076*v],[.252*u,h+.445,.238*v],.009,dye,4,.004)
        }
        for(let i=0;i<3;i++)b.cyl(0,.671+.058*i,0,.051+.006*i,.022,i===1?'f4d1a3':'644a3e',8)
      })
    }
    for(let j of [-1,1])b.at(j*.213,.763,.247,[.261,-.122,-.349*j],()=>{
      b.cyl(0,.263,0,.022,.596,metal('274d4c'),6)
      b.box(0,.596,0,.299,.161,.077,metal('315c89'),.016)
      b.box(0,.552,.011,.289,.018,.094,metal('6187a4'))
      for(let i=0;i<15;i++)b.box(-.137+.019*i,.725,0,.016,.111+r()*.059,.057,i%2?'adafa6':'e2d6c5')
    })
  })
}
function paving(w:World){
  const b=w.kit
  b.box(.013,bottom-.127,3.526,8.992,.231,7.246,repeat('8e9394','concrete',4.621,4,.261))
  b.flat(.011,bottom,3.526,8.877,7.27,repeat('969996','concrete',5.735,4.613,.254))
  for(let j=0;j<8;j++){
    const z=2.522+j*.34
    b.box(-.162,bottom+.018,z,5.317-j*.013,.086,.321,repeat(j%3?'896751':'816655','wood',2.561,.183,.197),.01)
    for(let x of [-2.34,-.068,2.236])b.cyl(x,bottom+.062,z,.019,.01,rail,6)
  }
  b.ao(-.222,bottom+.009,3.734,6.323,3.159,.447,true)
  b.flat(-3.246,bottom+.014,3.476,2.341,6.801,repeat('78906b','grass',1.812,4.519))
  verge(b,-3.518,bottom+.011,2.86,1.427,5.617,89,983)
  for(let i=0;i<12;i++){
    const z=.392+i*.553
    b.box(-2.517,bottom+.047,z,.151,.089,.544,concrete)
    if(i%4===3)b.at(-2.821,bottom+.073,z,half,()=>gutter(b,0,0,0,.741))
  }
  for(let j=0;j<2;j++){
    const z=5.731+j*.248
    b.box(.927,bottom+.019,z,6.698,.027,.24,repeat('7a8587','pavement',4.243,.142))
  }
  gutter(b,2.087,bottom+.037,5.792,1.948)
  manhole(b,-1.474,bottom+.06,5.816,.327)
  for(let j=0;j<3;j++){
    const h=bottom+step*(3-j)
    const z=j?land+(j-.5)*run:land*.5
    const d=j?run:land
    b.base(0,bottom,z,cap*2,h-bottom,d+.013,concrete)
    b.box(0,h-.028,z+d*.5,cap*2,.044,.033,rail)
    b.flat(0,h+.004,z,cap*2,d,repeat('b7b3aa','concrete',1.346,d*.514,.226))
    b.flat(0,h+.008,z+d*.5-.033,cap*2,.032,'e3dacf')
    b.ao(0,h+.009,z-d*.5,cap*2.621,.253,.457,true)
  }
  b.ao(0,bottom+.011,land+run*2,3.214,.437,.443,true)
  for(let s of [-1,1]){
    b.box(s*(cap+.071),bottom+.344,.843,.143,.688,1.723,concrete)
    b.box(s*(cap+.071),bottom+.706,.839,.162,.054,1.744,rail)
    b.ao(s*(cap+.127),bottom+.023,.873,.874,2.213,.56,true)
    w.block(s*(cap+.081),.833,.167,1.696,.16)
    const x=s===1?2.613:-2.916
    const width=s===1?3.496:4.081
    const wall=w.moving(b=>b.section('Courtyard: passage wing',()=>{
      b.box(x,1.876,-.036,width,4.811,.191,repeat('a7a39d','stucco',2.1,2.542,.177))
      b.box(x,bottom+.221,.071,width,.438,.053,'697777')
    },.636))
    cutaway(w,wall,()=>smoothstep(w.player.z,-.977,.229))
  }
  const head=w.moving(b=>b.section('Courtyard: lintel',()=>b.box(0,3.743,-.033,1.907,1.641,.188,concrete),.549))
  cutaway(w,head,()=>smoothstep(w.player.z,-.977,.229))
  b.ao(0,bottom+.029,.127,9.436,1.53,.681,true)
  b.section('Courtyard: brooms and toolbox',()=>{
    tools(b)
    bin(b,-1.883,1.237,-.33,.981)
  },.479)
  b.section('Courtyard: recycling station',()=>{
    bin(b,1.944,.687,.316,1.036)
    bin(b,2.249,1.676,-.48,.924)
    sack(b,2.714,.712,.521,1.123);sack(b,3.418,1.011,.662,1.34)
  },.412)
  w.block(-1.919,.881,1.032,1.634)
  w.block(2.638,1.095,2.553,2.016,.206)
  for(const [x,z,c,f] of [[-.964,.478,'f5c740','a97e31'],[-.707,.307,'71daef','307eb5']] as const){
    b.ao(x,.022,z,.396,.309,.642)
    b.oval(x,.036,z,.251,.067,.184,metal(c),9)
    b.oval(x-.012,.078,z,.149,.087,.139,metal(c),7)
    b.oval(x-.022,.099,z+.011,.091,.075,.073,metal(f),7)
    b.oval(x+.021,.132,z+.013,.034,.021,.033,lit('fff6db',.391),6)
  }
}

function shelter(w:World){
  const b=w.kit
  const west=wallSide(w,'Tree well: west wall','-x',[-4.273,1.681,.37,3.601,bottom,4.716])
  const east=wallSide(w,'Tree well: east wall','x',[4.246,3.33,.338,7.066,bottom,5.486])
  const edges=w.moving(b=>{
  west.part(()=>{
    b.box(-4.331,1.714,1.681,.213,4.722,3.601,repeat('a0a099','stucco',2.328,2.827))
    b.box(-4.331,.18,5.217,.213,1.424,3.491,repeat('989490','stucco',2.493,1.201))
    b.box(-4.208,bottom+.271,3.414,.063,.546,7.034,paint('687970','concrete'))
  })
  east.part(()=>{
    b.box(4.246,2.119,3.33,.173,5.486,7.066,repeat('9c9b9b','stucco',3.918,2.719))
    for(let i=0;i<3;i++)b.box(4.159,2.126,.718+i*2.498,.284,5.389,.294,trim)
  })
  west.part(()=>{
    b.at(-4.146,0,1.491,half,()=>{
      b.box(0,1.129,0,1.356,.627,.048,rail,.021)
      b.face(0,1.129,.037,1.314,.607,'d7d3c5')
      b.label(0,1.289,.057,1.295,.196,'ボール遊びを禁止します','eee5d5','425d74',.159)
      b.disc(.038,1.016,.056,.109,.014,ink,8)
      b.ring(0,1.009,.079,.166,.032,'ad4741',[0,0,0],17)
      b.rod([-.136,1.153,.097],[.132,.882,.097],.023,'bc5343',6)
    })
    spout(b,-3.988,.266,4.621,'646d66')
  })
  })
  cutaway(w,edges,()=>smoothstep(w.player.z,-.491,.437))
  for(let s of [-1,1]){
    const x=s*3.267
    const post=w.moving(b=>{
      b.section('Tree well: post '+s,()=>{
        b.box(x,1.267,3.014,.131,3.671,.137,trim)
        b.box(x,bottom+.176,3.018,.276,.37,.289,concrete)
        b.rod([x,2.511,3.041],[x-s*.473,3.013,3.03],.053,trim)
        b.box(x,2.989,1.731,.133,.171,3.488,trim)
        for(let j=0;j<2;j++)b.disc(x,2.673+j*.104,3.092,.021,.016,aluminium,6)
      },0.536)
    })
    cutaway(w,post,()=>smoothstep(Math.abs(x-w.player.x),.751,1.482)*smoothstep(w.player.z,.19,.75))
    w.block(x,3.023,.261,.284,.189)
    b.ao(x,bottom+.014,3.016,.842,.941,.739)
  }
  const roof=w.moving(b=>{
    b.section('Tree well: canopy',()=>{
      b.box(0,3.043,3.079,7.381,.222,.199,trim)
      b.box(0,3.117,1.634,7.491,.082,3.413,repeat('767e77','siding',5.6,2.184))
      for(let j=-4;j<5;j++)b.box(j*.821,3.042,1.579,.048,.116,3.115,rail)
      // Mount the ceiling tube lamps onto the canopy itself so they disappear cleanly with the roof when viewed from gallery
      for(let j=0;j<2;j++)b.box(.011,2.886,.231+j*.128,1.284,.078,.09,lit('f8f3cf',-2.041))
    },0.536)
  })
  cutaway(w,roof,()=>w.endPhoto?1:smoothstep(w.player.z,1.889,3.663))
  occluder(w,[0,3.188,1.42],[7.398,.118,3.402])
  const foreground=w.moving(b=>{
    hedge(b,-.062,bottom,6.853,8.377,1.687,true,351,1.11)
    hedge(b,3.981,bottom,5.963,2.371,1.211,false,851,.532)
    b.box(-.184,bottom+.177,6.993,8.281,.289,.313,concrete)
  })
  cutaway(w,foreground,()=>1-smoothstep(w.player.z,2.461,4.116))
  const rainLamp=w.light.lamp([.016,2.913,.546],'e9f4cf',1.764,4.113)
  w.tune(m=>rainLamp.dim(m==='night'?2.383:m==='rain'?1.446:.336))
  canopyShade(w,-3.357,5.672,6.737,5.618,915)
  sunShaft(w,[-4.484,6.695,5.311],[-1.616,bottom+.011,3.041],1.616,.137)
  // Enclose the service alley between yard (x=-4.33) and gym (x=-5.82), plus the
  // west campus apron (kept below y=-0.36 so it never pokes through festival's y=0 floor
  // when festival is visible, while sealing the left edge whenever festival fades out)
  // and the south/south-west campus grounds behind the foreground hedge.
  b.box(-10.8,bottom-.12,1.6,13.0,.24,11.6,repeat('8e9394','concrete',7,6,.22))
  b.flat(-5.08,bottom+.006,3.15,1.44,6.3,repeat('949893','concrete',1.2,4,.22))
  b.flat(-5.18,bottom+.012,4.45,.72,3.5,repeat('78906b','grass',.8,2.5))
  b.flat(-11.4,bottom+.008,1.6,11.2,11.2,repeat('7d956e','grass',6,6))
  b.flat(-7.6,bottom+.012,1.6,3.4,11.2,repeat('b6afa0','paver',2.2,7,.2))
  b.box(-4.48,bottom+.45,1.8,.22,.9,.24,concrete)
  b.box(-5.85,bottom-.15,11.6,20.4,.3,10.6,repeat('889087','concrete',10,6))
  b.flat(-5.85,bottom+.006,11.6,20.2,10.4,repeat('78916b','grass',11,6))
  b.flat(-2.2,bottom+.012,8.4,13.0,1.6,repeat('b6afa0','paver',9,1.2,.2))
  verge(b,-4.2,bottom+.015,10.8,12.4,4.2,72,619)
  b.box(-5.6,bottom+.36,14.8,19.2,.72,.38,repeat('b46b58','brick',9,.5))
  hedge(b,-5.6,bottom+.3,14.2,18.6,1.35,true,509,.95)
}
export function yard(w:World){
  w.bounds=[-4.012,3.911,0,6.238]
  w.height=(x,z)=>Math.abs(x)<cap+.143?bottom+step*clamp(3-Math.max(0,Math.ceil((z-land)/run)),0,3):bottom
  w.restrict=(x,z)=>z>.277||Math.abs(x)<.721
  w.entry={x:-.082,z:1.912,dir:4}
  w.camera([-.264,1.067,1.816],8.358,22.472,-24.121,{followX:.843,followZ:.711,xMin:-2.377,xMax:2.461,zMin:.113,zMax:5.12,fov:26.562})
  outdoor(w,{center:[.011,1.861,3.368],span:13.36,focus:1.677,falloff:.991,blur:1.233,horizon:.723,fog:[16.43,32.176],
    look:m=>({exposure:1.012,tint:m==='sunset'?'f2edef':'ebf7ff',lights:m==='day'?.218:m==='night'?1:.591,vignette:.486,actor:m==='night'?.712:.744})})
  paving(w);shelter(w)
  const shadow=w.moving(b=>{b.ao(-.094,.024,.767,2.466,.874,.841);b.ao(-.435,.033,.516,.916,.502,.768)})
  w.hot('后门的午休',.441,2.282,{kind:'snap',r:1.347,stamp:'借我躺五分钟',effect:()=>{
    const p=w.player
    const v=w.view,{x,z,dir,lift,seated,costume}=p
    p.wear('cafe')
    p.place(-.148,.927);p.walk(0);p.dir=0;p.seated=p.who===0?'nap':'mat';p.lift=.009
    p.contact.visible=false
    w.camera([-.982,1.053,.936],7.244,15.273,-32.63,{followX:0,followZ:0,fov:27.41})
    w.endPhoto=()=>{
      p.place(x,z);Object.assign(p,{dir,lift,seated});p.wear(costume)
      p.contact.visible=!p.seated
      w.view=v;w.endPhoto=undefined
    }
  }})
  w.hot('在台阶上躲一会儿',.114,.918,{kind:'rest',r:1.024,stamp:'熄火的一里',effect:()=>{
    const p=w.player
    w.sit(.004,.847,0,[.174,1.784],.046)
    p.wear('cafe');p.seated=p.who===0?'nap':'mat';p.walk(0)
  }})
  w.inspect('两团小小的颜色',-.976,.362,['蓝色和黄色都有点融化了。','似乎是从某个人的头发上掉下来的。'],'熔点很低',.844)
  w.inspect('扫帚和蓝色簸箕',-2.596,.691,['把琴盒立在这里，再握住扫帚柄。','要是有人来找，就说我正在做值日。'],'清扫委员',1.283)
  w.hot('收拾围裙',-3.745,1.752,{r:1.184,kind:'inspect',effect:()=>{
    w.player.wear(w.player.costume==='cafe'?'':'cafe')
  },lines:['把衣角的草屑拍干净，再帮隔壁班把扫帚放回去。']})
  w.frames.push(dt=>{
    const curled=w.player.seated==='nap'&&w.player.who===0
    shadow.visible=w.active&&curled
    w.player.scale=curled?.913:1
    if(w.endPhoto)return
    const k=w.player.seated?1:0
    const v=w.view
    v.target[1]=damp(v.target[1],1.067-.434*k,5.23,dt)
    v.pitch=damp(v.pitch,22.472-7.114*k,5.381,dt)
    v.yaw=damp(v.yaw,-24.121-8.653*k,5.231,dt)
    v.width=damp(v.width,8.358-2.516*k,5.262,dt)
  })
}
