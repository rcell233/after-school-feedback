import {wallSide} from '../engine/roomSection'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {metal,paint,lit,repeat} from '../engine/art'
import {half,PI,damp} from '../engine/math'
import {cutaway} from '../engine/effects'
import {notice,lockers,campusWindow,campusLight,classroomPartition} from './campus'
import {desk,planningBoard,rostrum,satchel,notebook} from './education'
import {caseStand} from './instruments'
import {bin,ac,clock,books} from './dressing'
import {pot} from './green'
import {cafe} from './cafe'

const floor=repeat('ae795c','floor',3.91,4.737,.246),steel=metal('aaa4a8'),trim=metal('c5c2b8',.223)
const plaster=paint('efe7cd','stucco')

function rearWall(b:Kit){
  b.box(0,2.314,-5.657,11.418,4.628,.246,plaster)
  b.box(0,.108,-5.503,11.199,.216,.075,'806951')
  b.box(0,4.159,-5.207,11.182,.454,.695,'ded5bd')
  b.box(0,3.89,-5.498,11.124,.079,.062,trim)
  b.box(-4.908,2.471,-5.417,.331,4.442,.264,'ebe4d5')
  b.ao(0,.002,-5.368,13.012,1.518,.645,true)
  lockers(b,.747,-5.144,15,3,.531)
  lockers(b,-4.111,-5.144,3,1,.537)
  // Paper tray by the last desk, a stack of music and a cleaning cupboard.
  b.box(-3.628,1.386,-5.155,.538,1.156,.532,'443c44')
  for(let i=0;i<16;i++){
    b.box(-3.631,.854+i*.067,-4.885,.479,.037,.031,metal('75717c'))
    if(i%4===0)b.box(-3.618,.877+i*.067,-4.853,.323,.012,.048,'eee5dc')
  }
  b.box(-3.625,1.98,-5.161,.498,.081,.411,paint('825254','wood'))
  for(let i=0;i<4;i++)b.box(-4.346,.86+.046*i,-5.034,.413,.041,.368,['cd906c','879584','9e9c81','746e81'][i],.004,[0,.163*i,0])
  b.box(5.081,1.272,-5.13,.657,2.482,.673,'c8c5bf')
  b.box(5.081,1.285,-4.781,.626,2.379,.021,'dbd7ce')
  b.box(4.932,1.23,-4.756,.057,.26,.044,steel)
  for(let i=0;i<4;i++)b.box(5.081,.376+i*.056,-4.759,.406,.017,.024,'757175')
  notice(b,2.459,2.997,-5.454,3.688,1.113,638,'8a705c')
  b.label(2.41,3.671,-5.39,1.567,.184,'図　書　だ　よ　り','565061','ece0ba',.152)
  clock(b,-2.802,3.072,-5.319,.339,'756b6a',false,15.42)
  b.box(-.729,2.285,-5.131,1.163,.194,.458,'b28f5d')
  books(b,-.698,2.391,-5.156,1.051,51,.687)
  pot(b,.162,2.193,-5.123,.852,'b46a41',5)
  pot(b,4.363,2.198,-5.076,.703,'fcf4e1',4)
  for(let v of [2.04,2.392])notebook(b,v,2.194,-5.144,-.021,'7595a9',false)
  bin(b,4.913,-4.187,0)
}
function classroom(w:World){
  const b=w.kit
  b.box(0,-.173,0,11.489,.339,11.665,'57433e')
  b.flat(0,.001,0,11.408,11.318,floor,half)
  const back=wallSide(w,'Class: lockers','-z',[0,-5.005,11.581,1.539,.257,4.622],.55,.569)
  const west=classroomPartition(w)
  const windows=wallSide(w,'Class: glazing','x',[5.689,0,.39,11.443,.312,4.537],.47,.368)
  b.box(0,.117,-5.636,11.406,.251,.211,plaster)
  b.box(5.667,.117,0,.216,.249,11.444,plaster)
  back.part(()=>{
    rearWall(b)
  })
  // Corridor side and high lights.
  west.part(()=>{
    b.at(-5.69,0,0,half,()=>{
      b.box(0,3.944,.167,11.461,.411,.395,'e3d9c8')
      for(let j=-2;j<=2;j++){
        b.box(j*1.161,2.905,.171,1.16,.441,.077,trim)
        b.face(j*1.161,2.908,.216,1.093,.371,lit('cfdeeb',.452))
      }
      notice(b,.029,1.799,.163,3.167,1.285,411,'6a6e5a')
      b.box(2.305,1.437,.166,.176,.267,.052,'d3cdba')
      for(let i of [1,-1])b.box(2.308,1.435+i*.057,.207,.117,.073,.021,'f2efdf')
      b.ao(0,.005,.128,12.938,1.576,.528,true)
    })
  })
  windows.part(()=>{
    b.at(5.67,0,0,-half,()=>{
      b.box(0,.458,0,11.461,.936,.224,plaster)
      b.box(0,.087,.112,11.438,.174,.052,'866a58')
      b.box(0,3.974,0,11.463,1.237,.313,'e2dcc7')
      for(let u of [-5.43,-1.811,1.811,5.43])b.box(u,2.227,0,.294,4.46,.438,plaster)
      for(let u of [-3.611,0,3.611])campusWindow(b,u,.906,0,3.316,2.507,3,true)
      b.box(0,.906,.152,11.44,.066,.297,paint('b2855f','wood',.25))
      b.ao(0,.004,.094,13.076,1.512,.446,true)
    })
  })
  back.part(()=>{
    ac(b,-.728,3.369,-5.343)
  })
  for(let x of [-3.331,1.811])for(let z of [-3.291,.371,3.638]){
    const spot=w.light.lamp([x,3.838,z],'f5f0db',1.033,5.998).aim(x,.42,z,59)
    w.tune(m=>spot.dim(m==='night'?(z>2?1.163:.31):m==='rain'?1.312:m==='day'?.797:.41))
  }
  b.foreground(.152,.657,4.789,1.392,()=>rostrum(b,.152,4.789))
  w.block(.152,4.801,1.926,.789)
  let atBoard=false
  const front=w.moving(b=>{
    b.at(0,0,5.526,PI,()=>{
      b.box(0,2.207,-.148,11.615,4.437,.288,plaster)
      b.box(0,.091,.06,11.34,.185,.094,'765245')
      b.box(0,4.051,.235,11.465,.317,.573,cream)
      planningBoard(b)
      b.ao(0,.002,.082,12.691,1.926,.631,true)
    })
  })
  cutaway(w,front,()=>atBoard||Math.cos(w.streetYaw)<-.492?1:0)
  w.hot('看看秀华祭提案',.154,4.108,{kind:'snap',h:1.442,r:1.218,stamp:'填上乐队的名字',effect:()=>{
    const v=w.view
    w.view={...v,target:[.237,1.762,5.061],width:8.433,pitch:9.774,yaw:177,fov:37,followX:0,followZ:0,xMin:-100,xMax:100,zMin:-100,zMax:100}
    atBoard=true
    w.endPhoto=()=>{w.view=v;atBoard=false;w.endPhoto=undefined}
  }})
  // Cut edge of the teaching platform. The full front wall is used in reverse.
  b.noCast(()=>{
    b.box(0,.127,5.734,11.439,.263,.246,paint('9a6744','wood'))
    b.box(0,.27,5.721,11.446,.052,.313,paint('c08b5b','wood'))
    b.box(0,.14,5.924,11.482,.264,.198,rail)
  })
  return {west,windows,back}
}
const cream='f1e5cd',rail=metal('63544f')

export function school(w:World){
  // The same landing must stay in the aisle with the festival tables out.
  w.entry={x:-.928,z:-2.393,dir:7}
  // Reserve 21 cm in front of the rear locker handles (-4.7915).
  // Both edges of the rear door must open onto that same aisle.
  w.bounds=[-5.134,5.095,-4.581,5.263]
  w.block(4.913,-4.187,.366,.366,.144)
  w.camera([-.465,1.114,-1.669],11.926,22.194,-13.337,{followX:.709,followZ:.758,xMin:-1.282,xMax:2.007,zMin:-2.822,zMax:2.45})
  const sides=classroom(w)
  campusLight(w,5.53,[-3.611,0,3.611],11.42,11.31,undefined,()=>sides.windows.weight)
  const start=w.barriers.length
  const desks=w.moving(b=>{
    for(let j=0;j<5;j++)for(let i=0;i<5;i++){
      const x=(i-2)*1.833,z=-3.011+j*1.627
      const seated=j===0&&(i===1||i===3)||j===3&&i===0
      b.section('Classroom: desk '+j+'/'+i,()=>{
        desk(b,x,z,i*17+j*493+6621,j===0&&i===1?1:j===0&&i===3?2:0,!seated,seated)
      },{padding:.437,releasePadding:.156,supporting:()=>j===0&&i===1&&!!w.player?.seated})
      w.block(x,z,.928,.571,.115)
      w.block(x+.009,z-(seated?.497:.064),.441,.448,.106)
    }
    b.section('Classroom: guitar and satchel',()=>{
      caseStand(b,-2.369,.004,-3.617,'272b31',.108,1.251)
      b.ao(-2.347,.002,-3.696,.76,.602,.78)
      satchel(b,-2.255,.005,-3.88,.302,'684863',true)
    },.475)
    w.block(-2.349,-3.718,.529,.514,.119)
  })
  const kita=w.friend(3,1.827,-3.521,7,['我正好在填申请表，乐队名字这一栏就交给你啦。','写错也没关系，备用的还有三张！'])
  kita.seated='bench';kita.lift=.087;kita.contact.visible=false
  w.spots.at(-1)!.r=1.283
  const friend=w.friend(7,-3.743,1.314,2,['课桌下面露出来的那张，好像是音乐杂志？','早知道后藤同学也喜欢听摇滚，下回带张唱片来。'])
  friend.seated='bench';friend.lift=.094;friend.contact.visible=false
  const deskSeat=()=>{w.player.wear('');w.sit(-1.834,-3.434,0,[-.965,-3.274],.155);w.player.seated='nap'}
  w.hot('最后一排的座位',-1.845,-3.08,{r:1.154,kind:'rest',stamp:'封面朝外的杂志',effect:deskSeat,lines:['把《ROCK JAPON》翻到封面，再往过道挪两厘米。','这下有人会问我喜欢什么乐队了吧……']})
  w.hot('角落里的琴包',-2.477,-3.717,{r:1.124,kind:'guitar',stamp:'今天也背着吉他',lines:['从家里背到学校，又从学校背回家。','今天放学，去公园坐一会儿吧。']})
  w.inspect('通知栏',-4.964,-.401,['最显眼的那张海报上写着「秀华祭，招募演出者」。','申请表请投入学生会室前的箱子。'],'演出申请表',1.338)
  w.inspect('最后一格储物柜',3.926,-4.638,['便签夹在柜门里。记得带拨片，带备用琴弦，带勇气。'],undefined,1.31)
  w.hot('靠窗听风',4.957,-1.514,{kind:'rest',r:1.358,lines:['窗帘轻拂手腕，操场上响起第二遍口哨声。']})
  cafe(w,desks,start,friend,kita,sides)
  w.frames.push(dt=>{
    if(w.endPhoto||w.cafeOpen)return
    const v=w.view
    v.yaw=damp(v.yaw,-13.337,5.667,dt);v.target[1]=damp(v.target[1],1.114,5.721,dt)
    const seated=w.player.seated&&w.player.x<-1
    v.width=damp(v.width,seated?6.911:11.926,5.41,dt)
    v.pitch=damp(v.pitch,seated?13.273:22.194,5,dt)
    v.target[2]=damp(v.target[2],seated?-3.066:-1.669,5,dt)
  })
}
