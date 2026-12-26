import {musicWalls,type MusicWalls} from './ochanoHall'
import type {Kit} from '../engine/geometry'
import {paint,metal,lit,repeat} from '../engine/art'
import {dust,glow,star} from '../engine/effects'
import {ahead} from '../engine/packet'
import {half,smoothstep,PI} from '../engine/math'
import {ampWall,railRack,caseBody,stock,chrome,copper,cocoa,honey,paper,rim,dark,shades} from '../city/ochanoStock'
import type {World} from '../world/world'

const blue='194671',amber='efab53',pad=paint('314350','cloth',.17),oak=paint('ab7947','wood',.317)
const alloy=metal('888f9e',.555),moss=paint('27453e','cloth',.167)
type Tone='clean'|'crunch'|'echo'
type Visit={choice?:'black'|'red',paid?:boolean,delivered?:boolean,tone:Tone}
/** The player's choice travels with the game's asset session. Construction
 * workers only emit geometry and never assume the presence of a local save. */
const receipts=new WeakMap<object,Visit>()
export function ticketState(w:World){
  let state=receipts.get(w.assets)
  if(!state){state={tone:'clean'};receipts.set(w.assets,state)}
  return state
}
export function chooseInstrument(w:World,choice:'black'|'red'){
  const q=ticketState(w)
  if(!q.delivered&&q.choice!==choice){q.choice=choice;q.paid=false}
}
// The shop rotates and lowers its upstairs till. Both the metal tray and
// the current order slip use its own surface coordinates.
export const tillScale=.736
export const tray={x:.117,top:1.148,z:.249}
export const upstairsDesk={x:1.967,z:-1.844}
export function payAtCounter(w:World){
  const {x,z}=upstairsDesk
  const checkout=w.hot('到柜台结账',x-tray.x,z-tray.z-.128,{r:1.49,lines:['']})
  const note=w.moving(b=>{
    if(ahead())return
    b.at(x-tray.x,tray.top*tillScale,z-tray.z,PI+.073,()=>{
      b.flat(0,.002,0,.265,.135,'827872')
      b.flat(0,.004,0,.241,.113,'f5eacc')
      b.flat(.077,.006,0,.041,.061,'b83b2f')
      b.flat(-.042,.006,.019,.112,.019,'564343')
      b.flat(-.057,.006,-.014,.082,.014,'766061')
    })
  })
  w.frames.push(()=>{
    const q=ticketState(w)
    note.visible=!!q.choice&&!q.paid
    checkout.title=q.delivered?'核对保修卡':q.paid?'确认取琴地点':q.choice?'到柜台结账':'询问选琴'
  })
  checkout.effect=()=>{
    const q=ticketState(w)
    if(!q.choice){
      checkout.lines=['中间矮架上有一把黑色双切角，最里面那面墙挂着一把红色单切角。先弹过再决定吧。']
      return
    }
    const name=q.choice==='red'?'红色单切角':'黑色双切角'
    if(q.delivered){
      checkout.lines=['保修卡的型号栏里写着「'+name+'」。日期那一栏的墨迹还没完全干透。']
      return
    }
    checkout.lines=[q.paid?'柜台旁留着一张熟悉的字条。':'把钱放进零钱盘，收据从打印机里慢慢钻出来。刚才选的那把'+name+'，伙伴们已经帮忙装好了。',
      '「出门右转，朝车站走。我们在黑泽乐器的黄色箭头下面等你！」']
    q.paid=true
  }
}
export function handoff(w:World){
  const bag=w.moving(b=>{
    if(ahead())return
    b.at(10.094,0,40.879,-1.247,()=>{
      caseBody(b,0,.014,0,.064,'292b39')
      b.face(-.112,.446,.147,.08,.167,paper,0,.115)
      b.face(-.106,.475,.152,.071,.022,'973432',0,.115)
      b.ao(0,0,.018,.859,.657,.772,true)
    })
  })
  const receive=w.hot('看看黄色箭头旁的字条',9.694,40.73,{r:1.27,h:.917,lines:['']})
  w.frames.push(()=>{
    const q=ticketState(w)
    bag.visible=!!q.paid&&!q.delivered
    receive.title=bag.visible?'接过伙伴递来的琴袋':q.delivered?'看看新琴的吊牌':'看看黄色箭头旁的字条'
    receive.stamp=bag.visible?'第一次自己挑的吉他':undefined
  })
  receive.effect=()=>{
    const q=ticketState(w)
    const name=q.choice==='red'?'枣红色的琴身':'灯下泛蓝的黑色琴身'
    if(!q.paid){
      receive.lines=['蓝地垫旁边夹着一张小纸条。',
        '「去前面红雨棚的石桥乐器本店选琴。过了乐谱店就能看见。挑完以后，回这个黄色箭头下面集合！」']
    }else if(!q.delivered){
      q.delivered=true
      receive.lines=['「等等，琴落在店里了啦！」伙伴把沉甸甸的琴袋递了过来。',
        '悄悄拉开一小段拉链。是那把'+name+'。下次排练就用它吧。']
      ;[52,59,62,66,69].forEach((n,i)=>w.pluck(n,1.013,.092,i*.101,.651,0,i*.113-.216))
    }else receive.lines=['把琴袋里的吊牌翻到背面，上面已经挤满了四个人的签名。']
  }
}
function buildRoom(b:Kit,walls:MusicWalls){
  b.rooted(0,0,0,-1,()=>{
    b.box(0,-.081,-6.818,8.534,.162,13.559,repeat('876d5e','wood',4.372,7.371,.286))
    b.box(0,.01,-.047,2.19,.02,.086,chrome)
    b.flat(0,.005,-1.382,2.135,2.658,paint('932f37','cloth'))
    for(let s of [-1,1]){
      b.flat(.972*s,.008,-1.387,.031,2.49,amber)
      b.flat(0,.008,-1.382+s*1.241,2.017,.032,amber)
    }
    b.flat(0,.005,-10.946,8.264,5.316,repeat('474562','cloth',5.886,4,.078))
  })
  for(let s of [-1,1]){
    b.box(2.71*s,.158,-.146,3.193,.316,.145,cocoa)
    walls.side(s).part(()=>{
      b.at(s*4.222,0,-6.818,-s*half,()=>{
        b.box(0,1.627,-.006,13.531,3.245,.095,repeat('82614a','wood',5.796,1,.241))
        b.box(0,.087,.084,13.51,.174,.089,cocoa)
        b.ao(0,.005,.017,13.767,.778,.656,true)
        b.box(-4.126*s,1.483,.096,5.219,2.883,.114,pad)
        for(let j=0;j<7;j++){
          const u=-s*(1.944+j*.738)
          b.box(u,1.58,.196,.671,2.491,.117,paint(j%2?'4e566f':'60627a','cloth',.218))
          b.box(u,1.147,.271,.523,.096,.136,oak)
        }
        b.box(-2.982*s,2.988,.216,7.321,.059,.193,lit(s<0?'c3e5ff':'ffcc9f',2.143))
      })
    })
  }
  walls.rear.part(()=>{
    b.box(0,1.617,-13.603,8.549,3.239,.142,pad)
    for(let j=-11;j<=11;j++){
      const x=.355*j
      b.box(x,1.568,-13.431,.335,2.926,.231,paint(j%2?'29344c':'424157','cloth',.136))
      b.box(x,1.561,-13.307,.037,2.877,.09,oak)
    }
    b.box(0,2.988,-13.207,8.203,.042,.121,lit('e6b175',1.917))
    b.label(0,2.571,-13.216,3.936,.362,'SOUND  CHECK',paper,'',.761,0,0,'serif',32)
    b.ao(0,.008,-13.263,8.463,.986,.771,true)
  })
  // The salon specializes in vintage instruments, cased pieces and trade-ins.
  walls.left.part(()=>{
    b.at(-4.021,0,-4.209,half,()=>{
      b.box(0,.274,.041,7.855,.547,.57,cocoa)
      railRack(b,0,.632,.04,7.364,14,'single',8,1.163)
      b.box(0,1.971,.137,7.496,.137,.437,oak)
      b.box(0,1.871,.297,7.39,.043,.052,lit('fff0ca',2.116))
      for(let j=-3;j<=3;j++){
        const x=j*1.048
        b.box(x,2.213,.151,.908,.401,.33,paint(j%3?'58392d':'b28a59','wood',.262))
        b.face(x+.186,2.281,.337,.34,.119,paper)
        b.box(x-.244,2.211,.332,.149,.055,.029,chrome)
        b.box(x,.268,.347,.964,.427,.037,honey)
        b.box(x,.294,.381,.374,.019,.038,copper)
      }
      b.label(0,2.692,.091,5.277,.359,'VINTAGE   ＆   USED',paper,'',.583,0,0,'serif',28)
      b.ao(0,0,.29,8.217,1.263,.784,true)
    })
  })
  walls.right.part(()=>{
    b.at(4.008,0,-4.286,-half,()=>{
      b.box(0,.117,.077,7.639,.234,.571,cocoa)
      for(let i=0;i<8;i++)caseBody(b,(i-3.5)*.547-.73,.243,.111,.083,i%3?'392f39':'74503a')
      railRack(b,2.376,.389,.011,1.833,3,'folk',4,1.298)
      b.box(0,1.918,.022,7.762,.09,.427,honey)
      b.label(-.607,2.351,.089,5.428,.439,'買取・下取り　査定受付',paper,blue,.541)
      b.ao(0,0,.284,8.291,1.236,.754,true)
    })
  })
  b.at(2.334,0,-4.835,0,()=>{
    b.box(0,.488,0,1.974,.972,2.257,repeat('603931','wood',1,1,.299))
    b.box(0,1.004,0,2.067,.058,2.359,oak)
    b.box(0,.756,1.138,1.879,.317,.045,blue)
    b.label(0,.767,1.166,1.651,.251,'楽器買取窓口',paper,blue,.542)
    b.box(0,.232,1.139,1.944,.083,.03,copper)
    b.box(.229,1.107,.496,.676,.126,.46,rim)
    b.box(.229,1.313,.478,.183,.334,.081,rim)
    b.box(.229,1.49,.481,.771,.476,.096,dark)
    b.face(.229,1.491,.536,.707,.412,paint('87bdbf','steel',.414,.309))
    b.label(.242,1.513,.541,.558,.196,'受付中',paper,blue,.528)
    b.box(-.571,1.046,.676,.451,.031,.347,paper)
    for(let j=0;j<4;j++)b.flat(-.571,1.066,.597+j*.052,.337,.018,'7b6960')
    b.cyl(-.486,1.15,.193,.096,.229,alloy,8)
    for(let j=0;j<7;j++)b.cyl(-.534+.017*j,1.302,.189,.012,.221,shades[j],5,.01,[.191-.04*j,0,.31-.09*j])
    b.at(.166,1.038,-.357,[0,-.16,-half],()=>stock(b,0,0,0,'eed089','strat',0,.907,true))
    b.ao(0,.003,0,2.741,3.115,.781,true)
  },[1,.737,1])
}
// Real openings above the kickboards. A player on the other side can see
// the strings, the pedalboard and both exits through the recording glass.
function partition(b:Kit,s:number){
  b.box(s*1.09,1.271,-8.291,.061,2.542,.259,honey)
  b.box(s*1.09,1.179,-8.274,.088,.753,.285,chrome)
  b.at(s*2.674,0,-8.292,0,()=>{
    b.box(0,.311,0,3.146,.622,.189,pad)
    b.box(0,.307,.103,3.06,.579,.033,repeat('76513a','wood',1.282,.721,.224))
    b.box(0,.305,-.109,3.141,.58,.046,moss)
    b.box(0,2.637,0,3.146,.475,.21,pad)
    for(const i of [-1,1]){
      b.box(i*1.521,1.431,0,.083,2.862,.247,honey)
      b.box(i*1.039,1.491,.016,.029,1.807,.044,chrome)
      b.box(0,1.504+i*.892,0,3.035,.049,.232,alloy)
    }
    b.face(0,1.508,0,2.984,1.77,{...paint('95ccdf','glass',.73,.13),blend:true})
    for(const x of [-.758,-.637]){
      b.rod([x-.175,1.262,.023],[x+.116,1.694,.023],.013,{c:'edf9ff',blend:true,glow:.29},5)
    }
    b.label(0,2.623,.139,2.197,.313,s<0?'試 奏 室':'防音ブース',paper,'383451',.424)
    b.ao(0,.007,0,3.534,1.17,.772,true)
  })
}
function equipment(b:Kit){
  b.at(0,0,-12.947,0,()=>{
    for(let side of [-1,1]){
      b.at(2.95*side,0,0,0,()=>{
        ampWall(b,0,.008,.159,2,1.752,.772)
        ampWall(b,0,.781,.159,2,1.749,.632)
        b.box(0,1.561,.159,1.602,.286,.346,rim)
        b.box(0,1.556,.342,1.512,.144,.042,copper)
        for(let i=-4;i<=4;i++)b.disc(i*.143,1.564,.382,.037,.031,dark,8)
        b.disc(.678,1.566,.391,.019,.023,lit('ef4945',2.947),6)
        b.ao(0,.006,.209,2.18,1.055,.764,true)
      })
    }
    for(const [j,c] of ['e8cd86','9a351b','201f2b','587f8e','efe7bf'].entries()){
      const x=(j-2)*.663
      b.box(x,1.333,.131,.091,1.941,.046,oak)
      b.box(x,1.639,.231,.082,.049,.287,copper)
      stock(b,x,.711,.294,c,j%2?'single':'strat',.046,1.207,true)
    }
    b.box(0,.181,.132,3.742,.348,.639,oak)
    b.box(0,.339,.189,3.571,.113,.547,rim)
    b.box(0,.567,.408,3.424,.061,.061,lit('ffe5b8',1.871))
  })
  b.rooted(0,0,0,-1,()=>{
    b.flat(-.015,.012,-10.414,4.223,3.021,repeat('7b3048','cloth',2.056,1.642))
    for(let s of [-1,1]){
      b.flat(2.009*s,.015,-10.409,.048,2.867,'e1975e')
      b.flat(0,.016,-10.409+1.412*s,3.992,.039,'dcaf77')
    }
  })
  b.at(-1.776,0,-11.032,.244,()=>{
    b.box(0,.094,0,1.266,.176,.52,dark)
    b.box(0,.178,0,1.281,.018,.535,copper)
    for(let i=0;i<5;i++){
      const x=(i-2)*.239
      b.box(x,.217,0,.198,.072,.38,metal(shades[i+3],.448))
      b.box(x,.264,.068,.163,.024,.163,dark)
      b.cyl(x,.271,-.109,.043,.061,chrome,8)
    }
    b.wire([[-.51,.132,.036],[-.91,.017,-.127],[-.853,.019,-.597],[-1.266,.017,-.943],[-1.424,.094,-1.268]],.012,dark)
    b.wire([[.53,.113,.027],[.81,.027,.136],[1.146,.029,.469],[1.268,.026,.992]],.011,dark)
    b.ao(0,.01,.01,1.629,.817,.754,true)
  })
  b.at(2.714,0,-10.631,-.133,()=>{
    b.cyl(0,.034,0,.288,.043,rim,10)
    b.cyl(0,.358,0,.058,.659,chrome,7)
    b.ring(0,.247,0,.257,.021,chrome,[half,0,0],12)
    b.cyl(0,.693,0,.341,.102,paint('653532','cloth'),16)
    b.ao(0,0,0,.947,.948,.712)
  })
}
function booth(w:World){
  for(let s of [-1,1]){
    if(!ahead())partition(w.kit,s)
    w.block(s*2.674,-8.292,3.146,.213,.157)
    const leaf=w.moving(b=>{
      if(ahead())return
      b.box(0,.129,0,1.077,.255,.086,pad)
      b.box(0,2.479,0,1.078,.121,.087,pad)
      for(const edge of [-1,1])b.box(edge*.518,1.264,0,.048,2.512,.083,chrome)
      b.face(0,1.312,0,1.005,2.129,{...paint('a4cfe2','glass',.67,.09),blend:true})
      b.box(-s*.427,1.241,.062,.034,.396,.037,copper)
      b.label(0,2.307,.047,.683,.151,s<0?'SOUND':'PROOF',paper,blue,.764,0,0,'serif',19)
      b.box(0,.264,0,1.086,.027,.092,copper)
    })
    // Automatic glazed leaves retract into the two stationary baffles.
    // Full opening at 0.83 m keeps the walking seam clear while running.
    w.frames.push(()=>{
      const v=w.player,offset=Math.max(0,Math.abs(v.x)-.904)
      const proximity=Math.hypot(offset,v.z+8.292)
      const open=1-smoothstep(proximity,.83,2.317)
      leaf.position.set(s*(.539+open*1.088),0,-8.325)
    })
  }
  if(!ahead()){
    const b=w.kit
    b.box(0,.017,-8.29,2.172,.031,.185,alloy)
    b.rooted(0,0,0,-1,()=>b.flat(0,.034,-8.291,2.114,.077,dark))
    equipment(b)
  }
  w.height=(_,z)=>Math.abs(z+8.29)<.089?.032:0
  w.block(0,-12.925,8.209,.88,.183)
  w.block(-1.781,-11.036,1.384,.671,.163)
  w.block(2.714,-10.63,.676,.68,.168)
  const gleam=star(w,[.184,1.663,-12.648],'fff6cc',1.163,.647)
  const feedback=w.light.lamp([-.39,1.648,-11.719],'fbd799',.331,4.625)
  const styles:Tone[]=['clean','crunch','echo']
  const labels=['清音','过载','延迟']
  const mode=w.hot('切换音色',-1.75,-10.879,{kind:'listen',r:1.265,lines:['']})
  const play=w.hot('在试音室弹一段',.005,-12.019,{kind:'guitar',r:1.784,stamp:'一把琴的三种声音',lines:['']})
  let sec=5
  mode.effect=()=>{
    const q=ticketState(w),j=(styles.indexOf(q.tone)+1)%3
    q.tone=styles[j]
    mode.lines=['推下第 '+(j+1)+' 个踏板，切到'+labels[j]+'。走近后面那排琴就可以试弹。']
    w.pluck(57,.367,.103,0,j===1?1:.439)
    if(j===2)w.pluck(57,.447,.043,.249,.476,0,.442)
  }
  play.effect=()=>{
    const q=ticketState(w),j=styles.indexOf(q.tone)
    const lead=q.choice==='red'?3:0
    play.lines=[['很轻地拨下去，能听见指甲先擦过弦，再听见琴身发声。','拨弦重了一点。低音带着沙沙的毛边，和弦咬得更紧了。','停手之后，刚才的乐句还在一层一层往远处走。'][j]]
    ;[52,56,59,61,59,56,54,52].forEach((n,i)=>{
      const d=i*.241+(i>3?.129:0),v=n+lead
      w.pluck(v,i===7?1.517:.628,j===1?.158:.108,d,j===1?.972:.476,i===3?.107:0,-.196)
      if(j===1)w.pluck(v-12,.498,.084,d+.013,.943,.018,.209)
      if(j===2){
        w.pluck(v,.554,.067,d+.363,.396,0,.581)
        w.pluck(v,.615,.038,d+.714,.268,0,-.413)
      }
    })
    sec=0
  }
  w.frames.push((dt,t)=>{
    sec+=dt
    const v=(1-smoothstep(sec,1.846,3.69))*(.63+.37*Math.cos(t*21.61))
    gleam(v);feedback.dim(.334+2.115*v)
    mode.title='切换音色 · '+labels[styles.indexOf(ticketState(w).tone)]
  })
}
export function kurosawa(w:World){
  w.entry={x:-.062,z:-2.109,dir:4}
  w.bounds=[-3.996,3.996,-13.214,-.188]
  w.camera([.026,1.381,-3.968],9.828,23.466,-5.622,{followX:.738,followZ:.943,fov:27.125,
    xMin:-2.198,xMax:2.112,zMin:-11.931,zMax:-2.621})
  w.light.center.set(0,1.71,-7.338);w.light.span=21.746
  const walls=musicWalls(w)
  if(!ahead())buildRoom(w.kit,walls)
  w.block(-3.981,-4.201,.658,7.847,.179)
  w.block(3.986,-4.248,.625,7.693,.176)
  w.block(2.334,-4.835,2.071,2.357,.181)
  w.block(0,-.169,8.412,.063,0)
  for(let s of [-1,1]){
    w.block(2.704*s,-.14,3.187,.135,.164)
    w.block(4.056*s,-10.995,.415,5.346,.184)
  }
  booth(w)
  for(let x of [-2.841,2.841]){
    for(let z of [-2.366,-6.024,-10.96]){
      w.light.lamp([x,2.781,z],z> -8?'ffe0ae':'9daff8',3.38,5.615).aim(x*1.381,1.262,z,53)
    }
    glow(w,[x,2.728,-12.748],2.364,'ffd0a7',.26)
  }
  w.light.lamp([.034,2.676,-12.309],'ffddb1',3.618,5.66).aim(0,.947,-12.634,49)
  w.light.lamp([.317,2.631,-5.007],'ffe2ab',1.766,6.753)
  const sun=w.light.lamp([.026,2.261,-.862],'8bd8f4',1.397,6.319)
  dust(w,[.311,1.621,-4.553],[7.872,3.268,8.049],87,'ffd690',.387)
  w.tune(mode=>{
    sun.set(mode==='sunset'?'ffaf70':'a8e1fa',mode==='night'?.51:mode==='rain'?1.14:2.101)
    w.paint({top:'a1a0af',bottom:'55566c',sun:'ffe5cb',power:.432,actor:.743,
      direction:[-1.511,4.923,3.551],fogNear:16.94,fogFar:36.051,fog:'877888',
      focus:1.208,falloff:.854,blur:1.237,vignette:.42,bloom:.351,exposure:1.064,tint:'fff9fc'})
  })
  w.inspect('核对收购单',2.302,-3.625,[
    '柜台下压着一页旧型号的收购表。琴身上的磨损、换过的零件和上一次保养日期都要记下来。'
  ])
  w.inspect('问问试音流程',-3.574,-4.124,[
    '穿过蓝色隔音板中间的通道，左边一排踏板可以选音色。',
    '如果想先挑琴，出门左转，越过乐谱店，红色雨棚下就是石桥乐器本店。'
  ],undefined,1.73)
}
