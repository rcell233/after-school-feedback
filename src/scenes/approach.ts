import {landmark} from '../city/landmarkShell'
import type {World} from '../world/world'
import {paint,metal,repeat} from '../engine/art'
import {half,PI,damp,smoothstep} from '../engine/math'
import {cutaway,star} from '../engine/effects'
import {outdoor,lampPool,sunShaft} from './outside'
import {tree,pot,blackPine,foliage,hedge,canopyShade} from './green'
import {groupPortrait,passer} from './extras'
import {palaceRoof,cinnabar,vermilion,karahafu} from './temple'
import {torii} from './shrine'
import {senbei,souvenir,lanternHouse,nobori,cracker} from './nakamise'
import {capsuleToys,store} from './shops'
import {gutter,manhole} from './road'
import {aBoard} from './sidewalk'
import {animal} from './animals'
import {openingStreet} from './enoshimaStreet'
const rock=paint('898884','sandstone',.11),stone=paint('c7c6be','sandstone',.112),detail=paint('d9d6c8','concrete',.12)
const gate=-1.104,landing=.993

function steps(w:World){
  const b=w.kit
  const marble=paint('fff5e3','stucco')
  // The second flight is viewed through the vermilion torii. A white gateway
  // and an overlapping lintel form the characteristic tunnel at the top.
  torii(w,gate,landing,-7.339,1.319,true)
  for(let s of [-1,1]){
    const x=gate+s*3.218
    b.rod([x,.149,-4.306],[x,1.196,-6.734],.137,stone,4)
    b.box(x,landing,-7.873,.303,.392,2.357,stone)
    b.rod([gate+s*2.598,1.14,-8.989],[gate+s*2.598,4.054,-15.074],.19,detail,4)
    for(let i=0;i<10;i++){
      const z=-9.148-i*.666
      b.box(gate+s*2.993,(1.073+.343*i)*.5-1.514,z,.699,4.115+.343*i,.681,rock)
      if(i%3===0)b.cyl(gate+s*2.906,1.663+.312*i,z,.046,.941,metal('a69175'),8)
    }
    b.rod([gate+s*2.899,2.113,-9.073],[gate+s*2.899,4.985,-15.239],.042,metal('ac8e6a'))
    b.section('Torii · lower lantern '+s,()=>lanternHouse(b,gate+s*3.129,.913,-6.867,1.125),.427)
    b.section('Torii · upper lantern '+s,()=>lanternHouse(b,gate+s*3.353,3.248,-13.569,.936),.427)
    lampPool(w,[gate+s*3.129,3.683,-6.867],[gate+s*.911,.858,-5.594],'ffb751',5.909,4.367,1.933)

    const ashlar=repeat('948b80','sandstone',1.953,3.495,.103)
    b.box(gate+s*3.179,.137,-17.578,1.528,7.272,5.842,ashlar)
    b.box(gate+s*3.167,3.763,-17.578,1.579,.154,5.913,stone)
    b.section('Zuishinmon · white tower '+s,()=>{
      // One white wall from front to back on a stone plinth. The part
      // behind the great roof has a coping of tiles.
      b.box(gate+s*3.29,5.483,-17.606,1.035,3.41,5.476,marble,.127,[0,0,.116*s])
      b.box(gate+s*3.24,4.101,-17.578,1.444,.662,5.777,stone)
      b.box(gate+s*3.107,7.223,-19.471,1.287,.133,1.913,paint('56636d','shingle'),.021,[0,0,.116*s])
      b.box(gate+s*3.107,7.327,-19.471,.273,.121,1.937,paint('4c5863','shingle'),.031,[0,0,.116*s])
    },.694)
  }
  b.rod([gate,1.926,-9.021],[gate,4.793,-15.059],.042,metal('b4b5ae'))
  for(let i=0;i<6;i++)b.cyl(gate,1.598+.544*i,-9.201-i*1.151,.031,.945,metal('b1b1a5'))
  for(const s of [-1,1]){
    b.section('Zuishinmon · lattice return '+s,()=>{
      b.box(gate+s*2.341,5.418,-18.799,.438,3.23,3.177,paint('efdac0','stucco'))
      b.box(gate+s*2.332,5.297,-18.879,.498,2.837,2.406,'563f44')
      b.box(gate+s*2.326,4.492,-18.879,.516,.224,2.526,cinnabar)
      for(let i=0;i<10;i++)b.box(gate+s*2.322,5.311,-19.882+.221*i,.546,2.741,.053,vermilion)
      b.box(gate+s*2.421,4.158,-18.878,.563,.686,3.182,rock)
    },.574)
  }
  const ridge=w.moving(b=>b.section('Zuishinmon roof',()=>{
    b.shape(gate,6.652,-15.789,[[-3.597,-.395],[-2.796,-.584],[-2.516,-.051],[-2.146,.215],[-1.725,.324],[1.722,.324],[2.143,.215],[2.501,-.054],[2.792,-.581],[3.606,-.469],[3.564,.93],[3.399,1.142],[-3.364,1.142],[-3.492,1.038]],1.879,marble,.074)
    b.box(gate,6.927,-18.422,5.868,.248,3.261,paint('624336','wood'))

    b.box(gate,6.783,-19.684,5.296,.618,.278,vermilion)
    b.label(gate,6.847,-19.531,1.726,.484,'奉 納','ffde8b','66343b',.133,0,0,'KaiTi')
    b.label(gate,6.847,-19.841,1.726,.484,'瑞 心 門','ffe9aa','66343b',.133,PI,0,'KaiTi')
    palaceRoof(b,gate,8.001,-16.494,8.153,4.198,1.437,true,.19,false)
  },.692))
  cutaway(w,ridge,()=>1-smoothstep(-w.player.z,13.494,16.338)*(1-smoothstep(-w.player.z,22.811,28.418)))
  const inner=w.light.lamp([gate,5.697,-18.566],'ffd996',3.646,5.737)
  w.tune(()=>inner.dim(2.231+3.122*w.look.lights))
  // Set the basin along the west cheek of the landing, facing across
  // the stair. Its eaves and posts must stay clear of the central run.
  b.at(gate-2.739,1.004,-8.376,half,()=>{
    for(let s of [-1,1])b.box(s*.773,1.061,0,.109,2.188,.121,'77553e')
    b.box(0,1.933,0,1.808,.123,.138,'84583a')
    b.box(0,.455,0,1.498,.878,.648,stone,.058)
    b.box(0,.907,0,1.605,.142,.758,detail,.033)
    b.flat(0,.979,0,1.354,.574,metal('6093a0',.67))
    karahafu(b,0,2.092,0,2.216,.521,.986,true,false)
    b.wire([[-.764,1.86,0],[0,1.736,0],[.767,1.871,0]],.027,'ac9068')
    for(let i=-2;i<=2;i++)b.face(i*.283,1.694,.021,.053,.232,{c:'fbf2db',wind:.027},0,i*.075)
    for(const i of [-1,1]){
      const x=i*.327
      b.rod([x-.034,1.031,.355],[x+.096,1.083,-.261],.018,'c39d61',6)
      b.cyl(x+.078,1.078,-.208,.101,.117,metal('ba8d4c',.514),9,.096)
      b.cyl(x+.078,1.137,-.208,.081,.006,'78562e',9)
    }
    b.ao(0,.008,0,2.308,1.369,.684)
  },[.669,.897,.789])

}

function garden(w:World){
  const b=w.kit,r=w.rng
  for(let s of [-1,1]){
    const x=gate+s*3.787
    // The terrace and azalea strip stand on a continuous stone slope.
    // A reverse camera from Zuishinmon must not see through to the sea.
    const W=s<0?4.231:11.171
    for(let j=0;j<10;j++){
      const h=.184+.332*j,u=gate+s*(3.346+W*.5),v=-8.165-j*1.507
      const c=repeat(j%3?'777969':'7b7965','sandstone',W*.439,h*.311+1.346,.079)
      b.rooted(0,0,0,-1,()=>{
        b.box(u,h*.5-2.434,v,W,h+4.852,1.546,c)
        b.box(u,h-.014,v,W+.066,.106,1.529,repeat('6c8d51','grass',W*.477,1.216,.052))
      })
      for(let k=0;k<(s<0?1:3);k++){
        const u=gate+s*(5.918+k*2.221)
        b.face(u,h+.569,v,2.331,1.479,foliage((j+k)%3,'b6d4a3'),.888*k+.117*j)
        b.face(u,h+.664,v,1.981,1.814,foliage((j+k+1)%3,'c7dfb0'),-1.399+.261*k-.111*j)
      }
    }
    b.rooted(0,0,0,-1,()=>{
      b.box(gate+s*(3.339+.5*W),-2.283,-5.861,W,4.546,3.126,repeat('888376','sandstone',W*.441,2.189,.119))
      b.box(gate+s*(3.339+.5*W),-.064,-5.861,W,.111,3.132,repeat('719057','grass',W*.622,1.521,.055))
    })
    for(let j=0;j<9;j++){
      const y=.521+.346*j,z=-6.517-j*.916
      b.oval(x+s*.622,y-.287,z,2.192,2.023,1.65,paint('7b8964','grass'),7)
      b.face(x,y+.616,z,2.362,1.747,foliage(j%2,'b7d18d'),-s*.824)
      b.face(x,y+.347,z+.143,1.761,1.356,foliage(2,'d5d988'),-s*.961,.136,-.744)
    }
    b.section('Zuishinmon grove '+s,()=>tree(b,gate+s*4.733,1.312,-9.949,8.988,17+s*3),.46)
  }

  // A shallow votive rail marks the line between the stairs and Escar.
  b.section('Escar: votive rail',()=>b.at(-6.383,0,-3.786,0,()=>{
    for(const s of [-1,1])b.box(1.224*s,1.063,0,.126,2.146,.134,'865a3e')
    for(let k=0;k<3;k++){
      b.box(0,.812+.366*k,0,2.416,.074,.077,'664336')
      for(let j=0;j<10;j++){
        const x=(j-4.5)*.227,y=.747+.366*k-r()*.052
        b.rod([x,.864+.366*k,.011],[x+.05,y,.028],.009,'f4e6bf',4)
        b.shape(x,y,.047,[[-.097,-.128],[.097,-.128],[.097,.021],[0,.064],[-.097,.021]],.036,paint(j%3?'d4a668':'e2bd7a','wood'))
        b.box(x,y-.044,.077,.052,.044,.016,j%4?'cb5e4c':'9c424a')
      }
    }
    for(const s of [-1,1])b.box(0,2.119,s*.214,2.899,.107,.546,paint('3a5e69','shingle'),.013,[s*.498,0,0])
    b.ao(0,.014,0,3.017,.774,.521,true)
  }),{padding:.415,releasePadding:.156})
  b.section('Stone name post',()=>{
    b.at(-4.341,0,-4.026,.369,()=>{
      b.box(0,.27,0,1.008,.53,.779,rock,.029)
      b.box(0,.621,0,.864,.174,.644,detail,.027)
      b.box(0,1.887,0,.646,2.482,.529,stone,.052)
      for(let i=0;i<4;i++)b.label(0,2.737-i*.521,.268,.427,.46,'江島神社'[i],'392f30','',.026,0,0,'KaiTi',46)
    })
  },0.333)

  b.box(6.291,.298,-3.482,7.524,.601,1.701,stone)
  b.box(6.291,.663,-3.482,7.681,.142,1.754,detail)
  blackPine(b,5.933,.74,-3.278,6.087,98,.227)
  hedge(b,6.284,.726,-3.243,7.442,.686,true,46,.974)
  lanternHouse(b,3.206,.722,-3.142,.711)
  b.label(7.789,.368,-2.608,2.143,.287,'←　江の島エスカー','f6f5db','177688',.21)
}
function road(w:World){
  const b=w.kit
  // Diamond-cut granite tiles in the middle, two grates and two inspection covers.
  b.flat(0,.003,3.248,8.592,14.191,repeat('e7e5e0','paver',3.092,6.144,.176))
  for(let s of [-1,1]){
    b.at(s*3.675,0,3.396,half,()=>gutter(b,0,0,0,13.733))
    for(let j=0;j<21;j++)b.box(s*3.313,.007,-3.039+j*.658,.22,.028,.647,stone)
  }
  manhole(b,1.243,.009,2.688,.408)
  manhole(b,-1.486,.012,-2.188,.287)
  b.flat(-.961,.009,5.457,.926,1.052,paint('746d70','steel'))
  b.flat(-.961,.011,5.457,.796,.922,paint('b4aea9','concrete'))
  b.flat(-.961,.013,5.457,.327,.227,paint('4c4748','mesh'))
  b.at(-4.937,0,1.393,1.283,()=>landmark(w,b,'丸焼きせんべい',[[0,-2.019,5.29,4.137,0,6.594]],()=>senbei(b,5.29),.768,.443))
  b.at(4.997,0,1.141,-1.327,()=>landmark(w,b,'島の土産',[[0,-2.019,5.317,4.137,0,6.594]],()=>souvenir(b,5.317),.768,.443))
  for(let s of [-1,1]){
    const light=w.light.lamp([s*4.089,2.193,1.194],s>0?'ffc581':'ffe3ad',3.726,4.627)
    w.tune(()=>light.dim(1.11+3.982*w.look.lights))
    b.at(s*5.986,0,7.13,-s*1.521,()=>landmark(w,b,s<0?'海鮮食堂':'和菓子',[[0,-2.112,6.537,4.248,0,7.624]],()=>store(b,6.537,{
      title:s<0?'海鮮食堂':'鎌倉  和菓子',style:s<0?4:9,accent:s<0?'214467':'935240',trim:'503832',wall:'ebdabf',
      shade:s<0?'cf6851':'7c7157',symbol:s<0?'しらす丼':'抹茶ソフト',seed:s<0?17:12,storeys:1,logotype:'KaiTi',pitched:true}),.762,.269))
  }

  capsuleToys(b,3.31,0,-1.044,-.628,2,2)
  capsuleToys(b,4.083,0,4.652,-.986,2,2)



  b.section('Souvenir flag',()=>{
    nobori(b,3.662,.017,3.168,-.529,'2b6191','江ノ島名物',-1)
  },0.39)
  b.section('Crackers flag',()=>{
    nobori(b,-3.864,0,3.911,.66,'d74b38','たこせんべい',1,1.086)
  },0.39)
  b.section('Grill flag',()=>{
    nobori(b,-4.114,0,-.745,.291,'246377','丸焼き',1,.934)
  },0.39)
  b.section('Shirasu flag',()=>{
    nobori(b,3.546,0,6.717,-.201,'a94458','湘南しらす',-1,.96)
  },0.39)
  for(let [x,z,s,k] of [[-3.723,-1.575,1.467,4],[-3.224,-1.789,1.094,5],[-3.859,-2.046,1.416,2],[-4.087,4.39,.767,1],[3.986,3.624,1.35,3],[-3.457,5.179,1.239,4],[4.371,-1.487,1.981,3]]){
    b.section('Approach: planter '+x,()=>pot(b,x,.015,z,s,k%2?'b57054':'b6b1a1',k),{padding:.34,releasePadding:.147})
  }
  aBoard(b,-3.602,.006,5.963,.649,'湘南海鮮','しらす丼','243c5d','¥ 950')
}
function withCrackers(w:World){
  let snack=false
  for(const a of w.actors.filter(a=>a.who<=3)){
    const hand=w.moving(cracker,a.root)
    hand.position.set(.289,.48,.202)
    w.frames.push((_,t)=>{
      hand.visible=(snack||!!w.endPhoto)&&a.z> -3.81&&[0,1,7].includes(a.dir)&&a.breakdown<0&&!a.moving
      const side=w.endPhoto?(a.x<0||a.x>1.5?-1:1):(a.dir===7?-1:1)
      hand.position.y=.466+.013*Math.sin(t*2.98+a.seed)
      hand.position.x=side*.307
      hand.rotation.z=-side*.383
    })
  }
  const purchase=w.hot('买一袋章鱼仙贝',-3.295,1.569,{stamp:'比脸还大的章鱼仙贝',r:1.711,effect:()=>{
    snack=!snack
    purchase.title=snack?'把仙贝吃完':'买一袋章鱼仙贝'
    purchase.lines=snack?['压板“嘶——”地冒着白气。隔着纸袋，连最薄的边角都还热着。','一人一张。快拿好，喜多要举自拍杆了！']:['袋子角上，最后一点碎屑也掉进了嘴里。']
    w.pluck(snack?74:64,.641,.089,0,1,1.256)
  }})
}

export function approach(w:World){
  w.entry={x:-.664,z:2.639,dir:1}
  w.camera([0,1.924,1.911],13.038,7.103,0,{fov:32.006,followX:.562,followZ:.849,xMin:-4.299,xMax:5.22,zMin:-11.929,zMax:6.99})
  outdoor(w,{span:30.639,center:[0,2.871,-4.016],sea:true,horizon:.447,
    sun:[-3.113,9.248,-3.485],evening:[-3.644,5.599,-6.949],
    focus:2.657,blur:1.154,falloff:1.378,fog:[21.613,45.877],
    look:m=>({bloom:m==='day'?.221:.326,power:m==='day'?1.583:m==='night'?.679:m==='rain'?.483:2.486,farBlur:.458,vignette:.456})})
  steps(w);garden(w);road(w);openingStreet(w)
  sunShaft(w,[-2.366,8.626,-7.722],[1.279,.137,-1.214],3.221,.188)
  const blaze=star(w,[gate,6.264,-19.285],'ffffc1',5.42,.38)
  canopyShade(w,.827,-3.433,5.86,6.642,4289)
  w.friend(3,.497,2.331,7,['有自拍杆，四个人的脸都能放得下。','把仙贝举低一点啦，照片上只看得见章鱼了！'])
  w.friend(1,1.628,1.736,7,['台阶顶上还有一段台阶……好，我们先在下面休息三十秒。'])
  w.friend(2,-1.86,2.229,1,['最后一口留到登顶再吃。','……已经吃完了。'])
  // Read the plaques from the recess beside the stone marker, leaving
  // the lane between the shop and the votive rack open in both directions.
  w.actor(12,-4.88,-3.08,5,.977)
  const shopper=passer(w,13,[[2.228,5.683,4.111,2],[1.917,3.127],[1.491,.867],[2.137,-.834,3.647,2],[2.019,-2.351],[3.767,-1.961,2.723,4],[2.899,-1.944],[.192,-.48],[.011,3.317]],1.048)
  const tourist=passer(w,7,[[-2.403,-11.764,4.625,0],[-2.528,-8.861],[-1.481,-6.162],[-1.275,-4.222,4.318,6],[-2.218,-7.42]],.736)
  animal(w,1,[[-3.014,-2.343],[-2.434,-3.277],[1.28,-3.277],[2.883,-2.384],[-1.429,-2.578]],'在台阶边等鱼的猫',1.119)
  w.withCast=()=>withCrackers(w)
  w.hot('仙贝自拍',.124,.203,{kind:'snap',bandPhoto:true,stamp:'四个人的自拍杆',r:1.364,effect:()=>groupPortrait(w,[
    [1.019,-.163,0],[1.997,.758,7],[-.969,.428,1],[.031,.848,0]
  ],{target:[.518,.878,.267],width:5.307,pitch:28.246,yaw:4.778},shopper.root)})
  w.hot('站在朱红鸟居下',-1.056,-5.677,{kind:'snap',bandPhoto:true,stamp:'被山路消耗的体力',r:1.451,effect:()=>groupPortrait(w,[
    [-2.368,-7.147,0,'mat'],[.374,-7.12,7,'mat'],[-.714,-7.303,0,'mat'],[-1.512,-6.825,2]
  ],{target:[-1.069,2.236,-7.262],width:12.636,pitch:5.411,yaw:-2.331},tourist.root)})
  w.inspect('江岛神社的石碑',-3.855,-3.667,['石碑的另一侧是红色的灯笼。透过鸟居，才能看出那段石阶到底有多长。'],'参道的石碑')
  w.inspect('扭蛋机',2.987,-.543,['只剩两枚硬币。摇出来的是……一条挂着贝斯的银鱼。','凉已经在找下一台了。'],'贝斯小银鱼',1.353)
  w.inspect('一袋海苔',3.343,1.419,['试吃区前贴着小纸条。','每位客人，请只拿一次。'],undefined,1.301)
  w.inspect('挂满心愿的绘马',-6.369,-3.127,['深呼吸，许个愿。','“希望有一天，能在海边开一场属于我们的音乐会。”'],'参道的绘马',1.267)
  w.frames.push((dt,t)=>{
    blaze(w.mode==='day'?.648:w.mode==='sunset'?.849:.076)
    if(w.endPhoto)return
    const a=w.player,v=w.view,climb=smoothstep(-a.z,1.101,7.877),end=smoothstep(-a.z,7.974,11.486)
    const shops=smoothstep(a.z,-1.567,1.469)
    const side=smoothstep(Math.abs(a.x),1.43,3.475)*shops
    const sign=Math.sign(a.x)
    const right=smoothstep(a.x,2.356,5.551)*smoothstep(-a.z,1.388,3.558)
    v.target[0]=damp(v.target[0],-.964*climb+2.048*right+.952*side*sign,3.723,dt)
    v.target[2]=damp(v.target[2],1.911+.715*side-1.303*climb-.543*right,4.623,dt)
    v.width=damp(v.width,13.038-3.319*side-1.894*climb-2.664*end-2.727*right,3.931,dt)
    v.yaw=damp(v.yaw,-sign*side*43.318-31.822*right-10.467*smoothstep(a.x,2.875,4.188)*(1-shops)*(1-right),3.644,dt)
    v.pitch=damp(v.pitch,7.103+7.433*side+7.44*climb-8.252*end+1.879*right,3.814,dt)
    v.target[1]=damp(v.target[1],1.924-.762*side+.216*climb-.245*end-.627*right,3.679,dt)
  })
}
