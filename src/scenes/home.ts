import type { World } from '../world/world'
import type { Kit } from '../engine/geometry'
import { paint,repeat,metal,lit } from '../engine/art'
import { half,smoothstep,damp,rng } from '../engine/math'
import { canopyShade,evergreen,tree,verge,pot,hedge,wreath } from './green'
import { gable,awning,pane,spout,vent } from './architecture'
import { patch } from './textiles'
import {rail,lanternPost} from './road'
import { outdoor,lampPool,sunShaft } from './outside'
import { animal } from './animals'
import {porchWall} from '../world/layout'
import {houseBack} from '../city/landmarks'
import {closure} from '../city/closure'
import type {Brick} from '../engine/sight'

function banner(b:Kit){
  // Hand-lettered, drooping cotton fixed only at the two upper corners.
  const ink=b.art.make('welcome',674,144,d=>{
    d.fillStyle='#fffdf2';d.fillRect(0,0,674,144)
    const r=rng(522)
    for(let i=0;i<751;i++){
      d.fillStyle='rgba(119,100,108,.069)';d.fillRect(r()*674|0,r()*144|0,r()*13|0,1)
    }
    d.strokeStyle='#c8bcbc';d.lineWidth=1;d.strokeRect(4,4,666,136)
    for(let i=0;i<2;i++){
      const x=i?664:10
      d.fillStyle='#735b53';d.beginPath();d.arc(x,10,4,0,6.284);d.fill()
      d.font='bold 40px KaiTi,serif';d.fillStyle='#292939'
      d.fillText('歓迎'[i],17,45+i*43)
    }
    d.font='bold 34px KaiTi,serif';d.fillText('！',23,125)
    d.font='900 66px KaiTi, "Yu Gothic", sans-serif'
    d.fillStyle='#282a38';d.textAlign='center'
    const phrase='結束バンド御一行様'
    for(let i=0;i<phrase.length;i++){
      d.save();d.translate(102+i*58,78+r()*7)
      d.rotate(r()*.118-.059);d.fillText(phrase[i],0,0,59);d.restore()
    }
    d.font='bold 26px KaiTi, "Yu Gothic", sans-serif'
    d.fillText('癒しのひと時を皆様に…',361,123,296)
    d.fillStyle='rgba(54,46,66,.09)'
    for(let j=0;j<4;j++)for(let side of [-1,1]){
      const x=side<0?0:674,s=side*-1
      d.beginPath();d.moveTo(x,4);d.lineTo(x+s*(88+18*j),39+j*23);d.lineTo(x+s*(26+8*j),11+j*12);d.fill()
    }
  })
  patch(b,44,8,(s,t)=>{
    const arc=4*s*(1-s),fold=Math.cos(42*s+1.4*t)*(1-arc)
    return [(s-.5)*5.111,.994*t-arc*.351+.021*fold,.124+.046*fold+.092*arc+.094*(1-t)]
  },{...ink,noShadow:false,wind:.015})
  for(let s of [-1,1]){
    b.rod([2.501*s,.954,.174],[2.649*s,1.163,.035],.014,'4b4240')
    b.disc(s*2.633,1.134,.046,.039,.053,metal('8d8d90'))
  }
}
function porch(w:World,houseSlot:number){
  const b=w.kit
  b.at(2.882,0,-2.48,0,()=>{
    // Concrete landing, dark walnut glazed door and shallow sloping canopy.
    for(let i=0;i<3;i++)b.box(0,.076+i*.151,.998-i*.137,2.919,.148,1.979-i*.27,repeat('c8c5bd','pavement',1.672,1.19),.014)
    // The inner face can stay when the door is open. A camera on the
    // far side of a closed house must not leave a floating door or awning.
    b.sight.part(houseSlot,'store',()=>{
    const door=paint('443438','wood',.24)
    const beam=w.moving(g=>{
      g.box(1.884,1.641,-2.299,.108,2.505,.199,door,.017)
      g.box(3.474,1.641,-2.299,.108,2.505,.199,door,.017)
    })
    beam.name='Front door jambs'
    const panel:Brick=[2.678,-2.301,1.467,.123,.876,2.778,0]
    // In the interior section use a glazed upper insert even before
    // approaching the sill. The moving wood frame and lock stay solid.
    const front=b.sight.register({label:'Goto house: front door',leaf:true,doorwayOf:houseSlot,
      boxes:[panel],open:()=>frontIsNear(w),hold:.045})
    b.sight.part(front,'shell',()=>w.moving(g=>{
      g.box(2.679,2.861,-2.302,1.72,.081,.151,door,.009)
    }))
    const leaf=w.moving(g=>{
      const walnut=paint('60403b','wood',.325)
      g.box(-.733,.216,0,1.467,.408,.123,walnut,.012)
      g.box(-.733,.124,0,1.37,.156,.133,door,.007)
      g.box(-.733,.414,0,1.478,.04,.139,metal('aa8266'),.006)
      for(const x of [-1.423,-.044])g.box(x,1.376,0,.087,1.916,.126,walnut,.008)
      for(let s of [-1,1]){
        for(const y of [.734,1.277])g.rod([-1.337,y,.068*s],[-1.337,y,.173*s],.021,'a39783')
        g.box(-1.337,1.001,.177*s,.056,.639,.052,metal('c7b796'),.019)
        g.disc(-1.338,1.451,.078*s,.047,.066,metal('c0aa8d'))
      }
      g.sight.part(front,'shell',()=>{
        for(const s of [-1,1])g.box(-.436,2.204,.087*s,.619,.123,.064,metal('897978'),.016)
        g.box(-.733,2.307,0,1.46,.066,.129,door,.006)
        g.box(-.733,1.346,0,1.293,1.853,.122,walnut,.006)
        for(let s of [-1,1])for(let i=0;i<4;i++){
          const x=-1.18+i*.305
          g.box(x,1.346,.066*s,.145,1.736,.024,'332938')
          g.box(x,1.346,.081*s,.088,1.685,.012,paint('929395','glass',.126,-.766))
        }
      })
    })
    leaf.name='Front door'
    leaf.position.set(1.945,.45,-2.301)
    w.frames.push(()=>{
      const gate=w.threshold('porch')
      // Swing away from the approaching shoulder and hold that side
      // through crossing, reversal, and the return to the latch.
      const a=leaf.rotation.y=Math.PI+(gate?.fromInside?-1:1)*(gate?.angle??0)*1.555
      panel[0]=leaf.position.x-.733*Math.cos(a)
      panel[1]=leaf.position.z+.733*Math.sin(a)
      panel[6]=a
    })
    b.sight.part(houseSlot,'shell',()=>{
    b.box(.836,1.448,.061,.181,.257,.081,'4a4b52',.009)
    b.disc(.832,1.403,.117,.023,.019,lit('fbe198',-.86))
    b.cyl(.857,2.732,.117,.071,.151,'4b4149')
    b.oval(.857,2.567,.179,.307,.312,.297,lit('fff1c4',-2.28),14)
    wreath(b,.836,2.147,.071,.122)
    })
    const loc=b.point(.857,2.534,.36)
    lampPool(w,loc,b.point(.023,.062,1.136),'ffd080',4.482,3.656,1.658)
    for(let i=0;i<3;i++){
      const h=.522+i*.291
      b.box(1.151,h,.318,.531,.041,.367,'efe9e0',.009)
      pot(b,1.147,h+.021,.323,.306,i%2?'b3543f':'e2d3b8',i===2?4:5)
    }
    for(let i of [-1,1])b.box(1.152+.248*i,.933,.198,.041,.946,.042,'f4e6d9')
    })
    // One facade exposure for the canopy, gable and weather boards.
    // The door rotates in its own jamb underneath throughout.
    b.sight.part(houseSlot,'shell',()=>{
      awning(b,-.016,3.616,-.153,3.292,1.856,.579,'886f7b')
      b.box(-.03,3.467,-.017,3.011,.176,.287,'665362')
    })
    b.box(-.203,.451,.177,1.61,.027,.234,metal('a9a2a9'))
    b.box(.049,.468,1.441,1.139,.023,.39,paint('795549','cloth'))
  })
}

function yard(b:Kit){
  // Fill the whole return of the L, also visible from the living room.
  // The frost line under the timber joists must meet actual ground.
  b.flat(-.632,.034,-2.629,16.614,5.914,repeat('89865b','grass',8.317,3.018))
  b.box(-3.784,.17,-4.771,10.343,.311,.287,paint('97908c','concrete'))
  b.box(5.343,.21,-3.97,2.736,.376,.284,paint('968a84','concrete'))
  b.noCast(()=>{
    const cedar=paint('996947','wood',.24),edge=paint('613f35','wood',.14)
    // Sliding window sill, narrow engawa and a pair of garden sandals.
    b.box(-3.837,.331,-4.273,9.994,.131,.732,edge)
    for(let i=0;i<4;i++)b.box(-3.837,.425,-4.542+i*.183,10.04,.056,.174,cedar,.006)
    for(let i=0;i<8;i++)b.box(.974-i*1.377,.169,-3.996,.102,.281,.116,edge)
    for(const dx of [-.083,.083])b.at(-.587+dx,.455,-4.192,dx*.813,()=>{
      b.box(0,.018,0,.124,.033,.279,'384254',.013)
      b.box(0,.037,.021,.106,.017,.232,'9db8bb',.008)
      b.box(0,.071,-.033,.126,.064,.094,'5e818a',.016)
      b.box(0,.102,-.033,.102,.007,.016,'d6e8cf')
    })
    const r=rng(548)
    for(let i=0;i<11;i++){
      const x=.832-i*.873,z=-3.214+(r()-.5)*.277
      b.at(x,.042,z,(r()-.5)*.115,()=>b.box(0,.053,0,.749,.102,.47+r()*.126,paint(i%3?'aaa19b':'b1aaa4','concrete'),.037))
    }
    for(const [x,w,seed] of [[-7.294,2.316,14],[-2.422,2.874,22],[5.41,1.921,29]]){
      b.box(x,.148,-2.158,w,.249,.591,repeat('a96852','brick',w*.75,.32),.008)
      b.box(x,.274,-2.158,w-.088,.021,.487,'543f41')
      verge(b,x,.285,-2.158,w-.124,.431,Math.floor(w*6),seed)
    }
    pot(b,.814,.455,-4.221,.646,'b46f58',3)
    pot(b,.406,.455,-4.284,.419,'ddd6c2',5)
    pot(b,-5.552,.455,-4.224,.659,'b08469',4)
  })
  for(let [x,w] of [[-3.737,10.31],[6.096,3.372]]){
    b.foreground(x,.308,-.024,w*.5+.094,()=>{
      b.box(x,.189,-.035,w,.392,.576,repeat('cac7c0','concrete',w*.383,.264))
      b.box(x,.464,-.022,w,.188,.523,repeat('c09c82','brick',w*.782,.25))
      b.box(x,.566,-.022,w,.061,.561,'c68f68')
    })
    b.section('Porch: low ironwork '+x,()=>{
      rail(b,x,.583,.018,w,'564e4d',9,.595)
      verge(b,x,.592,.106,w,.181,Math.round(w*5),121)
    },{padding:.318,releasePadding:.135})
  }
  for(let [x,u] of [[-8.291,1.12],[-6.094,1.27],[-3.449,1.26],[-.648,.615],[.746,1.287],[5.692,1.233],[7.64,.752]]){
    b.section('Porch: gatepost '+x,()=>{
      b.box(x,.799,.011,u,.87,.529,repeat('d5a485','brick',u*1.052,1.186))
      b.box(x,1.247,.021,u+.058,.067,.573,'bf8767',.006)
      if(x===.746)gateplate(b)
    },{padding:.324,releasePadding:.17})
    b.box(x,.406,.271,u,.049,.026,'634946')
  }
  for(const x of [-7.681,-5.917,-3.598])
    b.section('Porch: juniper '+x,()=>evergreen(b,x,.048,-.781,3.68+Math.sin(x)*.325),{padding:.32,releasePadding:.176})
  for(let [x,u] of [[-7.138,1.411],[-1.939,1.572],[4.952,.936],[6.819,1.183]]){
    hedge(b,x,.083,-.584,u,1.003,x>4,55,.691)
  }
  for(let [x,s] of [[.216,.224],[5.031,.167]]){
    b.foreground(x,.251,.374,.752,()=>{
      b.box(x,.223,.374,1.151,.454,.512,repeat('ddb290','brick',1.13,.568))
      b.box(x,.467,.374,1.185,.064,.562,'b47655')
    })
    b.section('Porch: flowerbed '+x,()=>{
      hedge(b,x,.49,.349,1.051,.361,x>4,17,.467)
      for(let j=0;j<16;j++){
        const t=j*.392,y=.739+Math.abs(Math.sin(4.5+j))*.317
        b.rod([x-.118,.596,.376],[x-.166+Math.cos(t)*s,y,.374+Math.sin(t)*s],.025,x<4?'8c5852':'8eaa53',4,.003)
      }
    },{padding:.34,releasePadding:.149})
  }
  b.box(2.889,.023,-.389,2.992,.031,1.582,repeat('cfc6b9','pavement',1.445,.834))
}
function gateplate(b:Kit){
  b.box(1.017,1.109,.321,.554,.159,.031,'968171',.012)
  b.label(1.017,1.109,.341,.436,.107,'後　藤','4b3c31','fbefda',.142)
  b.box(.968,.914,.312,.665,.062,.061,'6b5853',.011)
  b.box(.965,.921,.358,.597,.034,.033,'372635')
  b.box(.729,.621,.323,.142,.201,.07,metal('8a8780'))
  b.disc(.729,.599,.374,.032,.027,metal('d5c5a9'))
}
function frontIsNear(w:World){
  return w.homeOpen&&Math.cos(w.streetYaw)>-.08
}
function house(w:World){
  const b=w.kit
  // Street approach, including the alley behind the house. Keep the
  // banner, gables and roof on a single address. Outside, the lowered
  // silhouette is a solid plinth. The actual room opens only at the door.
  const mass:Brick[]=[
    [-1.937,-9.41,13.896,9.652,.027,7.34],
    [-1.241,-2.944,5.389,3.299,.021,7.12],
    [3.077,-3.529,3.203,2.083,.021,7.62],
    [-4.588,-3.421,1.95,2.415,.027,4.082]
  ]
  // Subtract the empty doorway from the sight test. A solid 7.6 m box
  // here used to hold the entire facade open past the physical threshold.
  // The east bay window and utility wing project beyond the main roof.
  const east:Brick=[5.371,-7.4,2.361,8.074,.022,4.289]
  const walls:Brick[]=[mass[0],mass[1],mass[3],east,[4.616,-9.668,3.201,3.714,3.451,6.559],
    [1.657,-2.949,.419,1.036,.032,3.251],[4.117,-2.949,1.152,1.036,.032,3.251],
    [3.077,-3.529,3.203,2.083,3.152,7.62],
    [3.452,-2.257,.344,.348,.098,3.165],
    [2.687,-2.494,1.778,.118,.474,3.25],[2.893,-1.776,3.402,1.877,3.203,4.31]]
  const houseSlot=b.sight.register({label:'Goto house',boxes:walls,vestibule:true,entered:()=>w.homeOpen,padding:.034,releasePadding:.044})
  b.sight.part(houseSlot,'cap',()=>[...mass,east].forEach((box,i)=>closure(b,box,'786375',84+i,i===2?.32:.558,false)))
  b.sight.part(houseSlot,'shell',()=>{
  houseBack(b)
  gable(b,.729,-2.476,7.921,4.911,6.189,1.396,'f1eee2','65596a','stucco',3.203)
  // Allow for the actual return of the lower staircase at z=-3.703.
  // Leave a full wall thickness in front of its plaster and post.
  b.box(5.461,2.041,-7.40,1.941,4.069,7.60,repeat('e2dfda','siding',1.665,3.331))
  b.box(5.461,4.131,-7.4,2.168,.206,8.074,metal('6c6573'))
  b.box(-1.937,1.728,-9.41,13.846,3.432,9.61,repeat('ede8d9','siding',5.98,3.273))
  b.box(-1.937,3.486,-9.41,13.89,.182,9.754,metal('66586a'))
  b.box(-1.091,4.821,-8.353,8.801,3.134,9.375,repeat('e8dfd1','stucco',3.13,3.14))
  b.box(-1.091,6.442,-8.362,8.978,.158,9.584,metal('766674'))
  pane(b,3.047,4.654,-2.472,1.798,.94,2,'c5bdac',1.049,false)
  b.at(4.691,0,-4.982,half,()=>{
    pane(b,-.707,2.148,0,1.296,1.062)
    pane(b,.498,4.732,0,2.419,.889)
    spout(b,2.37,.131,5.678)
  })
  })
  b.sight.part(houseSlot,'store',()=>{
  // Only this jamb and the tiled sill separate the porch and the actual genkan.
  b.sight.part(houseSlot,'shell',()=>{
  for(const [x,width] of [[1.651,.493],[4.081,1.218]]){
    b.box(x,1.865,porchWall.z,width,2.81,porchWall.depth,paint('f1eee2','stucco'))
  }
  b.box(2.675,3.055,-2.421,1.564,.47,.164,'f1eee2')
  })
  for(const [x,width] of [[1.651,.493],[4.081,1.218]]){
    b.box(x,.208,-2.425,width-.006,.415,.186,paint('afaba5','concrete'))
    b.box(x,.638,porchWall.z,width-.012,.361,.147,paint('f1eee2','stucco'))
    b.box(x,.836,porchWall.z,width,.045,.17,'966854')
    b.box(x,.438,-2.425,width+.012,.045,.199,'7e6456')
  }
  })
  b.sight.part(houseSlot,'shell',()=>{
  gable(b,-1.242,-1.314,5.39,3.774,5.946,1.084,'f4f1e6','716779')
  pane(b,-1.227,2.06,-1.302,1.961,1.184,2,'c5bdad',.821)
  for(let side of [-1,1])b.box(-1.227+side*.937,2.069,-1.123,.148,1.251,.086,'cbc2ab')
  vent(b,-1.244,6.391,-1.24,.657,.524)
  spout(b,-3.857,-1.196,5.478,'79777a',-.303)
  spout(b,1.26,-1.064,2.663,'73685c',.15)

  b.box(-4.594,1.986,-3.876,1.962,3.876,3.334,repeat('eee6d2','siding',1.361,1.592))
  b.box(-4.511,3.993,-3.894,2.331,.17,3.639,metal('79727c'))
  b.box(-4.781,4.125,-2.352,1.657,.057,.061,metal('8c827c'))
  b.at(-1.241,4.762,-1.238,0,()=>banner(b))
  })
  // The front stoop carries the visitor both inside and outside. Its
  // individual moving walls are cut above the flagstones, never beneath.
  porch(w,houseSlot)
  yard(b)
  // The visitors and paving share the same street sheet on both sides of the door.
}
function residential(w:World){
  const b=w.kit
  b.section('Porch: maple',()=>tree(b,6.934,.026,-1.214,3.146,247,1,.713),{padding:.48,releasePadding:.3})
  lanternPost(w,-5.447,.684,4.775,.062)
}

import {counter} from '../city/visits'
import {groupPortrait} from './extras'
export function home(w:World){
  w.entry={x:.286,z:2.362,dir:0};w.arrivals={genkan:{x:2.615,z:-.948,dir:0}}
  counter(w,44)
  w.camera([-.374,3.396,.134],18.523,13,-3,{fov:25,followX:.659,followZ:.495,xMin:-5.226,xMax:4.986,zMin:-1.776,zMax:1.8})
  outdoor(w,{span:29.3,center:[0,2,0],sun:[-4.772,10,6.895],evening:[-9,5.11,1.266],
    fog:[24.31,41.432],horizon:.668,focus:2.37,falloff:.836,blur:1.652})
  residential(w);house(w)
  canopyShade(w,-4.652,3.692,7.539,2.904)
  canopyShade(w,5.657,3.598,8.312,3.517,81)
  sunShaft(w,[-7.433,7.068,.311],[-2.071,-.41,2.978],1.867,.248)
  // Leave a clear walking and photo lane between the two visitors, the
  // doorbell and the porch. This is also their first stop on the way back.
  w.friend(1,-2.883,1.216,1,['嗯，门牌写着后藤。横幅也写着我们的名字。','为什么我开始紧张了……和参加比赛一样。']).waiting=true
  w.friend(3,-1.328,1.185,7,['这就是一里同学家！','先拍张纪念照吧，往左一点，能把欢迎横幅一起拍进去！']).waiting=true
  const doorway=w.light.lamp([2.683,1.791,-1.899],'ffb574',0,3.235)
  w.frames.push(dt=>{
    const p=w.player,v=w.view,door=w.threshold('porch')?.angle??0
    doorway.dim(door*2.22)
    const k=(1-smoothstep(p.z,-.476,1.889))*(1-smoothstep(Math.abs(p.x-2.679),.928,2.897))
    v.target[0]=damp(v.target[0],-.374+k*1.218,5.27,dt)
    v.target[1]=damp(v.target[1],3.396-k*1.324,5.27,dt)
    v.pitch=damp(v.pitch,13+k*9,5,dt)
    v.width=damp(v.width,18.523-6.777*k,5,dt)
  })
  const bell=w.hot('按门铃',1.076,.474,{kind:'inspect',stamp:'后藤家的门铃',lines:['叮咚。二楼好像有东西倒下了。','从门缝里传来一声很小的「稍等一下」。'],r:1.139,effect:()=>{
    w.playNote(78,.626)
    if(!w.invite)return
    const coming=!w.guestsHere?.()
    bell.lines=coming?['叮咚。二楼好像有东西倒下了。','今天的迎宾部长，把她们带去楼上的和室吧。']:['叮咚。','屋里传来几声笑声，接着是杯子轻碰的声音。']
    if(coming)w.invite([1,3],true)
  }})
  w.inspect('欢迎横幅',-2.951,.447,['「欢迎结束乐队一行人」。风把横幅吹得鼓了起来。','原来在家说一句「朋友要来」，会有这么隆重的结果。'],'一行人',1.369)
  w.hot('门前合照',-.186,3.836,{kind:'snap',r:1.263,stamp:'三个人的夏日',effect:()=>groupPortrait(w,[[0,1.719,0],[-1.103,1.663,1],[0,1.719,0],[1.113,1.597,7]],{target:[-.022,1.891,1.203],width:12.327,pitch:7.687,yaw:-2.66})})
  animal(w,1,[[5.048,1.497],[6.627,1.773],[7.875,3.78],[6.354,2.386]],'蹲下和猫打招呼')
}
