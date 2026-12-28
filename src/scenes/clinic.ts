import * as T from 'three'
import {wallSide} from '../engine/roomSection'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {metal,paint,repeat} from '../engine/art'
import {PI,half,damp,smoothstep,color,type V3} from '../engine/math'
import {cutaway} from '../engine/effects'
import {campusWindow,campusLight,campusFacade} from './campus'
import {curtain,patch,cushion} from './textiles'
import {caseStand} from './instruments'
import {satchel} from './education'
import {bottle} from './venueProps'
import {clock,ac} from './dressing'
import {pot,tree,hedge} from './green'
import {pane} from './architecture'
import {groupPortrait} from './extras'

const tube=metal('eee9df',.311),rail=metal('b2aaac'),plaster=paint('eee0d6','stucco')
const linen=paint('fff5eb','cloth',.059),sage=paint('b0c692','cloth',.079,.054)

function infirmaryBed(b:Kit,x:number,id:number){
  b.at(x,0,-.116,0,()=>{
    b.box(0,.463,.054,1.654,.104,2.968,tube,.033)
    b.box(0,.599,.041,1.599,.237,2.917,paint('e7dfd9','cloth'),.077)
    b.box(0,.744,.041,1.624,.165,2.936,linen,.047)
    for(let s of [-1,1]){
      for(let j of [-1,1]){
        b.cyl(j*.774,.396,1.537*s,.035,.603,tube,9)
        b.box(j*.774,.139,1.537*s,.071,.117,.163,rail)
        b.cyl(j*.774,.092,1.537*s,.072,.069,metal('66575f'),8,.072,[0,0,half])
        b.ao(j*.774,.004,1.537*s,.549,.634,.702)
      }
      b.at(0,0,1.537*s,0,()=>{
        const h=s>0?.972:1.176
        b.wire([[-.773,.396,0],[-.773,h-.166,0],[-.736,h-.044,0],[-.641,h,0],[.635,h,0],[.733,h-.043,0],[.774,h-.177,0],[.774,.363,0]],.035,tube,24)
        for(let k=-2;k<=2;k++)b.cyl(.253*k,h*.5+.227,0,.018,h-.424,tube,7)
        b.box(0,.424,0,1.553,.061,.064,tube)
      })
      b.box(0,.312,1.453*s,1.581,.061,.071,rail)
      b.box(s*.724,.28,.019,.055,.061,2.934,rail)
    }
    const sheet=(s:number,t:number):V3=>{
      const u=2*s-1,v=t*2.196-.714,edge=Math.max(0,Math.abs(u)-.777)*4.487
      const tuck=.322*edge**1.246
      const ripple=.014*Math.cos(s*39+Math.sin(t*9))+.011*Math.cos(t*19+.993*s)
      const hill=(id===1?.155:.071)*Math.sin(s*PI)**1.258*Math.sin(t*PI)
      const y=.882+hill-tuck+.057*Math.sin(t*PI)**.822+.031*Math.sin(t*PI*3+.734*s)+ripple
      return [u-.083*edge*edge*Math.sign(u)+.024*Math.sin(28*t)*edge,y,v+.066*Math.sin(u*5.412)-.027*edge]
    }
    patch(b,26,18,sheet,paint(id===1?'f4ede4':'e7e2db','cloth',.091))
    patch(b,26,3,(s,t)=>{
      const [x,y,z]=sheet(s,t*.117)
      return [x,y+.029+.031*Math.sin(t*PI),z-.036]
    },paint('fff9f0','cloth'))
    patch(b,26,4,(s,t)=>{
      const [x,y,z]=sheet(s,1)
      return [x,y-.317*t,z+t*.007]
    },paint('e7ddd9','cloth'))
    cushion(b,.023,.914,-.978,1.135,.29,.629,'fff7eb',.036)
    b.ao(0,.015,.042,2.417,4.092,.724,true)
    b.ao(0,.016,.112,1.993,3.813,.394,true)
  })
}

function drape(b:Kit,x:number,full:boolean){
  const len=3.887
  b.at(x,0,-1.944,-half,()=>{
    b.box(len/2,3.247,0,len,.082,.111,rail)
    for(let a of [.289,1.737,3.599]){
      b.wire([[a,3.261,0],[a,3.317,.063],[a,3.524,.064],[a,3.667,0],[a,4.182,0]],.017,rail,11)
    }
    const span=full?3.44:.471
    for(let k=0;k<11;k++)b.ring(.118+span*k/10,3.198,.002,.064,.011,rail,[0,half,0],8)
    curtain(b,.118+span*.5,.174,.026,span,2.963,full?12:5,{...sage,wind:.016},.066,full?-.031:-.112)
    if(!full)b.box(.283,1.191,.049,.459,.111,.315,paint('94a378','cloth'),.041)
    b.ao(span*.5+.171,.014,.027,span*1.311,1.166,.416,true)
  })
}
function cart(b:Kit,x:number,z:number){
  b.at(x,0,z,0,()=>{
    for(let s of [-1,1])for(let t of [-1,1]){
      b.cyl(s*.344,.588,t*.232,.019,.983,rail,8)
      b.cyl(s*.344,.061,t*.232,.066,.043,rail,8,.066,[0,0,half])
    }
    b.box(0,.273,0,.721,.051,.508,tube,.016)
    b.box(0,1.079,0,.789,.044,.59,tube,.012)
    b.box(0,1.101,0,.739,.014,.543,'eee6ce')
    bottle(b,-.201,1.119,.021,'96754e','ebdcbb',.964)
    b.box(.116,1.208,-.031,.302,.182,.163,'e2efd9',.018)
    b.label(.124,1.218,.059,.277,.118,'ガーゼ','5f8b74','',.122)
    for(let i=0;i<4;i++)b.box(-.028,.327+i*.07,.034,.43,.076,.361,paint(i%2?'efe5dc':'e6e0ce','cloth'),.019)
    b.ao(0,.009,.136,1.489,.929,.632)
  })
}

function exterior(w:World){
  const b=w.kit,g=-4.392
  // Exterior 1F stucco skirt & concrete 2F ledges outside the west infirmary windows and south edge
  b.box(-9.36,-2.15,1.82,.18,4.52,7.96,repeat('e5dbd0','stucco',.4,2.4))
  b.box(-9.42,.02,1.82,.26,.2,8.02,rail)
  b.box(-4.65,-2.15,5.66,9.56,4.52,.22,repeat('e5dbd0','stucco',4.5,2.4))
  campusFacade(b,-4.65,5.77,0,9.549,3)
  campusFacade(b,-9.45,1.82,-half,7.959,3)
  // Sunlit 1F west & south campus garden (strictly west of x=-9.36 and south of z=5.66; clear of hall & rooftop)
  // The strips south of the wing's corner are in the section below.
  const garden=(from:number,to:number)=>{
    const z=(from+to)/2,d=to-from
    b.box(-17.8,g-.18,z,17.2,.36,d,repeat('c7c2b2','pavement',10,d*.522))
    b.flat(-17.8,g+.005,z,16.8,d,repeat('7d9670','grass',10,d*.53))
    b.flat(-12.6,g+.012,z,2.6,d,repeat('dcd2ba','paver',2.2,d*.645,.18))
  }
  garden(-11.2,5.6)
  // Looking south this strip lay so far off that the haze of the room
  // bleached it, trees and all. There the garden of the campus takes over.
  b.section('Ward: south garden',()=>{
    garden(5.6,15.6)
    tree(b,-11.8,g,8.6,7.9,734,0,.88)
    b.box(-5.2,g-.18,11.6,19.4,.36,12.0,repeat('c7c2b2','pavement',10,6))
    b.flat(-5.2,g+.005,11.6,19.0,11.6,repeat('7d9670','grass',10,6))
    b.flat(-4.6,g+.012,8.2,14.2,2.2,repeat('dcd2ba','paver',9,1.8,.18))
    hedge(b,-4.8,g,10.2,12.6,1.25,true,427,.88)
    tree(b,-5.4,g,12.4,7.6,845,1,.86)
  },{permanent:true,open:()=>Math.cos(w.streetYaw)<-.45})
  // Top-left 1F campus ground fill south of rooftop (z in [-6.5, -2.18])
  b.box(-8.22,-2.22,-4.34,2.28,4.42,4.34,repeat('dfd7c8','stucco',1.5,2.4))
  b.flat(-8.22,g+.005,-4.34,2.28,4.34,repeat('7d9670','grass',2,3))
  // Campus hedges & leafy zelkova/cherry trees outside the infirmary windows
  hedge(b,-11.0,g,1.8,14.4,1.25,false,318,.84)
  tree(b,-12.2,g,-2.2,8.1,512,0,.92)
  tree(b,-13.0,g,3.2,8.6,623,1,.94)
  // Distant Shin-Koenji neighborhood / school annex across the west garden
  b.at(-22.2,g,1.4,half,()=>{
    b.box(0,4.6,0,25.2,9.4,.8,repeat('e6dfd2','stucco',11,4))
    b.box(0,9.35,.15,25.4,.32,1.1,rail)
    for(let fl=0;fl<3;fl++)for(let j=-3;j<=3;j++){
      pane(b,j*3.4,1.7+fl*3.0,.44,2.5,1.4,3,'9c9793',.32)
    }
  })
  // Time-of-day responsive anime sky backdrop closing west & south horizon
  const skyMat=new T.ShaderMaterial({
    uniforms:{top:{value:color('78bdf0')},mid:{value:color('cfe9fb')},low:{value:color('f7ecd6')}},
    vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}`,
    fragmentShader:`varying vec2 uv0;uniform vec3 top,mid,low;
      void main(){
        vec3 c=mix(low,mid,smoothstep(.08,.52,uv0.y));
        c=mix(c,top,smoothstep(.48,.96,uv0.y));
        gl_FragColor=vec4(c,1.);
      }`,side:T.FrontSide,depthWrite:false
  })
  const westSky=new T.Mesh(new T.PlaneGeometry(44,24),skyMat)
  westSky.position.set(-25.4,5.6,1.5);westSky.rotation.y=half
  const northSky=new T.Mesh(new T.PlaneGeometry(24,24),skyMat)
  northSky.position.set(-16.5,5.6,-12.2)
  // Horizon planes must not become foreground on reverse angles or
  // write into the scene depth read by the adjoining rooms.
  westSky.renderOrder=northSky.renderOrder=-100
  w.scene.add(westSky,northSky)
  w.tune(m=>{
    const palette=m==='sunset'?['5b588f','e89c78','ffd39a']:m==='night'?['141c3c','24325c','36416b']:m==='rain'?['7888a4','9eb0c8','c4d0dd']:['64b0eb','bee4fb','f7f0db']
    skyMat.uniforms.top.value.copy(color(palette[0]))
    skyMat.uniforms.mid.value.copy(color(palette[1]))
    skyMat.uniforms.low.value.copy(color(palette[2]))
  })
}

export function clinic(w:World){
  const b=w.kit
  w.entry={x:-4.475,z:2.959,dir:4}
  // End.accepts supplies the actual opening. A wider cut here let a
  // shoulder pass beside a closed panel and stand inside the jamb.
  w.bounds=[-8.876,-.379,-1.637,4.835]
  w.camera([-4.771,1.211,1.876],10.379,18.774,7.784,{followX:.671,followZ:.628,xMin:-6.069,xMax:-1.325,zMin:-.688,zMax:2.427,fov:26.831})
  campusLight(w,-9.123,[-.239,2.583],7.737,9.312,[-4.604,1.945,1.784],()=>windowBay.weight)
  w.tune(m=>w.paint({tint:'fff5f5',vignette:.481,lights:m==='sunset'?.314:m==='day'?.477:.811,bloom:m==='day'?.261:.247}))
  exterior(w)
  b.box(-4.632,-.158,1.798,9.315,.307,7.756,'a87863')
  b.flat(-4.624,0,1.806,7.747,9.279,repeat('bb886f','floor',4.118,3.977,.327),half)
  const rear=wallSide(w,'Ward: head wall','-z',[-4.634,-2.017,9.351,.39,.102,4.389])
  const windowBay=wallSide(w,'Ward: windows','-x',[-9.163,1.811,.438,7.813,.013,4.382])
  b.box(-4.632,.094,-2.064,9.338,.192,.221,'896051')
  rear.part(()=>{
    b.box(-4.626,2.14,-2.064,9.338,4.326,.223,plaster)
    b.box(-4.649,.102,-1.929,9.311,.205,.117,'865f56')
    b.box(-4.66,4.011,-1.756,9.315,.482,.513,'e0d5c4')
  })
  windowBay.part(()=>{
    b.box(-9.42,4.36,1.82,.32,.24,8.02,rail)
    b.box(-9.227,.493,1.852,.214,.999,7.839,plaster)
    b.box(-9.223,3.944,1.841,.251,.937,7.823,plaster)
    b.box(-9.136,.961,1.751,.322,.081,7.821,rail)
    for(let i=0;i<2;i++){
      const z=-.051+i*3.734
      b.at(-9.13,0,z,half,()=>{
        campusWindow(b,0,.943,0,3.531,2.512,4,false,-z,false)
        for(let j of [-1,1])b.box(j*1.824,2.211,.014,.236,4.347,.246,plaster)
      })
    }
  })
  for(let i=0;i<3;i++){
    const x=-7.682+2.811*i
    b.section('Ward: bed '+i,()=>infirmaryBed(b,x,i),{padding:.51,releasePadding:.22})
    w.block(x,-.076,1.613,3.102,.189)
    if(i<2)b.section('Ward: divider '+i,()=>drape(b,x+1.362,false),{padding:.487,releasePadding:.199})
  }
  const left=w.moving(b=>windowBay.part(()=>drape(b,-8.821,true)))
  cutaway(w,left,()=>smoothstep(w.player.x,-8.274,-6.002))
  w.block(-8.821,-.116,.145,3.44,.173)
  w.block(-6.322,-1.674,.336,.513,.09)
  w.block(-3.433,-1.689,.311,.542,.099)
  b.section('Ward rail',()=>{
    b.box(-4.702,3.25,1.975,8.264,.077,.073,rail)
    for(let i=0;i<7;i++)b.ring(-8.633+.077*i,3.198,1.977,.057,.011,rail,[0,half,0],7)
  },0.536)
  const railCut=w.moving(b=>b.section('Ward: folded privacy curtain',()=>{
    curtain(b,-8.342,.159,1.989,.577,2.984,6,{...sage,wind:.027},.073,-.069)
  },.616))
  cutaway(w,railCut,()=>smoothstep(w.player.x,-7.878,-5.63))
  b.at(-5.963,0,-.036,.118,()=>{
    b.cyl(0,.42,0,.334,.086,'7ca1a4',16)
    for(let s of [-1,1])for(let i of [-1,1])b.rod([.211*s,0,.219*i],[.167*s,.409,.169*i],.021,tube)
    b.ao(0,.007,0,1.028,.877,.631)
  })
  w.block(-5.963,-.036,.648,.648,.111)
  // Park the trolley beside the medicine cabinet. Across the first bed
  // aisle it stranded a walkable pocket behind the privacy curtain.
  b.foreground(-1.69,.654,4.864,.94,()=>cart(b,-1.69,4.864))
  w.block(-1.69,4.864,.789,.59,.147)
  b.foreground(-8.271,.627,1.521,.945,()=>caseStand(b,-8.271,.024,1.521,'242233',-.08,1.123))
  w.block(-8.286,1.521,.376,.253,.104)
  satchel(b,-7.846,0,1.889,.05,'232e47',true)
  w.block(-7.846,1.889,.459,.277,.132)
  rear.part(()=>{
    b.box(-8.126,1.521,-1.915,.279,.128,.094,'dbccc7')
    b.disc(-8.103,1.541,-1.864,.036,.023,'c33c44',8)
    ac(b,-1.733,3.499,-1.829)
    clock(b,-3.826,2.773,-1.855,.302,'816562',false,16.103)
  })
  b.ao(-4.733,.011,-1.838,12.517,1.156,.71,true)
  pot(b,-8.684,.014,3.931,1.136,'c59a77')
  w.block(-8.684,3.964,.482,.493,.153)
  b.box(-4.637,.093,5.529,9.372,.179,.226,rail)
  b.box(-4.632,.181,5.529,9.41,.044,.248,tube)
  b.section('Medicine cabinet',()=>{
    b.at(-.252,0,3.836,-half,()=>{
      b.box(0,.522,0,2.893,1.044,.716,'d5cdc1')
      b.box(0,1.067,0,2.973,.109,.749,tube)
      for(let i=-2;i<=2;i++){
        b.box(i*.551,.526,.378,.526,.87,.046,metal('eadccf'))
        b.box(i*.551,.816,.419,.237,.037,.049,rail)
        bottle(b,i*.307,1.131,.132,i%2?'967148':'b3d9d9','f1e4d4',1.115-(i%3)*.101)
      }
      b.box(-1.117,1.239,.031,.512,.241,.351,'8fbab8')
      b.label(-1.117,1.228,.209,.331,.161,'＋ ','ec6658','fff8ec',.191)
      b.box(.918,1.25,.092,.345,.234,.287,'ddd5c6')
    })
  },0.536)
  w.block(-.426,3.788,.787,2.935,.156)
  const support=w.friend(3,-5.959,.046,2,['你醒啦。先别急着起来，老师说要多躺一会儿。','你的那一段，我会一直记住。下次轮到我来接住了。'])
  support.wear('show');support.seated='bench';support.lift=.113;support.contact.visible=false
  const top=w.light.lamp([-4.876,3.122,-.415],'fff7e7',1.781,5.427)
  w.tune(m=>top.dim(m==='night'?2.074:1.565))
  w.light.lamp([-1.649,2.541,3.092],'ffd0bd',1.417,5.77)
  w.restSeat('在床沿歇一会儿',-4.798,1.504,{r:1.361,stamp:'帘子后的下午',seat:[-4.844,1.117],exit:[-4.801,1.986],lift:.539,
    lines:['闭上眼睛。隔壁体育馆里传来的掌声，还能听得很清楚。']})
  w.inspect('琴箱背带',-8.271,1.521,['背带的缝线有点松了。','被舞台灯烤热的那枚拨片，夹在红色的绒布里面。'],'散场之后',1.315)
  w.inspect('小小的急救箱',-.937,3.449,['医用胶带、棉签、粉色的创可贴。','连断掉的吉他弦也包好，放进了写有名字的纸袋里。'],undefined,1.384)
  w.hot('帘子缝里的光',-6.435,1.808,{kind:'snap',r:1.344,stamp:'没说完的那句话',effect:()=>{
    groupPortrait(w,[[-4.792,-.748,7,'bench',.626],[-3.249,.704,7],[-3.151,-.419,7],[-5.963,.032,2,'bench',.113]],
      {target:[-5.007,1.064,-.089],width:6.697,pitch:10.246,yaw:3.713})
  }})
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const k=w.seatExit?1:0
    w.view.width=damp(w.view.width,10.379-3.823*k,4.814,dt)
    w.view.pitch=damp(w.view.pitch,18.774-4.611*k,4.822,dt)
    w.view.target[1]=damp(w.view.target[1],1.211+k*.158,5.021,dt)
  })
}
