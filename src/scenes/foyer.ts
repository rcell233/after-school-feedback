import {wallSide} from '../engine/roomSection'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,damp,rng,smoothstep} from '../engine/math'
import {cutaway,beam} from '../engine/effects'
import {schoolSlide,schoolArrow,bunting,bunch,aluminium,white,ink,ivory} from './schoolTrim'
import {campusLight,notice} from './campus'
import {slippers} from './landing'
import {pot} from './green'
import {satchel,notebook} from './education'
import {passer} from './extras'
import {clock,ac,books} from './dressing'

const brass=metal('8d7b69'),grey=metal('a9a6a3',.244),wall=paint('f1e7d4','stucco'),wood=paint('9e6944','wood',.341)
function shoes(b:Kit,x:number,y:number,z:number,c:string,seed:number){
  const r=rng(seed)
  for(let j of [-1,1]){
    const w=r()>.413
    b.at(x+j*.074,y,z+r()*.033,.096*j,()=>{
      b.oval(0,.016,0,.141,.037,.364,w?'373038':'cfb9a3',7)
      b.oval(0,.05,-.014,.133,.096,.333,w?'4b3330':'eee3cd',7)
      b.oval(0,.084,.073,.116,.113,.173,w?'62423a':c,7)
      b.oval(0,.127,.077,.078,.037,.106,'352532',7)
      b.box(0,.096,-.037,.091,.021,.029,w?'715849':c)
    })
  }
}
function cubbies(b:Kit,x:number,z:number,letter:number,seed:number,c:string,yaw=0){
  const r=rng(seed),n=7,d=.414,h=.391,width=d*n
  b.at(x,0,z,yaw,()=>{
    b.box(0,.071,0,width,.151,.568,brass)
    b.box(0,1.116,-.073,width,1.983,.464,metal('8d807b',.26))
    b.box(0,2.126,0,width+.042,.076,.612,white,.008)
    b.box(0,2.183,0,width+.064,.028,.635,grey)
    b.box(0,.119,.285,width,.11,.044,metal('c7c4b8'))
    for(let j=0;j<6;j++)b.box(0,.144+j*h,.131,width,.024,.351,white)
    for(let j=0;j<=n;j++)b.box((j-n/2)*d,1.117,.152,.024,1.993,.313,white)
    for(let j=0;j<5;j++)for(let i=0;i<n;i++){
      const u=(i-3)*d,v=.146+(j+.5)*h
      const col=r()<.227?'c9c6bd':'e3e1d9'
      if(r()>.136){
        b.box(u,v,.311,d-.028,h-.029,.051,metal(col,.223))
        b.box(u-.123,v,.341,.076,.101,.013,'97867f')
        b.box(u-.123,v-.007,.352,.067,.093,.012,'ad9a89')
        b.box(u-.123,v-.04,.361,.045,.022,.013,'594b46')
        b.box(u+.034,v+.111,.344,.176,.049,.018,c)
        b.box(u+.028,v+.109,.356,.121,.026,.013,'ede5d0')
        for(let k=0;k<3;k++)b.box(u-.045+.047*k,v-.114,.342,.035,.012,.019,'988f8a')
      }else{
        b.box(u,v,.161,d-.027,h-.027,.052,'6a5856')
        shoes(b,u,v-.175,.223,c,seed+i+j*17)
      }
    }
    b.box(0,2.289,-.091,.816,.264,.125,ink,.022)
    b.label(0,2.288,-.019,.782,.233,'１ー'+letter,ivory,c,.198)
    b.ao(0,.005,.213,width*1.427,1.823,.777,true)
  })
}
function schoolSupplies(w:World,back:ReturnType<typeof wallSide>,side:ReturnType<typeof wallSide>){
  const b=w.kit
  back.part(()=>{
    for(let i=0;i<3;i++){
      const u=-11.691+i*3.127
      cubbies(b,u,-4.236,i+1,822+i,['9f655e','3d7770','4d7392'][i])
      for(let j=0;j<4;j++){
        const x=u-.916+j*.582
        if(i===1&&j===2)continue
        b.box(x,2.289,-4.271,.531,.214,.412,paint(j%2?'ac7655':'c59767','cloth'))
        b.box(x,2.408,-4.27,.548,.067,.43,'d2ab7d')
        b.box(x,2.319,-4.063,.167,.088,.011,ivory)
      }
      w.block(u,-4.232,2.967,.641,.193)
    }
    ac(b,-11.622,3.586,-4.497)
    clock(b,-5.091,3.243,-4.603,.404,'67434b',false,15.428)
  })
  slippers(b,-9.674,.006,-3.82,'8a4343',.124,.886)
  slippers(b,-6.269,.006,-3.691,'437691',-.047,.851)
  b.box(-8.431,-.016,-3.345,9.776,.049,.116,repeat('ab7655','wood',5,1))
  back.part(()=>{
    b.at(-2.178,0,-4.426,0,()=>{
      notice(b,0,2.05,0,3.074,1.653,54,'588882')
      b.label(0,3.065,.073,1.814,.271,'落 と し 物','53484d','eadbb4',.094)
      b.box(0,.392,.348,2.894,.024,.421,ink)
      for(let s of [-1,1]){
        b.box(s*1.372,.336,.361,.03,.671,.492,grey)
        b.box(0,.644,.369+s*.212,2.814,.044,.043,aluminium)
        b.box(0,.038,.359,2.81,.07,.507,ink)
      }
      for(let j=0;j<11;j++){
        const u=-1.163+.232*j
        b.box(u-.126,.641,.359,.026,.031,.433,aluminium)
        if(j%4===0)continue
        const c=j%3===0?'e4d7ce':j%3===2?'2f5368':'bf6457'
        b.at(u,.052,.304+.056*(j%3),[0,0,.04*(j%4-1.6)],()=>{
          b.cyl(0,.416,0,.071,.677,paint(c,'cloth',.28),7,.021)
          b.cyl(0,.255,0,.064,.041,grey,8)
          b.wire([[0,.688,0],[0,.859,0],[.051,.914,0],[.096,.863,0],[.082,.81,0]],.017,c,11)
        })
      }
      b.ao(0,.014,.418,3.92,1.396,.537,true)
    })
  })
  w.block(-2.175,-4.084,2.944,.641)
  side.part(()=>{
    b.at(-12.961,0,.418,half,()=>{
      b.box(0,1.273,-.397,5.811,2.587,.422,wall)
      for(let j=0;j<2;j++){
        b.box((j-.5)*1.746,.467,.091,1.716,.919,.72,repeat('956046','wood',2,1))
        b.box((j-.5)*1.746,.959,.089,1.761,.078,.829,'cc9c77')
        for(let k of [-1,1])b.box((j-.5)*1.746+k*.418,.471,.469,.809,.821,.052,paint('ab7a53','wood'))
      }
      b.face(0,1.964,-.167,3.454,1.792,paint('8797a7','glass',.445,-.456))
      for(let j of [-1,0,1])b.box(j*1.746,1.978,-.098,.082,2.086,.122,trim)
      b.label(0,2.918,.042,1.688,.265,'職 員 受 付','5d5543','efe8d1',.116)
      b.box(-.469,1.105,0,.397,.256,.252,'a24542')
      b.cyl(-.469,1.282,0,.089,.103,brass)
      b.oval(-.469,1.336,0,.225,.081,.225,brass,8)
      notebook(b,.812,1.015,.192,.036)
      books(b,-1.302,1.017,.042,.632,15,.77)
    })
  })
  w.block(-12.884,.431,1.152,3.728,.211)
  back.part(()=>{
    schoolArrow(b,-10.751,2.941,-4.584,0,'↓  2F  １年２組', '96576a',2.441)
    schoolArrow(b,-7.658,2.939,-4.586,0,'← 教室 ・ 保健室','346666',2.225)
  })
  w.inspect('鞋柜上的姓名牌',-8.586,-3.633,['一排一排的姓氏，读到「後藤」就停下。','柜门里贴着一张折得很小的纸，写着「放学后，楼梯下见」。'],'放学后的约定',1.565)
  w.inspect('失物招领',-2.178,-3.836,['七把透明伞。每一把上面都贴着「不是我的」。','桌角放着一枚黄色拨片，已经磨圆了。'],'七把伞',1.351)
  w.hot('按一下铃',-12.429,.876,{kind:'listen',r:1.391,effect:()=>{w.playNote(94,.661,.069)},lines:['清亮的一声，里面的老师抬起头来。','「一年二班吗？从这边上去就是。体育馆要走中庭哦。」']})
}
const trim=metal('c4bdaa')

function details(w:World,back:ReturnType<typeof wallSide>,side:ReturnType<typeof wallSide>){
  const b=w.kit
  b.box(-6.741,-.132,-.113,13.624,.242,9.256,repeat('8a6953','wood',6,4))
  b.flat(-6.777,0,-.112,13.587,9.249,repeat('b9a18f','paver',6.512,4.621,.257))
  b.flat(-8.833,.004,-.111,9.164,9.253,repeat('c99277','floor',4.716,4.2,.326),half)
  b.box(-4.213,.017,-.138,.083,.047,9.212,trim)
  b.box(-4.001,.023,-.133,.332,.057,9.204,paint('dcb287','wood'))
  b.ao(-3.904,.002,-.132,.672,13.627,.621,true)
  back.part(()=>{
    b.box(-6.768,2.193,-4.771,13.663,4.389,.239,wall)
    b.box(-6.771,.114,-4.606,13.601,.225,.133,'715047')
    b.box(-6.754,3.923,-4.386,13.601,.682,.577,wall)
  })
  side.part(()=>{
    b.box(-13.581,2.193,-.019,.227,4.417,9.297,wall)
    b.box(-13.426,.099,-.012,.081,.194,9.262,'785446')
  })
  for(let i of [-1,1]){
    const z=i>0?3.495:-3.592
    const section=w.moving(b=>{
    b.section('Foyer: entrance lining '+i,()=>{
      b.box(-.092,1.792,z,.163,3.661,i>0?1.963:2.171,wall)
      b.box(-.112,3.818,z,.236,.887,2.661,wall)
      b.box(-.152,.117,z,.152,.229,2.202,wood)
      b.at(-.211,0,z,-half,()=>notice(b,0,1.77,0,1.294,.917,i*3+11,'93575b'))
    },0.536)
    })
    if(i===1)cutaway(w,section,()=>smoothstep(Math.abs(w.player.x+.731),1.092,2.118))
  }
  const lintel=w.moving(b=>b.section('Foyer: entrance lintel',()=>b.box(-.078,3.669,0,.16,1.086,5.114,wall),.542))
  cutaway(w,lintel,()=>smoothstep(Math.abs(w.player.x+1.435),1.224,2.324))
  b.ao(-.058,.007,0,.711,8.832,.392,true)
  // The low part of the courtyard facade stays as a floor outline in section.
  for(const [x,u] of [[-12.833,1.338],[-6.689,5.235],[-.894,1.806]]){
    b.box(x,.133,4.485,u,.274,.253,'936e55')
    b.box(x,.271,4.482,u,.054,.267,trim)
  }
  const face=w.moving(b=>{
    b.section('Foyer: yard return',()=>{
      for(const [x,u] of [[-12.834,1.337],[-6.689,5.235],[-.894,1.806]]){
        b.box(x,2.241,4.492,u,4.17,.173,wall)
        b.box(x,.631,4.609,u,1.216,.057,repeat('b97864','brick',u/2,.734))
        b.box(x,.733,4.655,u,.124,.094,brass)
      }
      b.box(-6.74,3.855,4.48,13.483,.962,.364,wall)
      b.at(-6.662,0,4.582,0,()=>notice(b,0,2.097,0,3.983,1.566,712,'527773'))
      schoolArrow(b,-2.947,3.31,4.665,0,'校 舎 入 口','ae4b62',2.33)
      b.box(-2.934,3.263,4.477,2.322,.264,.246,wall)
    },0.536)
  })
  // The courtyard looks into the shoe hall. The door, lintel and wall
  // must use the same section even when the walker is close to the glass.
  const facade=()=>w.observer==='shuka'||(w.player.z-4.477)*Math.cos(w.streetYaw)>=0?1:0
  cutaway(w,face,facade)
  schoolSlide(w,'recess',-2.934,4.477,0,2.214,'昇 降 口','中 庭 出 口',true,facade)
  for(let j=0;j<3;j++){
    const x=-2.131-j*4.536
    const v=w.moving(b=>{
      b.section('Foyer beam '+j,()=>{
        b.box(x,4.111,-.117,.471,.549,9.225,'e3dac9')
        for(let k of [-2.393,1.633]){
          b.box(x,3.792,k,.356,.123,1.917,trim)
          for(let s of [-1,1])b.box(x+s*.078,3.706,k,.051,.039,1.75,lit('fff4e4',-2.121))
        }
      },0.536)
    })
    // Keep the exposed hall in section. A beam can only be visible
    // when the courtyard wall that carries its near end is also present.
    cutaway(w,v,()=>facade()*smoothstep(Math.abs(x-w.player.x),1.273,3.322))
    const light=w.light.lamp([x,3.588,-1.682],'fff1db',1.841,6.364)
    const lower=w.light.lamp([x,3.322,2.738],'ffd9ab',1.811,5.477)
    w.tune(m=>{light.dim(m==='night'?3.261:1.956);lower.dim(m==='night'?3.023:1.724)})
  }
  b.box(-6.837,.35,2.019,3.147,.069,.637,ink)
  b.box(-6.837,.428,2.019,3.233,.131,.684,repeat('a56547','wood',2,.39),.024)
  for(let i of [-1,1])b.box(-6.837+1.264*i,.157,2.029,.164,.326,.616,grey)
  b.ao(-6.837,.009,2.018,4.641,1.636,.604,true)
  satchel(b,-7.748,.492,2.037,.368,'454878',true)
  slippers(b,-6.042,.006,1.422,'5a827e',.011,.811)
  w.block(-6.831,2.017,3.174,.725,.205)
  w.restSeat('在长凳上换鞋',-6.718,1.831,{r:1.311,stamp:'走廊的脚步',seat:[-6.724,1.925],exit:[-6.725,1.238],lift:.079,lines:['鞋尖轻轻磕两下。把琴盒的背带往上提一点，再去教室。']})
  const edge=beam(w,[-.276,2.722,-.426],[-6.679,.113,.372],.784,1.171,'fff3c2',.135,true)
  const light=w.light.lamp([-2.761,2.044,.278],'ffce93',1.862,6.721).aim(-6.871,.411,.419,41)
  w.tune(m=>{
    edge.gain.value=m==='day'?.091:m==='sunset'?.125:.013
    light.dim(m==='night'?.225:m==='sunset'?4.483:m==='day'?2.76:.774)
  })
  b.flat(-10.757,.011,2.594,2.379,.887,b.art.label('2F　教室 ↓',ivory,'45756d',.129,2.711,36))
  b.flat(-2.941,.015,2.43,2.171,.758,b.art.label('中庭・体育館 ↓',ivory,'a65367',.139,2.874,36))
  b.flat(-1.611,.015,-2.191,1.751,.571,b.art.label('正門 →',ivory,'35637a',.129,3,36))
  for(let i=0;i<5;i++)b.flat(-8.883+i*1.024,.013,-.051,.497,.192,b.art.label('◀',ivory,'',.062,1.453,21))
  pot(b,-12.697,0,3.762,1.643,'ac7652',5)
  w.block(-12.664,3.721,.502,.472)
  bunch(w,-4.437,.131,-3.881,6,25,2.552)
  back.part(()=>{
    bunting(b,[-13.426,3.96,-4.09],[-7.077,3.96,-4.09],20,.16,6)
    bunting(b,[-7.077,3.96,-4.09],[-.287,3.96,-4.09],21,.16,6)
  })
}
export function foyer(w:World){
  w.entry={x:-7.321,z:-.097,dir:4}
  w.bounds=[-13.218,0,-4.317,4.477]
  // The three joined thresholds extend through this setback. Their clear
  // widths come from the same door spans used when crossing back.
  w.restrict=(x,z)=>z<=4.134&&x<=-.342
  w.camera([-7.32,1.381,-.857],11.685,22.719,9.828,{followX:.973,followZ:.873,xMin:-11.071,xMax:-.11,zMin:-3.431,zMax:4.437,fov:25.73})
  // Window glare belongs inside the shoe hall. The camera-facing glow
  // cards would otherwise slice the glass as the interior starts drawing.
  campusLight(w,-.058,[-1.821,1.491],9.076,13.638,[-6.711,1.98,-.12],
    ()=>1-smoothstep(w.player.x,-1.47,-.18))
  w.tune(m=>w.paint({lights:m==='day'?.553:m==='sunset'?.47:.956,falloff:.941,focus:2.064,blur:1.177,bloom:.257}))
  const back=wallSide(w,'Shoe hall: lockers','-z',[-6.724,-4.374,13.728,.99,.148,4.42])
  const side=wallSide(w,'Shoe hall: reception','-x',[-13.194,-.101,.838,9.248,.119,4.418])
  w.kit.box(-6.768,.097,-4.771,13.663,.188,.24,wall)
  details(w,back,side);schoolSupplies(w,back,side)
  passer(w,7,[[-5.651,-3.384,3.533,4],[-6.851,-1.652],[-10.161,-1.861],[-10.112,3.714,4.137,0],[-9.697,-.947],[-6.026,-1.773]],1.088,.981)
  w.frames.push(dt=>{
    const k=smoothstep(-w.player.x,4.361,11.366)
    w.view.target[2]=damp(w.view.target[2],-.857-.739*k,6.314,dt)
    w.view.yaw=damp(w.view.yaw,13.711-6.917*k,5.367,dt)
    w.view.pitch=damp(w.view.pitch,23.673+2.476*k,5.732,dt)
  })
}
