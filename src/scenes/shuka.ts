import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {PI,half,damp,smoothstep,type V2} from '../engine/math'
import {cutaway} from '../engine/effects'
import {outdoor,sunShaft,lampPool} from './outside'
import {canopyShade,hedge,pot,tree} from './green'
import {fence} from './city'
import {manhole,lanternPost} from './road'
import {besideSchool,locator} from '../city/koenjiSurvey'
import {bicycle,aBoard} from './sidewalk'
import {passer} from './extras'
import {birdCutout,poster,bunch,bunting,rosette,schoolSlide,schoolArrow,aluminium,ink,white} from './schoolTrim'

const sand=paint('ecd9bb','sandstone',.14),edge=metal('815356',.158),trim=metal('dcdbd4',.547)
const archX=-14.659,archZ=5.94
// East side of the south wing. The arch has a radial marble reveal,
// a steel inner lip, 13 individual stone keys, and a transom of frosted glass.
function voussoir(b:Kit,r:number,R:number,i:number,n:number,y:number,z:number,d:number,lip=false){
  const point=(dist:number,k:number):V2=>[dist*Math.cos(PI*k/n),dist*Math.sin(PI*k/n)]
  const q=lip?.002:.013
  b.shape(0,y,z,[point(r,i+q),point(R,i+q),point(R,i+1-q),point(r,i+1-q)],d,lip?edge:paint(['ebd6be','e5d3b7','eedbc5'][i%3],'sandstone',.168,.068))
}
function arch(b:Kit){
  const y=4.523,r=2.632,R=3.588
  b.box(0,5.711,-.338,7.534,5.128,.392,paint('ece7df','paver'))
  for(let j=-7;j<=7;j++){
    const u=j*.346,h=y-3.116+Math.sqrt(Math.max(0,r*r-u*u))
    b.box(u,3.116+h*.5,.008,.339,h,.082,paint(j%2?'a3babe':'b1c2c7','blinds',.313,-.321))
    b.box(u-.17,3.116+h*.5,.051,.036,h,.088,trim)
    for(let v of [4.617,5.728,6.684])if(v<3.081+h)b.box(u,v,.102,.349,.061,.075,trim)
    if(Math.abs(j)===2)for(let v=0;v<9;v++)b.box(u,5.039+v*.082,.128,.326,.031,.107,aluminium)
  }
  for(let i=0;i<15;i++){
    voussoir(b,r,R,i,15,y,.301,.747)
    voussoir(b,r-.129,r+.046,i,15,y,.372,.826,true)
    voussoir(b,R-.063,R+.064,i,15,y,.336,.858,true)
  }
  for(let s of [-1,1]){
    for(let j=0;j<5;j++)b.box(s*(r+R)/2,y*(.1+j*.2),.311,R-r,y*.2-.012,.761,sand,.009)
    for(let v of [r,R])b.box(s*v,y*.5,.327,.123,y,.848,edge,.013)
    b.box(s*3.134,.176,.324,1.132,.348,.903,metal('784d50'))
    b.box(s*3.132,.353,.319,1.144,.038,.917,'b59884')
    for(let i=0;i<4;i++)birdCutout(b,s*(3.107+.075*Math.sin(i*3.04)),1.126+i*.802,.719,(i*2+(s>0?1:2))%8,-s*(i%2?.411:-.318))
    b.box(s*2.471,1.489,.092,.143,3.019,.148,trim)
    b.box(s*1.85,1.553,.118,1.177,3.091,.077,paint('809eaa','glass',.482,-.529))
    b.box(s*1.837,1.447,.172,.061,2.876,.094,trim)
    b.box(s*1.839,.831,.158,1.132,.092,.096,aluminium)
    b.box(s*1.837,.394,.167,1.147,.747,.089,repeat('bcc0bb','blinds',2,1))
    b.face(s*1.565,1.663,.191,.435,.672,sticker(s===1?6:13,.177))
  }
  b.box(0,3.15,.193,5.132,.324,.434,metal('764948'))
  b.box(0,4.176,.559,5.102,1.737,.177,paint('a0593b','wood'),.024)
  b.face(0,4.204,.666,5.044,1.629,poster(b))
  for(let j=0;j<8;j++){
    const x=(j-3.5)*.652
    rosette(b,x,3.375,.675,.141,j%2?'d7335e':'df3651')
    b.rod([x,3.37,.693],[x,3.059,.693],.007,ink,4)
    b.oval(x,3.051,.699,.147,.161,.141,lit('f18aac',.229),7)
  }
  b.disc(0,7.58,.685,.319,.072,edge,23)
  b.disc(0,7.58,.73,.296,.055,sand,23)
  for(let j=-1;j<=1;j++)b.oval(j*.075,7.571+Math.cos(j*1.8)*.073,.759,.152,.196,.06,metal('aa8b73'),9)
}
function facade(w:World){
  const b=w.kit
  // Clip the closest return on the courtyard side, retaining the low mullions.
  const shell=w.moving(b=>b.at(archX,0,archZ,half,()=>{
    b.section('School entrance facade',()=>{
      arch(b)
      for(let i=0;i<3;i++){
        const h=4.431+i*3.364
        for(let j=-1;j<=0;j++){
          const u=2.317+j*4.394
          b.box(u,h+1.742,-.478,4.441,3.545,.439,paint('d9d8cf','stucco'))
          b.box(u,h+.029,-.104,4.412,.189,.47,metal('ccbbb2'))
          b.box(u,h+1.783,-.146,4.092,2.276,.147,'8c8787')
          for(let k=-1;k<=1;k++){
            b.face(u+k*1.332,h+1.826,-.048,1.299,2.057,paint(i%2?'98bfd8':'a0c4d9','glass',.43,-.655))
            b.box(u+k*1.332+.656,h+1.839,-.028,.078,2.154,.124,trim)
          }
          b.box(u,h+2.385,-.016,4.087,.091,.126,trim)
          b.box(u-2.023,h+1.838,-.031,.1,2.13,.12,trim)
          b.box(u,h+.662,-.04,4.204,.099,.183,trim)
        }
      }
      for(let s of [-1,1]){
        b.cyl(s*4.006,6.17,.181,.082,12.332,trim,9)
        for(let j=0;j<9;j++)b.cyl(s*4.006,j*1.512+.176,.181,.096,.096,aluminium)
      }
      b.box(.141,14.689,-.139,9.14,.431,.795,trim)
    },0.536)
  }))
  const aside=()=>besideSchool(...locator('shuka').at(w.player.x,w.player.z),w.streetYaw)
  // A closed door is still fully outside, even with the player pressed
  // against the glass. Only the actual crossing switches to the indoor cut.
  const exterior=()=>aside()||w.observer==='foyer'||w.observer==='flight'?0:1
  cutaway(w,shell,exterior)
  // The piers mark the front for whoever stands in the gateway. Without
  // the wing behind them they would be two red boards in the open.
  const piers=w.moving(b=>b.at(archX,0,archZ,half,()=>{
    for(let s of [-1,1]){
      b.section('Arch pier '+s,()=>{
        b.box(s*4.217,2.147,-.316,1.213,4.518,.346,repeat('b64855','stucco',.737,2.361))
        b.box(s*4.214,.261,-.115,1.216,.553,.079,ink)
        b.box(s*4.211,4.451,-.054,1.226,.177,.399,metal('ac394a'))
        b.box(s*4.209,4.772,-.024,1.226,.068,.068,trim)
      },.456)
    }
  }))
  cutaway(w,piers,exterior)
  schoolSlide(w,'arch',archX,archZ,half,2.416,'昇 降 口','正 門',true,()=>{
    // The frame stays in the arch while the glass slides into its pockets.
    return aside()||w.observer==='flight'?0:1
  })
  const rim=w.light.lamp([archX+1.811,3.013,6.759],'ffcbae',1,6.084)
  w.tune(m=>rim.dim(m==='day'?.356:m==='sunset'?.594:1.183))
  lampPool(w,[-14.119,3.262,5.887],[-12.794,.019,5.908],'ffc478',4.818,3.913,.114)
  bunch(w,-13.552,.216,2.093,11,11,3.816)
  b.box(-13.883,.221,1.943,.611,.443,.633,paint('a2674f','brick'))
  pot(b,-13.861,.43,1.988,1.043,'b7585d',4)
  b.ao(-14.522,.015,5.87,2.644,10.623,.831,true)
  b.flat(-13.966,.026,5.917,1.187,2.759,repeat('507578','cloth',2,4))
  for(let s of [-1,1])b.flat(-13.968+s*.56,.028,5.917,.064,2.733,'407074')
}

function frontYard(w:World){
  const b=w.kit
  b.box(-8.877,-.14,5.761,11.691,.273,9.388,repeat('baa294','paver',6.816,5.238))
  b.flat(-8.842,.003,5.75,11.677,9.349,repeat('ddbc99','brick',6.77,5.784,.169))
  b.flat(-8.892,.011,5.917,11.578,3.475,repeat('cfc5b8','pavement',7.011,2.127,.268))
  for(let j=0;j<5;j++)b.flat(-6.461-j*1.763,.015,5.903,.114,3.49,repeat('97979a','paver',.111,2.46))
  for(let s of [-1,1]){
    const z=5.917+s*2.322
    b.section('School gate post '+s,()=>{
      b.box(-3.297,1.062,z,.736,2.114,.867,repeat('b0836e','brick',.481,1.258),.025)
      b.box(-3.294,2.16,z,.844,.137,.984,metal('8e6251'),.027)
      b.box(-3.294,2.269,z,.718,.106,.837,sand,.018)
      b.box(-3.289,1.251,z+.446,.398,1.413,.035,metal('474456'))
      b.box(-2.927,1.251,z,.034,1.457,.431,metal('655757'))
      for(let j=0;j<6;j++){
        b.label(-3.279,1.778-j*.209,z+.47,.238,.197,'秀華高等学校'[j],'f7df9c','',.224,0,0,'serif')
        b.label(-2.904,1.779-j*.209,z,.251,.205,'秀華高等学校'[j],'ffe19c','',.268,half,0,'serif')
      }
      b.at(-3.586,0,z,half,()=>{
        b.box(-s*.823,.079,0,1.024,.157,.344,ink)
        for(let k=0;k<6;k++){
          const d=-s*(.368+k*.179)
          b.box(d,.935,0,.046,1.867,.062,ink)
          for(let t=1;t<=2;t++)b.box(d,.455+(t-1)*.911,.021,.03,.962,.038,aluminium,0,[0,0,k%2?.378:-.378])
        }
      })
    },.559)
    b.ao(-3.312,.026,z,2.289,1.867,.74)
    b.flat(-8.788,.022,5.917+s*1.832,11.698,.169,repeat('b59078','brick',6.54,.09))
    const row=5.917+s*4.938
    b.box(-3.33,.274,row,.366,.577,4.459,repeat('b78366','brick',.38,1))
    b.section('School gate: fence '+s,()=>fence(b,-3.301,.559,row,4.462,1.417,'495263',half),.487)

  }
  // A single real cross beam. Its pennants leave with it when it passes
  // between the camera and the face, not according to distance to the posts.
  b.section('Festival gate: flags',()=>{
    b.box(-3.306,3.644,5.917,.224,.176,4.856,metal('81564e'))
    for(let s of [-1,1]){
      b.cyl(-3.305,2.943,5.917+s*2.317,.063,1.787,edge)
      b.rod([-3.305,3.024,5.917+s*2.284],[-3.305,3.635,5.917+s*1.719],.041,white)
    }
    bunting(b,[-3.321,3.557,3.551],[-3.321,3.546,8.281],12,.369,5)
  },.593)
  bunch(w,-3.297,2.21,3.523,8,16,1.948)
  bunch(w,-3.291,2.218,8.22,8,5,1.538)
  // A slim covered bicycle bay and its alphabetized metal racks.
  b.box(-8.634,.514,1.283,11.771,1.022,.154,repeat('aea6a3','concrete',6.064,.731))
  b.box(-8.638,1.071,1.289,11.829,.103,.211,trim)
  b.section('Bicycle lane fence',()=>{
    fence(b,-8.697,1.07,1.276,11.764,1.873,'526160')
  },0.536)
  b.section('Bicycle shelter',()=>{
    b.box(-7.94,2.467,2.161,5.638,.157,2.191,repeat('a7b0b7','siding',4.733,2.141,.366),.019,[-.099,0,0])
    b.box(-7.94,2.565,3.216,5.761,.136,.147,aluminium)
    for(let k=0;k<3;k++){
      const x=-10.65+k*2.722
      b.box(x,1.198,1.728,.081,2.436,.081,trim)
      b.rod([x,2,1.73],[x,2.518,2.84],.036,white)
      b.label(x+.542,2.577,3.302,.676,.217,(k+1)+'年','ede7cc','2d695c',.184)
    }
  },0.536)
  for(let k=0;k<5;k++)bicycle(b,-10.326+k*1.012,.02,2.411,half+(k%2?.171:.118),['365565','dedfc5','914653','585479','396987'][k])

  b.at(-11.869,.036,2.614,-.197,()=>aBoard(b,0,0,0,0,'案 内','校内マップ','366b68','1 ・ 2 F'))

  b.foreground(-5.142,.564,9.265,2.061,()=>b.at(-5.142,0,9.265,0,()=>{
    b.box(0,.259,0,2.788,.508,2.354,repeat('b8775e','brick',2,1))
    b.box(0,.538,0,2.876,.081,2.441,trim)
    hedge(b,0,.439,0,2.662,.645,true,141,1.726)
  }))

  b.box(-13.265,.254,9.917,2.672,.481,.981,repeat('9e6c52','brick',2.8,.347))
  hedge(b,-13.266,.26,9.913,2.629,.844,true,67,.732)

  schoolArrow(b,-13.018,1.319,9.584,0,'中庭・体育館 →','c34c5c',1.875)
  b.box(-13.019,.681,9.563,.079,1.362,.113,edge)
  for(let i=0;i<4;i++)pot(b,-14.088+.534*i,.019,8.81+.07*(i%2),.671+.14*i,i%2?'b66955':'ddd2ac',3+i%3)

}

function lane(w:World){
  const b=w.kit
  manhole(b,-.736,.017,2.348,.401)
  lanternPost(w,-2.992,1.144,4.64,-.247)
  b.noCast(()=>{
    b.section('Shuka entrance tree',()=>tree(b,-5.919,.074,.716,7.792,415,1,.772))
    b.section('Shuka corner tree',()=>tree(b,-12.173,.025,.258,6.414,637,0,.68))
  })
  b.section('Shuka sycamore west',()=>tree(b,-4.942,.195,9.539,6.891,355,0,.791))
  b.section('Shuka festival signs',()=>{
    b.box(2.511,1.161,7.989,.064,2.312,.074,'615663')
    schoolArrow(b,2.487,2.057,7.984,-.291,'← 秀華祭', 'c45061',1.543)
    schoolArrow(b,2.487,1.555,7.984,-.291,'駅・公園 ↑','386579',1.279)
  })

  passer(w,7,[[1.364,.119,2.06],[.818,5.317],[-3.936,5.215],[-10.341,4.021],[-12.948,5.116,1.831,6],[-9.315,5.126],[-4.718,5.838],[-1.862,5.871],[.531,4.576]],1.32,.994)
  passer(w,13,[[-11.74,7.411,4.314,5],[-9.177,8.064],[-9.044,9.553,2.671,7],[-7.146,7.361],[-6.983,5.127],[-11.728,4.362]],1.04,.952)
  sunShaft(w,[-8.317,7.994,2.339],[-6.038,.021,5.213],1.897,.208)
  canopyShade(w,-4.791,4.334,6.722,4.631,87)
}
export function shuka(w:World){
  w.entry={x:-8.581,z:5.424,dir:6}
  w.camera([-10.621,2.269,5.689],14.425,17.496,53.973,{xMin:-14.491,xMax:1.833,zMin:.004,zMax:10.385,followX:.973,followZ:.897,fov:26.633})
  outdoor(w,{span:29.311,center:[-6.714,2.843,5.767],focus:2.941,falloff:.768,blur:1.281,horizon:.723,fog:[24.435,46.737]})
  facade(w);frontYard(w);lane(w)
  w.inspect('校门口的路牌',-3.728,3.656,['右边写着「从这里到鞋柜，请不要跑」。','左边写着「一年二班女仆咖啡店，还差一名店员」。'],'校庆的早晨',1.456)
  w.inspect('自行车棚',-9.538,3.278,['车筐里塞着一袋没用完的彩纸。上面放着纸剪的小鸟，正好五种颜色。'],'会飞的纸片',1.253)
  w.hot('看看拱窗上的横幅',-11.889,3.117,{kind:'snap',r:1.481,stamp:'秀华祭第一天',effect:()=>{
    const view=w.view
    w.camera([-14.146,4.388,5.287],12.312,4.873,66.694,{followX:0,followZ:0,fov:33.266})
    w.endPhoto=()=>{w.view=view;w.endPhoto=undefined}
  }})
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const v=w.view,k=smoothstep(-w.player.x,1.139,8.688)
    v.yaw=damp(v.yaw,8.481+45.492*k,5.381,dt)
    v.pitch=damp(v.pitch,24.742-7.246*k,5.885,dt)
    v.width=damp(v.width,12.684+1.741*k,6.196,dt)
    v.target[0]=damp(v.target[0],-8.348-2.273*k,6.063,dt)
    v.target[1]=damp(v.target[1],1.53+.739*k,6.75,dt)
  })
}
