import {landmark} from '../city/landmarkShell'
import {shopReturns} from '../city/landmarks'
import {Vector4} from 'three'
import type {Kit} from '../engine/geometry'
import type {World} from '../world/world'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,PI,rng,TAU,damp,smoothstep,type V3} from '../engine/math'
import {star,cutaway} from '../engine/effects'
import {reflect} from '../engine/water'
import {fireworks} from '../engine/stars'
import {outdoor,sunShaft,lampPool} from './outside'
import {hedge,verge,tree,foliage,blackPine} from './green'
import {pane} from './architecture'
import {apartments} from './city'
import {caseStand} from './instruments'
import {bentenLocal,bentenSeat,bentenExit,biwa as pier,shrineStone} from '../city/hakkeiHarbour'
import {leadPortrait} from './extras'
import {gutter} from './road'
import {patch} from './textiles'

const rock=paint('c6bda8','sandstone',.068),stone=paint('e5dac3','sandstone',.173),facing=paint('928a80','concrete')
const grille=metal('756356',.377),dark=metal('50444a',.242),trim=metal('a29478',.495)

export function torii(w:World,x:number,y:number,z:number,scale=1,cinnabar=false){
  const b=w.kit,p=cinnabar?paint('cb492a','wood',.127):stone
  const crown=cinnabar?metal('28293a'):paint('bcb7a8','concrete')
  b.at(x,y,z,0,()=>{
    for(let s of [-1,1]){
      const u=s*1.689
      b.section('Torii post '+s,()=>{
        b.rod([u,.041,0],[s*1.515,3.693,0],.187,p,16,.138)
      },{minOpacity:.39,hold:.165})
      b.cyl(u,.124,0,.27,.238,facing,14,.253)
      b.cyl(u,.249,0,.234,.074,cinnabar?dark:rock,14)
      b.cyl(u,.346,0,.198,.139,cinnabar?dark:stone,14)
      b.section('Torii collar '+s,()=>{
        b.cyl(s*1.523,3.47,0,.227,.168,cinnabar?dark:stone,14)
        b.cyl(s*1.523,3.423,0,.247,.05,cinnabar?dark:rock,14)
        b.box(s*1.387,3.036,0,.292,.063,.236,cinnabar?dark:rock,.016,[0,0,s*.063])
      },{minOpacity:.43,hold:.165})
      b.ao(u,.004,0,1.424,.982,.702)
      w.block(x+u*scale,z,.554*scale,.569*scale)
    }
  },scale)
  const upper=w.moving(b=>b.at(x,y,z,0,()=>{
    b.section('Torii lintel '+z,()=>{
      b.box(0,2.928,0,4.432,.207,.218,p,.016)
      b.box(0,3.26,0,.246,.521,.221,p,.016)
      b.shape(0,3.616,0,[[-2.314,.027],[-1.598,-.051],[-.781,-.078],[.748,-.078],[1.606,-.051],[2.309,.027],[2.462,.221],[1.681,.146],[.654,.105],[-.651,.105],[-1.683,.146],[-2.475,.221]],.426,p,.021)
      b.shape(0,3.746,0,[[-2.449,.079],[-1.471,-.005],[-.737,-.041],[.738,-.041],[1.474,-.005],[2.455,.084],[2.679,.342],[2.187,.263],[1.462,.187],[.694,.154],[-.777,.154],[-1.512,.187],[-2.271,.263],[-2.668,.342]],.537,crown,.019)
      b.box(0,3.282,.153,.444,.615,.143,trim,.019)
      b.box(0,3.28,.229,.373,.554,.034,cinnabar?'293138':'857c60')
      for(let j=0;j<3;j++)b.label(0,3.444-j*.166,.25,.15,.16,(cinnabar?'江島宮':'琵琶島')[j],'ffe3a7','',.146,0,0,'serif',26)
    },{minOpacity:.36,releasePadding:.107})
  },scale))
  if(!w.city)cutaway(w,upper,()=>smoothstep(w.player.z-z,-3.277*scale,-1.719*scale))
}

function benzaiten(b:Kit,x:number,z:number){
  const body=paint('afa99e','sandstone',.104),silk=paint('cbc8b8','sandstone',.075),incised='69605a'
  b.at(x,0,z,.144,()=>{
    b.ao(0,0,.027,1.758,1.314,.819)
    b.box(0,.045,0,1.066,.134,.878,facing,.041)
    b.shape(0,.054,0,[[-.493,0],[.489,0],[.407,.578],[-.401,.578]],.728,rock,.033)
    for(let i=0;i<3;i++)b.label(0,.477-i*.119,.406,.125,.122,'弁財天'[i],'675e53','',.017,0,0,'serif',26)
    for(let i=0;i<7;i++)b.label(.174,.564-i*.066,.404,.062,.067,'横浜金澤七福神'[i],'6a615a','',.025,0,0,'serif',22)
    b.box(0,.666,.012,.778,.121,.611,body,.055)
    b.oval(0,.755,0,.73,.191,.494,body,11)
    // Twisting lower robe, cut from the same piece of granite as the lute.
    patch(b,34,13,(s,t)=>{
      const a=TAU*s,c=.025*Math.cos(8*a+t*3)+.013*Math.cos(4*a-t)
      const u=.308-.149*t+.026*Math.sin(t*10)+c
      return [Math.sin(a)*u,.742+t*.582,.233*Math.cos(a)*(1.-.477*t)+c]
    },silk)
    for(let i=0;i<9;i++){
      const a=i*.36-1.439
      b.rod([.26*Math.sin(a),.791,.183*Math.cos(a)],[.251*Math.sin(a+.21),1.027,.151*Math.cos(a+.21)],.014,rock,6,.021)
    }
    b.oval(-.042,1.213,-.036,.535,.507,.407,silk,16)
    b.oval(-.01,1.481,-.017,.342,.198,.259,body,13)
    for(let s of [-1,1]){
      b.oval(.279*s,1.116,-.019,.238,.528,.321,body,13,[0,0,.207*s])
      b.oval(s*.277,1.065,.055,.163,.394,.308,silk,11,[-.242,0,.326*s])
      b.wire([[s*.291,.889,.114],[s*.339,1.094,.175],[s*.285,1.269,.212],[s*.256,1.114,.228],[s*.291,.889,.114]],.027,rock,16,6)
      b.wire([[s*.194,1.371,-.073],[s*.268,1.328,.039],[s*.269,1.276,.159],[s*.158,1.061,.243]],.045,silk,15,7)
      b.wire([[s*.171,1.446,.012],[.111*s,1.357,.137],[-.175*s,1.083,.176]],.022,rock,10)
      b.oval(s*.113,.775,.187,.146,.061,.133,body,8)
    }
    // Chignon, hair band, eyelids and the characteristic downturned gaze.
    b.oval(0,1.608,-.033,.38,.459,.378,body,18)
    b.oval(0,1.583,.084,.293,.331,.253,silk,18)
    b.oval(0,1.842,-.061,.247,.249,.221,body,14)
    b.ring(0,1.78,-.037,.144,.042,silk,[half,0,0],16)
    b.ring(0,1.726,-.034,.181,.028,rock,[half,0,0],19)
    for(let s of [-1,1]){
      b.oval(.14*s,1.519,-.02,.09,.366,.159,body,11,[.186,0,.25*s])
      b.wire([[s*.023,1.614,.208],[s*.056,1.633,.203],[s*.107,1.618,.171]],.009,body,7,5)
      b.wire([[s*.029,1.588,.204],[s*.059,1.578,.201],[s*.099,1.582,.179]],.006,incised,7,5)
      b.oval(.056*s,1.558,.188,.089,.049,.029,stone,9)
    }
    b.oval(.002,1.559,.208,.038,.093,.06,stone,10)
    b.wire([[-.049,1.51,.19],[-.006,1.499,.197],[.039,1.51,.19]],.006,incised,6,5)
    b.oval(0,1.489,.19,.081,.02,.022,rock,9)
    b.at(-.08,1.023,.242,[.069,0,-.633],()=>{
      b.shape(0,0,0,[[-.07,-.109],[.081,-.109],[.142,-.054],[.146,.02],[.093,.143],[.046,.223],[.037,.36],[-.041,.361],[-.053,.191],[-.116,.087],[-.147,.021],[-.143,-.049]],.053,rock,.022)
      b.oval(0,.014,.045,.252,.233,.061,silk,14)
      b.box(0,.374,.023,.054,.289,.053,body,.022)
      b.box(0,.508,.017,.092,.074,.067,body,.022)
      for(let i=0;i<4;i++)b.rod([-.031+i*.021,-.034,.079],[-.014+i*.009,.515,.054],.0034,facing,5)
      for(let j=0;j<4;j++){
        b.box(0,.139+j*.046,.072,.112-j*.014,.011,.021,body)
        b.rod([0,.393+j*.039,.028],[.089*(j%2?1:-1),.393+j*.039,.023],.011,rock)
      }
      b.box(0,-.048,.069,.174,.033,.041,body,.009)
    })
    b.oval(.163,1.292,.294,.109,.119,.097,silk,12)
    b.oval(-.158,1.179,.281,.118,.109,.092,stone,12)
    b.rod([-.193,1.221,.297],[-.101,1.106,.333],.012,body)
    for(let j=0;j<3;j++)b.rod([.149,1.239+.03*j,.334],[.219,1.268+.031*j,.32],.014,rock,6)
  },1.077)
}

function screenWall(b:Kit,x:number,y:number,z:number,width:number,height:number,yaw=0,spacing=.086){
  b.at(x,y,z,yaw,()=>{
    for(let s of [-1,1]){
      b.box(s*(width-.074)*.5,height*.5,0,.073,height,.084,grille)
      b.box(0,height*.5+s*(height-.078)*.5,0,width,.079,.081,grille)
    }
    for(let i=-width/2+spacing;i<width/2;i+=spacing)b.box(i,height*.5,0,.009,height-.08,.012,grille)
    for(let j=spacing;j<height;j+=spacing)b.box(0,j,.007,width-.081,.009,.011,trim)
    b.box(0,height*.534,0,width,.044,.048,grille)
  })
}
function lockedGate(w:World){
  const b=w.kit
  const [cx,z]=bentenLocal()
  b.at(cx,0,z,half,()=>{
    for(let j=0;j<2;j++){
      b.box(.081,j*.218+.106,-.227-j*.159,3.29-j*.324,.216,1.719-j*.323,repeat(j?'bcb6a2':'b6ae99','concrete',1.947,.463),.013)
      b.box(.081,j*.218+.201,.609-j*.323,3.313-j*.324,.035,.068,rock)
    }
    b.box(0,.227,-.719,3.417,.459,1.351,repeat('aeaa99','concrete',2,1))
    screenWall(b,0,1.982,-.168,3.037,.893,0,.126)
    b.box(0,2.89,-.168,3.128,.086,.118,trim)
    b.section('Benten gate grille',()=>{
      for(let s of [-1,1]){
        screenWall(b,s*.686,.496,-.154,1.346,1.474)
        b.box(s*1.424,.786,-.169,.126,2.406,.131,grille)
        b.box(s*.115,1.433,-.069,.198,.033,.101,trim)
        b.box(s*.068,1.491,-.116,.051,.194,.076,dark)
      }
      b.ring(-.02,1.455,-.01,.097,.015,metal('bb5243'),[.215,-.086,.2],14)
      b.box(0,1.376,.019,.126,.073,.061,metal('c08a4b'),.021)
      b.box(.006,1.368,.055,.019,.039,.019,'645039')
    },{minOpacity:.434,releasePadding:.082})
    b.ao(0,.449,-.086,3.483,.491,.791,true)
    b.ao(.09,.011,.612,3.998,1.189,.742,true)
    benzaiten(b,-2.161,.803)
    caseStand(b,-1.094,.451,.092,'252234',-.137,1.087)
    // The concrete return faces the sea. Its mesh continues above the
    // gate and rolls round the planting bed to meet the milk store.
    b.box(2.535,.47,.13,1.629,.956,1.278,repeat('a4a298','concrete',2,1))
    b.box(1.63,.661,.041,.212,1.318,.824,rock,.019)
    for(let k=0;k<4;k++)b.box(2.535,k*.224+.207,.774,1.631,.012,.014,'817e77')
    b.box(2.535,.944,.76,1.65,.096,.115,rock,.018)
    screenWall(b,2.469,.962,-.158,1.885,1.913,0,.128)
    screenWall(b,3.357,.943,-.723,1.184,1.921,half,.126)
    screenWall(b,-1.494,.488,-.759,1.262,2.376,half,.12)
    b.box(2.526,.966,.326,1.557,.057,.726,paint('765844','bark'))
    const grass=rng(4818)
    for(const base of [1.981,2.671,3.142]){
      const h=.542+.517*grass()
      for(let i=0;i<17;i++){
        const u=base+(grass()-.5)*.224,v=.361+(grass()-.5)*.207
        const a=(grass()-.5)*1.035,len=h*(.631+.416*grass()),dx=Math.sin(a)*len
        const col=i%3?'92b448':'b4c254'
        const knee:V3=[u+.277*dx,.998+len*.61,v+.035]
        b.rod([u,.98,v],knee,.029,paint('5e864c'),5,.022)
        b.rod(knee,[u+dx,.989+len*Math.cos(a),v+.162*grass()],.023,col,4,.001)
      }
    }
    hedge(b,.168,.451,-.792,2.631,1.075,false,51)
    for(const [x,d,width,a,n] of [[.901,4.356,4.934,0,6],[3.371,2.548,3.615,half,5]]){
      b.at(x,0,d,a,()=>{
        b.box(0,.063,0,width+.064,.132,.174,rock,.018)
        for(let i=0;i<=n;i++){
          const u=width*(i/n-.5)
          b.box(u,.411,0,.061,.748,.068,grille,.009)
          b.box(u,.144,0,.121,.058,.134,trim)
          b.box(u,.786,0,.089,.043,.089,trim,.008)
        }
        for(const h of [.396,.749])b.box(0,h,0,width,.046,.043,dark)
      })
    }
  })
}

// A short cantilever puts the diffuser on the path side of the grille.
const gateLamp:V3=[-4.342,3.269,-5.413]
function serviceLane(w:World){
  const b=w.kit
  landmark(w,b,'Inlet milk store',[[-9.166,-6.75,6.801,6.771,0,5.778]],()=>b.at(-9.166,0,-3.027,0,()=>{
    // Across the narrow service gate, the two-storey shop backs onto
    // the inlet. The quay now supports its entire rear wall.
    b.at(0,0,-.3375,0,()=>shopReturns(b,6.801,6.771,5.778,128))
    b.box(0,-.661,-3.922,7.244,1.316,8.398,repeat('b4a393','concrete',3.978,6))
    for(const u of [-3.277,-1.089,1.093,3.276]){
      b.box(u,-.442,-8.113,.243,1.342,.398,paint('958577','concrete'),.036)
      b.box(u,.057,-8.137,.314,.133,.405,'c3b6a9')
    }
    b.box(0,.096,-8.091,7.194,.227,.158,'877966')
    b.box(0,2.89,-3.723,6.801,5.778,6.771,repeat('e7e5db','siding',4.536,3.37))
    for(let i=0;i<6;i++){
      const u=(i-2.5)*1.111
      b.box(u,1.386,-.266,1.083,2.731,.156,'dcd9ca')
      b.box(u,1.463,-.174,.946,2.533,.042,paint('9fa99c','glass',.369,-.773))
      b.box(u,.771,-.134,.949,.068,.051,'5e9cc1')
    }
    b.box(0,3.141,-.136,6.851,.694,.491,'f2eee4')
    b.box(0,3.338,.116,6.863,.228,.029,lit('2f74b9',-.828))
    b.box(0,2.887,.129,6.864,.083,.028,lit('497aaf',-.727))
    b.label(1.06,3.08,.143,2.057,.244,'M I L K  S T O R E','245484','',.517)
    b.box(0,3.548,-.113,6.888,.16,.586,'aaadad')
    pane(b,-.794,4.548,-.286,3.117,1.121,4)
    b.box(1.946,1.049,.093,1.084,1.998,.871,paint('aaa3a1','blinds',.228),.051)
    b.cyl(2.81,2.719,.018,.084,5.452,'aba49a')
  }))
  for(let i=0;i<4;i++){
    const x=-6.117-1.611*i
    b.box(x,.439,-2.748,1.641,.88,.36,repeat('8b8581','concrete',1.07,.62))
    b.section('Milk store fence '+i,()=>{
      screenWall(b,x,.877,-2.82,1.607,1.818)
      for(let j=0;j<12;j++)b.rod([x-.752+j*.129,2.577,-2.816],[x-.734+j*.129,2.82,-2.817],.009,dark,5)
    },0.244)
  }
  hedge(b,-7.515,0,-1.871,2.638,.927,false,811)
  b.section('Waterside tree',()=>{
    tree(b,-8.733,0,-1.675,4.863,144,0,.918)
  },0.244)
  b.section('Mooring lantern',()=>{
    const [x,y,z]=gateLamp
    b.cyl(x-.846,1.803,z,.121,3.608,rock,10,.095)
    b.cyl(x-.846,3.605,z,.108,.046,dark,10)
    for(const h of [.171,-.177])b.cyl(x-.846,y+h,z,.121,.058,grille,10)
    b.rod([x-.846,y+.171,z],[x,y+.171,z],.036,grille,8)
    b.rod([x-.846,y-.177,z],[x-.288,y+.171,z],.018,dark,6)
    b.cyl(x,y+.127,z,.084,.108,grille,8)
    b.box(x,y+.084,z,.269,.081,.513,metal('455155'),.026)
    b.box(x,y+.031,z,.302,.032,.558,dark,.012)
    b.box(x,y-.024,z,.228,.086,.483,lit('ffe7bf',-1.524),.036)
    for(const u of [-.194,.194])b.box(x,y-.029,z+u,.241,.093,.014,grille,.004)
  },0.244)
  w.block(-7.717,-1.928,2.643,.916)
  w.block(-8.731,-1.672,.474,.489)
  w.block(-6.616,-2.933,5.323,.751)
}

function trail(w:World){
  const b=w.kit
  b.flat(.242,.002,.863,18.097,6.899,repeat('e4c89a','sand',9.863,3.438))
  const stoneCourse=(i:number,y:number,h:number,c:string,u:number,v:number)=>{
    const [x,z,w,d]=shrineStone[i]
    b.box(x,y,z,w,h,d,repeat(c,'concrete',u,v))
  }
  stoneCourse(0,-.864,1.713,'b49d78',15,2)
  stoneCourse(1,-.892,1.801,'b1a79c',7,2.6)
  stoneCourse(2,-.735,1.468,'ab9784',2,5)
  b.flat(pier,.003,-8.158,3.119,11.403,repeat('dcc194','sand',1.477,4.926))
  stoneCourse(3,-.642,1.273,'a29584',2,3)
  b.flat(pier,.007,-13.649,4.91,3.447,repeat('daba8f','sand',2.116,1.497))
  for(let s of [-1,1]){
    const x=pier+s*1.59
    b.box(x,.039,-7.532,.178,.131,8.722,repeat('b9aa91','sandstone',1,8.467))
    for(let j=0;j<10;j++){
      const z=-3.71-j*.852
      b.box(x,.084,z,.282,.164,.602,rock,.043,[0,w.rng()*.341,0])
      b.ao(x,.007,z,.673,.938,.558)
    }
    verge(b,x-.179*s,.014,-7.308,.281,8.249,127,175+s)
    for(let j=0;j<4;j++){
      const z=-12.352-j*.81
      b.box(pier+s*2.411,.016,z,.22,.168,.606,rock,.031)
      b.ao(pier+s*2.411,0,z,.541,1.221,.47)
    }
  }
  b.box(pier,.061,-15.329,4.916,.112,.146,paint('9e8a75','sandstone'))
  for(let x of [pier-1.986,pier+1.986]){
    b.box(x,.234,-14.867,.39,.446,.381,'857d6d',.022)
    b.box(x,.456,-14.875,.462,.087,.449,facing)
  }
  for(let i=0;i<80;i++){
    const x=w.rng()*17.158-8.524
    const z=-2.259+5.733*w.rng()
    const s=.023+w.rng()**2*.107
    b.flat(x,.011,z,s,s*.667,w.rng()>.5?'b99a76':'efcc79',w.rng()*3.14)
  }
  torii(w,pier,0,-1.917,1.149)
  b.box(pier,.027,-1.928,3.962,.052,.375,repeat('d4c9b5','sandstone',2,1))
  for(let i=0;i<2;i++){
    const u=1.638+i*1.332
    b.box(u,.084,-3.134,1.314,.177,.298,rock)
  }
  {
    const x=pier-3.009
    b.section('Shrine: wayside sign',()=>{
    b.box(x,.927,-1.566,.106,1.893,.131,paint('6c554a','wood'))
    b.box(x,1.262,-1.461,1.215,1.169,.086,'a9845c')
    b.box(x,1.258,-1.401,1.132,1.091,.051,'eadbbb')
    b.label(x,1.658,-1.367,.941,.162,'琵琶島神社','322d31','',.159,0,0,'serif')
    for(let j=0;j<9;j++){
      const s=x+.424-.105*j
      b.box(s,1.212,-1.367,.033,.559+w.rng()*.131,.011,j===0?'695049':'93826b')
    }
    b.box(x,1.898,-1.452,1.342,.096,.308,paint('74554a','wood'))
    },.517)
    w.block(x,-1.49,1.222,.344)
  }
  // The two low lanterns mark the edge of the water. The light by the
  // torii belongs to a taller matching lantern just above the hedge.
  for(const [x,y,z] of [[2.413,.794,-11.251],[6.364,.794,-11.251],[6.914,1.624,-1.883]]){
    const at=b.point(x,y,z),tall=y>1
    b.cyl(x,(y-.164)/2,z,.092,y-.164,rock,8,.066)
    b.cyl(x,y-.184,z,.216,.099,rock,6)
    b.box(...at,.268,.351,.272,lit('ffe4ab',-2.657))
    b.cyl(x,y+.217,z,.28,.142,rock,5,.127)
    b.oval(x,y+.344,z,.131,.156,.131,stone)
    const glowLamp=star(w,at,'ffcb6e',tall?1.733:2.327,.6)
    const l=w.light.lamp(at,'ffc083',2.239,tall?4.778:3.44)
    w.tune(()=>{glowLamp(.016+.777*w.look.lights);l.dim(2.732*w.look.lights)})
  }
}

function redPickets(b:Kit,x:number,z:number,n:number){
  b.at(x,0,z,0,()=>{
    for(let offset of [.196,.604])b.box(0,offset,-.05,n*.305,.082,.102,metal('a65d49'))
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*.305
      b.box(x,.413,0,.14,.84,.154,paint(i%3?'b75439':'cc6042','wood'),.016)
      b.box(x,.71,.036,.147,.048,.167,metal('884338'))
      b.cyl(x,.877,0,.099,.102,'d88157',4,.023,[0,PI*.25,0])
      b.disc(x,.617,.083,.018,.013,'e6b56c',8)
    }
  })
}
function pines(w:World){
  const b=w.kit
  for(const [x,y,z,h,seed] of [[.328,0,-2.168,4.539,96],[8.169,0,-1.364,6.293,99],[-2.093,0,2.994,5.174,48],[8.886,0,3.113,5.861,11],[5.927,0,-6.984,4.166,2],[2.753,0,-9.406,3.866,3]]){
    const pine=w.moving(b=>b.section('Shrine black pine '+seed,()=>blackPine(b,x,y,z,h,seed,x>pier?-.119:.118,seed===2||seed===99),{minOpacity:.305,releasePadding:.095}))
    if(!w.city&&z>0)cutaway(w,pine,()=>smoothstep(Math.abs(w.player.x-x),1.81,3.421))
    if(!w.city&&z< -5)cutaway(w,pine,()=>smoothstep(w.player.z-z,-1.33,1.059))
    w.block(x,z,.392,.411)
    b.ao(x,.013,z,1.874,1.421,.783)
  }
  hedge(b,8.053,0,-1.904,2.842,1.246,false,8,1.265)
  w.block(8.062,-1.889,2.761,1.095)
  hedge(b,-7.971,0,3.417,4.287,1.174,false,2,.829)
  hedge(b,7.654,0,3.603,3.941,1.012,true,34)
  hedge(b,-2.708,0,3.083,1.921,.763,false,14,.749)
  redPickets(b,5.568,3.727,13)
  redPickets(b,-6.937,3.741,19)
  b.box(-10.113,.411,.472,2.343,.814,5.877,repeat('877d6f','brick',2,2))
  b.section('Canal tree',()=>tree(b,-9.987,.798,.947,5.762,28),.226)
  hedge(b,-9.944,.817,.023,1.361,1.109,false)
  for(let [x,z] of [[-.753,-1.657],[.445,-2.331],[-8.722,-1.099],[8.359,.121]]){
    verge(b,x,.016,z,1.171,.533,29)
  }
  b.ao(1.309,.007,-1.49,2.229,.89,.479,true)
  gutter(b,-.922,.009,4.412,18.344)
  for(let x of [-7.756,-3.31,1.582,5.619]){
    b.box(x,.031,4.026,3.713,.064,.171,rock)
  }
}

function shorelineLights(w:World){
  w.surf=Array.from({length:3},()=>new Vector4())
  const backdrop=w.moving(b=>b.noCast(()=>{
    b.box(-12,-.901,-50.776,51.113,1.103,6.852,repeat('695e59','concrete',34,3))
    for(let x of [-27.435,-18.261]){
      apartments(b,x,-43.996,8.47,3,Math.floor(x*7),0,'eacbb5')
    }
    b.at(0,-.379,-48.119,0,()=>{
      for(let i=13;i<53;i++){
        const x=(i-42)*1.092
        b.box(x,.204,0,.07,.382,.08,dark)
        b.oval(x,.437,0,.125,.117,.122,lit(i%5?'ffcb66':'dc7669',-3.689),7)
        if(i%2===0){
          const h=.53+w.rng()*1.681,a=w.rng(),d=1.52+w.rng()*1.516
          b.oval(x,.418,-1.188,d,h,2.337,paint(a>.5?'476456':'384d4a','grass'),7)
          b.face(x,h*.491,-.552,d*1.27,h*1.422,foliage(i%3,'759984',.006,0))
        }
      }
      // Distant steel coaster and observation mast seen across the water.
      const railAt=(u:number):V3=>[u*15.129-2.331,1.157+3.679*Math.exp(-((u-.61)**2)*41)+1.596*Math.exp(-((u-.272)**2)*66)+.491*Math.sin(u*31.661),-2+2.369*Math.cos(u*TAU)]
      for(let i=0;i<47;i++){
        const p=railAt(i/47),q=railAt((i+1)/47)
        b.rod(p,q,.089,'b86469',6)
        b.rod([p[0],p[1]-.081,p[2]-.193],[q[0],q[1]-.081,q[2]-.193],.065,'b9b7b6',6)
        if(i%3===0){
          b.rod([p[0],.003,p[2]+.231],p,.064,'afb5bf',6)
          b.rod([p[0]-.462,.012,p[2]-.45],p,.034,'bdc0b8',6)
          b.oval(...p,.101,.095,.104,lit('fb7284',-.631),6)
        }
      }
      b.cyl(-6.362,3.799,-1.324,.096,7.494,'a09d93',9)
      b.cyl(-6.362,6.544,-1.324,.418,.454,'8399ac',11)
      b.cyl(-6.362,6.773,-1.324,.415,.128,lit('ffae6d',-.887),11)
      b.oval(-6.361,7.595,-1.324,.112,.107,.112,lit('ef4a52',-1.969),7)
    })
  }))
  // The distant amusement park sits beyond the guideway, east of
  // the inlet. Keep the intervening water and piers clear on approach.
  backdrop.position.set(-13.627,0,-42.331)
  reflect(backdrop)
  return w.surf
}

export function shrine(w:World){
  const seat=bentenLocal(...bentenSeat),landing=bentenLocal(...bentenExit)
  w.entry={x:landing[0],z:landing[1],dir:0}
  w.camera([-3.159,1.334,-1.534],8.619,23.417,15.469,{followX:.998,followZ:.87,xMin:-6.872,xMax:6.441,zMin:-14.507,zMax:2.889,fov:25})
  outdoor(w,{span:30.713,center:[.713,2.005,-5.652],sea:true,
    focus:1.728,blur:1.226,falloff:1.131,sun:[6.277,8.67,.716],evening:[7.946,4.646,-2.161],
    fog:[21.537,87.722],horizon:.501,look:m=>({farBlur:.487,actor:.777,power:m==='day'?1.764:m==='sunset'?2.523:m==='night'?.651:.592,
      fog:m==='night'?'0a1631':m==='rain'?'869aad':m==='day'?'d6ebf6':'ffcca4',bloom:m==='day'?.211:.279})})
  trail(w);lockedGate(w);serviceLane(w);pines(w)
  const pools=shorelineLights(w)
  const show=fireworks(w,[pier,1.136,-33.021],42,pools)
  lampPool(w,gateLamp,[seat[0],.286,seat[1]],'ffdf9e',5.336,3.069,1.343)
  sunShaft(w,[2.441,5.129,-.944],[-4.147,.069,-1.648],1.763,.047)
  sunShaft(w,[7.412,6.535,-4.611],[-.164,.069,-1.414],2.726,.046)
  const bandit=w.friend(6,...bentenLocal(1.739,1.358),7,['你刚才说你也在乐队里？那可太巧了。','今天的伴奏就交给我吧。我的贝斯又没喝酒。'])
  bandit.seated='mat';bandit.contact.visible=true
  const b=w.kit
  const [u,v]=bentenLocal(1.739,1.358)
  b.at(u,0,v,half,()=>{
    b.cyl(.488,.122,.231,.071,.216,lit('e3d7be',.16),12)
    b.cyl(.488,.091,.231,.073,.096,'ad243e',12)
    b.cyl(.488,.221,.231,.074,.029,trim,12)
    b.wire([[.487,.21,.236],[.487,.307,.236],[.436,.333,.242]],.01,'fffbe7')
    b.oval(.901,.143,.212,.396,.286,.289,'ede4cf',9)
    b.ring(.952,.296,.231,.067,.012,'efe5d6')
  })
  const sit=()=>{w.sit(...seat,0,landing,0);w.player.seated='nap'}
  w.onArrival=from=>{if(!from)sit()}
  const rest=w.hot('在铁门前坐下',...seat,{kind:'rest',r:1.279,stamp:'还差几张票',effect:()=>{if(w.player.seated)w.stand();else sit()}})
  w.inspect('弁财天石像',...bentenLocal(-2.161,.803),['石像怀里抱着一把琵琶，旁边靠着一把电吉他。','双手合十。希望今晚，能把练过的东西都弹出来。'],'弁财天的琵琶',1.526)
  w.inspect('售票清单',...bentenLocal(-1.094,.158),['爸爸，妈妈，妹妹，吉米亨。','最后那个名字被橡皮擦掉了。宠物好像不能进场。'],'铅笔印',1.171)
  w.inspect('鸟居旁的小牌子',1.39,-1.282,['琵琶岛神社。风从水边吹来，在参道上绕了一个弯。','走到尽头，可以隔着水面看看另一边的夜空。'],undefined,1.369)
  w.inspect('金泽八景站方向',7.681,.294,['沿松树外侧的步道走。到大路口右转，过国道就是车站。','左边沿高架桥走去海边。'],undefined,1.132)
  w.hot('隔海看烟花',pier,-13.893,{kind:'snap',stamp:'最后一朵烟花',r:2.088,effect:()=>{
    const mode=w.mode
    leadPortrait(w,[pier-.415,-14.203,4],
      [[pier+.528,-14.144,4],[pier-1.394,-13.948,3],[pier+1.501,-13.886,5]],
      {target:[pier,3.497,-14.244],width:14.54,pitch:-5.274,yaw:0})
    w.atmosphere('night')
    w.paint({farBlur:.157,bloom:.357,exposure:.919});show(true)
    const end=w.endPhoto!
    w.endPhoto=()=>{show(false);w.atmosphere(mode);end()}
  }})
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const v=w.view,t=smoothstep(w.player.x,-1.611,3.767)
    const u=smoothstep(-w.player.z,1.553,11.726)
    rest.title=w.player.seated?'从台阶上起身':'在铁门前坐下'
    v.width=damp(v.width,8.619+4.142*t-.811*u,4.792,dt)
    v.pitch=damp(v.pitch,23.417-1.828*t+2.927*Math.sin(u*PI)-1.219*u,4.417,dt)
    v.yaw=damp(v.yaw,15.469-4.471*t+3.162*u,5.061,dt)
    v.target[1]=damp(v.target[1],1.248+.52*t-.337*u,4.767,dt)
    v.target[2]=damp(v.target[2],-1.381-2.532*u,4.183,dt)
  })
}
