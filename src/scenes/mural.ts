import {landmark} from '../city/landmarkShell'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,PI,TAU,type V3} from '../engine/math'
import {outdoor,lampPool,sunShaft} from './outside'
import {serviceFace,parapetRoof} from './backlot'
import {treePainting} from './wallArt'
import {manhole} from './road'
import {verge,foliage,canopyShade} from './green'
import {pane,vent,spout} from './architecture'
import {groupPortrait} from './extras'
import {animal} from './animals'

const steel=metal('524852'),black=metal('302834')
function camera(b:Kit){
  for(let i=0;i<3;i++){
    const a=TAU*i/3
    const at=(t:number):V3=>[.512*Math.sin(a)*t,1.22-1.19*t,-.535*Math.cos(a)*t]
    for(let j=0;j<3;j++){
      b.rod(at(j/3),at((j+1)/3),.021-.003*j,black,8)
      b.rod(at(j/3+.311),at((j+1)/3+.006),.031,steel,9)
    }
  }
  b.cyl(0,.988,0,.023,1.132,'3b3232')
  b.cyl(0,1.223,0,.057,.113,black)
  b.box(0,1.498,0,.141,.099,.112,steel,.018)
  b.box(0,1.654,0,.267,.186,.076,black,.018)
  b.face(0,1.65,.041,.193,.136,paint('8fc9d0','glass',.639,-.631))
  b.disc(0,1.658,-.064,.084,.106,black)
  b.ring(0,1.658,-.109,.073,.012,steel)
  b.rod([0,1.521,0],[-.174,1.403,.194],.017,steel)
  b.disc(-.112,1.666,.043,.01,.011,lit('ff463e',2))
  b.ao(0,.001,0,1.064,.875,.317)
}
function paperDoor(b:Kit,x:number){
  b.at(x,0,0,0,()=>{
    b.box(0,1.279,0,1.18,2.571,.128,steel,.011)
    b.box(0,1.258,.077,1.034,2.483,.055,metal('3c3440'))
    b.face(0,1.695,.113,.923,1.438,paint('787177','glass',.211,-.517))
    b.box(-.379,1.007,.126,.111,.25,.04,'675865')
    b.oval(-.376,1.048,.197,.146,.143,.139,metal('b1acaa',.744))
    b.box(0,.046,.124,1.219,.092,.396,paint('736877','concrete'))
  })
}
export function mural(w:World){
  const b=w.kit
  w.entry={x:-1.531,z:-.197,dir:1}
  w.camera([-.126,1.651,-.379],11.379,18.417,6.2,{followX:.964,followZ:.579,xMin:-15.321,xMax:14.374,zMin:-1.59,zMax:2.49})
  outdoor(w,{span:36.139,focus:2.638,falloff:.906,blur:1.498,fog:[21.182,37.14],sun:[5.53,9.34,6.21],evening:[8.615,5.373,3.061],look:m=>m==='day'?{power:1.338}:{} })
  // The car park stays with the pavement; the mural is a full studio.
  landmark(w,b,'Shimokitazawa · studio shell',[[-1.885,-6.451,8.13,8.318,0,7.451]],()=>{
    b.at(-1.885,0,-6.451,0,()=>{
      parapetRoof(b,8.13,8.318,7.451,241)
      b.at(0,0,-4.159,PI,()=>serviceFace(b,8.13,7.451,378))
      b.at(-4.065,0,0,-half,()=>serviceFace(b,8.318,7.451,382,false))
    })
    b.at(-1.056,0,-2.292,0,()=>{
      b.base(-.828,0,-4.158,8.133,7.451,8.315,repeat('e2d9c5','stucco',3,3))
      treePainting(b)
      paperDoor(b,-4.06)
      spout(b,-3.348,.125,6.881,'a29b93')
      vent(b,-3.961,2.978,.099,1.012,.484)
      b.box(-4.052,4.136,.036,1.55,1.512,.224,metal('b84460'))
      b.label(-4.042,4.179,.154,1.442,.456,'SIDE B','fff6cb','',.342,0,.071,'Impact')
      b.box(-3.262,1.663,.065,.095,3.339,.212,'cfc6af')
      b.ao(-.56,.006,0,10.533,1.438,.614,true)
      for(let x of [-3.222,-1.244,3.08])verge(b,x,.025,.191,.878,.19,14,72)
      for(let x of [-.997,-1.579,2.911,3.686])b.face(x,.237,.21,.871,.473,foliage(4))
      b.box(-2.287,.012,.479,.906,.024,.768,'b4acaa')
      manhole(b,-2.287,.02,.479,.322)
      b.box(2.869,3.339,.388,.792,.078,.819,steel)
      b.line([[2.478,3.299,.611],[2.478,3.017,.029],[2.478,3.384,.067]],.027,black)
      b.face(2.883,3.264,.737,.532,.057,lit('fff3b3',-2.87))
      b.at(3.244,0,-3.127,half,()=>{
        for(let j of [-1.771,0,1.771])pane(b,j,3.741,0,1.194,1.224,2,'afa899',.46)
        spout(b,2.671,.118,6.942)
      })
    })
  },.743,.219)
  b.box(-1.885,-.566,-6.451,8.13,1.137,8.318,repeat('988e8a','concrete',4.062,4.118))
  lampPool(w,[1.828,3.179,-1.617],[.328,.041,.064],'ffda85',5.57,4.031,1.129)
  lampPool(w,[-4.867,3.073,-1.978],[-3.738,.271,-1.408],'ff909e',5.611,2.749,1.33)
  canopyShade(w,-3.87,1.042,5.941,4.418,63)
  canopyShade(w,4.134,3.171,5.747,3.711,16)
  sunShaft(w,[4.818,7.317,1.257],[.067,.033,-.512],2.216,.254)
  for(let j=0;j<5;j++){
    const x=-5.988+2.626*j
    b.box(x,.023,1.698,.067,.014,4.799,'f0ebcb')
    if(j<4)b.label(x+.462,.197,-2.157,.368,.157,String(7-j).padStart(2,'0'),'fff6d1','425964',.141)
  }
  const fill=w.light.lamp([-.641,2.69,1.611],'ffcc92',2.77,6.45).aim(-.497,1.08,-2.077,53)
  w.tune(()=>fill.dim(w.look.lights*2.85))
  // Measure in street coordinates. The portrait can still hide the whole
  // rig, but in normal play it yields only along the actual camera ray.
  const photo=w.moving(b=>b.section('Band photo · camera and tripod',()=>{
    b.at(2.184,0,1.984,.39,()=>camera(b))
  },{padding:.537,releasePadding:.153}))
  w.block(2.184,1.984,.515,.498)
  w.hot('拍一张乐队合照',2.184,1.984,{r:1.954,kind:'snap',bandPhoto:true,stamp:'四个人的宣传照',h:1.492,effect:()=>{
    groupPortrait(w,[[-1.452,-1.829,0,'mat'],[-.568,-1.866,0,'mat'],[.318,-1.862,0,'mat'],[1.219,-1.831,0,'mat']],
      {target:[-.189,1.451,-1.663],width:8.96,pitch:6.785,yaw:1.14},photo)
  }})
  w.inspect('树下的涂鸦',-2.531,-1.847,['树冠一路画过了落水管。','相册里最后一张，一里好像已经跳到了镜头外面。'],'跳跃的高度')
  w.friend(1,-.411,-.493,7,['把相机架在这里，四个人就都能拍进去了！','坐在那棵树下面吧。之前说好要跳起来的事，大家还记得吧？'])
  w.friend(2,.728,-.808,7,['传单贴得越多，越有名气……大概。','要不我们也去旧海报那边看看。'])
  w.friend(3,1.423,-.098,6,['定时器，三、二、一！','……咦？小孤独怎么只剩一只鞋了？'])
  animal(w,2,[[4.443,.144],[3.377,-.851],[3.661,2.398],[4.718,1.69]],'蹲在车位旁的猫')
}
