import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,damp,smoothstep,type V2} from '../engine/math'
import {type Sign} from '../world/network'
import {icGate,treads,stepValue,signBar,diagram,fareMachine,deck} from './railworks'
import {deckSurface,marks} from './boarding'
import {track} from './rail'
import {timeline} from './seto'
import {steel,dark,silver,posterBox,stationAmbience} from './metropolis'
import {floorGuide,stationHallFloor,metroGates} from './platformFixtures'
import {passer} from './extras'

const red='c83242',jade='42a9aa',ink='2a2836',ivory='fff9e3',honey='f5c554'
const tube=lit('fffce9',1.352),white=metal('e2dccc',.239)
const xGate=-5.638,gateZ=5.768,gateLength=1.731
const stairTop=-15.982,stairZ=9.472
const run=3.809,rise=2.314,landing=1.448,flight2=run+landing
const foot=stairTop+flight2+run
const wall=(w:number,h:number)=>repeat('e2d4be','paver',w*.879,h*.887,.204)
function trackArches(b:Kit){
  for(let i=-6;i<=6;i++){
    const x=i*4.441+.213
    b.box(x,.923,-6.5,.518,4.837,.551,repeat('66646e','concrete',.56,2.611))
    b.box(x,.513,-6.499,.549,.17,.569,paint('827a7c','concrete'))
    b.box(x,2.375,-6.484,.594,.358,.643,steel)
    b.shape(x,2.471,-6.503,[[-1.161,.619],[-.621,.367],[-.274,0],[.274,0],[.621,.367],[1.161,.619]],.694,repeat('575867','concrete',1,.6))
    b.box(x,3.377,-6.5,4.445,.671,.716,repeat('575361','concrete',2,.76))
    b.box(x,1.139,-6.218,.446,.337,.023,red)
    b.box(x,1.714,-6.207,.242,.541,.036,lit('dfdeca',.256))
    b.label(x,1.749,-6.182,.223,.213,'M',red)
    b.label(x,1.551,-6.182,.188,.152,'03',ink)
    if(i%2){
      b.box(x+2.201,3.125,-6.125,2.811,.09,.133,lit('bfcaff',.777))
      b.rod([x,.263,-6.106],[x+4.441,.263,-6.106],.061,dark)
    }
  }
}

/** Tile returns at the ends of the paid area. All exits lead somewhere.
 * Expose the narrow edge of a continuous station box below the cut. */
function retaining(b:Kit){
  const slab=repeat('525161','concrete',4.92,3.48)
  const vent=repeat('464551','blinds',1.8,.56)
  for(const [x,z,w,d] of [[-12.67,5.37,6.86,5.38],[9.24,7.13,22.08,8.96],
    [-18.6,4.15,12.11,7.03],[-4,15.11,24.88,7.26],[-16.98,9.55,19.93,3.879]]){
    b.box(x,-.742,z,w,1.237,d,repeat('75707a','paver',w*.6,d*.6,.11))
    b.box(x,-.114,z,w,.091,d,slab)
    for(let i=0;i<Math.floor(w/2.7);i++){
      const u=x-w/2+1.376+i*2.73
      b.box(u,-.055,z,2.648,.039,d-.13,repeat('817a7b','concrete',1.49,d*.52))
      b.box(u,-.026,z-d*.5+.602,2.135,.025,.628,vent)
      b.box(u,-.011,z-d*.5+.981,2.543,.054,.061,steel)
    }
  }
  // Painted fire breaks, inspection grilles and the channel carrying the
  // red signal cable continue around the return without another sidewalk.
  for(const [x,z,length] of [[-10.86,2.631,3.339],[8.82,2.655,21.156]]){
    b.box(x,.324,z,length,.721,.194,wall(length,.729))
    b.box(x,.712,z,length,.066,.262,white)
    b.box(x,.525,z-.098,length,.091,.041,red)
    for(let i=0;i<length-.8;i+=1.712){
      b.box(x-length/2+i+.644,.247,z-.123,1.108,.307,.031,vent)
      b.box(x-length/2+i+.644,.247,z+.106,1.108,.307,.031,vent)
    }
  }
  for(const x of [-12.46,11.59]){
    b.box(x,.594,.179,.167,1.194,4.931,wall(.16,1.2))
    b.box(x,1.183,.179,.194,.088,4.931,white)
    b.box(x,.991,.179,.18,.134,4.932,red)
  }
}

export function m03(w:World){
  const s=-1,id='m03',b=w.kit
  w.entry={x:-6.851,z:.91,dir:0}
  w.bounds=[-12.202,10.99,-2.119,2.119]
  w.camera([-6.851,1.26,0],15.14,33,0)
  stationAmbience(w,[-3.717,.08,-1.928],42.667,'ffebd3')
    b.at(3.432,0,0,0,()=>deckSurface(b,31.88,'ded7c8',s))
    b.flat(3.413,.008,-s*.294,31.822,3.387,repeat('e8dece','paver',22.882,2.419,.194))
    track(b,s*4.34,-1.026,67.363)
    b.box(0,-1.543,s*3.983,68.138,.306,6.067,repeat('655d5c','road',26,1.886))
    b.box(0,-1.579,-6.5,55.872,.377,5.951,paint('464451','road'))
    retaining(b)
    marks(w,id)
    for(let x of [-8.926,-2.298]){
      b.section('Subway stair pillar '+x,()=>{
        b.box(x,1.832,-s*2.526,.408,3.661,.398,wall(.415,3.7))
        b.box(x,1.531,-s*2.527,.432,.481,.423,red)
      },{padding:0.532})
      b.box(x,.156,-s*2.52,.452,.33,.465,steel)
    }
    // Meet the central ticket reader on the far side of the platform edge.
    // Keep the arrow beside the tactile line, so neither masks the other.
    timeline(b,xGate-19*.328,.023,0,0,19)
    timeline(b,xGate+.328,.023,0,0,50)
    timeline(b,xGate,.023,0,0,1,true)
    timeline(b,xGate,.023,.328,-half,7)
    floorGuide(b,xGate+1.401,.026,1.55,'↓ 梅里口','177979',1.783)
    metroGates(w,-1)
    // Looking from the track side, this is a 68 m continuous tunnel
    // wall with a solid back. Section it with its ribs and signage. The
    // foundation, cable duct and train remain visible along the full line.
    b.box(0,-2.814,-7.214,68,6.142,.27,repeat('524a50','concrete',14,2.6))
    b.box(0,.276,-7.213,68,.062,.328,steel)
    b.box(0,-.068,-7.363,68,.112,.074,red)
    const back=b.sight.register({label:'M03 tunnel lining',boxes:[],permanent:true,
      open:()=>!w.endPhoto&&Math.cos(w.streetYaw)<-.084})
    b.sight.part(back,'shell',()=>{
      b.box(0,3.211,-7.214,68,5.808,.27,repeat('524a50','concrete',14,2.4))
      trackArches(b)
      for(const x of [-10.1,0,10.1])
        signBar(b,x,1.917,-6.926,4.184,'新高円寺　M 03','Shin-koenji',red,'')
    })
  for(let i=-2;i<=2;i++){
    const x=5.239*i
    w.light.lamp([x,2.831,-1.581],i%2?'fdedd7':'e6f3fe',2.358,5.867)
    w.light.lamp([x+.767,2.69,1.522],i%2?'f7e9d4':'f0e9e4',1.491,4.762)
  }
  passer(w,13,[[10.657,1.197,1.91,6],[3.767,1.044,1.147,5],[-5.391,.943,1.96,4],[-11.17,1.201,1.07,2],[1.041,.867]],1.058,.954)
  w.actor(11,7.774,-1.234,4,.986)
  w.inspect('梅里口',-8.926,1.916,['从这里出闸，上楼就是青梅街道。','早上背着吉他去学校，最怕书包在闸门口卡住。'],'红色的月台',1.266)
}

function ticketStair(w:World,b:Kit,z:number){
  const left=stairTop,h=rise
  treads(b,left,2*h,z,13,run,-h,2.658,false)
  deck(b,left+run+landing/2,h,z,landing,2.655)
  treads(b,left+flight2,h,z,13,run,-h,2.653,false)
  const flights=[[left,2*h,run,-h],[left+run,h,landing,0],[left+flight2,h,run,-h]]
  // The tile return ends under the street parapet, below the station name.
  const cap=2*h+1.288
  // Each stringer belongs to its flight. The adjacent arcade is real
  // floor, with a station-colour dado on the cheek of the stair.
  for(const [x,y,d,dy] of flights){
    const a=Math.atan2(dy,d)
    b.box(x+d/2,y+dy/2-.243,z,Math.hypot(d,dy)+.048,.209,2.408,wall(d,.236),0,[0,0,a])
  }
  const rails=(b:Kit,s:Sign)=>{
    for(const [x,y,d,dy] of flights){
      const alpha=Math.atan2(dy,d),v=z+s*1.284
      b.box(x+d/2,y+dy/2-.139,v,Math.hypot(d,dy)+.046,.228,.114,white,0,[0,0,alpha])
      b.box(x+d/2,y+dy/2-.25,v,Math.hypot(d,dy)+.048,.063,.121,red,0,[0,0,alpha])
      b.rod([x,y+.798,v],[x+d,y+dy+.798,v],.032,metal('e4ba87'),7)
      b.rod([x,y+1.037,v],[x+d,y+dy+1.037,v],.039,silver,8)
      if(s<0&&x!==left){
        b.box(x+d/2,y+dy/2+1.974,v-.028,Math.hypot(d,dy)+.026,.297,.064,'ab8e83',0,[0,0,alpha])
        b.box(x+d/2,y+dy/2+1.794,v-.028,Math.hypot(d,dy)+.028,.046,.078,red,0,[0,0,alpha])
      }
      for(let j=0;j<d;j++){
        const t=j/d
        if(s>0)b.cyl(x+j,y+dy*t+.478,v,.035,1.134,steel,8)
        else b.rod([x+j,y+t*dy+1.013,v],[x+j,y+t*dy+.947,v-.127],.028,steel,7)
      }
    }
  }
  b.section('M03 · tiled slope and posters',()=>{
    b.shape(left,0,z-1.439,[[0,-.328],[9.239,-.328],[9.239,3.578],[flight2,cap],[0,cap]],.245,wall(8.916,cap))
    rails(b,-1)
    for(let i=0;i<4;i++){
      const x=-14.912+i*1.679,y=Math.min(cap-.831,5.528-i*.801)
      posterBox(b,x,y,z-1.269,1.026,1.221,5+i)
      w.light.lamp([x,y+.441,z-.474],i?'f7e5cf':'e3f3ff',i?1.736:2.796,3.559)
    }
    // Fix the exit plaque to the exposed face, clear of the posters,
    // the handrail and the sloping tile band.
    const sign=-8.018
    b.box(sign,2.755,z-1.242,2.116,.856,.083,steel)
    b.label(sign,2.921,z-1.193,1.975,.42,'← 梅里口 １',ink,honey,.339)
    b.label(sign,2.558,z-1.193,1.973,.304,'Umezato Exit',ivory,ink,.278)
    b.box(sign,3.208,z-1.217,2.147,.075,.186,lit('fff4cb',.846))
    w.light.lamp([sign,3.012,z-.474],'f7e5cf',1.736,3.559)
  },.625)
  // An opaque, recessed tile return keeps the stairs in the ground.
  // Only the lining above each riser belongs to the street aperture.
  const cheek=[[0,0],[8.932,0],[5.257,2.081],[3.809,2.081],[0,4.397]] as V2[]
  b.shape(left,-.08,z,cheek,2.459,repeat('c3a798','paver',6.14,3.573))
  b.box(left+4.398,.101,z+1.218,8.843,.221,.091,steel)
  for(const [i,dx] of [1.076,2.642,4.208].entries()){
    b.box(left+dx,.738,z+1.249,1.351,.696,.066,repeat('706572','blinds',.83,.5))
    b.box(left+dx,.338,z+1.259,1.407,.073,.073,steel)
    b.box(left+dx,1.146,z+1.251,1.416,.063,.083,steel)
    if(i===0){
      b.box(left+dx,1.947,z+1.244,1.399,1.172,.141,steel,.027)
      b.label(left+dx,2.185,z+1.318,1.304,.583,'M 03',ivory,red,.226)
      b.label(left+dx,1.682,z+1.32,1.305,.417,'新高円寺',ink,ivory,.124)
    }
  }
  b.section('M03 · downhill handrail',()=>rails(b,1),.51)
}
/** The stair ends at the last tread. Sideways approaches use the full
 * ticket hall until then. The platform opening runs between its two pillars. */
function umeFloor(w:World){
  w.bounds=[stairTop,-2.124,2.677,11.229]
  w.height=(x,z)=>{
    if(Math.abs(z-stairZ)>1.217||x>=foot)return 0
    const d=x-stairTop
    if(d<=run)return 2*rise+stepValue(d/run,13,-rise)
    if(d<flight2)return rise
    return rise+stepValue((d-flight2)/run,13,-rise)
  }
  w.restrict=(x,v)=>{
    if(x<foot&&v>7.615)return Math.abs(v-stairZ)<=1.073
    if(x< -8.82)return false
    if(v<3.05&&Math.abs(x-xGate)>2.872)return false
    // End the side guards flush with the readers. Even a few cm of
    // extra depth can stop short steps before guideReaders can engage.
    if(Math.abs(v-gateZ)<gateLength*.5+.158&&Math.abs(x-xGate)>2.072)return false
    return true
  }
}
export function umeone(w:World){
  const x=xGate,b=w.kit,z=stairZ
  w.entry={x,z:z-.793,dir:4}
  umeFloor(w)
  stationAmbience(w,[x-.37,2.422,z],21.531,'ffe7c7')
  w.camera([x-.348,1.463,z-.426],9.879,27.055,-13.412,{followX:.98,followZ:.907,xMin:-15.977,xMax:-3.853,zMin:-10.657,zMax:9.823,fov:26.795})
  stationHallFloor(b,-4.382,7.078,5.095,8.798)
  stationHallFloor(b,-8.038,5.346,2.214,5.331)
  // Each long wall leaves as soon as the lens looks in from its side. As
  // long as they waited to hide a face, they hid the hall up to the waist.
  b.section('Ume: east return',()=>{
    b.box(-1.742,1.691,7.072,.228,3.522,8.827,wall(.22,3.541))
    b.box(-1.884,1.698,7.072,.082,.246,8.827,red)
  },{padding:.502,open:()=>Math.sin(w.streetYaw)>.5})
  b.box(-1.877,.139,7.072,.084,.278,8.824,steel)
  b.section('Ume: west return',()=>{
    b.box(-9.117,1.666,5.341,.097,.231,5.365,red)
    b.box(-9.257,1.723,5.342,.224,3.476,5.337,wall(.234,3.49))
  },{padding:.518,open:()=>Math.sin(w.streetYaw)<-.5})
  b.box(-9.101,.182,5.332,.113,.364,5.369,steel)
  ticketStair(w,b,z)
  b.box(-4.383,.304,z+2.109,5.232,.636,.289,wall(5.21,.641))
  b.box(-4.381,.642,z+2.109,5.238,.06,.327,steel)

  icGate(w,x,gateZ,0,3,1.401,0,'197c86',gateLength)
  for(const j of [-1,1]){
    const dx=x+j*2.385
    b.box(dx,.572,gateZ,.238,1.18,gateLength,white)
    b.box(dx,1.193,gateZ,.267,.082,gateLength+.045,steel)
    b.box(dx,.94,gateZ,.244,.138,gateLength+.026,jade)
  }
  b.section('M03 · office and hatch',()=>{
    b.box(-2.488,1.026,5.778,1.232,2.099,2.276,wall(1.224,2.066))
    b.box(-2.455,.972,5.771,1.437,.126,2.479,steel)
    b.box(-2.435,1.587,5.772,1.451,1.169,2.207,paint('73909e','glass',.322,.188))
    b.box(-2.511,2.181,5.772,1.506,.209,2.34,steel)
    // The hall is cut open above it, so the office needs a roof of its own:
    // sheet metal with a cooler, and the light under the eave of the hatch.
    b.box(-2.468,2.309,5.776,1.643,.072,2.412,steel)
    b.box(-2.468,2.351,5.776,1.541,.021,2.31,repeat('8b8a94','concrete',1.5,2.3))
    b.box(-2.31,2.497,5.234,.671,.271,.813,white,.02)
    b.box(-2.31,2.64,5.234,.527,.018,.655,repeat('464551','blinds',.53,.65))
    b.rod([-2.02,2.401,5.64],[-2.02,2.401,6.86],.035,silver)
    b.box(-3.239,2.262,5.776,.052,.024,2.216,tube)
    b.label(-2.516,1.562,6.925,1.04,.561,'ご案内','eee9dc','1d7e80',.539)
    b.label(-3.173,1.471,5.776,1.579,.488,' ご案内 ⓵',ivory,'1d7e80',.388,-half)
  },{padding:0.574})
  w.block(-2.479,5.775,1.372,2.331,.181)
  b.box(-8.461,.566,5.774,1.21,1.14,.503,steel)
  b.box(-8.462,1.263,5.774,.668,1.458,.37,white)
  b.box(-8.421,1.53,5.77,.64,.418,.481,jade)
  b.label(-8.433,1.568,5.77+.254,.484,.281,'IC',ivory,'',.341)
  w.block(-8.454,5.761,1.21,.514)
  b.section('M03 · ticket machine',()=>{
    fareMachine(b,-2.124,0,9.328,-half,jade)
    w.block(-2.188,9.324,1.251,1.385,.214)
    diagram(b,-1.868,2.19,9.317,2.744,.617,red,-half)
  },{padding:0.564})
  b.box(-2.041,.568,3.494,.553,.682,.967,'b82239',.033)
  b.box(-2.041,1.131,3.494,.554,.628,.945,silver)
  b.label(-2.041,1.052,3.494+.476,.421,.34,'AED',ivory,red,.145)
  w.block(-2.003,3.494,.58,.926,.163)
  b.section('M03 · ticket hall light',()=>{
    b.noCast(()=>{
      const v=3.35
      b.box(x+.72,3.88,v,5.76,.14,.28,metal('4c4f60',.38))
      b.box(x+.72,3.79,v,5.82,.04,.34,silver)
      b.box(x+.72,3.75,v,4.68,.05,.14,lit('fff5da',1.35))
    })
  })
  for(let i=0;i<3;i++){
    const v=(3.614+3.3*i)
    w.light.lamp([x+.245,3.014,v],i===1?'fff9eb':'cdeaff',2.843,5.161)
  }
  timeline(b,x,.021,8*.328,-half,21)
  timeline(b,x-3*.328,.021,29*.328,0,4,true)
  floorGuide(b,-4.267,.034,z,'← 出口 1',red,1.537)
  floorGuide(b,-4.267,.024,z-1.477,'↑ 電車','247367',1.229)
  w.frames.push((dt,t)=>{
    if(w.endPhoto)return
    const p=w.player,u=smoothstep(-p.x,6.761,9.806)
    const v=w.view
    v.target[1]=damp(v.target[1],1.446+p.ground*.384,8.686,dt)
    v.target[2]=damp(v.target[2],z-.832-(1-u)*.081,7.457,dt)
    v.pitch=damp(v.pitch,29.477-3.794*u,6.331,dt)
    v.yaw=damp(v.yaw,7.131*(1-u)-u*14.926,6.958,dt)
  })
  w.inspect('末班车时间表',-3.154,9.374,['黏在时刻表上的纸条写着校庆当天的乐队集合时间。','没有人问我，我也偷偷记下来了。'],'列车时刻表')
}
