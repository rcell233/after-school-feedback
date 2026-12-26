import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import type {ObjectPlan} from './blueprint'
import {metal,lit,paint,repeat,sticker} from '../engine/art'
import {half,PI,TAU,type V3} from '../engine/math'
import {ahead} from '../engine/packet'
import {patch} from '../scenes/textiles'
import {bicycle,vending} from '../scenes/sidewalk'
import {compact} from '../scenes/city'
import {pot} from '../scenes/green'
import {gardenTree} from './gardenTrees'

const pewter=metal('908f9a'),alloy=metal('c6c3bd',.719),dark=metal('474451',.235)
const rubber='2e2b39',ivory='f8eed8',cord='465357',blue=metal('448d9f',.389)
const enamel=metal('c7484a',.47)

function hose(b:Kit){
  b.box(0,.042,0,.516,.087,.435,paint('a79b8a','concrete'),.015)
  const tube=metal('447d67',.142)
  for(let s of [-1,1]){
    b.line([[-.204,.09,.152*s],[-.127,.438,.152*s],[.121,.438,.152*s],[.204,.09,.152*s]],.021,pewter)
    b.ring(0,.333,.129*s,.204,.028,blue,[0,0,0],18)
    b.disc(0,.333,.149*s,.081,.057,blue,11)
    for(let j=0;j<6;j++){
      const a=j*PI/3
      b.rod([0,.333,s*.128],[.203*Math.cos(a),.333+.203*Math.sin(a),s*.129],.019,blue,5)
    }
    b.box(0,.105,.157*s,.469,.033,.057,dark,.006)
  }
  for(let j=0;j<7;j++)b.ring(0,.333,(j-3)*.032,.173+j%2*.002,.019,tube,[0,0,0],18)
  b.rod([0,.333,.183],[0,.453,.183],.019,alloy)
  b.disc(0,.454,.226,.024,.094,dark,9)
  b.wire([[-.131,.407,.087],[-.226,.362,.115],[-.199,.177,.193],[-.119,.092,.14],[-.089,.176,.014],[-.26,.554,.011]],.018,tube,17)
  b.rod([-.259,.536,.011],[-.206,.673,.011],.025,dark,7)
  b.rod([-.223,.647,.021],[-.209,.728,.021],.033,alloy,9,.023)
  b.ao(0,0,0,.851,.679,.61)
}

/** Two drying rails in the narrow side garden. The uv weighting on the
 * terry towels fixes the tucked edge and leaves the hems to catch the wind. */
function clothesLine(b:Kit){
  for(const s of [-1,1]){
    const x=1.649*s
    b.box(x,.089,0,.411,.178,.631,paint('b5aea0','concrete'),.034)
    b.cyl(x,.985,0,.045,1.927,alloy,9)
    b.cyl(x,1.867,0,.057,.151,'7fa09d')
    b.box(x,1.824,0,.079,.073,.767,pewter)
    b.ao(x,.004,0,.789,1.003,.632)
    for(const f of [-1,1])b.ring(x,1.895,f*.283,.054,.019,pewter,[0,half,0],8)
    b.rod([x,.628,.024],[x,.217,.246],.024,pewter)
  }
  for(let f of [-1,1])b.rod([-1.839,1.889,f*.283],[1.839,1.889,f*.283],.026,alloy,8)
  for(let i=0;i<5;i++){
    const u=i*.612-1.322,h=1.061-(i%3)*.134,colour=['dfafbc','f6eee3','82b0cb','dbb579','eae3d4'][i]
    b.at(u,1.886,.282,0,()=>{
      for(const f of [-1,1]){
        const len=h*(f===1?1:.837)
        const point=(s:number,t:number):V3=>[(s-.5)*(.544+t*.031),.031-len*t-.021*Math.sin(s*PI),
          f*(.049+.021*t+.031*t*Math.cos(13*s))+.062*t*t]
        patch(b,11,5,point,{...repeat(colour,'cloth',.98,1.673),wind:.067})
        patch(b,11,1,(s,t)=>{
          const p=point(s,.884+t*.041)
          p[2]+=f*.006;return p
        },{c:i%2?'ad9f91':'ede4d3',wind:.057})
        b.box(f*.198,.047,0,.038,.145,.057,i%2?'5f9cb7':'dd8c88',.006,[0,0,.079*f])
      }
      b.rod([-.258,.021,0],[.252,.021,0],.048,colour,7)
    })
  }
  for(let i=0;i<4;i++){
    const x=-1.266+i*.802
    b.wire([[x-.033,1.818,-.283],[x-.04,1.919,-.257],[x,1.934,-.283],[x+.018,1.83,-.286],[x,1.776,-.282]],.011,pewter,8)
    b.line([[x,1.77,-.282],[x-.292,1.66,-.282],[x+.287,1.66,-.282],[x,1.77,-.282]],.015,dark,5)
    if(i===2)continue
    const dye=i===0?'f5cfdf':i===1?'4e647d':'f1e6d6'
    patch(b,7,7,(s,t)=>[x+(s-.5)*(.468-.048*t),1.741-.682*t-.041*Math.abs(.5-s),-.282+.027*Math.sin(s*17+t*4)],{...paint(dye,'cloth'),wind:.081})
    for(let s of [-1,1])b.face(x+s*.247,1.582,-.272,.172,.183,{...paint(dye,'cloth'),wind:.021},.04,s*.436)
  }
  b.ao(0,.003,0,4.17,1.171,.282,true)
}
/** One towel over the folding rails of a narrow service-yard airer.
 * Fits a 79 cm space without flattening three metres of laundry. */
function airer(b:Kit){
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      b.rod([s*.403,.023,j*.296],[s*.403,1.199,-j*.182],.022,alloy,6)
      b.cyl(s*.403,.024,j*.297,.034,.049,rubber,7)
    }
    b.disc(s*.403,.723,0,.047,.059,'4e7786',7)
    b.rod([-.438,1.193,s*.185],[.438,1.193,s*.185],.027,alloy,6)
    b.rod([-.409,.248,s*.206],[.409,.248,s*.206],.023,pewter,6)
    const z=s*.181
    for(const a of [-1,1]){
      patch(b,9,4,(u,v)=>[(u-.5)*.672,1.218-v*(a<0?.694:.812)-.032*Math.sin(u*PI),z+a*(.036+.039*v)+.016*Math.sin(17*u)*v],{...paint(s>0?'cee6ef':'efbdbe','cloth'),wind:.038})
      b.box(a*.261,1.216,z,.041,.125,.071,'477f9d')
    }
    b.rod([-.337,1.199,z],[.337,1.199,z],.042,s>0?'c7e2eb':'ffc9c2',7)
  }
  b.ao(0,.003,0,1.24,.978,.518,true)
}
function tires(b:Kit){
  for(let j=0;j<4;j++){
    const x=.018*Math.sin(j*2),z=.021*Math.cos(j),h=.041+j*.078
    b.ring(x,h,z,.283,.041,j%2?'433d47':'322d38',[half,0,0],23)
    b.ring(x,h+.029,z,.273,.008,'62545b',[half,0,0],23)
    if(j%2===0)b.box(-.266,h,.103,.093,.093,.085,'e7dac4',0,[0,-.313,.02])
  }
  b.at(0,.329,0,0,()=>{
    b.box(0,.036,.062,.332,.069,.212,metal('ba4c46'),.019)
    b.box(0,.091,.062,.344,.021,.216,enamel)
    for(let s of [-1,1])b.box(s*.118,.081,.172,.028,.062,.016,alloy)
    b.line([[-.067,.091,.062],[-.064,.149,.062],[.064,.149,.062],[.067,.091,.062]],.009,rubber)
  })
  b.ao(0,.002,0,.921,.926,.823)
}
function footPump(b:Kit){
  const chrome=metal('bcbac0',.734)
  b.box(0,.037,0,.561,.074,.412,dark,.027)
  b.box(0,.099,0,.476,.043,.327,'8b7867')
  b.cyl(0,.422,0,.072,.641,enamel,11)
  b.cyl(0,.746,0,.077,.046,chrome,12)
  b.cyl(0,.856,0,.026,.229,alloy,8)
  b.rod([-.221,.981,0],[.221,.981,0],.033,rubber,9)
  b.wire([[0,.156,.054],[.197,.218,.124],[.203,.519,-.022],[.194,.956,-.026],[.142,1.014,.011],[.156,.871,.059],[.191,.268,.146]],.014,cord,16,5)
  b.rod([.193,.273,.144],[.159,.129,.179],.021,chrome,7)
  b.disc(0,.721,.101,.119,.089,dark,14)
  b.disc(0,.721,.15,.102,.017,ivory,14)
  for(let i=0;i<9;i++){
    const a=(i-4)*.48
    b.box(Math.sin(a)*.077,.721+Math.cos(a)*.077,.161,.011,.026,.009,'664443',0,[0,0,-a])
  }
  b.rod([0,.721,.164],[.037,.779,.164],.008,enamel,4)
  b.box(0,.446,.068,.182,.349,.012,'eeeddf')
  for(let i=0;i<3;i++)b.label(0,.549-i*.101,.076,.136,.107,'空気入'[i],'b1433d','',.082,0,0,'Yu Gothic',31)
  b.ao(0,.003,0,.806,.636,.724)
}

/** A vintage twin-lens camera on a street tripod at the corner studio. */
function portrait(b:Kit){
  const wood=paint('af764d','wood')
  for(let i=0;i<3;i++)b.at(0,0,0,i*TAU/3,()=>{
    b.rod([0,.012,.228],[0,.484,.137],.021,dark)
    b.rod([0,.411,.153],[0,.934,.059],.031,wood,0)
    b.rod([0,.447,.153],[0,.474,.144],.036,alloy,0)
    b.rod([0,.359,.168],[0,.422,0],.012,dark,6)
  })
  b.cyl(0,.949,0,.103,.052,pewter)
  b.box(0,1.206,0,.313,.473,.273,dark,.026)
  b.box(0,1.423,0,.301,.041,.286,alloy)
  b.box(0,1.478,-.027,.236,.081,.18,dark,.011)
  b.disc(-.109,1.395,.148,.023,.023,ivory)
  for(let i=0;i<2;i++){
    const h=1.103+i*.181
    b.disc(0,h,.154,.086,.117,'292434',12)
    b.disc(0,h,.209,.089,.028,pewter,16)
    b.disc(0,h,.226,.072,.022,'172139',16)
    b.oval(.02,h+.019,.235,.059,.043,.018,lit('79adc9',.294),6)
  }
  b.rod([.133,1.267,.022],[.193,1.267,.022],.044,alloy)
  b.wire([[-.148,1.321,0],[-.224,1.019,.047],[.109,.742,-.043],[.238,.92,-.049],[.148,1.328,.011]],.012,wood,11,4)
  b.box(0,.597,.161,.392,.267,.038,'cfb390',.009)
  b.label(0,.644,.182,.363,.137,'証明写真','503c36','faeacf',.218,0,0,'serif')
  b.label(0,.528,.182,.359,.074,'3 枚   ￥700','503c36','faeacf',.177)
  b.ao(0,.004,0,.664,.633,.659)
}

function capsule(b:Kit){
  b.box(0,.064,0,.447,.127,.37,dark,.018)
  b.box(0,.442,0,.403,.682,.354,enamel,.033)
  b.box(0,.844,-.136,.411,.636,.057,ivory)
  for(let s of [-1,1]){
    b.box(s*.194,.898,.043,.039,.521,.271,metal('b3414e'))
    b.box(s*.197,.91,.016,.034,.321,.221,'f7d289')
  }
  b.box(0,1.154,0,.449,.097,.395,enamel,.026)
  b.box(0,.797,.166,.405,.103,.046,ivory)
  b.face(0,.069+.912,-.1,.351,.351,sticker(9))
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const x=(i-1.5)*.088+(j%2-.5)*.021,y=.863+j*.08
    b.oval(x,y,.118,.092,.094,.089,['edc769','6bb5c6','d57c94','b3c877','eacbb2'][(i+3*j)%5],7)
    b.cyl(x,y,.118,.046,.011,ivory,9)
  }
  b.label(0,.795,.194,.351,.086,'1 回   ¥100','c43144','fff4da',.216)
  b.disc(-.062,.606,.192,.124,.027,alloy,16)
  b.disc(-.062,.606,.221,.092,.065,ivory,15)
  b.box(-.062,.606,.247,.031,.151,.033,enamel,.006,[0,0,.49])
  b.box(.117,.619,.18,.058,.133,.027,dark,.007)
  b.box(.117,.612,.207,.011,.074,.009,'161628')
  b.box(0,.279,.179,.256,.162,.027,rubber,.034)
  b.box(0,.313,.196,.241,.094,.019,alloy,.014)
  b.ao(0,.002,0,.632,.63,.624)
}

function restingPlace(b:Kit,p:ObjectPlan,wide:number,deep:number){
  const {size,yaw,x,z}=p
  // Invert the rotated footprint in both axes. Near a quarter turn the
  // longer world dimension is Z, independent of which way the seat faces.
  const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw)),det=c*c-s*s
  const localW=Math.abs(det)>.184?(wide*c-deep*s)/det:Math.max(wide,deep)*.87
  const localD=Math.abs(det)>.184?(deep*c-wide*s)/det:Math.min(wide,deep)*.53
  const width=Math.max(.621,localW-.032)/size
  const depth=Math.max(.342,Math.min(.776,localD-.023))/size
  const style=metal(x>30?'536c7c':x< -25?'655659':'416d61',.406)
  const teak=paint(z>31?'ad704c':x>30?'ba8b63':'c68a54','wood',.191)
  b.at(0,0,.046*depth,0,()=>{
    for(const s of [-1,1]){
      const x=width*.389*s
      b.wire([[x,.051,.214],[x,.349,.174],[x,.403,.036],[x,.366,-.128],[x,.053,-.199]],.032,style,10,6)
      b.rod([x,.376,-.237],[x,.376,.209],.032,style,6)
      b.rod([x,.227,-.199],[x,.904,-.311],.029,style,6)
      b.wire([[x,.421,-.218],[x,.661,-.183],[x,.662,.089],[x,.588,.185],[x,.427,.186]],.023,style,11,5)
      for(const j of [-1,1]){
          b.box(x,.037,j*.209,.123,.054,.101,style)
          b.box(x,.004,j*.209,.119,.016,.097,rubber)
        }
    }
    // End profiles round only the long seat and back edges. End caps share
    // their section, avoiding a separate high-density bevel at each bolt.
    for(let i=0;i<7;i++){
      const seat=i<4
      const y=seat?.427:.594+(i-4)*.135,z=seat?.173-i*.12:-.206-(i-4)*.026
      const h=seat?.031:.057,d=seat?.055:.024
      b.at(0,y,z,seat?0:[-.166,0,0],()=>{
        b.shape(0,0,0,[[-d,-h],[d,-h],[d,h-.009],[d-.009,h],[-d+.009,h],[-d,h-.009]],width,teak,0,[0,half,0])
        for(const s of [-1,1]){
          if(seat)b.cyl(s*width*.389,h,0,.013,.011,pewter,6)
          else b.disc(s*width*.389,0,d,.013,.011,style,6)
        }
      })
    }
    b.ao(0,.003,0,width*1.342,1.133,.677,true)
  },[1,1,depth/.638])
}

/** A rear panel is always built, including when a machine backs onto
 * a counter. The main vendor supplies the live display and its lighting. */
function cooler(w:World,b:Kit,p:ObjectPlan){
  const code=Math.abs(Math.round(p.x*21+p.z*23))
  const model=code%5
  const coat=['873d43','354e63','526759','8e4938','536480'][model]
  vending(w,0,0,0,0,coat,40+code,p.text??['SODA','BREEZE','お 茶','Coffee','ラムネ'][model])
  if(ahead())return
  b.at(0,0,-.415,PI,()=>{
    const body=metal('908f8e',.271),hinge=metal('635e63',.387),vent=metal('3b3e49',.287)
    b.box(0,1.277,.006,1.654,2.254,.037,body,.011)
    b.box(0,1.594,.043,1.489,1.397,.036,metal('a5a4a0',.171),.011)
    b.box(0,.552,.048,1.498,.604,.052,vent,.016)
    for(let i=0;i<11;i++){
      b.box(0,.311+i*.047,.08,1.423,.021,.044,metal(i%3?'7e8083':'777a7b',.346),0,[.179,0,0])
    }
    for(const side of [-1,1]){
      b.box(side*.792,1.285,.049,.058,2.134,.033,hinge)
      b.box(side*.668,1.579,.065,.039,1.323,.018,metal('b3b0ab',.243))
      b.box(side*.776,.17,.043,.14,.117,.061,hinge)
      b.box(side*.539,.131,.064,.103,.097,.038,alloy)
      for(let i=0;i<5;i++)b.disc(side*.786,.392+i*.444,.073,.022,.015,'c5c8c7',6)
      for(let i=0;i<4;i++)b.box(side*.365,2.039+i*.053,.069,.474,.024,.013,vent)
    }
    b.box(-.291,1.493,.064,.562,.587,.01,paint('c4c4b9','steel',.137))
    b.box(-.287,1.672,.073,.484,.092,.012,'d4a659')
    b.label(-.291,1.668,.084,.43,.076,'取扱注意','483c39','',.079)
    b.label(-.291,1.523,.084,.418,.082,'自動販売機','524d4e','',.052)
    for(let i=0;i<4;i++)b.box(-.319,1.426-i*.044,.078,.376-i%3*.057,.018,.011,'888684')
    b.box(.344,.989,.074,.343,.104,.063,metal('656269',.527))
    b.disc(.421,1.001,.119,.028,.031,hinge,7)
    b.wire([[.443,.956,.098],[.568,.897,.135],[.652,.387,.111],[.626,.219,.109],[.528,.094,.153],[.393,.032,.197]],.022,rubber,14,6)
    b.cyl(.386,.041,.188,.053,.077,hinge,7)
  })
  b.box(0,2.457,-.019,1.693,.034,.779,metal('8c9091',.281),.009)
  for(const s of [-1,1]){
    b.box(s*.534,2.474,-.016,.068,.019,.621,metal('bbbfbc',.429))
    b.box(s*.862,1.212,.297,.049,2.061,.049,metal('bbb8af',.446))
    b.box(s*.761,2.359,.454,.087,.143,.059,alloy,.008)
  }
  b.box(0,2.346,.478,1.496,.033,.103,metal('9fa7a3',.411))
  b.box(.58,1.047,.449,.258,.027,.046,metal('d7a864',.327))
}

export function domestic(w:World,b:Kit,p:ObjectPlan,wide:number,deep:number){
  if(p.style==='drink'){
    b.at(0,0,0,0,()=>cooler(w,b,p),[.663,.757,.618])
    return
  }
  if(ahead())return
  const {x,z,size}=p
  const seed=Math.round(x*37+z*511)
  switch(p.style){
    case 'hose':b.at(0,0,0,0,()=>hose(b),[.892,.977,.921]);return
    case 'laundry':if(Math.max(wide,deep)<1.43)airer(b);else clothesLine(b);return
    case 'photo':b.at(0,0,0,0,()=>portrait(b),[.79,.953,.79]);return
    case 'tires':tires(b);return
    case 'air':footPump(b);return
    case 'coin':b.at(0,0,0,0,()=>capsule(b),[.884,1,.877]);return
    case 'bike':b.at(0,0,0,0,()=>bicycle(b,0,0,0,0,p.text,x!==-45.398),[.788,.896,.731]);return
    case 'car':b.at(0,0,0,0,()=>compact(b,0,0,half,p.text,x<0?'05–29':'43–17'),[1.056,1,x<0?.831:.918]);return
    case 'bench':restingPlace(b,p,wide,deep);return
    case 'pot':pot(b,0,0,0,.933,'c98757',4);return
    case 'tree':{
      const kind=z>31?'pine':seed%3===0?'camphor':seed%5===0?'maple':'zelkova'
      const height=z>31?4.981:z>5?5.549:5.184
      const space:[number,number,number,number]=[-3.36,3.36,-3.36,3.36]
      let close=false
      for(const {bounds:[l,r,n,s]}of w.city!.plan.lots){
        const d=[x-r,l-x,z-s,n-z]
        const gap=Math.max(...d)
        if(gap<0||gap>size*3.35)continue
        const axis=d.indexOf(gap),budget=Math.max(.29,(gap-.211)/size)
        if(Math.abs(space[axis])>budget){
          space[axis]=axis%2?budget:-budget
          close=true
        }
      }
      const root=.486*Math.min(wide,deep)/size
      b.at(0,0,0,close?-p.yaw:0,()=>gardenTree(b,0,.001,0,height,seed,kind,root,.964,1.826/size,close?space:undefined))
      return
    }
  }
}
