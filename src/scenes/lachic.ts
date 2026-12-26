import {wallSide} from '../engine/roomSection'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,smoothstep,rng,lerp} from '../engine/math'
import {ahead} from '../engine/packet'
import {glow,dust,cutaway} from '../engine/effects'
import {amberLamp,blackTea,bottle,brass,cream,cup,curry,ink,lacquer,oak,plant,porcelain,steel,tableOil} from './diningCraft'
import {memory} from './diningMoment'
export {lachicsteps} from './diningStairs'

const dark=paint('544139','wood',.214),shelf=paint('734936','wood',.214)
const malt=repeat('ae7756','wood',2.316,1.551,.227),linen=repeat('e8dfcf','concrete',3.58,1.6)
const linenGreen=paint('68774f','grain',.071),trim='5a7146',light='ebd6b5'
const booth=1.863
type CafeWalls={counter:number,gear:number,till:number,north:ReturnType<typeof wallSide>,east:ReturnType<typeof wallSide>,west:ReturnType<typeof wallSide>}
function service(b:Kit,{counter,gear,till,north}:CafeWalls){
  b.at(.199,0,-7.687,0,()=>{
    b.box(0,.123,1.112,3.679,.246,.52,dark)
    b.sight.part(counter,'shell',()=>{
      b.box(0,.631,1.106,3.677,.77,.513,light)
      b.box(0,1.029,1.121,3.946,.123,.795,shelf,.022)
      b.box(0,1.089,1.139,3.977,.024,.827,malt,.009)
      for(let i=0;i<3;i++)b.box((i-1)*1.195,.602,1.381,1.018,.593,.032,'d6bc98')
    })
    for(let i=0;i<5;i++){
      const x=(i-2)*.703
      b.foreground(x,.36,1.924,.516,()=>{
        b.cyl(x,.337,1.924,.028,.628,ink,8)
        b.cyl(x,.026,1.924,.146,.041,ink,10,.124)
        b.cyl(x,.659,1.924,.217,.059,shelf,14)
        b.cyl(x,.702,1.924,.202,.046,'805456',14)
        b.ring(x,.293,1.924,.15,.012,steel,[half,0,0],12)
        b.ao(x,0,1.924,.497,.541,.713)
      })
      if(i%2)b.sight.part(counter,'shell',()=>cup(b,x,1.105,1.207,'coffee'))
    }
    b.ao(0,0,1.356,4.418,1.234,.756,true)
    b.sight.part(till,'shell',()=>{
      b.box(-1.623,.529,-.269,.429,1.026,2.452,dark)
      b.box(-1.631,1.062,-.262,.623,.077,2.478,malt)
      b.box(-1.643,1.239,-.024,.373,.261,.585,blackTea,.018)
      b.box(-1.638,1.431,-.025,.307,.24,.447,steel,.014)
      b.face(-1.634,1.441,.202,.246,.15,'22343b')
      b.label(-1.629,1.455,.207,.204,.063,'La chic','ceffc0','',.774,0,0,'serif',21)
      b.box(-1.633,1.163,.379,.321,.116,.173,'e5d9c7',.012)
      b.box(-1.633,1.231,.371,.292,.024,.144,'7d6862')
    })
    north.part(()=>{
      b.box(0,.512,-1.829,4.251,1.025,.461,shelf)
      b.box(0,1.047,-1.833,4.279,.083,.473,cream)
      for(let j=-3;j<=3;j++){
        b.box(j*.601,.551,-1.589,.566,.77,.03,oak)
        b.box(j*.601,.825,-1.566,.192,.021,.029,brass)
      }
      for(let k=0;k<2;k++){
        b.box(0,1.479+k*.547,-1.861,4.231,.069,.352,malt)
        for(let j=0;j<16;j++){
          const u=-1.923+j*.254
          if(j%5===1)plant(b,u,1.52+k*.547,-1.834,k*27+j,.356)
          else bottle(b,u,1.52+k*.547,-1.803,['423542','4d5843','9c5931','886f48'][j%4],j%2?'e8d2ac':'fbf5de',.233+(j%5)*.043)
        }
      }
    })
    // Enameled espresso machine with a warming tray and two portafilters.
    b.sight.part(gear,'shell',()=>{
      b.box(.637,1.181,1.063,.892,.139,.486,ink,.027)
      b.box(.651,1.445,.94,.833,.561,.219,metal('89878d'),.033)
      b.box(.639,1.671,1.046,.896,.211,.432,metal('c6c9cb'),.034)
      b.face(.644,1.665,1.264,.763,.086,'48414d')
      for(let j=-1;j<=1;j++){
        b.disc(.643+.241*j,1.663,1.276,.031,.023,j?'b76048':'eacb83')
        b.cyl(.633+j*.302,1.837,1.025,.092,.106,porcelain,8,.069)
      }
      for(const s of [-1,1]){
        b.cyl(.637+s*.206,1.531,1.132,.072,.076,ink,9)
        b.rod([.637+s*.206,1.538,1.128],[.637+s*.29,1.504,1.362],.022,blackTea)
        cup(b,.637+s*.206,1.253,1.143,'coffee')
      }
    })
    b.sight.part(counter,'shell',()=>{
      for(let j=0;j<4;j++){
        b.cyl(-.827+j*.222,1.274,.927,.089,.331,j%2?'ca9b67':'97614e',10)
        b.cyl(-.827+j*.222,1.441,.927,.093,.045,brass,10)
        b.face(-.827+j*.222,1.279,1.017,.103,.091,cream)
      }
      b.box(1.529,1.229,.927,.144,.247,.154,oak)
      for(let j=0;j<5;j++)b.rod([1.523,1.264,.933],[1.415+j*.053,1.488,.92+j*.015],.008,steel)
      b.box(1.418,1.212,1.357,.351,.207,.038,dark,.009,[.226,0,0])
      b.label(1.42,1.215,1.377,.291,.116,'MENU',cream,'',.312,0,0,'serif',21)
    })
  })
}
function drinksCanopy(b:Kit){
  b.box(.128,2.622,-6.833,4.181,.471,.848,dark)
  b.box(.128,2.847,-6.828,4.222,.06,.898,brass)
  b.box(.128,2.676,-6.387,2.341,.432,.044,'533c31')
  b.label(.127,2.662,-6.357,1.342,.33,'La chic',cream,'',.332,0,.016,'Georgia, serif',38)
  for(let i=-2;i<=2;i++){
    b.cyl(i*.852+.098,2.363,-6.726,.07,.037,lit('ffdead',1.926),10)
    b.cyl(i*.852+.108,2.26,-6.891,.007,.224,steel,6)
    b.cyl(i*.852+.108,2.153,-6.891,.056,.108,paint('c4bbb1','glass',.248),9,.023)
  }
  plant(b,1.817,2.887,-6.737,26,.363)
  for(let j=0;j<8;j++){
    const x=1.716+Math.sin(j*.539)*.114
    b.oval(x,2.86-j*.089,-6.354,.084,.146,.068,j%2?'819750':'627747',5,[0,.062,j%2?.445:-.434])
  }
}
function books(b:Kit){
  b.box(0,1.089,0,1.372,2.165,.083,dark)
  for(let i=0;i<6;i++)b.box(0,.074+i*.408,.101,1.388,.041,.348,shelf)
  for(let s of [-1,1])b.box(s*.672,1.082,.118,.048,2.14,.337,shelf)
  const colors=['8b7861','283448','947375','decda4','477274','9a4858','a37047','6d6385','52678a']
  const random=rng(42)
  for(let i=0;i<5;i++){
    let x=-.606
    for(let j=0;j<15;j++){
      const w=.051+random()*.056,h=.223+random()*.128
      if(x+w>.637)break
      const y=.097+i*.408
      if(i===3&&j===4){
        plant(b,x+.158,y,.161,21,.366);x+=.329
        continue
      }
      b.box(x+w*.5,y+h*.5,.157,w-.004,h,.199,colors[(j*3+i*5)%colors.length])
      b.face(x+w*.5,y+h*.774,.257,w*.552,.022,j%2?'e6d3a4':'786d62')
      x+=w
    }
  }
  bottle(b,.295,2.186,.197,brass,cream,.321)
  plant(b,-.318,2.181,.128,32,.46)
}
function loveseat(b:Kit,width:number){
  b.box(0,.211,.02,width,.39,.664,dark,.019)
  b.box(0,.441,.073,width-.047,.14,.656,linenGreen,.045)
  // A low buttoned back keeps the diners' profiles clear from the aisle.
  b.box(0,.677,-.262,width,.663,.193,trim,.038,[-.127,0,0])
  b.box(0,.739,-.155,width-.067,.487,.127,linenGreen,.038,[-.143,0,0])
  b.box(0,1.001,-.299,width+.004,.039,.178,oak,.012)
  const panels=Math.max(3,Math.round(width/.408))
  for(let j=1;j<panels;j++){
    const u=width*(j/panels-.5)
    b.rod([u,.538,-.065],[u,.948,-.121],.006,'536443',5)
    b.disc(u,.732,-.081,.025,.022,'88915d',8)
  }
  for(const side of [-1,1])b.box(side*(width*.5-.064),.519,.016,.14,.527,.714,trim,.044)
  b.ao(0,0,.127,width+.339,1.187,.629,true)
}
function furniture(b:Kit,divider:number){
  b.foreground(booth,.641,-1.824,1.964,()=>{
    b.at(booth,0,-2.194,0,()=>loveseat(b,2.731))
    b.box(booth,.828,-1.295,2.513,.079,.86,malt,.024)
    b.ao(booth,.003,-1.296,2.787,1.149,.54,true)
    for(const sign of [-1,1]){
      b.cyl(booth+sign*.776,.394,-1.286,.053,.799,ink)
      b.cyl(booth+sign*.776,.022,-1.286,.213,.044,ink,12,.161)
    }
    curry(b,booth-.491,.872,-1.288)
    cup(b,booth+.472,.873,-1.254,'coffee',-.451)
    b.box(booth+.391,.879,-1.512,.326,.012,.211,cream,.005,[0,.203,0])
    for(let j=0;j<6;j++)b.flat(booth+.363,.887,-1.571+.022*j,.18+.043*(j%2),.006,ink,.203)
    b.box(booth+.957,.917,-1.062,.197,.091,.094,'996449',.015)
    b.box(booth+.959,1.013,-1.066,.177,.117,.031,porcelain,.013)
  })
  // A floor plinth retains the divider's footprint when the view
  // looks through its book-filled upper shelves.
  b.box(.014,.059,-2.511,.364,.118,1.41,dark,.012)
  b.sight.part(divider,'shell',()=>b.at(-.087,0,-2.511,half,()=>books(b)))
  plant(b,3.739,.001,-2.161,31,1.72)
  for(const z of [-7.45,-4.195]){
    b.foreground(4.891,.627,z,1.884,()=>{
      b.at(5.273,0,z,-half,()=>loveseat(b,2.334))
      b.box(4.43,.781,z,.82,.074,1.944,tableOil,.019)
      for(let j of [-1,1]){
        b.cyl(4.43,.382,z+.637*j,.033,.738,ink,9)
        b.cyl(4.43,.029,z+.637*j,.174,.058,ink,10,.141)
      }
      cup(b,4.419,.826,z-.353,z< -6?'coffee':'ice')
      b.base(4.182,.825,z+.416,.149,.136,.242,oak,.019)
      b.box(4.169,1.007,z+.419,.041,.131,.217,porcelain)
      b.ao(4.441,0,z,1.471,2.343,.591,true)
    })
  }
  plant(b,5.836,0,-9.239,77,1.572)
  b.foreground(-2.5,.623,-2.591,1.729,()=>{
    b.at(-2.947,0,-2.394,half,()=>loveseat(b,1.878))
    b.box(-2.023,.717,-2.723,.85,.075,1.784,malt,.022)
    for(let i of [-1,1])b.box(-2.031,.344,-2.723+.673*i,.472,.671,.067,shelf)
  })
  plant(b,-3.217,0,-1.024,67,1.208)
  cup(b,-2.013,.762,-2.878,'tea')
}
function room(b:Kit,walls:CafeWalls){
  b.rooted(0,0,0,-1,()=>{
    b.box(1.151,-.093,-5.017,10.446,.184,9.848,repeat('966047','wood',4,5,.239))
    for(let j=0;j<28;j++)b.flat(-3.929+j*.373,.002,-5.012,.009,9.785,'664332')
  })
  for(const s of [-1,1])b.ao(s<0?-3.959:6.16,0,-5.01,1.074,10.169,.6,true)
  b.ao(1.093,0,-9.811,11.307,.912,.674,true)
  walls.north.part(()=>{
    b.box(1.162,1.558,-9.869,10.39,3.132,.134,linen)
    b.at(4.087,0,-9.789,0,()=>books(b))
    b.box(2.518,1.633,-9.721,1.451,3.017,.154,shelf)
    b.box(2.512,1.555,-9.614,1.289,2.697,.076,oak)
    b.label(2.513,1.802,-9.568,.911,.219,'STAFF',cream,'',.268)
    b.disc(2.091,1.064,-9.548,.043,.069,brass)
  })
  walls.east.part(()=>{
    b.box(6.301,1.574,-5.012,.121,3.14,9.84,repeat('ae795a','wood',3,2))
    for(const z of [-2.761,-5.683,-8.887]){
      b.at(6.216,0,z,-half,()=>{
        b.box(0,1.942,.034,.945,.673,.068,dark)
        b.face(0,1.948,.071,.87,.599,cream)
        b.face(0,1.936,.074,.703,.453,paint('ad98a4','grain',.051))
        for(let i=0;i<7;i++)b.oval(-.216+.077*i,1.91+.097*Math.sin(1.68*i),.081,.131,.097,.013,i%2?'e6a5b6':'b75c82',5)
      })
    }
    for(const z of [-3.413,-7.921]){
      b.box(6.045,2.771,z,.412,.481,1.284,'e8e2d6',.033)
      b.box(5.815,2.637,z,.044,.101,1.116,ink)
      b.box(5.789,2.621,z,.029,.052,1.073,'b6bbc3')
    }
  })
  walls.west.part(()=>{
    for(const [z,d] of [[-9.08,1.74],[-3.37,6.56]])b.box(-4.002,1.572,z,.14,3.147,d,linen)
    b.box(-3.998,2.733,-7.43,.134,.774,1.60,linen)
    b.box(-3.928,2.621,-7.43,.056,.299,.597,'366641')
    b.at(-3.883,2.623,-7.429,half,()=>b.label(0,0,0,.477,.187,'← EXIT','caffcb','428e62',.417))
    b.at(-3.943,0,-4.989,half,()=>books(b))
  })
  b.box(1.257,.297,-.113,10.046,.587,.126,lacquer)
  plant(b,-3.467,0,-9.224,43,1.329)
}
export function lachic(w:World){
  w.entry={x:-3.131,z:-7.418,dir:2}
  w.bounds=[-3.95,5.972,-9.415,-.331]
  w.restrict=(x,z)=>z> -5.254||x< -2.074||x>2.412
  w.block(.187,-6.651,4.172,1.138,.163)
  w.block(-3.775,-5.011,.467,1.412,.148)
  w.block(-3.489,-9.115,.682,.64,.191)
  w.block(3.997,-9.647,1.786,.433,.188)
  w.block(5.683,-9.221,.699,.748,.163)
  w.block(-2.553,-2.588,1.887,2.112,.166)
  w.block(-3.208,-1.01,.559,.596,.131)
  for(const z of [-7.444,-4.195])w.block(4.997,z,2.022,2.334,.183)
  w.block(booth,-1.788,2.738,1.76,.16)
  w.block(-.054,-2.456,.427,1.471,.132)
  w.block(3.739,-2.161,.648,.657,.122)
  w.camera([-.712,1.435,-6.416],9.867,23.614,-18.078,{followX:.789,followZ:.817,fov:26.679,
    xMin:-2.69,xMax:4.711,zMin:-8.49,zMax:-1.826})
  const counter=w.light.sight.register({label:'La chic: espresso bar',padding:.479,releasePadding:.212,
    boxes:[[.197,-6.586,4.03,.89,.246,1.126]]})
  const walls:CafeWalls={
    counter,
    gear:w.light.sight.register({label:'La chic: espresso machine',padding:.464,releasePadding:.181,
      boxes:[[.856,-6.601,1.008,.593,1.091,1.97]],open:()=>w.light.sight.slots[counter].hidden}),
    till:w.light.sight.register({label:'La chic: register and counter',padding:.565,releasePadding:.218,
      boxes:[[-1.431,-7.92,.7,2.53,.013,1.62]]}),
    north:wallSide(w,'Lachic: north wall','-z',[1.16,-9.75,10.5,.9,.12,3.2],.35,.32),
    east:wallSide(w,'Lachic: east wall','x',[6.2,-5.01,.65,9.9,.12,3.2],.38,.32),
    west:wallSide(w,'Lachic: west wall','-x',[-3.95,-5.01,.65,9.9,.12,3.2],.38,.32)
  }
  const divider=w.light.sight.register({label:'La chic: poetry shelves',
    boxes:[[.014,-2.511,.403,1.402,.102,2.69]],padding:.806,releasePadding:.35})
  if(!ahead()){room(w.kit,walls);service(w.kit,walls);furniture(w.kit,divider)}
  const hood=w.moving(b=>{if(!ahead())drinksCanopy(b)})
  cutaway(w,hood,()=>1-smoothstep(-w.player.z,3.2,5.2))
  const lamps=[[booth,-1.373],[4.624,-4.09],[4.617,-7.323],[-2.273,-2.699],[.397,-4.167]]
  for(const [x,z] of lamps){
    // A single pendant can fall on the face while the others are still
    // readable. Keep its pool of light, but take its halo with the shade.
    const slot=w.light.sight.register({label:'La chic: pendant '+x+'/'+z,
      boxes:[[x,z,.55,.55,2.122,3.193]],padding:.709,releasePadding:.277})
    if(!ahead())w.light.sight.part(slot,'shell',()=>amberLamp(w.kit,x,3.14,z,.661,.22))
    const glint=glow(w,[x,2.288,z],.749,'ffefc3',.121)
    w.frames.push(()=>glint.material.opacity=.121*w.light.sight.visibility(slot))
  }
  w.frames.push(()=>{
    if(w.endPhoto)return
    const k=smoothstep(w.player.z,-7.072,-2.657),v=w.view
    v.yaw=lerp(-21.424,4.137,k)
    v.width=lerp(10.481,8.115,k)
    v.pitch=lerp(26.373,21.997,k)
    v.target[0]=lerp(-1.691,-2.186,k)
  })
  w.light.center.set(1.026,1.743,-5.146);w.light.span=15.394
  for(const [x,z] of lamps){
    w.light.lamp([x,2.29,z],'ffe1ae',1.827,4.173).aim(x,1.081,z,58)
  }
  w.light.lamp([-.107,2.364,-6.707],'ffc892',3.219,4.873)
  w.light.lamp([.184,2.708,-8.529],'ffebce',1.718,4.173)
  w.light.lamp([-3.493,2.268,-7.381],'bed4ef',1.482,3.984)
  const windows=[-2.177,1.661,4.875].map(x=>w.light.lamp([x,1.937,-.241],'c7e5fe',2.783,6.347))
  dust(w,[1.214,1.737,-2.396],[8.773,2.613,4.149],89,'ffefbd',.482)
  w.tune(mode=>{
    const night=mode==='night',day=mode==='day',sun=mode==='sunset'
    for(const pane of windows)pane.set(sun?'ffcd9b':day?'dcf0ff':'b5d1ff',night?1.358:day?3.648:sun?3.589:2.941)
    w.paint({top:'aa9da4',bottom:'62576a',sun:day?'ecf6ff':sun?'ffd8b8':'d4e4ff',power:night?.218:.417,
      direction:[-1.613,3.764,3.821],actor:.769,fogNear:15.819,fogFar:36.491,fog:'987c82',
      focus:1.011,falloff:.788,blur:1.274,vignette:.421,bloom:.337,exposure:1.056,tint:'fffcf8'})
  })
  const barista=w.actor(13,.22,-7.82,0,1.02)
  barista.solid=false;barista.lift=.50;barista.contact.visible=false
  const visitor=w.actor(11,-.494,-5.814,4,.983)
  visitor.seated='bench';visitor.lift=.396;visitor.contact.visible=false
  const sitter=w.actor(12,5.209,-7.53,6,.994)
  sitter.seated='bench';sitter.lift=.233;sitter.contact.visible=false
  const ryo=w.friend(2,booth-.573,-2.046,0,[
      '你来了。先坐吧，咖喱刚端上来。',
      '歌词不用硬凑阳光开朗的句子。写你真正想说的话，那样才像后藤一里的歌。',
      '……对了，结账的时候，可以顺便帮我垫一下吗？'
  ])
  ryo.indoor=true;ryo.solid=false;ryo.seated='bench';ryo.lift=.226;ryo.contact.visible=false;ryo.wear('trip')
  w.guestSeats.set(2,{pose:'bench',dir:0,lift:.226,path:[
    [-3.931,-7.426],[-2.964,-7.389],[-2.677,-4.887],[2.719,-4.813],
    [2.685,-3.279],[booth-.573,-2.928],[booth-.573,-2.046]
  ]})
  // Leave the aisle open for the customer at the window. The two
  // companions at the counter take the unoccupied stools beside the guest.
  for(const [who,x] of [[1,1.605],[3,.199]]){
    w.guestSeats.set(who,{pose:'bench',dir:4,lift:.396,path:[
      [-3.931,-7.426],[-2.882,-7.396],[-2.761,-4.921],
      [x,-4.954],[x,-5.763]
    ]})
  }
  w.inspect('书架上的诗集',-.178,-2.896,[
    '借书卡上几乎每一行都是同一个名字。翻到折角那页，有人用铅笔圈起了「雨」和「放晴」之间的一个顿号。'
  ],undefined,1.177)
  w.inspect('出杯口的账单',-1.91,-6.819,['咖喱饭一份，咖啡一杯。','「可以分开付吗？」','「可以。不过，旁边那位好像把钱包忘在家里了。」'],'下一次请回来',1.282)
  w.hot('把写好的词递过去',1.153,-2.995,{kind:'listen',r:1.093,stamp:'窗边的歌词本',lines:[
    '「这句阳光灿烂，是你想写的吗？」','「其、其实更想写，想把窗帘拉起来……」','「那就写窗帘。那样我一听就知道，是你写的。」'
  ],effect:()=>[38,45,49,50,45,43].forEach((n,i)=>w.pluck(n,.792,.077,i*.291,.319,i===3?.081:0,-.251))})
  memory(w,'回想靠窗的午后',2.766,-2.877,1.187,'两个人的咖啡账单',
    {target:[booth,1.216,-2.149],width:4.328,pitch:7.079,yaw:1.387},
    [[2,booth-.573,-2.046,0,'bench',.226,'trip'],[0,booth+.559,-2.068,0,'bench',.226,'trip']])
  w.restSeat('看着窗外发会儿呆',-1.189,-2.561,{r:.884,lines:[
    '玻璃上浮着一排灯泡的倒影。街对面晾衣绳上的衬衫，一件件跟着风点头。'
  ],seat:[-2.891,-2.521],exit:[-1.275,-2.529],lift:.228})
}
