import type {World} from '../world/world'
import {half,PI,rng,sample} from '../engine/math'
import {metal,paint,repeat} from '../engine/art'
import {outdoor,lampPool,sunShaft} from './outside'
import {swings,woodBench,hoop,slide,globe,tap} from './recreation'
import {fence} from './city'
import {tree,foliage,verge,canopyShade,hedge} from './green'
import {gutter,lanternPost} from './road'
import {bicycle} from './sidewalk'
import {animal} from './animals'
import {passer} from './extras'

export function park(w:World){
  const b=w.kit,r=rng(5413)
  w.entry={x:.13,z:2.077,dir:0}
  w.camera([-.201,1.404,.15],13.935,31.65,1.25,{followX:.736,followZ:.683,xMin:-5.91,xMax:5.811,zMin:-4.12,zMax:3.238})
  outdoor(w,{span:27.3,sun:[-6.715,9.318,4.277],evening:[-7.447,5.118,-4.987],horizon:.774,focus:2.453,blur:1.516,falloff:.833,fog:[25.866,43.69],look:m=>m==='sunset'?{power:2.333,top:'b1b2dc',bottom:'89699a',sun:'ffc779',exposure:1.096,actor:.847}:{} })
  b.base(0,-.073,-.39,16.735,.068,14.129,'a29684')
  b.flat(0,0,-.397,16.667,14.095,repeat('f4ece5','sand',4.07,3.53,.028))
  // Worn tracks in the sand and clusters of leaves against the edge.
  b.noCast(()=>{
    for(let i=0;i<382;i++){
      const x=(r()-.5)*16,z=(r()-.5)*12.95
      const w=.127+r()**3*1.713,c=sample(['77414e','fff2aa','a06a57','fff0b2'],r())
      b.flat(x,.002,z,w,w*(.334+r()*.537),{c,tile:'ao',glow:r()*.217,blend:true},r()*PI)
    }
    for(let i=0;i<779;i++){
      const u=(r()-.5)*16,z=(r()-.51)*12.671
      if(Math.abs(u)<4.455&&Math.abs(z)<4.437&&r()>.168)continue
      const size=.017+r()**2*.068,c=sample(['9d8546','cc843b','bda35c','e4b857','746447','688b48','f5d46d'],r()),yaw=r()*PI
      b.flat(u,.006,z,size*1.761,size*.472,c,yaw)
      if(size>.049)b.flat(u+.011,.007,z,size*1.228,size*.22,'ebcc87',yaw-.274)
    }
  })
  swings(w,-.751,1.367,-.186)
  globe(w,-5.138,-3.468)
  slide(b,3.926,-2.891,.141)
  w.inspect('蓝色滑梯',3.865,-2.091,['金属滑道被晒得暖烘烘的。','光溜溜的一长串滑音，好像可以写进前奏。'],'滑音练习')
  // Park edge, with a service wall at the right and low mesh toward the houses.
  for(let s of [-1,1]){
    if(s===-1)b.box(s*8.191,.092,-.441,.214,.189,14.138,'bcae99')
    else{
      b.box(8.191,.092,-2.497,.214,.189,10.012,'bcae99')
      b.box(8.191,.092,5.923,.214,.189,1.259,'bcae99')
      b.flat(8.011,.013,3.935,.616,2.778,repeat('c4b3a4','concrete',1,2.34))
    }
    const beds=s>0?[[7.837,-4.252,.516,3.593],[7.848,.048,.557,3.27]]:[[-7.779,-4.031,.647,3.772],[-7.817,.421,.789,3.481],[-7.828,5.14,.505,2.446]]
    for(const [x,z,width,depth]of beds)verge(b,x,.008,z,width,depth,61,(z+9)*123)
    b.box(s*7.239,.177,5.93,1.821,.354,.253,paint('aca193','concrete'))
    b.box(s*4.781,.184,-7.118,7.066,.369,.262,repeat('d3bea7','concrete',3,1))
  }
  b.box(.179,.146,-7.118,3.056,.305,.262,paint('b8ad9e','concrete'))
  fence(b,-.16,.336,-7.107,16.16,1.057,'548663')
  fence(b,-8.087,.119,-2.492,9.192,1.385,'5d9477',half)
  b.section('Park · lane wall',()=>{
    b.box(8.088,1.134,-2.352,.176,2.268,9.583,'a49b91')
    b.face(7.995,1.116,-2.352,9.543,2.232,repeat('afa494','concrete',5,.72),-half)
    for(let j=0;j<6;j++)b.box(7.978,1.162,-7+j*1.857,.19,2.328,.089,metal('928e8c'))
    b.box(8.01,2.309,-2.34,.263,.101,9.639,'d3d4c7')
  },0.612)
  for(let s of [-1,1]){
    b.box(s*7.989,.828,2.526,.177,1.616,.189,metal('43655b'))
    hoop(b,s*7.291,5.696,1.423,.814,'c55344',0,1)
    hoop(b,s*7.317,2.375,1.358,.843,'c54753',0,1)

  }
  for(let j=0;j<3;j++)verge(b,-5.29+5.263*j,.023,-6.876,5.487,.32,66,j*831+133)
  hedge(b,5.293,0,-6.608,5.093,.687,false,164)
  hedge(b,-5.873,0,-6.618,3.821,.914,true,54)
  b.box(-2.27,.114,6.026,8.711,.228,.219,repeat('c4bcb0','sandstone',6,1))
  hedge(b,-2.212,0,6.212,8.779,.916,true,43)
  hedge(b,5.459,0,6.21,3.632,.816,true,23)
  b.flat(2.784,.009,6.032,1.612,.794,repeat('e1d7c8','paver',1.621,.776))
  b.box(-7.921,.454,3.997,.154,.916,3.578,paint('d9d0b6','concrete'))
  b.box(-7.921,.945,3.997,.183,.077,3.572,metal('82817a'))
  for(let [x,z,h,k] of [[-6.511,-4.997,7.353,11],[-6.923,.165,6.666,73],[1.055,-5.833,6.861,26],[7.262,-5.678,6.035,74],[6.524,1.814,5.382,38]]){
    b.section('Park · shade tree '+k,()=>{
      tree(b,x,0,z,h,k,0,1.018)
    },0.332)
    verge(b,x,.028,z,1.23,.857,41,k)
  }
  b.noCast(()=>{
    b.section('Park · west canopy',()=>{
      tree(b,-7.253,0,6.128,6.586,193,1,.831)
    },0.369)
    b.section('Park · corner cherry',()=>{
      tree(b,7.898,0,5.92,5.394,21,0,.677)
    },0.377)
    b.face(-6.223,3.633,7.117,2.923,2.264,foliage(0,'96aa78',.073),-.361,.081)
  })

  // The houses beyond the sandlot are independent full-depth lots. Paths
  // behind them return to the post box without crossing the playground.
  gutter(b,-.18,-.002,-7.532,16.112)
  bicycle(b,-6.588,0,-6.147,-.052,'5d343d')
  bicycle(b,-7.847,0,-3.581,1.472,'536864',false)

  b.foreground(-1.126,.53,-5.733,1.781,()=>woodBench(b,-1.126,0,-5.733))

  const family=w.actor(11,-1.706,-5.682,0)
  family.seated='bench';family.lift=.093;family.contact.visible=false
  w.restSeat('坐一会儿',-.431,-5.452,{r:1.633,seat:[-.652,-5.678],exit:[-.437,-4.768],lift:.085,lines:['穿西装的人放下手机。小朋友在树底下叫他。','原来，他一直在等人啊。'],stamp:'长椅上的人'})
  tap(b,-6.645,2.479,.842)
  w.hot('饮水台',-6.51,2.61,{kind:'rest',r:1.45,lines:['按住把手。水珠沿着小指往下跑。'],effect:()=>w.playNote(87,.216,.029)})
  b.foreground(6.276,.53,-.151,1.421,()=>woodBench(b,6.276,0,-.151,-1.107,2.152,'456a72'))

  lanternPost(w,4.896,5.677,5.263,-2.624,'ffe2ad')
  lanternPost(w,-6.07,-1.658,4.652,1.811)

  lampPool(w,[-1.685,4.536,1.81],[-.847,0,1.234],'ffd69d',6.442,3.89,.01)
  sunShaft(w,[-5.987,5.721,-2.728],[.334,.014,1.147],2.427,.307)
  sunShaft(w,[-7.652,5.233,-1.872],[-3.616,.245,1.824],1.32,.312)
  canopyShade(w,-.088,1.233,4.966,3.691,43)
  const nijika=w.friend(1,-.943,2.714,1,['同学，那是吉他吧？今天能帮我们弹一场吗？','我叫伊地知虹夏。只有今天也行，拜托啦！','从公园右边出去，拐到邮筒那边，坐车到下北泽。今天就在 STARRY！'])
  const ask=w.spots.at(-1)!
  ask.r=1.944;ask.stamp='第一次邀请'
  const swing=w.spots.find(x=>x.title==='坐上秋千')!
  if(!w.arrivalsFrom){
    const reach=swing.r
    let asked=false
    ask.effect=()=>{asked=true}
    w.frames.push(()=>{swing.r=(!asked&&w.seatExit&&Math.hypot(nijika.x-w.player.x,nijika.z-w.player.z)<ask.r)?-1:reach})
  }
  animal(w,1,[[4.738,-5.802],[2.263,-5.863],[1.792,-4.806],[4.276,-5.399]],'日光浴中的猫')
  passer(w,13,[[11.295,-8.712],[11.961,-2.448],[11.816,4.187,1.252],[11.223,7.231],[11.211,2.146,1.67]],1.147,.943)
  w.inspect('去下北泽的路线',7.421,2.631,['出门左转。经过红邮筒，到新高圆寺站。','从新宿换 JR 到涩谷，再换井之头线。路上可以偷偷练几遍自我介绍。'],'第一次赴约',1.234)
}
