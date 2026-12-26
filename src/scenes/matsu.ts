import {landmark} from '../city/landmarkShell'
import {diagonal,twins,deli} from '../city/koenjiSites'
import {schoolTurn} from '../city/koenjiSurvey'
import {middle} from '../city/blueprint'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,sticker,stall} from '../engine/art'
import {PI,half,TAU,damp,smoothstep} from '../engine/math'
import {outdoor,sunShaft} from './outside'
import {hedge,pot,canopyShade} from './green'
import {lanternPost} from './road'
import {aBoard} from './sidewalk'
import {store,sunshade} from './shops'
import {pane,gable,spout} from './architecture'
import {locator,convex} from './crossings'
import {passer} from './extras'
import {animal} from './animals'

const iron=metal('535262'),alum=metal('b2ada4',.642),ivory='fff5db'
const post='c1362e',green='337670',tobacco=paint('876557','wood')
function mailbox(b:Kit,x:number,z:number,yaw:number){
  b.at(x,0,z,yaw,()=>{
    b.box(0,.058,0,.713,.119,.536,paint('afa4a0','concrete'),.014)
    b.box(0,.339,0,.272,.557,.266,metal('55515b'))
    b.box(0,.501,0,.618,.086,.357,iron)
    b.box(0,1.076,0,.991,1.151,.542,metal('a92823'),.057)
    b.box(0,1.061,.281,.931,1.013,.051,metal(post),.023)
    b.box(0,1.648,0,.982,.081,.556,metal('de4638'),.032)
    for(let s of [-1,1]){
      b.box(s*.227,1.331,.306,.384,.201,.08,'ae2b27')
      b.box(s*.227,1.34,.351,.342,.097,.023,'472931')
      b.box(s*.227,1.326,.37,.346,.042,.063,alum)
      b.box(s*.227,1.427,.394,.402,.063,.194,metal('962523'),.012,[.18,0,0])
      b.label(s*.227,1.201,.329,.402,.091,s<0?'はがき・手紙':'その他',ivory,'',.189)
      b.box(s*.456,.799,.315,.035,.141,.063,metal('bd352a'))
      b.label(s*.523,1.358,.004,.397,.343,'〒',ivory,'',.227,s*half)
    }
    b.label(0,1.552,.327,.323,.131,'P O S T',ivory)
    b.label(0,.949,.394,.351,.286,'〒',ivory)
    b.label(0,.683,.319,.476,.121,'郵 便',ivory)
    b.label(-.33,.947,.316,.182,.294,'集荷',post,'fff8eb',.08)
    b.ao(0,.013,0,1.784,1.156,.675,true)
  })
}
function barber(w:World,x:number,z:number){
  const b=w.kit
  // The painted bands wrap the cylinder at a constant pitch.
  const stripes=w.moving(b=>{
    for(let i=0;i<4;i++){
      const col=i%2?lit('ffefda',-.688):lit(i?'266598':'d8494a',-.625)
      for(let j=0;j<38;j++){
        const t=i*half+j*.373
        b.face(Math.sin(t)*.133,-.626+j*.0334,Math.cos(t)*.133,.068,.174,col,t,-.588)
      }
    }
  })
  stripes.position.set(x,1.528,z)
  for(let y of [.872,2.174]){
    b.cyl(x,y,z,.184,.144,alum,13)
    b.cyl(x,y+.028,z,.189,.021,iron,13)
    b.box(x+.251,y+.027,z,.39,.118,.086,iron)
  }
  b.oval(x,2.292,z,.343,.314,.343,lit('fffedb',-.884),9)
  b.cyl(x,.331,z,.037,.764,alum)
  b.ao(x,.01,z,.871,.943,.661)
  const light=w.light.lamp([x-.324,1.636,z],'ffa378',1.31,3.856)
  w.frames.push((_,t)=>{
    stripes.rotation.y=t*1.765
    light.dim((w.mode==='day'?.328:1.334)+.123*Math.sin(t*3.531))
  })

}
// Front bays retain the old awnings. The stockrooms close the deep side
// and the lane elevation, with one drain and an outward kitchen light per lot.
function backShop(b:Kit,W:number,D:number,floors:number,side:number){
  const h=3.487+2.906*floors
  const plaster=floors>1?'e3e2dd':'f5dfc7'
  b.box(0,-.246,-D*.5,W,.527,D,repeat('807571','concrete',3.223,.46))
  b.base(0,-.126,-(4.296+D)/2,W,h+.107,D-4.296,repeat(plaster,'stucco',3,2.46))
  b.box(0,h+.086,-D/2,W+.093,.209,D+.137,metal('827273'))
  b.box(0,h+.222,-D/2,W-.267,.112,D-.201,repeat('968986','concrete',2.532,2.17))
  b.box(W*.223,h+.529,-D*.721,1.257,.697,1.289,'c3b59e')
  b.at(0,0,-D,PI,()=>{
    b.box(-W*.227,1.041,.041,1.024,2.114,.099,'787376')
    b.box(-W*.227,1.516,.109,.597,.525,.064,'8a9ca2')
    b.box(-W*.158,.982,.179,.052,.114,.172,'ece3d2')
    b.label(-W*.227,1.89,.114,.676,.164,'搬入専用',ivory,'',.184)
    b.box(W*.201,1.721,.057,1.583,.856,.121,'747681')
    for(let i=0;i<5;i++)b.box(W*.201,1.421+i*.156,.126,1.434,.085,.068,'b9ad9c')
    for(let j=0;j<floors;j++)for(const s of [-1,1])pane(b,s*W*.238,5.002+j*2.906,.016,W*.314,1.192,2,'8d8380',s===1?.476:.151)
    b.cyl(W*.429,h*.5,.109,.064,h,'998785',7)
    for(const y of [1.292,h-.74])b.box(W*.429,y,.101,.203,.07,.211,alum)
  })
  b.at(side*W*.5,0,-D*.5,side*half,()=>{
    for(let j=0;j<floors;j++)for(const s of [-1,1])pane(b,s*D*.234,4.944+j*2.906,.014,D*.245,1.124,2,'827876',s===1?.396:.64)
    b.box(0,1.615,.089,1.211,.648,.171,'757078')
    for(let i=0;i<4;i++)b.box(0,1.431+i*.112,.202,1.138,.058,.081,'b1a6a0')
    b.cyl(-D*.426,h*.5,.111,.068,h,'968785',7)
  })
}
function mailcorner(w:World){
  const b=w.kit
  // Small shopfronts lean along the last commercial block. At the post box
  // the line of shutters gives way to hedges and low garden walls.
  b.at(.62,0,3.435,diagonal,()=>{
    for(const [j,{cx,width,depth}]of twins.entries())b.at(cx,0,0,0,()=>{
      landmark(w,b,j?'小麦の庭':'理容 アオキ',[[0,-depth*.5,width,depth,0,j?6.875:9.736]],()=>{
        store(b,width,j?{title:'小麦の庭',style:0,accent:'f3b350',trim:'834c3f',shade:'9b5140',wall:'f5dfc7',seed:20,storeys:1}
          :{title:'理容 アオキ',style:1,accent:'47869d',trim:'acc7c9',shade:'3f6887',wall:'e3e2dd',seed:12,storeys:2})
        backShop(b,width,depth,j?1:2,j?1:-1)
      },.716,.218)
    })
  })
  b.section('Itsuka barber pole',()=>barber(w,-1.372,4.761),{padding:.512,releasePadding:.247})
  b.section('Matsunoki · letterbox',()=>{
    mailbox(b,-4.717,8.747,-1.933)
  },0.676)

  b.section('Matsunoki · bakery board',()=>{
    aBoard(b,-3.647,.008,7.343,-2.186,'シナモン','焼きたて','723a38','¥ 180')
  },0.541)

  for(let j=0;j<4;j++)pot(b,-2.562+.306*j,.004,5.941-.359*j,.679+j*.061,j%2?'ae6958':'798e92',4+j%2)
  w.inspect('红色邮筒',-4.863,8.641,['寄给下个月的我。','如果真的上台了，请回信告诉我，第一排的脸看得清楚吗？'],'寄给下个月',1.445)
  w.inspect('理发店的旋转灯',-1.39,4.844,['红色、蓝色、白色。眼睛追着转了一圈又一圈，还是没敢推开门。','……刘海再长一点，也没关系吧。'],'再长一厘米',1.252)
  w.light.lamp([-3.576,2.679,7.169],'ffb271',2.215,4.175)
  b.section('Matsunoki · garden return',()=>{
    for(let j=0;j<5;j++){
      const z=10.591+j*1.051,h=w.height(-4.212,z)
      b.box(-4.212,h+.409,z,.232,.861,1.061,repeat('9a9997','concrete',1,.914))
      hedge(b,-4.006,h+.673,z,.811,.808,false,j,1.061)
    }
  },.546)
  b.section('Matsunoki · neighbourhood notice',()=>{
    b.at(-4.321,.214,10.821,-half,()=>{
      b.box(0,.685,0,2.416,1.442,.064,tobacco)
      b.label(-.048,1.238,.041,2.04,.291,'松ノ木三丁目',ivory,green,.19)
      for(let i=0;i<4;i++)b.face((i-1.5)*.557,.582,.047,.527,.878,sticker(i+2,.04),0,i%2?.043:-.036)
    })
  },0.581)
  convex(b,...schoolTurn.mirror,.301)
  const [sx,sz]=schoolTurn.sign
  locator(b,sx,.002,sz,.161,'新高円寺駅 ↗','秀華高校 ↓','28688a',1.958,1.956)

  lanternPost(w,-4.087,12.105,4.83,-.44)
  canopyShade(w,-5.07,8.833,5.519,3.373,88)
  sunShaft(w,[-9.063,7.63,2.867],[-5.244,.038,10.637],1.78,.217)
}

export function itsuka(w:World){
  w.entry={x:-3.056,z:3.922,dir:0}
  w.camera([-3.353,1.596,3.891],13.468,24.189,-72.153,{followX:.933,followZ:.958,xMin:-9.52,xMax:.917,zMin:-.127,zMax:15.226,fov:25.412})
  outdoor(w,{span:32.517,center:[-5.448,1.065,7.722],focus:2.036,blur:1.337,fog:[24.517,47.891],horizon:.684})
  mailcorner(w)
  passer(w,7,[[-.231,.233,3.74,1],[-4.135,5.379,1.113,3],[-6.752,8.206],[-6.433,14.453,5.877,0],[-6.173,9.047],[-3.734,5.273]],1.498,.964)
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const k=smoothstep(w.player.z,4.942,10.635)
    w.view.yaw=damp(w.view.yaw,-72.153+77.664*k,5.418,dt)
    w.view.pitch=damp(w.view.pitch,28.023-6.948*k,5.271,dt)
    w.view.width=damp(w.view.width,13.48-.838*k,6.54,dt)
  })
}

const matsuBlue='285975'
function entrySigns(w:World){
  const b=w.kit
  b.at(-3.022,0,12.778,half,()=>{
    b.box(0,1.044,0,.081,2.118,.102,metal('687768'))
    b.box(0,1.836,.006,.982,.646,.089,metal('56715f'),.054)
    b.label(0,1.969,.067,.891,.26,'松ノ木',ivory,green,.115)
    b.label(0,1.721,.067,.919,.227,'児童遊園',ivory,green,.128)
    b.ao(0,.017,0,.456,.411,.498)
  })

  b.at(-2.921,0,12.257,.282,()=>{
    b.box(0,1.037,0,.093,2.159,.106,'6b8167')
    b.box(0,1.981,0,1.641,.846,.106,metal('81716d'),.038)
    b.label(0,2.161,.064,1.573,.338,'↑ 新高円寺駅',ivory,matsuBlue,.121)
    b.label(0,1.793,.064,1.58,.342,'← 松ノ木児童遊園',ivory,green,.159)
    b.label(0,1.343,.054,.252,.367,'３',ivory,'285892',.24)
  })
  b.at(-7.461,0,17.425,.074,()=>{
    b.box(0,.779,0,.083,1.648,.114,'687d76')
    b.box(0,1.462,.014,1.582,.551,.128,metal('788477'))
    b.label(0,1.454,.088,1.516,.482,'秀華高校　→',ivory,'984758',.128)
  })

  b.at(2.662,.05,21.823,-.497,()=>{
    b.box(0,1.191,0,.119,2.347,.121,enamel)
    for(let [n,x,y,words] of [[0,-.261,2.212,'駅 ↑'],[1,-.078,1.729,'秀華祭 ↓']] as const){
      b.box(x,y,.034,1.484,.442,.102,'ab8769',.019,[0,0,n?.064:-.038])
      b.label(x,y,.099,1.422,.39,words,n?'fee597':'fcebd3',n?'a44262':'2e5e74',.141,0,n?.064:-.038,'serif')
    }
    for(let s of [-1,1])for(let i=0;i<6;i++){
      const u=i*TAU/6
      b.oval(.471*s+.081*Math.cos(u),1.474+s*.154+.079*Math.sin(u),.119,.156,.145,.107,i%2?'f9b1ab':'f37681',6)
    }
  })

}
const enamel=metal('817a70')

function deliShop(w:World){
  const b=w.kit,W=deli[3]-deli[2],D=deli[1]-deli[0]
  const z=middle(deli)[1]-28.445
  b.at(5.395,.014,z,-half,()=>{
    gable(b,0,0,W,D,5.341,.846,'e4b6a6','786275')
    b.box(0,-.135,-D*.5,W,.321,D,'908389')
    for(let s of [-1,1]){
      pane(b,s*1.51,4.148,0,2.209,1.252,3,'725f5f',s>0?.521:.897,true,true)
      spout(b,s*(W*.5-.122),.067,5.321)
      b.at(s*W*.5,0,-D*.5,s*half,()=>{
        pane(b,-.036,4.002,.016,2.204,1.187,3,'8f7e77',s===1?.353:.81)
        pane(b,.699,1.779,.017,1.572,.822,2,'917b78',.526)
        b.box(-1.797,1.676,.119,.827,.882,.277,alum)
        for(let i=0;i<5;i++)b.box(-1.797,1.363+.151*i,.277,.763,.071,.054,iron)
      })
    }
    b.at(0,0,-D,PI,()=>{
      for(const s of [-1,1])pane(b,s*1.512,4.136,.006,1.927,1.207,2,'7e7173',.391)
      pane(b,1.533,1.759,.019,1.935,.879,2,'887878',.328,true)
      b.box(-1.393,1.066,.136,1.097,2.176,.248,iron)
      b.box(-1.393,1.652,.291,.786,.452,.074,'958f9b')
      b.box(-1.129,1.251,.336,.281,.079,.08,alum)
      b.box(-1.391,2.276,.332,1.452,.139,.757,metal('797071'))
      b.cyl(2.881,2.714,.096,.065,5.511,alum,7)
    })
    b.box(0,1.264,.037,W-.71,2.501,.145,paint('64585e','wood'))
    b.face(.012,1.348,.117,4.438,2.098,stall(5,.592))
    b.box(0,1.166,.167,.173,2.351,.132,wood)
    b.label(0,2.744,.224,4.147,.477,'おそうざい　さくら',ivory,'674334',.172,0,0,'serif')
    sunshade(b,0,2.582,.222,5.117,1.216,'ab5142','ecd5ae',.263)
    b.box(-1.198,.429,.664,1.995,.762,.778,repeat('875442','wood',2,1))
    for(let j=0;j<4;j++){
      b.box(-1.942+j*.487,.834,.613,.464,.154,.685,'d3a06b',.023)
      for(let k=0;k<10;k++)b.oval(-2.044+j*.487+.219*(k%2),.962,.383+.119*(k>>1),.244,.155,.151,j%2?'d47733':'eda84b',7)
    }
  })
  w.light.lamp([3.986,2.318,9.676],'ffaf61',2.78,5.621)
}
const wood=paint('563220','wood')
export function matsu(w:World){
  const b=w.kit
  w.entry={x:.486,z:14.306,dir:6}
  w.camera([-.438,1.471,13.556],13.247,23.323,16.437,{followX:.765,followZ:.991,xMin:-10.314,xMax:2.292,zMin:.028,zMax:26.717,fov:26.078})
  outdoor(w,{center:[-.672,1.487,13.313],span:34.725,focus:2.058,blur:1.335,fog:[24.276,46.112],horizon:.717})
  entrySigns(w)
  b.section('Sakura delicatessen',()=>deliShop(w),.616)
  w.inspect('放学的炸肉饼',4.032,8.437,['回家路上最香的一段。','老板把纸袋的一角拧成尖尖的形状，说这样走路也不怕烫。'],'一只纸袋',1.31)


  lanternPost(w,-3.017,16.658,4.144,-.761)
  lanternPost(w,3.271,5.672,4.625,.144)
  canopyShade(w,-1.426,14.087,5.556,5.693,46)
  sunShaft(w,[-6.693,6.624,12.339],[.414,.007,17.108],1.399,.249)
  passer(w,7,[[.714,1.039],[1.175,8.561,.82,2],[1.292,15.142],[1.075,26.514,7.31,0],[.841,18.727],[1.357,9.089,.46]],1.158)
  animal(w,2,[[-1.681,18.625],[-5.096,19.367],[-9.314,20.337],[-10.348,18.974],[-6.709,18.526]],'栏杆下的小猫',.961)
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const k=smoothstep(-w.player.x,1.274,8.211)
    w.view.pitch=damp(w.view.pitch,23.577+k*4.63,6.435,dt)
    w.view.yaw=damp(w.view.yaw,16.546-22.388*k,5.121,dt)
    w.view.target[0]=damp(w.view.target[0],-.383-k*1.481,4.712,dt)
  })
}
