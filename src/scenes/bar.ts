import {wallSide} from '../engine/roomSection'
import {Kit} from '../engine/geometry'
import {half,PI,clamp,smoothstep,damp,rng,sample,type V3} from '../engine/math'
import {lit,metal,repeat,sticker,paint} from '../engine/art'
import {beam,glow,dust,cutaway} from '../engine/effects'
import type {World} from '../world/world'
import {flight,bottle,chair,cafeTable} from './venueProps'
import {clock,posters,door,bin,duct,pendant} from './dressing'
import {truss} from './stage'
import {coldNote,refillSlips,shiftSheet,vouchers} from './clubPaper'
import {clubDoor,landingLimit} from './steps'

const red=metal('bf3441',.64),steel=metal('8f8795'),dark='201f2a',copper=metal('b99157',.7)
const paper='ffefd6'
function bottles(b:Kit,x:number,y:number,z:number,count:number,seed:number,scale=1){
  const r=rng(seed)
  for(let i=0;i<count;i++){
    const h=scale*(.72+r()*.41)
    const c=sample(['ae4649','58968f','895c35','6e8443','406064','b4793e','b69c66','964554','a8c4ce'],r())
    const l=sample(['ffe4b0','f6b577','f9e5cb','ded0ab','cd7766','868fb2'],r())
    bottle(b,x+(i-(count-1)/2)*.123*scale,y,z-r()*.052,c,l,h,r()>.63?'dfb75f':'372730')
  }
}
function cooler(w:World,x:number,y:number,z:number,wall:ReturnType<typeof wallSide>){
  const b=w.kit
  b.at(x,y,z,0,()=>{
    b.base(0,0,0,1.298,2.71,.81,metal('636774'),.046)
    b.box(0,1.421,.41,1.156,2.294,.079,'101e30')
    b.face(0,1.41,.458,1.09,2.11,lit('90c5d0',.48))
    b.label(0,2.56,.472,1.13,.203,'COLD  DRINKS','efffff','367c87',1.28,0,0,'Impact')
    for(let i=0;i<5;i++){
      b.box(0,.42+i*.391,.544,1.146,.041,.16,steel)
      bottles(b,0,.451+i*.391,.555,7,i+3,1.173)
      b.box(0,.39+i*.391,.654,1.06,.023,.018,lit('b9fff7',1.046))
    }
    for(const i of [-1,0,1])b.box(.574*i,1.41,.677,.044,2.113,.08,steel)
    b.box(-.065,.984,.755,.025,.366,.055,'e2ceac')
    for(let i=0;i<5;i++)b.box(0,.086+.034*i,.44,.96,.019,.057,'151827')
    coldNote(b)
    const shine=glow(w,b.point(-.14,1.81,.702),2.87,'95e7ff',.25)
    w.frames.push(()=>shine.material.opacity=.25*wall.weight)
  })
}
function counter(w:World){
  const b=w.kit
  b.at(.07,0,-2.125,0,()=>{
    b.ao(0,0,0,6.78,2.43,.97,true)
    b.foreground(0,.638,0,3.036,()=>{
      b.base(0,0,0,5.42,1.074,.78,repeat('514352','wood',3,1),.027)
      b.box(0,1.072,0,5.66,.144,.924,metal('453546',.38),.034)
      b.flat(0,1.147,0,5.59,.879,repeat('755650','wood',3,1,.44))
      b.box(0,.887,.419,5.324,.043,.057,lit('f09149',1.52))
      b.box(0,.772,.424,5.367,.023,.043,copper)
      for(let i=0;i<7;i++){
        const x=(i-3)*.723
        if(i%3===0){
          b.box(x,.452,.417,.626,.64,.029,'332638')
          b.box(x,.452,.432,.582,.592,.023,paint('3e3443','wood'))
          b.label(x,.49,.456,.518,.188,i===3?'可 燃':'STAFF','e6caab','251d2c',.27)
        }else b.face(x,.432,.431,.502,.688,sticker(4+i,.18),0,(w.rng()-.5)*.1)
      }
      b.box(0,.108,.418,5.48,.153,.041,dark)
    })
    // The serving hatch is open on the stair and stage sides. Mount
    // the menu over the bottles to give the keeper a clear working aisle.
    wallSide(w,'Bar: shelf and fascia','-z',[.07,-3.519,5.991,.842,.478,4.189],.694,.468).part(()=>b.at(0,0,-1.387,0,()=>{
      refillSlips(b)
      // Rear menu fascia, header cards and slip rail.
      b.box(0,3.467,0,5.72,1.129,.742,paint('443949','wood'),.029)
      b.box(0,2.912,.363,5.94,.125,.177,metal('292337'),.018)
      b.box(0,2.789,.23,5.41,.046,.081,lit('ffd797',1.96))
      for(let i of [-1,1])b.box(i*2.63,1.97,.02,.174,1.89,.746,paint('453545','wood'),.016)
      for(let i=0;i<4;i++){
        const x=(i-1.5)*1.21
        b.box(x,3.42,.396,1.142,.772,.057,copper,.014)
        b.box(x,3.42,.423,1.113,.738,.019,'211c2c')
        b.label(x,3.628,.439,.966,.206,['SOFT DRINK','BEER','COCKTAIL','SPECIAL'][i],i===1?'ffc664':'ffecd0','',.54,0,0,'Impact')
        b.label(x,3.414,.441,.934,.111,['ジンジャーエール','生ビール　　¥600','カシスソーダ','完熟マンゴー'][i],paper,'',.25)
        b.label(x,3.24,.441,.923,.105,['オレンジ　　¥300','ノンアル　　¥400','ラムコーク　¥500','ジュース　¥500'][i],paper,'',.23)
      }
      b.box(0,1.378,-.184,5.11,2.805,.279,'2e353f')
      for(let i=0;i<3;i++){
        const h=1.119+i*.523
        b.box(.3,h,.058,4.28,.087,.36,paint('715045','wood'))
        b.box(.3,h+.066,.022,4.18,.016,.046,lit('fbb66c',2.15))
        for(let j=0;j<4;j++)bottles(b,-1.206+j*.991,h+.053,.138,4+j%2,i*16+j+17,1.49)
      }
      for(let i=0;i<5;i++)b.box(-1.765+1.044*i,1.873,.037,.056,1.67,.396,steel)
    }))
    b.foreground(0,1.48,0,2.716,()=>{
      // Register with little LCD display and keys.
      b.box(-2.174,1.233,.063,.637,.173,.536,metal('a3a4ae'),.027)
      b.box(-2.17,1.47,-.053,.485,.315,.197,'393444',.022,[-.16,0,0])
      b.label(-2.17,1.464,.065,.386,.138,'¥  600','88f4d1','1b3134',1.12)
      for(let i=0;i<5;i++)for(let j=0;j<3;j++)b.box(-2.32+i*.076,1.335,.128+j*.071,.061,.025,.064,i===4?'e55d52':'514758')
      for(let i=0;i<3;i++){
        let x=1.73+.284*i
        b.cyl(x,1.453,-.15,.046,.603,steel)
        b.cyl(x,1.191,-.15,.103,.064,steel)
        b.disc(x,1.715,-.099,.114,.092,metal('ddad65'))
        b.disc(x,1.715,-.018,.093,.019,lit(i===2?'43aeb8':'fba65a',.59))
        b.rod([x,1.57,-.15],[x,1.534,.063],.028,steel)
        b.cyl(x,1.519,.059,.019,.101,'222237')
      }
      b.box(2.035,1.165,.108,.957,.046,.38,repeat('655762','speaker',6,2))
      for(let j=0;j<3;j++){
        let x=.677+j*.187
        b.cyl(x,1.36,-.102,.079,.442,'c7c0b7',12,.107)
        for(let i=0;i<6;i++)b.cyl(x,1.385+i*.049,-.102,.105,.015,'fff6ed')
      }
      for(const x of [-.85,-.53,1.38]){
        b.cyl(x,1.265,.261,.087,.234,metal('a56d3c'),14,.101)
        b.cyl(x,1.369,.261,.098,.039,lit('ffebbd',.67))
      }
      vouchers(b)
    })
  })
  w.light.lamp([-1.4,2.638,-2.17],'ffe0a3',2.72,3.81)
  w.light.lamp([1.35,2.19,-2.11],'ffa95e',3.23,3.22)
  w.light.lamp([3.83,1.84,-2.37],'9deafa',1.65,3.1)
  w.block(.07,-2.643,5.661,1.964)
  const fridge=wallSide(w,'Bar: fridge','-z',[3.78,-3.059,1.5,1.29,.147,2.77],.711)
  fridge.part(()=>cooler(w,3.78,.02,-3.22,fridge))
  w.block(3.78,-3.15,1.53,1.22)
}
export function bar(w:World){
  const b=w.kit
  w.camera([.05,1.35,-.21],14.21,24.5,-11,{followX:.33,followZ:.44,xMin:-1.68,xMax:1.68,zMin:-1.65,zMax:1.6})
  w.entry={x:-.53,z:.663,dir:7}
  w.bounds=[-4.219+landingLimit,5.98,-2.561,5.1]
  w.arrivals={stage:{x:-4.863,z:4.496,dir:4},steps:{x:-6.941,z:.531,dir:1}}
  w.restrict=(x,z)=>{
    if(z>4.813)return x> -5.586&&x< -4.239
    if(x< -2.357){
      if(z<2.38)return z>.179&&z<2.063
      return x> -6.084
    }
    return z<4.197
  }
  w.height=(x,z)=>x< -2.453&&z<2.26?.19*clamp(Math.ceil((-2.453-x)/.282),0,13):0
  w.light.span=16.8
  w.tune(mode=>{
    const warm=mode==='sunset'||mode==='day'
    w.paint({top:warm?'afa0ad':'44496c',bottom:'3b283e',sun:warm?'fff5d9':'ffdaab',power:warm?1.15:.27,direction:[-4,7,3],
      fog:'7e424e',fogNear:21.3,fogFar:40,actor:.73,exposure:1.07,bloom:.38,vignette:.64,focus:1.54,blur:1.37,tint:'fff8f5'})
  })
  b.base(.063,-.31,.421,12.964,.298,9.295,'211b2b')
  b.flat(.063,0,.421,12.964,9.295,repeat('6e5d61','concrete',4.2,2.7,.21))
  wallSide(w,'Bar: back wall','-z',[0,-4.04,12.83,.417,.478,4.555],.709).part(()=>{
    b.box(0,2.22,-4.04,12.83,4.56,.384,paint('373448','cloth'))
    b.at(5.263,0,-3.773,0,()=>{
      door(b,0,0,0,'84303f','STAFF',1.26)
      shiftSheet(b)
      b.rod([.759,0,-.014],[.759,3.128,-.014],.036,steel,7)
      b.rod([.759,3.128,-.014],[.254,3.128,-.014],.036,steel,7)
      b.box(.243,2.875,-.017,.497,.584,.122,'888392')
      b.label(.243,2.899,.049,.321,.112,'200 V','472735','f5d367')
    })
  })
  // An inward-looking theatre section. The return edge remains a
  // physical parapet with a steel cap when the near wall is lifted.
  b.box(6.51,.171,.035,.342,.341,9.89,'332638')
  b.box(6.51,.355,.035,.354,.041,9.9,steel)
  wallSide(w,'Club: lounge return','x',[6.457,.035,.525,9.961,.335,4.467],.529,.545).part(()=>b.at(6.51,0,.035,-half,()=>{
    b.box(0,2.13,0,9.9,4.27,.317,'30283a')
    b.face(0,2.03,.17,9.8,4.09,repeat('655362','mesh',33,24))
    for(let i=-4;i<=4;i+=2)b.box(i,2.14,.194,.061,4.38,.073,steel)
    b.box(0,.124,.21,9.76,.255,.086,dark)
    b.rod([-4.56,3.96,.263],[4.56,3.96,.263],.052,red)
    posters(b,3.25,2.243,.225,4,3,.598,9,.14)
  }))
  lowerFlight(w)
  counter(w)
  w.block(5.24,-3.369,1.66,.55)
  const keeper=w.actor(4,-.133,-2.938,0)
  const post=b.sight.register({label:'Club: drink station',boxes:[[-.133,-2.938,.83,.65,.5,2.204]],padding:.492})
  w.counterSections.push({actor:keeper,slot:post,owner:post})
  keeper.lift=.5;keeper.scale=1.065;keeper.contact.visible=false
  b.base(.01,0,-2.949,3.28,.5,.801,dark)
  w.hot('和店长说话',.055,-1.692,{kind:'talk',who:4,anchored:true,r:1.469,h:1.273,
    lines:['杯子里先放冰。慢一点，不用急着把整桶都倒进去。','今天的排练听上去不错。……可别到处说是我夸的。']})
  // Red welded cage with its round, cream clock.
  wallSide(w,'Club: clock truss','x',[5.679,-.012,4.62,.924,0,4.184,-1.327],.772,.536).part(()=>b.at(5.913,0,.04,-1.327,()=>{
    b.box(0,2.037,0,4.463,4.211,.262,'292536')
    b.face(0,2.067,.136,4.392,3.91,repeat('928793','mesh',16.79,27.24,.129,.06))
    for(let i=-2;i<=2;i++)b.box(i*.994,2.033,.16,.04,3.948,.03,dark)
    for(const i of [-1,1])b.rod([i*2.117,.05,.17],[i*2.117,4.048,.17],.055,red,6)
    const upper:V3[]=[[-2.14,.106,.25],[-1.92,1.569,.25],[-1.65,2.385,.25],[-1,3.367,.25],[-.066,3.84,.25],[1.081,4.05,.25],[2.147,3.811,.25]]
    const lower:V3[]=[[-1.694,.04,.306],[-1.42,.739,.306],[-.998,1.354,.306],[-.36,1.646,.306],[.49,1.918,.306],[1.361,2.165,.306],[2.16,2.28,.306]]
    b.line(upper,.058,red);b.line(lower,.053,red)
    for(let i=1;i<upper.length;i++){
      b.rod(upper[i],lower[i-1],.036,red);b.rod(upper[i-1],lower[i],.031,red)
    }
    clock(b,.383,2.977,.473,.737,'bc3543',true,16.031)
    b.box(-1.304,3.434,.389,1.346,.582,.051,'262634')
    b.label(-1.304,3.562,.421,1.217,.188,'開演中の撮影・録音は','ffda69','',.326)
    b.label(-1.304,3.317,.421,1.221,.17,'ご遠慮ください','ffda69','',.326)
    w.light.lamp(b.point(-.02,3.32,1.116),'ffd7a9',1.29,3.33)
  }))
  w.block(6.01,-.021,1.358,4.33)
  for(let i=0;i<3;i++){
    const x=i*.83-2.03
    b.foreground(x,.465,-1.137,.576,()=>{
      b.cyl(x,.455,-1.137,.034,.847,steel)
      b.cyl(x,.035,-1.137,.252,.05,dark)
      b.cyl(x,.874,-1.137,.281,.097,metal('753749'),16)
      b.ring(x,.28,-1.137,.193,.019,steel,[half,0,0])
    })
    w.block(x,-1.137,.45,.45)
  }
  b.foreground(3.51,.644,.58,1.898,()=>{
    b.at(3.51,0,.58,-.102,()=>{
      cafeTable(b,0,0,0,2.24,1.21)
      for(const i of [-1,1])for(const j of [-1,1])chair(b,i*.567,0,j*.797,(j===1?PI:0)+i*j*.21)
      bottle(b,.712,.82,-.066,'58a2ab','e3bc70',1.32)
      for(let i=0;i<3;i++)b.flat(-.38+i*.142,.822+i*.001,.072,.37,.52,sticker(i+3),.5-i*.262)
      b.box(.33,.89,.19,.33,.143,.212,'e2c4aa')
      b.label(.33,.895,.302,.31,.112,'TISSUE','944653')
      b.oval(.33,.994,.19,.287,.167,.042,'f6dfd9')
    })
  })
  w.block(3.51,.54,2.28,1.96)
  // Leave the one-person service lane clear between the ice chest and the table.
  w.friend(2,1.637,1.166,6,['这个月的预算，理论上可以撑到下周。','……如果把今天当成下周的话。'])
  bin(b,-3.185,-1.233,0);w.block(-3.185,-1.233,.749,.666)
  const gantry=w.moving(b=>b.noCast(()=>{
    truss(b,1.293,5.09,3.55,10.576,.271)
    duct(b,[-3.724,5.117,2.633],[6.389,5.117,2.633],.136)
    duct(b,[-2.886,4.24,-1.79],[6.22,4.24,-1.79],.208)
    for(let i=0;i<3;i++)b.wire([[-2.889,4.521,-.92],[.32,4.424,-1.24],[3.8,4.352,-1.62],[5.19,3.981,-1.378],[6.157,4.19,-1.45]],.016+i*.006,'171423')
    b.rod([-2.889,4.544,-1.7],[6.47,4.544,-1.7],.046,red)
  }))
  cutaway(w,gantry,()=>1-smoothstep(w.streetPitch,.221,.394))
  b.noCast(()=>{
    b.foreground(-1.161,.616,4.339,1.192,()=>{
      b.at(-1.161,0,4.339,-.013,()=>{
        cafeTable(b,0,0,0,1.669,.954)
        chair(b,.42,0,-.434,.074)
        bottle(b,-.61,.82,-.1,'6cb0d6','ffeda8',1.32)
        b.flat(-.17,.827,.24,.416,.581,sticker(11),-.75)
      })
    })
    flight(b,4.826,.015,4.47,1.812,1.08,.88,.236)
    flight(b,4.913,1.1,4.38,1.57,.54,.82,.142,3)
    for(const s of [-1,1]){
      b.section('Club: audience brace '+s,()=>{
        b.cyl(s*5.83,2.01,4.35,.083,4.62,red)
        b.cyl(s*5.63,2.01,4.35,.064,4.62,red)
        // Brace the header above the audience entrance. A diagonal to
        // the floor used to bar the only route to the stage.
        if(s<0)b.rod([-5.63,2.364,4.35],[-3.79,4.131,4.31],.048,red)
        else b.rod([6.24,2.41,4.14],[3.79,.037,4.31],.048,red)
      },.449)
    }
    // The chair projects only from the east half. The old single box
    // blocked a walker turning at the west edge of the aisle sign.
    w.block(-1.161,4.339,1.681,.971,.222)
    w.block(-.748,3.907,.606,.629,.214)
    // The narrow ticket desk leaves a continuous aisle between the
    // foot of the stairs and the actual break in the audience rail.
    b.flat(-2.568,.017,3.247,1.867,.626,b.art.label('↑ 観客席','fff5d3','713648',.238,3,39),half)
  })
  pendant(w,-1.938,2.72,-.83,'ffcc86',1.03,4.16)
  pendant(w,.92,2.68,-.948,'ffab69',.84,4.186)
  pendant(w,3.337,2.837,1.183,'ffca87',1.24,4.327)
  w.light.lamp([1.44,1.74,3.525],'857cff',2.75,4.41)
  w.light.lamp([-3.9,1.61,3.187],'fc595e',1.67,4.1)
  // Chalk stripes, locking rail, service boxes, dropped flyers and warm puddles of light.
  w.light.lamp([-.483,3.067,1.3],'fff0bf',4.84,4.66).aim(-.29,.2,.23,29)
  w.light.lamp([3.337,2.65,1.183],'ffbf67',2.934,3.593).aim(3.23,.27,.67,32)
  w.light.lamp([-4.962,4.321,.54],'92cef9',3.33,4.82).aim(-5.1,.309,.85,23)
  beam(w,[-.35,4.106,1.27],[-.617,-.2,.06],.083,1.68,'ffd698',.051)
  beam(w,[-5.42,4.071,-.49],[-5.82,.009,.22],.12,1.57,'abf8ff',.086)
  b.section('Club: fire bracket',()=>{
    b.box(-3.08,.728,-1.83,.534,.183,.096,dark)
    b.box(-3.028,2.141,-1.836,.056,4.22,.031,metal('5f4449'))
    for(let i=0;i<3;i++)b.label(-3.229,2.94-i*.22,-1.751,.23,.22,'消火器'[i],'ffffff','bc3143',.28)
  },.531)
  for(let s of [-1,1]){
    const p=s*5.54
    b.section('Club: cable loom '+s,()=>{
      b.cyl(p,1.796,4.281,.064,3.62,red)
      for(let j=0;j<7;j++){
        b.wire([[p*.953,3.33,3.822],[p*(.866-j*.011),3.06-j*.127,3.778],[p*.91,2.63-j*.102,3.731],[p*.985,2.936,3.724]],.016,dark)
      }
    },.523)
  }
  b.noCast(()=>{
    b.foreground(1.79,1,4.874,2.276,()=>b.at(1.79,0,4.874,.11,()=>{
      b.box(0,.603,0,3.746,1.206,.955,paint('362a3b','wood'),.061)
      b.box(0,1.221,0,3.86,.079,.984,metal('634957'),.023)
      for(let i=0;i<6;i++)bottle(b,i*.266-.92,1.276,-.063,'8c7661','e0a575',1.2+.133*(i%3))
      b.face(.273,1.597,.01,.437,.642,sticker(10),0,-.13)
      b.box(.273,1.597,-.026,.473,.682,.052,'915849',.017,[0,0,-.13])
    }))
    w.light.lamp([.732,1.892,4.892],'ff9236',3.15,2.287)
  })
  for(let i=0;i<61;i++)b.flat(-5+w.rng()*10,.002,w.rng()*4.51-1.14,.016+w.rng()*.088,.016,i%2?'4a3b48':'8b7777',w.rng())
  dust(w,[0,1.847,.41],[12.1,3.6,6.91],203,'ffdeb5',.646)
  w.door('上楼到街口',-5.137,-2.33,'steps',1.384)
  w.inspect('交班表',5.242,-2.569,['门后是值班和清点饮料的地方。','要去排练室，穿过观众席，从舞台右手边的门走。'])
  w.door('回到舞台',5.54,3.11,'stage',1.67)
  w.inspect('饮料券',-1.234,-.893,['先说「欢迎光临」，然后……递杯子。','一里在杯底贴了一张很小的「谢谢惠顾」。'],'第一张饮料券',1.075)
  w.inspect('选曲单',3.583,.77,['一张皱巴巴的选曲单，副歌旁画了个大大的太阳。','背面还有打工的排班。周六，四个人的名字排在一起。'],'打工排班表',1.76)
  w.inspect('冰柜',3.71,-2.428,['门上起了一层雾。有人用手指在上面写了「别再赊账了」。'],'冰柜上的留言',1.14)
  const h=w.spots.find(h=>h.who===4)!
  h.z=-1.21;h.x=.313;h.r=1.48;h.anchored=true

}

/** Parallel to the exterior stair in the building frame, and facing the
 * other way. The posters on the spindle are readable on the descent. */
function lowerFlight(w:World){
  const b=w.kit,tile=repeat('8a8088','pavement',2.13,1.082,.13)
  // A view across the lounge can look back through the first landing.
  // Keep the whole load-bearing section under anyone on either flight.
  const onFlight=()=>w.observer==='steps'||(w.observer==='bar'&&w.player.z<2.496&&w.player.x< -2.157)
  b.section('Club: upper landing',()=>{
    b.box(-6.952,1.22,1.154,1.67,2.435,2.309,'37303b')
    b.flat(-6.952,2.47,1.154,1.67,2.308,tile)
    b.box(-6.923,2.411,1.154,1.781,.101,2.303,'524250')
  },{padding:.57,releasePadding:.25,supporting:onFlight})
  // The second flight is enclosed on three sides. The exit leaf sits
  // inside a deep concrete return, finished in dark felt on the hall side.
  const core=paint('423340','concrete',.09),rim=metal('827779')
  b.section('Club: west stair cheek',()=>{
    b.box(-7.914,2.558,2.482,.34,5.46,5.284,core)
    b.box(-7.892,5.281,2.477,.419,.104,5.342,rim)
    b.box(-7.704,4.983,3.748,.069,.15,2.69,'201e2c')
    b.box(-7.803,3.846,-.053,.28,2.858,.34,rim)
  },.665)
  // Carry the stringer around the door and cap the reveal. This piece
  // belongs to the hall section. The surface lining above is on the street.
  b.section('Club: landing return',()=>{
    b.box(-6.97,5.145,-.123,1.804,.289,.46,core,.013)
    b.box(-6.978,5.283,-.125,1.893,.093,.504,rim,.012)
    b.box(-6.061,3.819,-.141,.166,2.802,.394,metal('62484a'),.018)
    b.box(-5.087,3.849,-.174,1.808,2.781,.32,repeat('493543','cloth',1.36,1.977,.15))
    b.box(-5.047,5.256,-.137,2.187,.127,.436,rim)
    b.box(-5.061,3.005,-.003,1.961,.091,.054,'765562')
    for(let i=0;i<3;i++){
      b.box(-5.637+i*.558,4.317,-.002,.467,.636,.061,'32222d')
      posters(b,-5.637+i*.558,4.325,.042,1,1,.423,2+i,.046)
    }
    b.wire([[-6.061,4.598,.088],[-5.969,4.812,.088],[-4.262,4.812,.062],[-4.081,4.482,.039]],.019,steel,11)
  },{padding:.69,releasePadding:.338,open:()=>(w.threshold('live')?.angle??0)>.023})
  b.section('Club: west stair lining',()=>{
    b.at(-7.71,0,3.617,half,()=>{
      b.face(0,2.871,.021,2.646,4.753,repeat('5c3947','cloth',1.83,2.87))
      posters(b,-.051,3.933,.037,4,3,.528,5,.192)
      b.box(0,3.118,.049,2.75,.087,.213,steel,.012)
    })
  },.665)
  // Concrete stringer below the single upper-flight partition. The
  // latter belongs to the shaft, never to a duplicate backstage wall.
  b.section('Club: return stringer',()=>{
    b.box(-4.281,1.213,-.124,3.831,2.426,.232,paint('4b4047','cloth'))
    b.box(-4.281,2.439,-.116,3.847,.074,.244,metal('785960'))
    b.box(-6.932,1.143,-.079,1.995,2.394,.243,'42313b')
  },.635)
  clubDoor(w,true)
  b.section('Club: lower flight',()=>{
    for(let j=0;j<13;j++){
      const x=-2.453-.282*(j+.5),h=.19*(j+1)
      b.box(x,h*.5-.01,1.162,.284,h,2.28,'5c515b')
      b.flat(x,h,1.161,2.283,.282,paint('92817e','steelTread',.168),-half)
      b.box(x+.137,h-.109,1.161,.02,.024,2.243,'393039')
    }
  },{padding:.542,releasePadding:.211,supporting:onFlight})
  for(let s of [.063,2.267]){
    // Finish the inner return at the first full tread, clear of the
    // handle and the opening leaf. The outer rail runs to the landing.
    const head=s<1?-5.994:-6.205
    const spacing=(-2.433-head)/5
    b.section('Club: stair rail '+s,()=>{
      b.rod([head,2.431,s],[-2.433,.072,s],.061,red)
      b.rod([head,3.582,s],[-2.433,1.221,s],.069,red)
      for(let i=0;i<6;i++){
        const x=head+i*spacing,y=2.456-i*.471
        b.box(x,y+.559,s,.076,1.176,.083,red,.009)
        if(i<5){
          b.rod([x,y,s],[x+spacing,y+.626,s],.017,red)
          b.rod([x,y+1.082,s],[x+spacing,y-.471,s],.017,red)
        }
      }
    },{padding:.454,releasePadding:.264})
  }
  b.section('Club: landing rail',()=>{
    b.rod([-7.847,3.582,2.267],[-6.205,3.582,2.267],.067,red)
    for(let x=-7.772;x< -6.155;x+=.386)b.cyl(x,3.027,2.267,.029,1.151,red,7)
  },.535)
  const inner=w.moving(b=>{
    b.section('Club: stair core and bills',()=>{
      b.box(-3.419,2,-2.059,1.357,4.319,3.787,'37313f')
      posters(b,-3.35,2.172,-.152,2,5,.624,3,.22)
    },{padding:.63,supporting:onFlight})
  })
  inner.name='Club: stair core and bills'
  // Keep the core on the lower depth plate for the entire stair pair.
  // Crossing the door changes local z through zero. Fading this wall
  // there would composite its posters over the street treads.
  cutaway(w,inner,()=>onFlight()?1:smoothstep(w.player.z,-.139,.672))
  b.section('Club: landing posters and exit',()=>{
    posters(b,-4.984,1.41,.015,3,2,.508,9,.16)
    b.at(-7.714,0,1.12,half,()=>posters(b,0,3.921,0,3,3,.558,11,.281))
    b.at(-7.703,0,1.103,half,()=>b.label(0,5.032,.046,1.211,.314,'出口 →','ecffdd','269e62',1.639))
  },.555)
  b.section('Club: west felt and bills',()=>{
    b.box(-6.446,1.581,3.718,.187,3.231,2.781,paint('282639','cloth'))
    b.at(-6.313,0,3.69,half,()=>posters(b,0,1.571,0,4,3,.583,8,.149))
  },.629)
  b.box(-4.926,-.103,4.876,2.698,.193,.443,'403846')
  b.flat(-4.916,.007,4.883,1.669,.438,metal('827677',.318))
  b.section('Club: stage arrow',()=>{
    b.label(-4.921,1.321,2.351,1.587,.372,'←  STAGE','f6e7bf','76303b',.473,0,0,'Impact')
    b.box(-4.921,1.321,2.318,1.678,.42,.059,metal('65515c'))
  },.542)
  b.at(-6.308,0,3.71,half,()=>{
    b.box(0,2.669,.147,2.17,.514,.121,metal('492b35'))
    b.label(0,2.666,.215,2.025,.419,'←   STAGE','fff3c9','833a42',.587,0,0,'Impact',48)
  })
  b.ao(-4.9,.006,2.116,5.376,1.834,.84,true)
  b.ao(-2.43,.005,1.142,1.268,3.51,.534,true)
  const light=w.light.lamp([-6.761,3.482,.846],'ffb65a',1.93,3.888)
  w.frames.push(dt=>{
    const v=w.view,p=w.player
    const near=smoothstep(-p.x,2.024,5.953)
    const climb=smoothstep(p.ground,.371,2.354)
    v.xMin=-6.913
    v.zMax=4.7
    v.target[0]=damp(v.target[0],.05+near*p.x*.574,4.438,dt)
    v.target[2]=damp(v.target[2],-.21+near*(p.z*.618+.193),4.17,dt)
    v.target[1]=damp(v.target[1],1.35+climb*.919,4.47,dt)
    v.yaw=damp(v.yaw,-11+64.433*near,4.38,dt)
    v.pitch=damp(v.pitch,24.5+8.528*near,4.168,dt)
    v.width=damp(v.width,14.21-3.781*near-1.32*climb,4.257,dt)
    light.dim(1.029+2.695*(w.threshold('live')?.angle??0))
  })
}
