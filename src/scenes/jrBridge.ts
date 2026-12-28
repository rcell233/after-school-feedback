import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {PI,half,smoothstep,rng} from '../engine/math'
import {lit,metal,paint,repeat} from '../engine/art'
import {cutaway} from '../engine/effects'
import {icGate,treads,stepValue,parapet,diagram,fareMachine,signBar} from './railworks'
import {track,localTrain,overheadLine} from './rail'
import {bridgeEnclosure} from '../city/ochanoPorts'
import {jr,jrPortals} from '../city/railWiring'
import {marks,highCanopy,stationBench,tactile} from './boarding'
import {lineTraffic,stationAmbience,posterBox} from './metropolis'
import {outdoor} from './outside'
import {timeline} from './seto'
import {foliage,tree} from './green'
import {floorGuide} from './platformFixtures'

const jade='31a370',orange='e76529',straw='e4bd37',iron=metal('46434e'),zinc=metal('959698')
const concrete=paint('b4b0aa','concrete')
const tube=lit('fffde2',1.417)
const bridges=[-4.231]
const drop=-jr.y,top=6.412,run=4.782,rest=1.166,turn=top+run+rest,last=turn+run
function gateY(x:number){
  return stepValue((x-top)/run,17,-drop/2)+stepValue((x-turn)/run,17,-drop/2)
}
function gateStairs(b:Kit,z:number){
  treads(b,top,0,z,17,run,-drop/2,2.761)
  treads(b,turn,-drop/2,z,17,run,-drop/2,2.761)
  b.box(top+run+.583,-drop/2-.174,z,rest,.348,2.76,concrete)
  b.flat(top+run+.581,-drop/2+.009,z,rest,2.621,repeat('cec6b3','paver',.974,1.611))
  for(let sign of [-1,1]){
    const v=z+1.329*sign
    // The player can walk right up to either rail. Keep each flight
    // and the level return independent of the stairs and far handrail.
    for(const [x,y,d,h] of [[top,0,run,-drop/2],[top+run,-drop/2,rest,0],[turn,-drop/2,run,-drop/2]]){
      b.section('Bridge stair rail '+x+'/'+v,()=>parapet(b,x,y,v,d,h),{padding:.615,releasePadding:.346})
    }
  }
  timeline(b,top-.321,.015,z+.983,half,7,true)
}
function exterior(w:World){
  const {x,z,ground}=w.player
  return bridgeEnclosure(x,z,ground)
}

/** The back of the ticket office faces the zebra crossing. Keep the
 * information case, tile plinth and downpipes within the parapet line.
 * Beyond the office, a steel spandrel spans the track cutting. */
function bridgeFront(b:Kit){
  const enamel=metal('f0e5d1',.219),dark=metal('475560'),teal=metal('268571')
  b.box(7.27,-.148,3.083,14.53,.411,.445,repeat('77747b','concrete',6.82,.45))
  b.box(7.27,.075,3.237,14.56,.145,.163,dark)
  b.box(3.365,.323,3.268,6.704,.372,.071,repeat('a4998c','paver',3.738,.541))
  b.box(3.37,.513,3.289,6.706,.044,.071,zinc)
  for(const x of [.191,6.462]){
    b.box(x,1.788,3.25,.214,3.561,.119,enamel)
    b.box(x,.351,3.272,.267,.63,.12,zinc)
  }
  // Wayfinding at walking height. The roof-mounted original is edge-on
  // from Meidai-dori, and remains visible from the bridge itself.
  b.at(3.285,2.524,3.286,0,()=>{
    b.box(0,0,0,5.631,1.08,.095,dark,.018)
    b.box(0,0,.055,5.544,1.007,.031,lit('fff9e4',-.536))
    b.label(-2.113,.033,.079,1.032,.689,'JR','138650','',.105,0,0,'Arial Black',51)
    b.label(.462,.146,.081,3.705,.563,'御茶ノ水駅','272634','',.126,0,0,'sans-serif',56)
    b.label(.472,-.263,.081,3.34,.198,'OCHANOMIZU  STATION','373340','',.115,0,0,'Arial',36)
    b.box(0,.572,.063,5.774,.061,.235,zinc)
    b.box(0,.521,.137,5.581,.029,.069,tube)
  })
  // The arrow leads round the actual corner to the bridge gate.
  b.box(1.701,1.32,3.274,2.443,.878,.102,teal,.015)
  b.label(.889,1.331,3.333,.589,.584,'←','fffada','',.32)
  b.label(1.973,1.451,3.333,1.461,.272,'御茶ノ水橋口','fffadf','',.32)
  b.label(1.969,1.172,3.333,1.426,.139,'Ticket Gates','fffadf','',.29)
  b.box(4.613,1.277,3.263,2.952,1.185,.073,dark)
  diagram(b,4.604,1.267,3.304,2.826,1.096,'24785d')
  // Clerestory over the cutting. The panes sit in the same posts that
  // carry the far corner and drain at the coping of the street wall.
  b.box(10.601,.714,3.135,7.811,1.247,.249,repeat('c8bdb1','mosaic',5.741,1.273))
  b.box(10.628,1.352,3.187,7.837,.112,.278,zinc)
  for(let i=0;i<=4;i++){
    const x=6.746+1.706*i
    b.box(x,1.897,3.149,.134,3.844,.237,dark)
    b.box(x,.317,3.218,.217,.418,.179,zinc)
    b.box(x,3.112,3.15,.224,.291,.284,teal)
    if(i===4)break
    const u=x+.853
    b.box(u,2.302,3.095,1.65,1.857,.098,repeat('698390','blinds',.611,1.929,.458,.092))
    b.box(u,2.843,3.172,1.623,.451,.042,metal('a9bcb8'))
    for(const y of [1.439,2.59,3.094])b.box(u,y,3.204,1.617,.068,.128,dark)
    b.box(u,2.268,3.193,.067,1.627,.091,zinc)
    b.box(u,1.848,3.168,1.631,.14,.063,jade)
    b.box(u,1.949,3.168,1.631,.037,.063,enamel)
  }
  for(const x of [6.223,13.749]){
    b.rod([x,.132,3.273],[x,3.71,3.273],.055,zinc,8)
    for(const y of [.716,2.616,3.577])b.box(x,y,3.253,.164,.069,.172,dark)
  }
}
function stationBox(w:World){
  // Episode 12, 14:54. The rim is folded metal, green monogram left of a
  // heavy black logotype. It sits on the older bridge-side building.
  const shell=w.moving(b=>{
    b.section('Bridge station: main roof',()=>{
      b.box(6.785,4.036,-2.116,13.631,.315,10.681,repeat('b2a7a3','concrete',7.821,5.342))
      b.box(6.792,4.197,-2.11,13.366,.243,10.442,repeat('aaa6a1','blinds',13.372,9.326))
      b.box(.067,3.636,-2.126,.281,1.501,10.707,repeat('e8dfce','stucco',.212,5.442))
      b.box(-.051,4.434,-2.126,.294,.119,10.727,zinc)
      for(const s of [-1,1]){
        b.box(6.798,3.776,-2.126+5.272*s,13.71,1.219,.154,repeat('e8dfce','stucco',7.913,.88))
        b.box(6.798,4.414,-2.126+5.272*s,13.822,.093,.262,zinc)
      }
      b.box(13.531,4.301,-2.126,.241,.341,10.667,zinc)
      // The weather skin lifts with the public roof. Keep the service
      // counter at elbow height so it never cuts away under a commuter.
      b.box(.118,2.389,-4.936,.251,3.138,5.103,repeat('d7cdbc','mosaic',.261,3.324))
      b.box(1.921,2.842,-4.936,3.616,1.074,5.147,metal('afa599'))
      b.at(-.035,0,-4.886,-half,()=>{
        b.box(0,1.749,0,4.745,1.443,.067,metal('455964'))
        for(const x of [-1.56,0,1.56]){
          b.box(x,1.743,.044,1.476,1.286,.071,repeat('7a9292','blinds',.332,1.867,.23,.134))
          b.box(x,1.964,.092,1.481,.061,.031,zinc)
        }
        b.box(0,1.051,.068,4.874,.14,.228,zinc)
        b.box(0,2.589,.036,4.813,.139,.139,jade)
      })
      b.at(.951,6.114,-1.619,-half,()=>{
        for(let x of [-2.939,-1.151,.963,2.852]){
          b.box(x,-1.318,-.156,.133,1.413,.211,iron)
          b.rod([x,.671,-.246],[x,-1.786,-1.719],.044,zinc,6)
        }
        b.box(0,0,0,7.781,2.431,.371,iron,.02)
        b.box(0,0,.197,7.657,2.312,.069,lit('f9f9ee',-.45))
        b.label(-2.798,.011,.245,1.471,.907,'JR','1c995a','',.168,0,0,'Arial Black',56)
        b.label(.767,.309,.247,5.209,1.087,'御茶ノ水駅','292a31','',.114,0,0,'sans-serif',80)
        b.label(.513,-.626,.247,5.936,.482,'OCHANOMIZU  STATION','33333c','',.086,0,0,'Arial',44)
        for(const x of [-3.078,.011,3.017]){
          b.line([[x,1.164,0],[x,1.351,.098],[x,1.337,.839]],.033,iron)
          b.box(x,1.317,.844,.577,.096,.19,iron)
          b.box(x,1.253,.848,.492,.032,.158,tube)
        }
      })
    },0.403)
  })
  cutaway(w,shell,()=>exterior(w))
}
function bridgeOffice(b:Kit){
  const teak=paint('956951','wood')
  const tile=repeat('c1b9ae','tile',3.617,1.98)
  // The staff wing is not an endless playable hallway. Its short end
  // and the information board terminate the accessible bridge deck.
  b.section('Bridge station: staff wing',()=>{
    b.box(3.233,1.946,-14.406,6.476,3.913,13.927,repeat('d8cebe','mosaic',3.77,2.68))
    b.box(3.245,3.945,-14.408,6.702,.152,14.018,concrete)
    b.box(3.245,4.101,-14.408,6.575,.175,13.96,repeat('89858b','blinds',8.16,13.36))
    for(const x of [.22,6.217])b.box(x,4.192,-14.397,.143,.221,13.951,zinc)
    for(let i=0;i<3;i++){
      const z=-11.227-i*3.19
      b.box(4.781,4.596,z,1.917,.843,1.837,zinc)
      b.box(4.781,5.01,z,1.73,.089,1.66,paint('52525f','mesh'))
      b.box(4.781,4.661,z+.919,1.664,.49,.024,repeat('5e6169','blinds',.569,.513))
    }
    b.at(-.018,0,-14.37,-half,()=>{
      b.box(0,.269,0,13.972,.543,.119,zinc)
      b.box(0,3.238,0,13.933,.172,.125,jade)
      for(const x of [-5.551,-2.851,-.151,2.549,5.249]){
        b.box(x,1.961,.041,2.354,1.61,.094,iron)
        for(const s of [-1,1])b.box(x+s*.571,1.948,.104,1.084,1.483,.047,repeat('849196','blinds',.478,.529,.44,.08))
        b.box(x,1.057,.064,2.434,.127,.22,concrete)
        b.box(x,2.821,.096,2.563,.099,.34,zinc)
      }
    })
    b.box(3.235,2.74,-7.419,6.423,.215,.104,jade)
    b.box(3.235,.182,-7.412,6.444,.375,.114,zinc)
    diagram(b,4.928,1.519,-7.368,2.325,1.443,orange)
    b.box(4.928,2.334,-7.338,2.491,.112,.193,iron)
    b.box(4.928,2.273,-7.278,2.213,.028,.061,tube)
    for(const x of [1.21,2.828])posterBox(b,x,1.449,-7.394,1.17,1.516,x<2?7:9)
  },.21)
  // Low ticket counter and work area visible after entering the hall.
  b.box(1.863,.045,-4.906,3.703,.089,5.011,repeat('928879','wood',2.113,3.84))
  b.box(.15,.497,-4.963,.316,.979,5.17,tile)
  b.box(1.864,.491,-2.596,3.745,.983,.375,tile)
  b.box(3.437,.489,-4.911,.518,.987,4.962,tile)
  b.box(3.438,1.013,-4.905,.663,.092,5.012,teak)
  b.box(1.858,1.013,-2.616,3.728,.092,.599,teak)
  b.box(3.707,.733,-4.959,.051,.12,4.943,jade)
  b.box(1.88,.733,-2.384,3.703,.119,.062,jade)
  for(const z of [-3.357,-5.351]){
    b.box(2.432,.397,z,.556,.631,.631,metal('495362'),.05)
    b.box(2.204,.859,z,.134,.467,.633,metal('4a656b'),.049)
    b.box(3.283,1.114,z,.24,.118,.439,iron)
    b.box(3.314,1.369,z,.086,.391,.572,metal('54565c'))
    b.box(3.266,1.378,z,.012,.294,.51,lit('b6daea',-.631))
    b.box(3.437,1.077,z+.59,.417,.037,.411,'f2e9d7')
  }
  for(const z of [-3.756,-5.536]){
    b.box(.676,.441,z,.779,.769,1.726,metal('73757a'))
    b.box(.677,.886,z,.772,.202,1.735,metal('b0b1ae'))
  }
}
export function ochagate(w:World){
  const b=w.kit
  w.entry={x:4.636,z:-1.296,dir:4}
  w.bounds=[-.002,last+.002,-7.218,2.803]
  w.restrict=(x,z)=>{
    if(x<.643)return Math.abs(z)<2.124
    if(x<3.834)return z> -2.313&&z<2.224
    if(x<=top)return true
    return bridges.some(v=>Math.abs(z-v)<1.122)
  }
  w.height=gateY
  w.camera([5.091,1.466,-1.716],12.533,28.751,1.904,{fov:25.713,followX:.992,followZ:.982,xMin:.359,xMax:16.527,zMin:-18.421,zMax:1.118})
  stationAmbience(w,[6.117,.719,-8.54],29.45,'ffe6c3')
  const stone=repeat('bdb4a5','paver',3.728,11.726)
  b.box(3.2,-.24,-9.162,6.433,.468,24.387,stone)
  b.box(3.242,-.536,-9.154,6.62,.163,24.422,iron)
  bridgeOffice(b)
  const south=w.moving(b=>{
    b.section('Bridge station: south wall',()=>{
      b.box(3.387,1.979,3.134,6.737,4.092,.254,repeat('e2d9c8','mosaic',4.276,3.481))
      b.box(3.167,2.337,2.991,6.227,.211,.072,jade)
      b.at(-.062,1.677,2.551,-half,()=>b.label(0,0,0,.676,.273,'JR','118960','fffdeb',.177))
      for(let i=0;i<3;i++)fareMachine(b,1.041+i*1.161,0,2.91,PI,jade,i,.238)
      bridgeFront(b)
    },0.244)
  })
  cutaway(w,south,()=>exterior(w))
  icGate(w,2.149,0,0,3,1.473,half,jade)
  timeline(b,.161,.008,.008,0,16)
  timeline(b,5.085,.008,-.334,half,13)
  timeline(b,5.406,.008,-4.271,0,3)
  // Read across the railway like every sign below, one on either side of
  // the tactile line and clear of the office: platforms left, street right.
  for(const [x,z,text] of [[4.387,-1.066,'出口 →'],[4.387,-4.271,'← 中央線']] as const)
    b.at(x,.035,z,PI,()=>b.flat(0,0,0,1.146,.402,b.art.label(text,'f6f4df','356050',.134,2.851,44)))
  for(const [i,z] of bridges.entries()){
    gateStairs(b,z)
    b.section('Gate to platforms '+i,()=>{
      b.at(6.301,2.671,z,-half,()=>signBar(b,0,0,0,3.415,'中央線 · 新宿方面','Chuo Line / Shinjuku',orange,'↓'))
      b.at(6.318,2.666,z,half,()=>signBar(b,0,0,0,3.426,'御茶ノ水橋口','Ochanomizu-bashi Exit','f1c955','↑'))
      b.box(6.309,3.589,z,.291,.124,3.633,zinc)
      b.box(6.304,3.492,z,.179,.054,1.994,tube)
    },0.322)
    w.light.lamp([5.162,3.072,z],'ffecd3',2.183,6.415)
    for(let j=0;j<3;j++){
      const x=j*3.786+7.853,h=gateY(x)
      b.section('Stair pendant '+i+' / '+j,()=>{
        b.box(x,h+3.156,z-1.469,.111,4.313,.124,iron)
        b.box(x,h+2.993,z-.077,.139,.115,2.787,zinc)
        b.box(x,h+2.905,z-.081,.118,.069,1.674,tube)
      },0.237)
    }
  }
  for(const [a,c] of [[-7.424,-5.603],[-2.864,3.173]]){
    b.section('Crossing fence '+a,()=>{
      parapet(b,6.32,0,a,c-a,0,-half,true)
      const post=a< -5?c:a
      b.box(6.508,1.841,post,.188,3.689,.198,iron)
      b.rod([6.504,3.313,post],[6.306,3.59,post],.067,zinc)
      b.box(6.511,.643,(a+c)/2,.156,1.346,c-a,repeat('989098','blinds',.17,(c-a)/.351))
    },0.25)
  }
  // Support the double-sided board at the street edge of the gate bank.
  // The inner aisle and tactile turn are visible behind the overhead beam
  // from the bridge entrance; no need to rotate the camera at the readers.
  const lintel=.726
  for(const z of [-2.427,2.437])b.box(lintel,1.818,z,.227,3.63,.123,zinc)
  b.section('Ticket gates: entrance board',()=>{
    b.box(lintel,3.617,0,.34,.173,4.981,iron)
    b.at(lintel-.082,2.732,0,-half,()=>signBar(b,0,0,0,4.254,'御茶ノ水橋口','Ochanomizu-bashi Gate','64c892','JR'))
    b.at(lintel+.082,2.732,0,half,()=>signBar(b,0,0,0,4.254,'出口　明大通り・御茶ノ水橋','Meidai-dori / Ochanomizu Bridge','f5c450','↑'))
  },{partition:true,padding:.128,delay:.127})
  stationBox(w)
  w.light.lamp([lintel+.237,2.782,-.116],'d5eeff',1.941,6.318)
  w.inspect('桥口导览',4.073,-6.183,['穿过绿色闸机，顺着橙线下楼。','出门去乐器街的话，刚过桥口就能看见背着琴盒的学生。'],'桥口改札',1.443)
}

function deckEnd(b:Kit,a:number,c:number){
  const len=c-a
  b.box((a+c)/2,-.815,0,len,1.155,4.126,repeat('8c837d','concrete',len/3.141,2.411))
  b.box((a+c)/2,-.121,0,len,.231,4.482,repeat('b5b0aa','paver',len/2.019,2.5,.225))
  const dots=tactile(b)
  for(let sign of [-1,1]){
    const z=sign*2.031
    b.box((a+c)/2,-.16,z,len,.264,.416,repeat('9e9996','concrete',len,.63))
    b.box((a+c)/2,-.067,z,len,.144,.437,repeat('dbd2bd','blinds',len*2.681,.266))
    b.box((a+c)/2,-.006,z+sign*.074,len,.023,.057,'d45d43')
    b.box((a+c)/2,-.004,z-sign*.197,len,.03,.045,'f9f4e1')
    for(let x=a+.176;x<c;x+=.35)b.flat(x,.013,z-sign*.468,.347,.336,dots)
    for(let x=a+.445;x<c;x+=1.669){
      b.box(x,-.756,z,.159,.938,.167,iron)
      b.box(x,-.335,z,.318,.14,.272,iron)
    }
    for(let j=0;j<3;j++)b.rod([a,-.453-.092*j,z],[c,-.453-.092*j,z],.035,iron,5)
  }
}
/** Finish the same cutting seen from street, platform and open train.
 * The northern ballast stops short of the Kanda embankment. A cable
 * walk and planted bank occupy the intervening strip at track level. */
function jrCutting(b:Kit){
  const r=rng(25846)
  const slate=repeat('867c73','sandstone',63.1,.86)
  const herb=repeat('839455','grass',49.73,4.82)
  b.box(-4.984,-1.995,6.567,140,.929,1.972,slate)
  b.box(-4.984,-1.514,6.236,140,.125,.756,metal('736a66'))
  b.box(-4.984,-1.972,-6.711,140,.874,2.146,slate)
  b.box(-4.984,-1.46,-6.673,140,.173,1.454,repeat('a39b8d','paver',92,1.461))
  b.box(-4.984,-2.62,-12.544,140,2.278,10.423,herb)
  b.box(-4.984,-1.562,-7.817,140,1.541,.492,slate)
  b.box(-4.984,-.758,-7.817,140,.172,.569,concrete)
  for(const z of [-5.947,-7.333])b.box(-4.984,-1.349,z,140,.186,.158,zinc)
  for(let j=-18;j<=16;j++){
    const x=3.76*j
    b.box(x,-.381,-7.618,.071,1.32,.074,iron)
    if(j<16)for(const y of [.231,-.316])b.rod([x,y,-7.618],[x+3.76,y,-7.618],.031,zinc,6)
    b.box(x,-1.311,-6.432,.84,.116,.679,metal('695f61'))
    b.box(x,-1.227,-6.432,.698,.068,.543,paint('424148','mesh',.166))
    if(x< -29.711)continue
    const z=-9.994-r()*1.239
    if(j%2)tree(b,x,-1.52,z-1.138,3.78+r()*2.114,9382+j,0,.85)
    for(let k=0;k<6;k++){
      const u=x+(k-2.5)*.634,v=z+.397+r()*1.332
      b.face(u,-.372,v,1.76,2.327+r()*.726,foliage(k%3,k%2?'91ba64':'bed77d',.048),-half+r()*.752)
    }
  }
}
export function jc03(w:World){
  const b=w.kit
  const id='jc03'
  w.entry={x:-9.672,z:.227,dir:0}
  w.bounds=[-12.562,17.072,-2.114,2.114]
  w.restrict=(x,z)=>x> -12.379||Math.abs(z)<1.039
  w.camera([-9.038,1.427,.561],11.441,30.943,183.346,{fov:26.318,followX:.972,followZ:.458,xMin:-12.251,xMax:16.942,zMin:-1.161,zMax:1.202})
  outdoor(w,{center:[-1.624,1.729,0],span:38.414,focus:1.358,falloff:1.121,blur:1.352,fog:[23.611,58.833],
    look:m=>({exposure:1.072,actor:.814,bloom:.239,power:m==='night'?.411:m==='sunset'?1.619:1.327})})
  // The track centres are surveyed in the street coordinate system and
  // remain fixed even when no service is due. The four virtual door cuts
  // are on the sill, so the coping extends a further 42 cm at an open door.
  deckEnd(b,-12.558,22.736)
  for(const sign of [-1,1]){
    const line=sign>0?4.34:3.664
    b.at(-7.4,0,0,0,()=>track(b,line*sign,jr.rail,132))
    for(let x of [-11.627,18.301,21.583])b.box(x,.478,sign*2.091,.077,.962,.081,zinc)
  }
  b.box(5.061,-.173,2.441,35.243,.324,.477,repeat('c6bdb1','concrete',24,.446))
  b.box(5.061,-.021,2.441,35.243,.048,.478,repeat('c1bdb7','blinds',72,.417))
  b.box(5.061,-.003,2.441,35.243,.031,.072,'fff4ce')
  for(let x=-9.624;x<10;x+=6.416){
    b.at(x,0,2.158,PI,()=>b.flat(0,.022,0,.441,.118,b.art.label('4','ffffff',orange,.24,2.1,22)))
  }
  b.box(-4.984,-1.773,0,140,.665,11.503,repeat('897d77','road',54.8,4.482))
  jrCutting(b)
  marks(w,id)
  highCanopy(w,id)
  lineTraffic(w,2)
  stationBench(w,14.535,.024,'846c5a',-1)
  for(const x of [-10.698,-3.194,3.194,9.61])
    b.at(x,0,-.247,PI,()=>floorGuide(b,0,.016,0,'御茶ノ水橋口 →','376353',2.364))
  parapet(b,17.368,.004,-2.145,4.29,0,-half,true)
  b.at(17.288,.709,.057,-half,()=>b.label(0,0,0,1.867,.341,'ホーム延伸工事','fdf9d3','d3663c',.237))
  b.section('Exit to bridge',()=>{
    // Both hangers sit on the returns of the first canopy bay.
    b.at(-12.404,2.581,0,half,()=>signBar(b,0,0,0,3.374,'御茶ノ水橋口','Ochanomizu-bashi Exit','fbc954','↑'))
  },0.348)
  overheadLine(b,jr.rail,jrPortals)
  {
    // The stone abutment physically separates tracks and the Meidai side.
    // Hide the parapet's upper skin as the camera follows the player below.
    const wall=w.moving(b=>{
      // Interrupt the coping under the bridge. The road surface is
      // 74 mm below the walk, including the entire zebra crossing.
      b.box(-5.284,1.478,7.176,146.7,8.273,.542,repeat('9d9690','brick',78.74,7.127))
      for(const [l,r] of [[-78.633,-51.314],[-29.686,68.066]])
        b.box((l+r)/2,5.699,7.16,r-l,.218,.691,zinc)
      for(let i=-8;i<=8;i++){
        const x=i*7.272
        b.box(x,1.733,6.796,.621,7.778,.571,repeat('817b7d','concrete',.674,2.993))
        b.box(x,3.117,6.431,.628,.191,.221,lit('fff6ce',-.88))
        if(i>=-3&&i<4)posterBox(b,x+3.628,1.843,6.883,4.624,1.927,i+8,PI)
      }
    })
    cutaway(w,wall,()=>Math.max(smoothstep(w.player.ground,2.874,5.232),1-smoothstep(Math.cos(w.streetYaw),.335,.744)))
  }
  // Yellow Sobu cars use the inner pair. Passing the river-side staircase
  // shows the same departure as a view from the street above.
  const local=localTrain(w,'f1c337',3,false,-1)
  w.frames.push((dt,t)=>{
    const d=((t+2.815)%22.386)*12.673-93.1
    local.position.set(d,jr.rail,-3.664)
    local.visible=d>-72&&d<112&&w.player.ground<5.533
  })
  const color=straw
  for(let x of [-6.415,0,6.415]){
    b.at(x,0,-1.102,PI,()=>{
      b.box(-.107,2.089,.227,.204,.273,.082,color)
      b.label(-.106,2.091,.273,.167,.175,'4','fff4d6','',.5)
    })
  }
  w.inspect('御茶之水的站名牌',8.928,.313,['楼梯尽头向左走就是御茶之水桥口。要找乐器店，出站后沿着大路往南。'],'神田川上的车站',1.257)
}
