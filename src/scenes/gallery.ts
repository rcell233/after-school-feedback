import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {half,smoothstep,damp} from '../engine/math'
import {cutaway,occluder,dust,beam} from '../engine/effects'
import {hedge,tree,pot,verge} from './green'
import {schoolArrow,schoolSlide,bunting,rosette,candy,ivory,ink,aluminium,white} from './schoolTrim'
import {pane,spout} from './architecture'
import {ac,clock} from './dressing'
import {flight} from './venueProps'
import {passer} from './extras'

const rail=metal('628080',.41),plaster=paint('d2cdbd','stucco',.123)
const crew='45354c'
function programme(b:Kit){
  return b.art.make('programme',348,296,d=>{
    const fill=(c:string,x:number,y:number,w:number,h:number)=>{d.fillStyle='#'+c;d.fillRect(x,y,w,h)}
    const txt=(s:string,x:number,y:number,h:number,c:string,width=318)=>{
      d.fillStyle='#'+c;d.font='bold '+h+'px "Yu Gothic","Microsoft YaHei",sans-serif'
      d.textAlign='center';d.textBaseline='middle';d.fillText(s,x,y,width)
    }
    fill(ivory,0,0,348,296);fill('ac484d',6,6,336,66)
    txt('第 31 回 秀 華 祭',174,26,23,'f8c997')
    txt('体 育 館 ス テ ー ジ',174,54,25,ivory)
    const list=[['10:30','吹 奏 楽 部'],['11:30','ク ラ ス 発 表'],['12:10','ダ ン ス 部'],['13:00','結 束 バ ン ド'],['14:00','閉 会 式']]
    for(let j=0;j<5;j++){
      const y=75+37*j
      fill(j===3?'f690a2':j%2?'d5e5d7':'f0daca',7,y,333,34)
      fill(j===3?'ad3655':'528286',9,y+2,99,30)
      txt(list[j][0],59,y+18,22,ivory)
      txt(list[j][1],223,y+17,23,crew,218)
    }
    txt('★  大 き な 拍 手 を ！ ★',174,278,19,'a14d64')
  },.133)
}

function bridge(w:World){
  const b=w.kit
  b.box(-7.631,-.316,0,15.266,.627,3.693,repeat('89888a','concrete',7.619,1.842))
  b.flat(-7.635,.001,0,3.689,15.236,repeat('b9a888','floor',1.326,5.137,.266),half)
  b.flat(-7.656,.006,0,15.204,1.838,repeat('92ab9e','paver',10.451,1.27,.216))
  for(let j of [-1,1]){
    b.flat(-7.641,.012,.904*j,15.242,.055,'f6dfbb')
    b.flat(-7.654,.013,.836*j,15.19,.017,metal('bb8d6c'))
    b.ao(-7.598,.015,1.823*j,17.226,1.173,.64,true)
  }
  b.flat(-1.253,.021,0,2.424,2.637,repeat('485b62','cloth',4,4))
  for(let i=-9;i<=9;i++)b.flat(-1.256+i*.123,.026,0,.031,2.589,'566f73')
  b.flat(-14.787,.017,0,.97,2.274,repeat('556872','cloth',2,4))
  b.section('Gallery: window mullions, clock and festival notices',()=>{
    b.box(-7.623,.422,-1.868,15.411,.893,.219,repeat('e1dacc','stucco',7.632,.546))
    for(let y of [.144,.881,2.812,3.21])b.box(-7.616,y,-1.816,15.347,.134,.187,y===.881?paint('865439','wood',.313):rail)
    for(let k=0;k<=8;k++){
      const x=-.049-1.899*k
      b.box(x,1.682,-1.804,.106,3.357,.164,white)
      b.box(x,.499,-1.71,.168,.968,.127,rail)
      if(k<8){
        const blocked=k===1||k===2||k===5||k===7
        b.box(x-.936,3.019,-1.835,1.835,.378,.086,paint('83a6a7','blinds',.214,-.328))
        if(blocked){
          b.box(x-.948,1.804,-1.828,1.837,1.875,.083,plaster)
        }else{
          const glass=paint('a9bfc0','glass',.39,.128)
          for(let i=0;i<2;i++){
            const a=x-.504-.891*i
            b.face(a,1.802,-1.823,.872,1.801,{c:'c5d7ea',blend:true,glow:.013})
            b.box(a,2.331,-1.813,.894,.051,.061,white)
            b.box(a,2.555,-1.835,.884,.399,.054,glass)
          }
          b.box(x-.947,1.819,-1.818,.063,1.871,.064,aluminium)
          b.box(x-.928,1.563,-1.745,.209,.041,.073,aluminium)
          const haze=beam(w,[x-1.315,2.03,-2.817],[x-.358,.012,.827],.679,1.074,'ffe6a6',.094,true)
          w.tune(m=>haze.gain.value=m==='sunset'?.137:m==='day'?.091:.009)
        }
        if(k===5||k===7){
          b.box(x-.934,1.865,-1.745,1.46,1.271,.087,paint('a15643','wood'))
          b.face(x-.934,1.862,-1.689,1.413,1.194,programme(b))
          for(let s of [-1,1])rosette(b,x-.92+.686*s,2.479,-1.616,.104,candy[(k+s)%8])
        }
      }
    }
    schoolArrow(b,-4.347,2.182,-1.636,.133,'← 体育館','a84657',2.284)
    schoolArrow(b,-4.543,1.661,-1.621,.121,'校舎・中庭 →','42727a',2.137)
    for(let j=0;j<3;j++)b.face(-2.587-j*.427,1.402+.244*j,-1.657,.425,.589,sticker(2+j),0,.167*j-.161)
    clock(b,-2.649,2.395,-1.651,.317,'376479',true,12.728)
    for(let i=0;i<4;i++)bunting(b,[-.021-3.786*i,3.155,-1.576],[-3.815-3.786*i,3.191,-1.591],12,.342,5+i)
  },.59)
  for(let x of [-.293,-4.137,-7.786,-11.514,-14.971]){
    const frame=w.moving(b=>b.section('Gallery: truss and strip light',()=>{
      b.box(x,3.184,-.017,.157,.209,3.847,rail,.013)
      b.box(x,1.531,1.801,.131,3.127,.127,rail)
      for(let s of [-1,1])b.rod([x,2.656,1.808*s],[x,3.136,1.238*s],.037,white)
      b.box(x,2.999,-.164,.359,.129,1.988,aluminium)
      for(let s of [-1,1])b.box(x+.091*s,2.914,-.135,.061,.044,1.788,lit('fff4da',-2.756))
    },.519))
    cutaway(w,frame,()=>smoothstep(Math.abs(w.player.x-x),1.472,3.448))
    const lamp=w.light.lamp([x,2.784,-.326],'ffe3c4',2.177,5.988)
    w.tune(m=>lamp.dim(m==='night'?2.781:m==='sunset'?1.679:1.412))
  }
  // The middle bay sits underneath the second run of the school staircase.
  // The roof projects past the wall in front of the entrance only, with a narrow clear strip.
  const cover=w.moving(b=>b.section('Gallery: stair roof',()=>{
    for(let i=0;i<5;i++){
      const x=-.53-i*1.146,y=i===1||i===2?3.283:3.422
      b.box(x,y,0,1.16,.105,3.947,repeat('828e91','siding',1.836,4.792,.338))
      b.box(x,y+.071,-.007,.058,.059,4.016,white)
    }
    b.box(-2.789,3.243,1.937,5.716,.162,.109,aluminium)
    b.box(-.048,3.253,0,.163,.202,3.984,aluminium)
    schoolArrow(b,.061,3.097,0,half,'体育館 →','496761',2.002)
    bunting(b,[.139,2.918,-1.821],[.14,2.94,1.796],12,.361,4)
  },.603))
  cutaway(w,cover,()=>smoothstep(w.player.x,.787,3.296))
  // The gallery owns both faces of this partition. The yard used to
  // draw another pair of walls and a lintel through the same door.
  const rear=()=>w.observer==='yard'||Math.cos(w.streetYaw)<.25?1:0
  for(const [start,end,solid] of [[-15.249,-13.591,0],[-13.591,-10.211,1],[-8.309,-5.014,1],[-5.014,0,0]]){
    const x=(start+end)/2,width=end-start
    b.box(x,.121,1.813,width,.225,.156,rail)
    const ledge=w.moving(b=>b.section('Gallery: courtyard balustrade',()=>{
      if(solid){
        b.box(x,1.77,1.841,width,3.23,.178,repeat('a7a39d','stucco',2.1,2.542,.177))
        return
      }
      b.box(x,.711,1.836,width,1.072,.164,plaster)
      b.box(x,1.199,1.819,width,.111,.23,rail)
      b.box(x,2.77,1.841,width,1.23,.127,plaster)
      for(const side of [-1,1])b.box(x+side*(width*.5-.046),1.69,1.819,.092,1.053,.197,rail)
    },.598))
    cutaway(w,ledge,rear)
  }
  const lintel=w.moving(b=>b.box(-9.26,3.258,1.841,1.902,.254,.178,plaster))
  cutaway(w,lintel,rear)
  schoolSlide(w,'backsteps',-9.26,1.846,0,1.697,'裏 口','裏 口',true,rear)
  b.flat(-9.275,.029,1.171,1.353,.436,b.art.label('裏 口 ↓',ivory,'336e74',.159,3.024,39))
  b.flat(-4.432,.022,-.127,2.286,.573,b.art.label('◀ 体育館',ivory,'ad454a',.224,4.072,37))
  b.flat(-12.361,.022,.136,1.819,.557,b.art.label('中 庭 ▶',ivory,'386362',.207,3.34,32))
  // Keep both entrance mats clear, including the first stride in from
  // either jamb. The equipment remains under the programme by the wall.
  flight(b,-12.514,.013,-1.157,1.056,.674,.683,.071,9)
  flight(b,-12.505,.702,-1.162,1.019,.391,.606,-.053,3)
  w.block(-12.51,-1.162,1.104,.675,.172)
  pot(b,-2.683,0,-1.316,1.277,'b56658',4)
  w.block(-2.683,-1.316,.456,.389,.13)
}

function beyond(w:World){
  const b=w.kit
  b.box(-9.2,-.73,-7.511,29.0,.437,11.494,repeat('a5a7a2','pavement',14,6))
  // The school yard goes on to all sides and is lost in the haze. The strips
  // beside the walkway used to end like the edge of a table.
  b.flat(-7.6,-.549,2.1,118,118,repeat('a3a39f','concrete',43,43,.2))
  // Only the face of the front wing towards the walkway. Seen from the other
  // side it would be a wall with no house behind it.
  const wing=w.moving(b=>b.section('Passage: facing wing',()=>{
    for(let j=0;j<3;j++){
      const y=3.161*j
      b.box(-6.8,y+1.341,-9.098,19.2,3.233,.723,repeat('aea8a9','stucco',8,2))
      b.box(-6.8,y+2.981,-8.773,19.4,.211,.762,white)
      for(let i=-1;i<4;i++)pane(b,-2.039-4.01*i,y+1.461,-8.694,3.641,1.373,4,'9c9490',.316)
    }
    ac(b,-6.146,3.358,-8.129);ac(b,-7.621,3.357,-8.166)
    spout(b,-10.011,-8.616,6.614)
  },0.536))
  cutaway(w,wing,()=>Math.cos(w.streetYaw)<-.24?0:1)
  hedge(b,-8.642,-.514,-6.282,12.921,1.477,true,51)
  b.section('Passage: zelkova',()=>{
    tree(b,-8.677,-.501,-5.318,6.942,161,1,.861)
  },0.536)
  b.section('Passage: maple',()=>{
    tree(b,-1.725,-.496,-5.697,7.191,543,0,.768)
  },0.536)
  b.section('Passage: awning',()=>{
    for(let x of [-5.661,-1.86,-11.384]){
      b.rod([x,2.971,-1.897],[x,1.815,-4.068],.054,ink)
      b.rod([x,1.664,-1.987],[x,1.841,-4.116],.036,rail)
    }
    b.box(-6.406,2.354,-2.991,12.847,.09,2.461,repeat('94958d','siding',8.163,1.371),0,[-.477,0,0])
  },0.536)
  // South-east & south perimeter campus lawn/courtyard (y = -0.516 matches yard ground,
  // stays cleanly below fair's y = 0 slab and east of yard's east wall at x = -4.96).
  const g=-.516
  b.box(1.8,g-.15,9.2,13.6,.3,14.8,repeat('8e9394','concrete',7,8))
  b.flat(-1.95,g+.004,3.15,6.0,2.6,repeat('9e9d97','concrete',3.6,1.6,.22))
  b.flat(2.1,g+.008,10.2,13.0,12.2,repeat('78916b','grass',8,7))
  verge(b,-1.8,g+.012,6.8,5.4,5.2,64,412)
  // Concrete footpath & curb continuing alongside the gallery plinth
  b.box(-1.95,g+.045,4.45,6.0,.09,.16,repeat('b4b0a6','concrete',4,.15))
  b.flat(-1.95,g+.014,5.4,6.0,1.65,repeat('b7b0a1','paver',5,1.4,.18))
  // Low brick planter & hedge extending fair's south garden border (z = 3.85)
  b.box(-2.48,g+.44,3.92,4.9,.88,.44,repeat('b96454','brick',2.6,.54))
  b.box(-2.48,g+.9,3.92,5.02,.08,.52,white)
  hedge(b,-2.48,g+.42,3.88,4.75,1.05,false,614,.74)
  // Service utility condenser & bike-rack accent against yard's outer east wall
  b.at(-4.72,g+.55,2.85,half,()=>ac(b,0,0,0))
  for(let i=0;i<4;i++){
    const z=5.8+i*.68
    b.rod([-4.62,g+.02,z],[-4.62,g+.58,z],.024,aluminium,6)
    b.rod([-4.62,g+.58,z],[-3.88,g+.58,z],.024,aluminium,6)
    b.rod([-3.88,g+.58,z],[-3.88,g+.02,z],.024,aluminium,6)
  }
  hedge(b,2.6,g,12.8,12.4,1.55,true,728,1.04)
  // Seen from the south they stand between the lens and the way from the
  // court to the walkway. One step used to bring them back in front of it.
  b.section('Passage: south trees',()=>{
    tree(b,-.8,g,8.9,6.2,711,0,.82)
    tree(b,3.8,g,7.4,6.8,823,1,.86)
  },{padding:.536,open:()=>Math.cos(w.streetYaw)>.31&&(w.observer==='fair'||w.observer==='gallery'&&w.player.x>-7.6)})
  // South-west service strip between yard (x=-13.66) and festival (x=-15.08) + far south lawn
  b.flat(-14.36,g+.005,5.0,1.44,6.3,repeat('969894','concrete',1.2,4,.22))
  b.flat(-19.5,g+.006,12.4,12.2,8.6,repeat('78916b','grass',7,5))
  hedge(b,-18.8,g,10.6,9.4,1.35,true,904,.92)
}
export function gallery(w:World){
  // Spawn just west of fair's alpha-fade threshold (-8.076) so fair never ghosts translucent tents in the upper-right sky
  w.entry={x:-8.12,z:.182,dir:6}
  w.bounds=[-15.249,0,-1.526,1.846]
  w.restrict=(x,z)=>z<=1.505&&x>=-14.91&&x<=-.302
  w.camera([-7.45,1.153,-.264],10.193,21.126,13.727,{followX:.952,followZ:.667,xMin:-14.861,xMax:.473,zMin:-1.164,zMax:1.782,fov:25.266})
  w.light.center.set(-7.821,1.879,-.044);w.light.span=22.512
  occluder(w,[-7.653,3.405,.016],[15.319,.211,3.786])
  dust(w,[-7.521,1.624,-.744],[15.277,3.299,2.417],357,'ffe09b',.48)
  const rain=dust(w,[-7.424,3.121,-4.782],[15.047,7.486,5.343],875,'bbd3fd',.672,true)
  w.tune(m=>{
    const dusk=m==='sunset',night=m==='night'
    rain.visible=m==='rain'
    w.paint({top:night?'677398':dusk?'b0aac8':'c9d6f0',bottom:night?'55506d':'8a7781',
      sun:dusk?'ffb655':'ffeabd',power:night?.411:m==='rain'?.553:dusk?3.122:2.342,
      direction:dusk?[-6.671,4.011,-8.011]:[-4.167,7.337,-8.891],
      actor:night?.659:.812,lights:night?1:dusk?.523:.268,
      fog:dusk?'f8c98f':night?'454776':'d5e6ef',fogNear:15.638,fogFar:29.641,bloom:dusk?.342:.243,vignette:.461,exposure:1.063,
      focus:1.747,blur:1.269,falloff:.928,tint:dusk?'fff9fd':'fffbff'})
  })
  bridge(w);beyond(w)
  w.inspect('体育馆的节目表',-10.392,-1.482,['前面是舞蹈部，后面是闭幕式。','「结束乐队」四个字的底下，被人用粉色记号笔描了两遍。'],'闭幕式之前',1.557)
  w.inspect('送错地方的器材',-12.495,-.949,['盖子上贴着灯光组的绿胶带。两排插头、一捆线，最底下躺着一根断掉的吉他弦。'],'绿胶带',1.191)
  w.hot('最后一组',-4.217,-1.412,{r:1.468,kind:'listen',lines:['脚下一阵轻响。隔着木地板，脚跟和脚尖也能分清底鼓和军鼓。']})
  passer(w,13,[[-1.144,-.641,2.726,0],[-5.516,-.941],[-7.327,-.986],[-10.242,-1.013,2.332,4],[-11.312,-.878],[-11.492,-.877,4.913,6],[-9.699,-.704],[-4.526,-.572]],1.247,.974)
  w.frames.push(dt=>{
    const k=smoothstep(-w.player.x,8.217,13.834)
    w.view.yaw=damp(w.view.yaw,13.727+5.996*k,4.761,dt)
    w.view.pitch=damp(w.view.pitch,21.126+3.667*k,4.831,dt)
  })
}
