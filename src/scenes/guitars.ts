import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {half,smoothstep} from '../engine/math'
import {lit,repeat} from '../engine/art'
import {ahead} from '../engine/packet'
import {star} from '../engine/effects'
import {ampWall,railRack,caseBody,cableRack,stock,ticket,trialTag,chrome,cocoa,honey,paper,rim} from '../city/ochanoStock'
import {hall,type MusicWalls} from './ochanoHall'
import {props} from './ochanoProps'
import {chooseInstrument,kurosawa as kurosawaBase,ticketState} from './ochanoTrial'

/** Recorded arrival is unnecessary for a free trial. Notes share the same
 * real-time plucked-string synth as the practice closet and soundcheck. */
function listen(w:World,x:number,z:number,title:string,stamp:string,lines:string[],
  melody:number[][],velocity:number,pan:number,bass=false,choice?:'black'|'red'){
  const glint=star(w,[x,1.024,z+.154],bass?'81ccff':'ffdaa2',.56,.981)
  glint(0)
  const bulb=w.light.lamp([x,1.127,z+.204],bass?'aaffff':'ff965a',0,2.17)
  let age=5.8,player=w.player,playing=false,old=false
  const spot=w.hot(title,x,z,{r:1.643,kind:'guitar',stamp,lines,effect:()=>{
    if(choice){
      chooseInstrument(w,choice)
      const q=ticketState(w)
      spot.lines=q.delivered?lines:[...lines,'先把这把记在选琴单上。还可以对比另一把，决定了就去二楼窗边的柜台结账。']
    }
    if(!playing){old=w.player.play;player=w.player}
    playing=true
    age=0
    player.play=true
    for(const [n,delay,duration,bend] of melody){
      w.pluck(n,duration,velocity,delay,bass?.294:.728,bend??0,pan)
    }
  }})
  w.frames.push((dt,t)=>{
    if(age>4.24)return
    age+=dt
    const active=1-smoothstep(age,1.851,3.808)
    const shimmer=.42+.58*Math.abs(Math.sin(t*6.341))
    glint(shimmer*active*.714)
    bulb.dim((.174+shimmer)*active*.849)
    if(playing&&(age>2.663||player!==w.player||player.moving)){
      player.play=old;playing=false
    }
  })
}
function first(b:Kit,walls:MusicWalls){
  // Facing the automatic door, spare strings and straps are on the right.
  // Facing into the shop they are on the left, as in the reverse angle.
  walls.left.part(()=>{
    b.at(-4.018,0,-6.892,half,()=>{
      b.box(0,.234,.064,12.667,.468,.482,cocoa)
      for(let i=-3;i<=3;i++)b.box(i*2.041,1.382,.126,.041,2.741,.041,chrome)
      cableRack(b,4.523,.473,.072,3.039,1.982,1)
      cableRack(b,-5.223,.473,.072,2.111,2.021,7)
      b.label(4.442,2.609,.137,2.836,.239,'弦 • クロス • メンテナンス',paper,'532e29',.413)
      b.label(-5.146,2.607,.137,1.708,.254,'CABLES',paper,'5a423e',.415)
      for(let i=-5;i<5;i++)caseBody(b,i*.481+.268,.457,.189,.114,i%3?'483b36':'633131')
      b.ao(0,.006,.192,13,1.357,.688,true)
    })
  })
  walls.right.part(()=>{
    b.at(3.978,0,-2.631,-half,()=>{
      b.box(0,.117,.079,4.782,.233,.514,repeat('7a4831','wood',2,1))
      railRack(b,0,.235,0,4.343,10,'strat',6,1.012,{
        finishes:['293338','88503b','b4543a','314758','fff0c8','753632','d2a277','b3c5b9','775240','37403f'],trial:4
      })
      railRack(b,0,1.486,0,4.343,10,'single',9)
      b.ao(0,0,.271,5.056,1.277,.64,true)
    })
  })
  walls.rear.part(()=>{
    b.at(-1.241,0,-13.375,0,()=>{
      ampWall(b,0,.027,.064,8,5.627,.627)
      railRack(b,0,.674,0,5.447,10,'folk',5,1.037)
      b.box(0,1.884,.103,5.544,.053,.439,cocoa)
      b.label(0,2.214,.067,3.417,.423,'ACOUSTIC  GUITAR',paper,'734630',.695,0,0,'serif',25)
      for(let j=0;j<13;j++){
        const x=(j-6)*.409
        b.box(x,2.66,.034,.326,.331,.193,j%2?'5b2d28':'773a26')
        b.face(x,2.593,.138,.286,.034,paper)
      }
    })
  })
  // Narrow shelves under the stair face into the main aisle.
  b.at(2.064,0,-9.655,-half,()=>{
    b.box(0,.771,.081,3.383,1.541,.129,cocoa)
    cableRack(b,0,.046,.164,3.292,1.342,8)
    b.label(0,1.447,.173,1.972,.153,'弦・ピック・カポ',paper,'',.433)
    b.ao(0,.001,.329,3.741,1.035,.707,true)
  })
  b.at(1.922,0,-11.982,-half,()=>{
    railRack(b,0,.237,.158,1.753,4,'single',6)
    b.label(0,1.638,.184,1.374,.276,'SALE',paper,'b44232',.291)
  })
}
function bassFeature(b:Kit){
  b.at(1.447,0,-5.887,0,()=>{
    b.box(0,.151,0,1.27,.302,.584,honey)
    b.box(0,1.412,-.136,1.226,2.612,.156,repeat('875d45','wood',1.9,1.351))
    b.box(0,2.773,-.041,1.277,.146,.431,cocoa)
    b.box(0,2.677,.115,1.197,.054,.051,lit('ffddb3',1.682))
    for(let j=-1;j<=1;j++){
      stock(b,j*.386,.304,.122,['fff0c8','87bcab','b79357'][j+1],'offset',-.051+j*.019,1.002,true)
      stock(b,j*.386,1.491,.113,['b84026','9c4325','292631'][j+1],'single',.033,.997)
      ticket(b,j*.386+.061,.86,.219,j+1)
    }
    b.ao(0,.004,0,1.947,1.112,.669,true)
  })
}
function second(b:Kit,walls:MusicWalls){
  walls.left.part(()=>{
    b.at(-4.015,0,-7.174,half,()=>{
      b.box(0,.102,.12,12.082,.204,.547,honey)
      railRack(b,-3.109,1.44,0,5.988,14,'strat',4)
      // The +X end of the side track faces the rear of this room.
      // Mount the bass at the actual trial spot beside the stairs.
      railRack(b,2.964,.236,0,5.881,14,'bass',6,.947,{
        finishes:['7e4b36','654139','274353','dcc69c','374039','765137','b5683d',
          'c9873e','624430','353645','c6c59d','5b8264','883b30','2b353c'],trial:7
      })
      railRack(b,2.964,1.44,0,5.881,14,'offset',3)
      for(let i=-1;i<11;i++){
        const x=-.736-.472*i
        if(i%5===1){
          b.box(x,.722,.152,.384,1.072,.223,'c79159')
          b.face(x,1.102,.271,.232,.121,paper)
        }else caseBody(b,x,.201,.17,.227,i%3?'44363a':'23252f')
      }
      b.ao(0,0,.193,12.713,1.371,.691,true)
    })
  })
  walls.rear.part(()=>{
    b.at(0,0,-13.33,0,()=>{
      b.box(0,.094,.092,8.113,.188,.472,honey)
      // Family finishes rather than a repeating hue wheel. A clear
      // lettered trial clip marks the cherry single-cut at the aisle.
      railRack(b,-2.016,.205,0,3.971,9,'strat',5,1.012,{
        finishes:['34464d','dfd5b9','ae6f43','722820','dddfcc','3f8693','b4cec0','25282a','b78443']
      })
      railRack(b,2.016,.205,0,3.971,9,'single',1,1.012,{
        finishes:['826344','323844','b32932','e1c382','f2e3bf','302a33','653b2f','9d6532','322731'],trial:2,reservable:true
      })
      railRack(b,-2.016,1.41,0,3.971,8,'bass',9,1.022,{
        finishes:['c4955a','602d22','7a462b','ddc8a2','4e7790','2b353c','c29869','efe1c5']
      })
      railRack(b,2.016,1.452,0,3.971,9,'offset',4,1.022,{
        finishes:['345057','68927d','dddfcc','3d3038','af6d43','efb46d','8b382d','59413d','a4c3ba']
      })
      b.box(0,1.349,.112,8.099,.059,.292,cocoa)
      for(const [i,x] of [-3.03,.812].entries()){
        b.box(x,1.383,.258,1.52,.199,.029,rim)
        b.label(x,1.389,.276,1.473,.161,i?'ELECTRIC  •  GUITAR':'BASS',paper,'4b312b',.192,0,0,'serif',19)
        b.face(x,1.298,.275,1.457,.013,'dfac69')
      }
    })
  })
  walls.right.part(()=>{
    b.at(4.019,0,-2.899,-half,()=>{
      ampWall(b,0,.031,0,6,4.363,.626)
      railRack(b,0,.739,0,4.308,10,'single',3)
      b.label(0,2.393,.056,3.932,.332,'アンプ・エフェクター',paper,'633424',.647)
    })
  })
  b.at(.039,0,-.422,Math.PI,()=>{
    b.box(0,.067,0,7.833,.134,.465,cocoa)
    ampWall(b,0,.136,0,10,7.826,.731)
  })
  b.at(-1.545,0,-6.638,0,()=>{
    b.ao(0,0,0,2.876,1.809,.672,true)
    b.box(0,.091,0,2.298,.182,1.097,rim)
    b.box(0,.186,0,2.311,.037,1.104,honey)
    b.box(0,.623,-.121,2.21,.082,.07,cocoa)
    for(let j=-2;j<=2;j++){
      const x=j*.427
      b.box(x,.404,-.161,.044,.472,.046,chrome)
      const featured=j===0
      b.box(x,.223,.031,.289,.039,.145,rim)
      b.box(x,.643,-.082,.061,.041,.129,rim)
      stock(b,x,.24,.033,['814638','b89145','282935','f0dcc1','8c3e2d'][j+2],featured?'strat':'offset',j*.018,1.092,true)
      if(!featured){
        b.rod([x,.956,.025],[x+.072,.852,.124],.005,cocoa,0)
        ticket(b,x+.072,.768,.124,j+2,.137)
      }
    }
  })
}
export function guitars(w:World){
  const walls=hall(w,false)
  props(w,false)
  if(!ahead())first(w.kit,walls)
  if(!ahead())bassFeature(w.kit)
  w.block(-3.919,-6.83,.508,12.833,.161)
  w.block(3.977,-2.63,.592,4.793,.166)
  w.block(1.447,-5.887,1.271,.592,.176)
  w.block(-1.231,-13.254,5.761,.525,.175)
  w.block(1.879,-9.654,.352,3.396,.167)
  w.block(1.792,-12.192,.563,2.191,.165)
  w.inspect('贴着价签的琴袋',-3.584,-7.019,[
    '看起来一样的黑色琴袋，提起来却有轻有重。一个袋子里还装着湿度计。'
  ])
  listen(w,2.946,-2.628,'试试奶油白的琴','第一根弦',[
    '拨一下空弦，隔壁的琴也跟着轻轻响了一声。'
  ],[[40,0,1.216],[47,.16,1.14],[52,.341,1.096],[56,.557,1.086],[59,.792,1.03],[64,1.017,1.421,.063]],.105,.35)
  const clerk=w.actor(13,-.78,-11.02,0,1.02)
  clerk.solid=false
  w.hot('问问店员',-1.35,-9.45,{kind:'talk',who:13,h:1.24,r:1.55,anchored:true,id:'guitars/clerk',lines:[
    '欢迎光临石桥乐器御茶之水本店！今天想找哪一类吉他呢？',
    '一楼这边有琴弦、背带、拨片和木吉他，电吉他和贝斯都在二楼——顺着右边木楼梯上去就能随便试弹。',
    '不用紧张，觉得哪把顺手就多弹两句，挑好了在二楼窗边柜台结账就行哦！'
  ]})
}
export function kurosawa(w:World){
  kurosawaBase(w)
  const clerk=w.actor(11,1.456,-6.418,0,1.025)
  clerk.solid=false
  w.hot('问问店员',1.18,-4.55,{kind:'talk',who:11,h:1.24,r:1.55,anchored:true,id:'kurosawa/clerk',lines:[
    '欢迎光临黑泽乐器！这边是中古吉他估价和试音间的接待窗口。',
    '刚才也在隔壁石桥乐器看过琴吧？来御茶之水挑第一把吉他，多对比几种音色才不容易后悔呢。',
    '里面防音室走近就会自动开门，左边地上有清音、过载、延迟三块踏板，放心进去弹一段吧！'
  ]})
}
export function guitars2(w:World){
  const walls=hall(w,true)
  props(w,true)
  if(!ahead())second(w.kit,walls)
  w.block(-3.964,-7.174,.662,12.214,.173)
  w.block(.041,-13.233,8.146,.671,.173)
  w.block(3.961,-2.907,.541,4.363,.176)
  w.block(.039,-.423,7.842,.477,.175)
  w.block(-1.545,-6.638,2.299,1.098,.186)
  for(const choice of ['black','red'] as const){
    // One clip per instrument. The red clip also follows the rear
    // display when the player turns the camera toward the entrance.
    const red=choice==='red'
    const label=(reserved:boolean)=>w.moving(b=>{
      if(ahead())return
      if(red)walls.rear.part(()=>{
        b.rod([1.134,.98,-13.173],[1.181,.921,-13.071],.005,cocoa,0)
        trialTag(b,1.181,.847,-13.071,reserved)
      })
      else{
        b.rod([-1.545,.956,-6.613],[-1.493,.854,-6.514],.005,cocoa,0)
        trialTag(b,-1.493,.78,-6.514,reserved)
      }
    })
    const trial=label(false),held=label(true)
    w.frames.push(()=>{
      const q=ticketState(w)
      held.visible=q.choice===choice&&!q.paid
      trial.visible=!held.visible
    })
  }
  listen(w,1.149,-12.73,'试弹并暂选红色单切角','一排彩色的琴',[
    '红色的琴身摸起来有点凉。拨两下低音，声音扎实得像从脚底传了上来。'
  ],[[45,0,.801],[52,.144,.638],[57,.243,.401],[60,.353,.537],[64,.565,.72],[60,1.118,.661],[57,1.426,1.116]],.127,.267,false,'red')
  listen(w,-1.513,-5.968,'试弹并暂选黑色双切角','留给下一首歌',[
    '手指刚贴上琴弦，还没想好弹什么，开头那两个音已经自己跑出来了。',
    '把这段旋律记下来。下次排练，可以先弹给大家听。'
  ],[[57,0,.37],[61,.184,.484],[64,.362,.735],[66,.77,.638,.194],[64,1.126,.366],[61,1.323,.313],
    [57,1.498,.697],[59,1.972,.433],[61,2.16,1.521]],.128,-.189,false,'black')
  listen(w,-3.683,-10.515,'听听复古贝斯','指尖和低音',[
    '贴近音箱，地板也在微微震动。隔壁那排吉他的吊牌跟着摇了起来。'
  ],[[31,0,.331],[31,.285,.176],[38,.49,.259],[43,.73,.571],[40,1.307,.341],[38,1.627,.431],[31,1.982,1.28]],.174,-.463,true)
  const clerk2=w.actor(13,1.62,-1.08,4,1.02)
  clerk2.solid=false
}
