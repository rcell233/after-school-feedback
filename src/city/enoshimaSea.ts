import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {PI,TAU,half,lerp,rng,type V3} from '../engine/math'
import {lit,metal,paint,repeat} from '../engine/art'
import {reflect} from '../engine/water'
import {patch} from '../scenes/textiles'
import {kite} from '../scenes/kites'
import {bridgeX,bridgeY,bentenWidth,seaY,bentenDock,dockDepth,dockX,dockZ} from './enoshimaSite'

const white=metal('edeede',.321),frame=metal('acb9bb',.427),steel=metal('596478',.413)
const blue=metal('409bc3',.253),rust=paint('9f6351','steel',.173),glass=metal('426982',.589)
const deckY=bridgeY(dockZ)
const harbour=seaY+.487

function fender(b:Kit,x:number,y:number,z:number,s:number){
  b.at(x,y,z,0,()=>{
    b.ring(0,0,0,.246,.064,'e25c33',[0,0,0],16)
    for(let j=0;j<4;j++){
      const a=TAU*j/4
      b.box(.246*Math.sin(a),.246*Math.cos(a),0,.084,.126,.132,'f2ebd0',.007,[0,0,-a])
    }
  },s)
}
function tether(b:Kit,x:number,y:number,z:number){
  b.cyl(x,y+.113,z,.081,.226,steel,8)
  b.cyl(x,y+.214,z,.106,.059,'59676d',10)
  b.cyl(x,y+.013,z,.149,.062,rust,9)
  b.rod([x-.154,y+.158,z],[x+.15,y+.158,z],.027,frame,6)
}
function jetty(b:Kit){
  const [a,c]=bentenDock
  const opening=dockX+dockDepth
  const h=(t:number)=>bridgeY(lerp(a[1],c[1],t))
  const lip=(v:number)=>bridgeX(v)+bentenWidth/2
  patch(b,2,3,(u,t)=>{
    const z=lerp(a[1],c[1],t)
    return [lerp(lip(z),opening,u),h(t)-.012,z]
  },repeat('bfafa0','paver',1.417,1.421,.177))
  for(const s of [-1,1]){
    const z=s===1?a[1]:c[1],y=bridgeY(z),l=lip(z),len=opening-l
    b.box(l+len*.5,y-.169,z,len,.34,.128,frame)
    b.box(l+len*.5,y-.388,z,len,.112,.143,paint('80808a','steel'))
    b.box(l+len*.5,y+.054,z,len,.127,.133,white)
    for(let j=0;j<=13;j++)b.box(l+len*j/13,y+.533,z,j%13?.029:.083,1.052,.053,frame)
    for(const e of [.276,.937,1.056])b.box(l+len/2,y+e,z,len+.089,.047,.051,white)
    b.cyl(opening-.268,y-1.492,z-s*.214,.166,2.778,paint('777981','concrete'),9)
    b.rod([l+.317,y-.431,z-s*.214],[opening-.27,y-1.604,z-s*.214],.066,frame,6)
    b.rod([opening-.038,y-.284,z],[opening-.038,harbour-.123,dockZ+s*.787],.068,frame,6)
    b.box(opening,y+.556,dockZ+s*.792,.091,1.113,.096,steel)
    for(const e of [.148,.491,1.04])
      b.box(opening,y+e,s<0?(z+dockZ-.812)/2:(z+dockZ+.812)/2,.066,.053,.761,frame)
  }
  const p=dockX+1.092,z=dockZ-1.361
  for(const s of [-1,1])b.box(p+s*.583,deckY+.978,z,.057,1.931,.102,steel)
  b.box(p,deckY+1.49,z,1.32,.796,.104,white,.014)
  b.box(p,deckY+1.741,z+.053,1.277,.236,.049,'257dae')
  b.label(p,deckY+1.739,z+.085,1.201,.21,'べんてん丸','f6f4dd','',.121)
  b.label(p,deckY+1.494,z+.061,1.204,.167,'江の島弁天橋 → 稚児ヶ淵','215079')
  for(let i=0;i<4;i++)b.box(p-.274,deckY+1.334-i*.056,z+.059,.567-.093*(i%3),.023,.012,'6992a3')
  b.box(p+.316,deckY+1.249,z+.067,.498,.198,.019,'cc5443')
  b.label(p+.314,deckY+1.245,z+.082,.434,.173,'休　航','fff9e6')
  b.box(p,deckY+1.924,z,1.378,.069,.264,steel)
  // Hangs from the notice board instead of hovering next to it.
  b.rod([p+.251,deckY+.913,z],[p+.251,deckY+.859,z+.105],.017,frame,5)
  fender(b,p+.251,deckY+.602,z+.088,.973)
  b.wire([[opening,deckY+.948,dockZ-.787],[opening,deckY+.761,dockZ],[opening,deckY+.948,dockZ+.787]],.019,'e7a34b',14,5)
  b.at(opening,deckY+.632,dockZ,-half,()=>{
    b.box(0,0,0,.699,.278,.041,'b23c36')
    b.label(0,.004,.024,.638,.219,'乗船停止','ffffff','',.185)
  })
  // A real flight drops from the chained gate to the pontoon. Passengers
  // stay on the waiting terrace while service is suspended.
  const n=11,L=3.821,dy=(deckY-harbour)/n
  for(let i=1;i<=n;i++){
    const x=opening+L*(i-.5)/n,y=deckY-i*dy
    b.box(x,y-.113,dockZ,L/n+.011,.229,1.632,paint('92979b','concrete'))
    b.flat(x-.109,y+.008,dockZ,.081,1.533,'f6d26d')
    if(i%2)for(const s of [-1,1])b.cyl(x,y+.479,dockZ+s*.787,.028,.962,frame,6)
  }
  for(const s of [-1,1]){
    const z=dockZ+s*.787
    b.rod([opening,deckY+.874,z],[opening+L,harbour+.874,z],.044,frame,6)
    b.box(opening+L+1.018,harbour-.244,dockZ+s*1.493,1.931,.48,.464,steel)
    for(const k of [0,1])tether(b,opening+L+.317+k*1.427,harbour,dockZ+s*2.524)
  }
  b.box(opening+L+1.06,harbour-.204,dockZ,2.143,.358,5.73,rust)
  for(let i=-11;i<=11;i++)
    b.box(opening+L+1.06,harbour-.046,dockZ+i*.253,2.154,.093,.239,paint(i%4?'a59077':'947963','floor'))
  for(let i=-1;i<2;i++)b.ring(opening+L+2.153,harbour-.187,dockZ+i*2.13,.242,.087,'38384a',[0,half,0],12)
}

function hull(b:Kit,scale:number,width:number,stripe:string){
  const beam=(u:number)=>width*(1-.93*u**3-.168*(1-u)**8)
  const rim=(u:number)=>.437+.286*u**3+.097*(1-u)**4
  const edge=(u:number,v:number,s:number):V3=>[s*beam(u)*(.611+.389*Math.sqrt(v)),lerp(-.289,rim(u),v),scale*(u-.5)+.327*v*u*u]
  for(const s of [-1,1]){
    patch(b,14,4,(u,v)=>edge(u,v,s),white)
    for(const [f,c]of [[.604,stripe],[.269,'944531']] as const)
      patch(b,14,1,(u,v)=>{
        const p=edge(u,f+(f>.5?.143:.066)*v,s)
        p[0]+=s*.011
        return p
      },c)
    b.wire(Array.from({length:12},(_,i)=>edge(i/11,1,s)),.032,steel,18,5)
    patch(b,12,1,(u,v)=>{
      const p=edge(u,1,s)
      p[0]*=v
      return p
    },paint('dcd9c3','floor'))
  }
  for(const t of [0,1])patch(b,1,4,(u,v)=>edge(t,v,2*u-1),white)
}
function cruise(b:Kit){
  hull(b,8.431,1.158,'168ebe')
  b.box(0,1.223,.639,1.732,1.403,3.518,white,.038)
  b.box(0,1.353,.641,1.797,.737,3.546,glass,.034)
  b.box(0,1.811,.658,1.984,.135,3.724,blue,.037)
  b.box(0,1.887,.638,1.961,.049,3.741,white)
  b.box(0,1.959,.988,1.08,.098,.912,frame,.031)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)b.box(s*.897,1.332,-1.112+i*.876,.048,.811,.066,white)
    b.box(.481*s,1.338,2.431,.066,.837,.052,white)
    for(let j=0;j<=4;j++)b.cyl(s*1.005,.896,-3.988+j*.714,.019,.799,frame,5)
    for(const h of [.758,1.169])b.box(s*1.009,h,-2.558,.039,.038,2.914,white)
    b.box(s*.57,.694,-2.592,.571,.136,2.56,blue)
    b.box(s*.822,.82,-2.581,.102,.306,2.588,'6db3ca')
    b.label(s*.917,.865,.634,1.542,.197,'べんてん丸','27558c','',.071,s*half)
    b.wire([[s*.633,.683,3.224],[s*.441,1.004,3.893],[s*.11,1.047,4.312]],.032,frame,10,5)
    for(let j=0;j<3;j++)b.oval(.321*s,2.053,.519+(j-.92)*.236,.554,.178,.201,'f4ede3',7)
    b.at(s*.953,1.21,-.581,s*half,()=>fender(b,0,0,0,.827))
  }
  b.box(0,1.348,-1.154,.782,1.767,.094,'435666')
  b.box(0,.659,3.038,.936,.159,.653,blue,.047)
  b.box(0,.867,-4.069,1.962,.772,.106,blue)
  b.rod([.813,.438,-3.994],[.806,2.291,-4.186],.031,frame,6)
  b.face(.806,2.061,-4.487,.664,.392,{c:'ec5149',wind:.164},half)
  b.cyl(0,2.298,-.517,.028,.816,frame,6)
  b.cyl(0,2.719,-.517,.079,.093,lit('ffd7a2',-1.771),8)
  b.box(0,2.53,-.517,.773,.052,.055,steel)
  b.box(0,1.187,-2.498,.316,.099,1.489,white)
  for(const z of [-2.975,-2.147])b.cyl(0,.868,z,.057,.646,steel,7)
}

/** Small dinghy on a reach just west of the causeway. Gores taper to
 * the masthead, with the clew blown to the leeward side of the hull. */
function dinghy(b:Kit){
  hull(b,3.872,.813,'c45338')
  b.cyl(0,2.919,.227,.038,4.944,frame,7,.019)
  b.rod([0,.847,.227],[.496,.862,-1.427],.037,steel,6)
  const shade=(u:number,v:number):V3=>[(1-u)*(.499*v+.263*Math.sin(PI*v)),.883+u*3.963,.235-(1-u)*v*1.655]
  const foresail=(u:number,v:number):V3=>[(1-u)*(.073+.111*Math.sin(PI*v)),.906+u*3.076,.311+(1-u)*v*1.724]
  patch(b,7,4,shade,repeat('fff4cf','cloth',1.251,2.719,.074))
  patch(b,6,3,foresail,'fffdf1')
  for(let j=1;j<=3;j++){
    patch(b,2,5,(t,v)=>{
      const c=shade(.284+j*.132+t*(j===2?.084:.034),v)
      c[0]+=.006
      return c
    },j===2?'ce533b':'3798bb')
  }
  b.face(.012,5.224,.01,.443,.193,{c:'dd4d3e',wind:.159},half)
  for(const s of [-1,1]){
    b.rod([0,4.376,.214],[s*.658,.51,.068],.012,steel,5)
    b.box(.451*s,.503,-.379,.196,.049,1.816,paint('c6854f','wood'))
  }
  b.rod([0,4.809,.222],[0,.669,2.053],.013,steel,5)
  // A seated sailor leans away from the boom.
  b.oval(-.456,.716,-.657,.324,.483,.329,'353f58',7,[.008,0,.213])
  b.oval(-.472,.806,-.678,.343,.341,.366,'f09b46',7,[.008,0,.213])
  b.oval(-.512,1.073,-.638,.237,.288,.224,'d79873',7)
  b.oval(-.533,1.167,-.623,.294,.168,.303,'faf2ce',7)
  for(const s of [-1,1]){
    b.rod([-.417,.817,-.678+s*.113],[-.211,.744,-.377+s*.081],.055,'335a72',6,.043)
    b.rod([-.208,.744,-.377+s*.081],[-.168,.68,-.336+s*.036],.044,'d79873',5)
  }
  b.rod([-.157,.689,-.346],[.25,.851,-1.224],.011,'5b4b52',5)
  for(const s of [-1,1])for(let j=0;j<3;j++)
    patch(b,13,1,(u,v)=>[s*(.221+.612*u+.563*Math.sin(2.52*u)+.229*j+.079*v),.031+.014*v,1.382-4.796*u-j*.387],
      {c:j===0?'ecffeb':'c0f5f6',noShadow:true,wind:.032})
}
function reach(w:World){
  const skiff=w.moving(b=>dinghy(b))
  reflect(skiff)
  w.frames.push((_,time)=>{
    const t=.153*time+1.162
    const x=-23.87+7.493*Math.cos(t)
    const z=-89.371+12.283*Math.sin(t)
    const a=Math.atan2(-7.493*Math.sin(t),12.283*Math.cos(t))
    skiff.position.set(x,seaY+.035*Math.cos(2.411*time),z)
    skiff.rotation.set(.035*Math.sin(1.78*time),a,-.069+.052*Math.sin(1.868*time),'YXZ')
  })
}
function gullPass(w:World,delay:number,k:number){
  const gull=kite(w,k,true)
  const s=w.moving(b=>b.ao(0,0,0,1.59*k,.296*k,.382))
  w.frames.push((_,t)=>{
    const phase=t*.128+delay
    const x=-36.441+9.671*Math.sin(phase)+2.176*Math.sin(phase*2)
    const z=-75.79+28.891*Math.cos(phase)
    const dx=9.671*Math.cos(phase)+4.352*Math.cos(2*phase),dz=-28.891*Math.sin(phase)
    const a=Math.atan2(dx,dz)
    const y=3.512+.764*Math.cos(2.517*phase)+.674*Math.sin(2.173*phase)
    const offset=x-bridgeX(z)
    gull.root.position.set(x,y,z)
    gull.root.rotation.set(.052*Math.cos(1.244*phase),a,.237+.116*Math.sin(3*phase),'YXZ')
    gull.flight(t+delay*.541,1.077)
    s.visible=Math.abs(offset)<2.472||offset< -3.278&&offset> -9.575
    s.position.set(x,bridgeY(z)+(offset< -3.278?-.027:.016),z)
    s.rotation.y=a
    s.scale.setScalar(Math.min(.986,Math.min(Math.abs(offset-2.472),Math.abs(offset+2.912))*1.846))
  })
}
export function seaTraffic(w:World){
  const pier=w.moving(b=>jetty(b))
  reflect(pier)
  const ferry=w.moving(b=>cruise(b))
  reflect(ferry)
  const x=dockX+dockDepth+7.532
  for(const s of [-1,1]){
    w.kit.wire([[x-1.838,harbour+.167,dockZ+s*2.521],[x-1.572,harbour+.062,dockZ+s*2.07],
      [x-.892,seaY+.511,dockZ+s*2.188]],.02,'6c5f54',8,5)
  }
  w.frames.push((_,t)=>{
    ferry.position.set(x,seaY+.032*Math.cos(1.122*t),dockZ-.092)
    ferry.rotation.set(.021*Math.sin(.73*t),.017,.039*Math.sin(1.213*t),'YXZ')
  })
  reach(w)
  yachtCove(w)
  gullPass(w,1.289,.556)
  gullPass(w,1.437,.427)
  const rand=rng(968)
  for(const [i,z] of [-37.773,-72.418,-89.132,-111.252].entries()){
    const x=bridgeX(z)+bentenWidth*.5
    w.kit.at(x,bridgeY(z),z,-half,()=>{
      if(i===2){
        w.kit.box(0,.743,.064,1.534,.47,.076,'376b81',.018)
        w.kit.label(0,.764,.107,1.398,.361,'湘南海岸　江の島','eeebd3','',.149)
      }else{
        fender(w.kit,0,.665,.139,.846)
        for(const s of [-1,1])w.kit.box(s*.183,.839,.084,.014,.268,.052,steel)
      }
    })
    for(let j=0;j<6;j++){
      const u=x-.274-rand()*.157
      w.kit.flat(u,bridgeY(z)+.009,z+rand()*.332,.061+rand()*.117,.038,'ad9888',rand()*PI)
    }
  }
}

/** Split berths and a forest of masts below the Higashimachi bluff.
 * The pontoons sit outside the promenade. The quay's guardrail is the
 * same one used by Ground, so it remains a recognizable boundary. */
function yachtCove(w:World){
  const docks=w.moving(b=>b.noCast(()=>{
    for(const x of [-86.896,-99.284]){
      const cliff=x<-90
      b.box(x,seaY+.136,-148.291,cliff?1.272:.816,.58,29.08,paint('8c8280','concrete'))
      b.flat(x,seaY+.437,-148.291,cliff?1.291:.838,29.086,repeat('ad9782','floor',.89,11.1))
      for(let i=0;i<12;i++){
        const z=-135.118-i*2.427
        b.cyl(x,seaY+.416,z,.086,.857,steel,7)
        b.cyl(x,seaY+.839,z,.096,.079,'eadfd2',8)
        if(i%2)b.box(x+.551*(cliff?1:-1),seaY+.539,z,.221,.175,.443,'de8959')
      }
    }
    for(let i=0;i<6;i++){
      const z=-137.291-i*4.871
      b.box(-90.445,seaY+.202,z,6.276,.367,.628,steel)
      b.flat(-90.445,seaY+.391,z,6.287,.626,repeat('b39772','floor',2.712,.434,.151))
      for(const x of [-87.843,-93.184])tether(b,x,seaY+.389,z)
    }
  }))
  reflect(docks)
  const r=rng(447)
  const hulls=w.moving(b=>b.noCast(()=>{
    for(let j=0;j<2;j++)for(let i=0;i<6;i++){
      const z=-135.447-i*4.882,x=j?-96.893:-90.372
      const scale=.782+.251*r()
      const color=['417f9a','385d8d','cb624c','6a918e','c2a049'][(i+3*j)%5]
      b.at(x,0,z,(j?1:-1)*half+.059*r(),()=>{
        hull(b,5.761,1.105,color)
        b.box(0,.683,.447,1.547,.481,1.732,white)
        b.box(0,.787,.47,1.574,.147,1.653,glass)
        b.box(0,.938,.416,1.317,.136,1.464,color)
        b.cyl(0,4.892,.372,.05,8.288,white,6,.029)
        b.box(0,5.246,.372,1.474,.029,.034,frame)
        b.box(0,1.639,-.939,.046,.063,2.594,steel)
        b.oval(0,1.78,-.879,.296,.241,2.633,paint(color,'cloth'),6)
        b.face(.018,8.791,.138,.43,.229,{c:i%2?'fb6554':'faf1d7',wind:.148},half)
        for(const s of [-1,1]){
          b.rod([0,8.679,.372],[.914*s,.427,-.464],.014,frame,4)
          b.rod([0,8.816,.372],[0,.647,2.139*s],.012,steel,4)
          b.box(.739*s,.513,-1.586,.328,.183,1.593,paint('a58c6a','wood'))
          b.rod([.942*s,.871,-2.23],[.94*s,.906,.874],.021,white,4)
          for(const v of [-2.226,.874])b.box(.94*s,.67,v,.042,.457,.037,frame)
        }
      },scale)
    }
  }))
  reflect(hulls)
  w.frames.push((dt,t)=>{
    hulls.position.y=seaY+.045*Math.sin(t*1.413)
    hulls.position.x=.073*Math.cos(t*.639)
  })
}
