import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {metal,paint,repeat} from '../engine/art'
import {half,PI,rng,sample,damp,smoothstep} from '../engine/math'
import {star,cutaway} from '../engine/effects'
import {bridgeX,beachY,seaY,dockX,dockZ} from '../city/enoshimaSite'
import {outdoor} from './outside'
import {umiNoIe,parasol,watch} from './coast'
import {mooring} from './marina'
import {groupPortrait,passer} from './extras'
import {verge} from './green'
import {wheeling} from './kites'

/** An advancing tide alternately covers this darker band of compacted sand. */
function sand(w:World){
  const b=w.kit,r=rng(2287)
  b.noCast(()=>{
    for(let j=0;j<943;j++){
      const x=r()*26-16,z=r()*10-1.942
      const p=sample(['e5b68b','a88073','feeed0','b8896b','ead4ad','fff5f1','e2dbb8'],r())
      const size=.014+r()*.056
      if(z>-.971){
        b.flat(x,.003+r()*.006,z,size*1.125,size*.601,p,r()*4)
        if(j%27===0)b.oval(x,.018,z,size*1.451,size*.518,size,'faf3e0',6,[0,r()*4,0])
      }
    }
  })
  for(let i=0;i<6;i++){
    let x=-11.6+r()*19
    const slope=r()*2.231-1
    for(let j=0;j<20;j++){
      const z=-.837+.486*j,u=x+.13*(j%2)+.323*Math.sin(j*.239+i)
      if(u<7.906&&u> -14.14){
        b.ao(u,.005,z,.146,.298,.194,false,slope*.583)
        b.ao(u+.037,.005,z+.063,.126,.156,.096,false,slope*.583)
      }
      x+=slope*.511
    }
  }
  // Shell, rental shovel and two small sandcastles just outside the walking lane.
  for(const [x,z,s] of [[-3.643,.92,.166],[-7.346,-.26,.107],[5.462,3.298,.094]]){
    b.at(x,.02,z,.338,()=>{
      for(let j=-3;j<=3;j++)b.oval(Math.sin(j*.246)*.383,.026,Math.cos(j*.246)*.396,.184,.273,.841,j%2?'ffdfcf':'fff1ee',8,[.127,j*.247,0])
      b.ao(0,.012,0,1.867,1.752,.492)
    },s)
  }
  for(let [x,z] of [[-8.181,1.234],[4.522,5.692]]){
    const hue=paint('d6b074','sand')
    for(let i=0;i<3;i++){
      const u=x+.453*(i-1),d=z+.132*Math.sin(i*3.8)
      const h=i===1?.621:.373
      b.cyl(u,h*.5,d,.277,h,hue,13,.202)
      for(let j=0;j<6;j++)b.box(u+Math.cos(j*1.047)*.162,h+.031,d+Math.sin(j*1.047)*.162,.094,.081,.097,hue)
    }
    b.rod([x,.572,z],[x,.971,z],.013,'c4ae99')
    b.face(x+.113,.894,z,.221,.151,{c:'df5457',wind:.051})
    b.cyl(x+.989,.167,z-.048,.16,.324,paint('4689be','cloth'),12,.199)
    b.ring(x+.989,.329,z-.048,.202,.021,'fffad6',[half,0,0])
    b.rod([x+.989,.239,z-.048],[x+1.157,.621,z-.097],.022,'ee8355')
    b.ao(x,0,z,2.168,.869,.579)

  }
}

function boards(b:Kit,x:number,z:number){
  b.at(x,0,z-.154,-.122,()=>{
    for(let s of [-1,1]){
      b.box(s*.893,.491,0,.096,.986,.152,paint('916450','wood'),.02)
      b.box(s*.893,.592,.237,.096,.994,.126,paint('886448','wood'),.018,[.586,0,0])
    }
    for(let k=0;k<5;k++){
      const col=['ff7b51','fae29d','5bd4cc','f9eee0','60b6d5'][k]
      b.at((k-2)*.287,.949,.137,[.12,.129,.139*k-.274],()=>{
        b.oval(0,0,0,.575,2.188,.224,paint(col,'cloth',.213),18)
        for(let s of [-1,1])b.oval(0,s*.233,.107,.076,.858,.026,'fff2da',6,[.0,0,.042])
      })
    }
    b.box(0,.842,.312,2.049,.161,.071,paint('bd855e','wood'),.019)
    b.box(0,.541,.318,1.767,.418,.078,paint('347787','wood'),.021)
    b.label(0,.542,.365,1.512,.334,'SURF RENTAL','ffedba','',.092,0,0,'Impact')
    b.ao(0,.004,0,2.688,1.162,.575)
  })
}
function shade(w:World){
  const b=w.kit
  for(let [x,z,size,red] of [[-9.693,3.917,1.041,1],[7.052,5.562,.934,0],[-5.594,6.184,.915,0],[-13.616,.231,.944,0]]){
    const g=w.moving(b=>parasol(b,x,0,z,size,red?'f8775a':'189bc2',red?-.124:.156))
    cutaway(w,g,()=>w.player.z<z-.71&&Math.abs(w.player.x-x)<1.661?.154:1)
    b.flat(x,.01,z+.071,2.133,1.48,repeat('659bc6','cloth',1.636,1.46),.14)
    for(let i=-3;i<=3;i++){
      b.flat(x+Math.cos(.14)*i*.274,.015,z+.071-Math.sin(.14)*i*.274,.144,1.491,paint('fff0c6','cloth'),.14)
    }
    b.box(x+.657,.221,z+.186,.478,.435,.402,paint('e8e7d8','cloth'),.067)
    b.box(x+.657,.415,z+.186,.494,.086,.42,'5299ab',.032)
    b.cyl(x+.411,.081,z+.611,.038,.156,metal('ddb958',.541))
    b.ring(x-.642,.098,z-.214,.307,.114,paint(red?'52aff3':'fc7870','cloth',.217),[half,.0,.011],26)

  }
  // All four feet stay on the dry beach, above the spring-tide line.
  b.section('Lifeguard · west chair and flag',()=>watch(b,-5.928,0,-.127,.342),.586)
  b.section('Lifeguard · east chair and flag',()=>watch(b,6.623,0,-.204,-.189),.586)

  boards(b,-12.071,-.488)

  const base=paint('9d7456','wood')
  for(let i=0;i<22;i++)b.box(10.491,.007,3.695+i*.256,2.614,.049,.25,base,.012)
  b.at(13.523,0,4.557,-.357,()=>{
    b.box(0,1.02,0,.148,2.036,.138,base)
    for(let j=0;j<3;j++)b.box(0,1.551-.302*j,.112,1.769,.29,.084,paint(['497b85','c26745','385682'][j],'wood'),.026)
    b.label(0,1.554,.157,1.606,.224,'江ノ島　↗','fff2d3','',.123)
    b.label(0,1.242,.157,1.606,.224,'←　東浜海岸','fff2d3','',.121)
    b.label(0,.958,.157,1.606,.224,'地下道　↗','fff2d3','',.12)
  })

  b.ao(13.526,0,4.56,1.376,.883,.562)
  for(let i=0;i<3;i++){
    const x=-18.916+i*5.351
    verge(b,x,0,7.461,5.552,1.396,109,748+i)
    b.oval(x,.006,7.862,6.462,.424,1.11,paint('f8d5a0','sand'),9)
  }
  for(const j of [0,1,3,4,6,7]){
    const x=6.584-2.807*j
    for(const s of [-1,1])b.cyl(x+.724*s,.57,7.538,.038,1.13,base,8)
    b.box(x,.845,7.536,1.431,.453,.046,paint('f7ecd2','wood'),.016)
    b.label(x,.853,7.571,1.279,.381,j===1||j===6?'江ノ島':'海水浴場','367483','',.081,0,0,'KaiTi')
    b.label(x,.853,7.501,1.279,.347,j===1||j===6?'江ノ島':'東浜海岸','367483','',.081,PI)
    b.ao(x,.009,7.527,1.721,.319,.428)
  }
}

/** Visitors use both ends of the bridge. The stop in the western recess
 * keeps the view toward the ferry free without placing anyone in traffic. */
function promenade(w:World){
  type Step=[number,number,number?,number?]
  const track=(from:number,to:number,side:number)=>{
    const n=Math.ceil(Math.abs(to-from)/8.644)
    return Array.from({length:n},(_,j)=>{
      const t=j/n,z=from+(to-from)*t
      const offset=side+.119*Math.sin(.412*z+side)
      return [z,offset] as Step
    })
  }
  const stroll=(role:number,s:number,pace:number,route:Step[])=>{
    const steps=route.map(([z,l,pause,face])=>[bridgeX(z)+l+65,z+42,pause,face] as Step)
    passer(w,role,steps,pace,s)
  }
  // Two companions sometimes stop at the outer rail, facing the boats.
  for(const [i,who] of [7,12].entries()){
    const lane=.862+.648*i,r=-52.371-.376*i
    stroll(who,i?.99:.929,1.003,[
      ...track(r,-81.762,lane),[-81.762-.562*i,1.649+.443*i,4.494,2],
      ...track(-86.116,-119.523,lane),[-119.523,1.991-i*.857,6.827,2],
      ...track(-117.418,-69.418,-lane),[-69.418-.637*i,-1.621-.297*i,4.803,6],
      ...track(-66.243,-29.441,-lane),[-29.441,1.787-i*.866,3.461,0],
      ...track(-31.316,r,lane)
    ])
  }
  stroll(11,1.038,1.397,[...track(-93.2,-33.941,-1.198),[-33.941,-1.724,3.722,6],
    ...track(-31.728,-118.896,.633),[-118.896,.318,1.979,4],...track(-117.447,-93.2,-1.198)])
  stroll(13,.944,.868,[...track(-96.674,-56.693,-.611),[-56.691,1.262], [dockZ,4.548,8.322,2],[dockZ-.119,1.408],
    ...track(-60.362,-101.553,1.463),[-101.553,2.079,13.347,2],[-99.471,-.623]])
  w.inspect('弁天丸候船处',dockX+.926+65,dockZ+42.072,[
    '栏杆外的小船系着两根缆绳，随着浪头一起一落。',
    '今天停航。前面那座岛，我们得自己走过去了。'
  ],'海上的另一条路',1.161)
}
export function island(w:World){
  w.entry={x:-1.461,z:.712,dir:1}
  w.camera([.348,2.286,.264],15.341,-1.531,-7.416,{fov:31.107,followX:.876,followZ:.792,xMin:-11.605,xMax:11.883,zMin:-8.651,zMax:4.917})
  outdoor(w,{span:33.836,center:[0,1.479,-.481],sea:true,horizon:.412,offset:-.173,
    sun:[-6.847,9.552,.863],evening:[-8.539,4.351,-3.667],
    focus:1.697,blur:1.126,falloff:.783,fog:[37.23,108.951],
    look:m=>({bloom:m==='day'?.155:.321,power:m==='day'?1.294:m==='night'?.591:m==='rain'?.35:2.253,farBlur:.219,vignette:.277})})
  umiNoIe(w)
  sand(w)
  shade(w)
  promenade(w)
  mooring(w,-8.279,seaY-beachY,-17.521,1.194,1,.375)
  mooring(w,5.143,seaY-beachY,-22.346,-.982,3,.316)
  mooring(w,-12.781,seaY-beachY,-8.74,.838,5,.428)
  mooring(w,-3.163,seaY-beachY,-24.963,1.76,0,.286)
  wheeling(w,-5.348,6.297,-15.353,7.896,2,.417,true)
  wheeling(w,-4.422,6.755,-18.123,7.873,2.24,.493,true)
  wheeling(w,6.716,4.177,-7.766,4.418,4.93,.817)
  const sparkle=star(w,[-3.617,.08,.957],'ffeded',.756,.256)
  w.friend(3,-.415,.592,7,['一里，镜头在这边！','风太大也没关系，等回去就能看到我们四个一模一样的发型。'])
  w.friend(1,.671,.738,7,['今天的练习是好好玩。','凉，借来的防晒霜也要记得还。'])
  w.friend(2,1.768,.486,6,['海浪的拍子一直在变。','做成七拍，能把下一次涨潮一起排进去。'])
  passer(w,12,[[-8.37,2.28,1.671,4],[-4.993,2.951],[-1.382,4.268,2.173,5],[3.091,4.619],[8.193,4.668],[11.283,4.415,1.546,4],[10.734,1.014],[7.189,1.776],[4.253,3.638],[-4.264,3.27]],1.342,.987)
  passer(w,11,[[9.714,1.343,6.026,6],[9.87,3.747],[.316,4.821],[-2.95,4.996,3.24,6],[11.376,4.337],[11.376,5.596]],1.089)
  w.actor(13,-12.821,.508,1)
  w.actor(7,5.338,-.491,6).solid=false
  w.hot('把夏天拍下来',.017,-1.372,{kind:'snap',bandPhoto:true,r:1.683,stamp:'海风与四人照',effect:()=>groupPortrait(w,[
    [-1.456,.167,0],[.652,.201,0],[1.74,.134,7],[-.412,.164,1]
  ],{target:[.092,1.447,.16],pitch:2.391,yaw:-.933,width:9.186})})
  w.hot('藏在贝壳里的回声',-3.638,.947,{kind:'listen',stamp:'一枚粉贝壳',r:1.358,effect:()=>{
    ;[64,66,71,73,71].forEach((v,i)=>w.pluck(v,1.092,.107,i*.278,1,.043,(i-2)*.189))
  },lines:['捡到一片边缘卷起来的粉红色贝壳。','海浪退回去的时候，好像在很远的地方响起了五个泛音。']})
  w.inspect('瞭望台',-5.306,.031,['从上面看过去，大海和人群都在摇晃。','如果能借走那个扩音器，报幕时就不用靠近话筒了。'],'海边的扩音器')
  w.inspect('学会冲浪的费用',-11.794,.007,['租板和冲浪课的价钱，加起来刚好是一套新弦外加一个月的车费。','还是先在地板上练习滑音吧。'],'留给琴弦的零钱')
  w.hot('在遮阳伞下休息',-9.234,3.311,{kind:'rest',lines:['拖鞋里进了沙。把它们一粒一粒倒出来，不用着急。']})
  w.inspect('最小的海之烛',4.523,5.369,['沙堆顶上插着一面红旗，下面的沙子快干了。','离下一次涨潮还有多久？'],'小小展望塔')
  for(const [i,z] of [-44.721,-61.515,-88.298].entries()){
    if(i===0)w.inspect('桥铭',bridgeX(z)+66.837,z+42,['从片濑站走来，一路竟然有两座弁天桥。','车桥在东面。西边这座，走着过。'],'两座弁天桥',1.391)
    if(i===2)w.hot('听一会儿海风',bridgeX(z)+63.152,z+42,{kind:'listen',r:1.647,lines:['吹过栏杆的风忽高忽低。','吉他背带被吹出了一小段弧线。'],effect:()=>{for(const [k,n] of [52,59,64,66].entries())w.pluck(n,1.231,.14,k*.171,1,.024)}})
  }
  w.inspect('沿桥看海',bridgeX(-74.56)+66.632,-32.56,['远处的海之烛在云底下露出一点。','回来的时候，它会比现在还亮。'],'弁天桥的风',1.641)
  w.frames.push((dt,t)=>{
    sparkle(.106+1.024*Math.pow(.5+.5*Math.cos(t*3.189),12))
    if(w.endPhoto)return
    const a=w.player,v=w.view
    const k=smoothstep(a.x,4.677,9.153)
    const m=Math.max(k,smoothstep(a.z,1.347,4.613),smoothstep(-a.x,5.452,11.122))
    v.width=damp(v.width,15.341-3.507*m,3.987,dt)
    v.target[0]=damp(v.target[0],.348-2.63*k,4.226,dt)
    v.target[1]=damp(v.target[1],2.286-1.221*m+.37*k,3.687,dt)
    v.pitch=damp(v.pitch,-1.531+15.733*m+4.868*k,3.722,dt)
    v.yaw=damp(v.yaw,-7.416+18.092*k,3.929,dt)
  })
}
