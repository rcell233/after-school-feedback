import {CatmullRomCurve3,Vector3} from 'three'
import type {Kit} from '../engine/geometry'
import {PI,half,lerp,damp,type V3} from '../engine/math'
import {paint,repeat,lit,metal,type Paint} from '../engine/art'
import {reflect} from '../engine/water'
import {cutaway,glow} from '../engine/effects'
import type {World} from '../world/world'
import {compact} from '../scenes/city'
import {carBlocks,approachesFoot} from './roadTraffic'
import {patch} from '../scenes/textiles'
import {mooring} from '../scenes/marina'
import {wheeling} from '../scenes/kites'
import {seaTraffic} from './enoshimaSea'
import {bridgeY,bridgeZ,bridgeX,seaWay,islandZ,bentenWidth,bronzeGate,seaY,wayLights,blend,quayY,dockIndex,endPost,beachCrossing,underground} from './enoshimaSite'
import {portBollards,portEnd} from './enoshimaEastPlan'

const depth=islandZ-bridgeZ,halfWidth=bentenWidth/2
const concrete=paint('b9b1a8','concrete',.157),granite=paint('675f64','sandstone',.128)
const rail=metal('bfcccb',.564),white=metal('e1ded0',.326),iron=metal('6b7785',.446)
const road=-6.444,carWidth=6.734,left=road-carWidth*.5,right=road+carWidth*.5
const laneZ=(v:number)=>bridgeZ+depth*v
function line(u:number,y:number,z:number):V3{
  return [bridgeX(z)+u,bridgeY(z)+y,z]
}
function deck(b:Kit){
  const band=(u:number,width:number,y:number,m:Paint,cols=1)=>{
    b.rooted(0,0,0,-1,()=>{
      patch(b,cols,28,(s,t)=>line(u+s*width,y,laneZ(t)),m)
    })
  }
  band(-halfWidth,bentenWidth,-.012,repeat('d0c5b8','paver',3.121,47.351,.177),4)
  band(-1.819,3.638,-.006,repeat('dfb6a2','pavement',2.812,64.114,.143),3)
  for(const s of [-1,1]){
    band(s*1.998-.046,.092,-.004,'f0e6d0')
    band(s*1.912-.039,.078,-.004,'829394')
  }
  band(left,carWidth,-.047,repeat('9895a0','road',2.793,35.142,.143),3)
  for(const [u,w] of [[left+.348,.106],[road-.056,.116],[right-.396,.106]])band(u,w,-.036,u>right-1||u<left+1?'ede8db':'f7a953')
  for(const [u,h] of [[-halfWidth,0],[halfWidth,0],[left,-.044],[right,-.044]]){
    const auto=u< -3,side=u===-halfWidth||u===left?-1:1
    b.rooted(0,0,0,-1,()=>{
      patch(b,28,1,(s,t)=>line(u,-.016+h-(side>0?1-t:t)*.663,laneZ(s)),repeat('d1d2ce','sandstone',30.81,.374,.097))
    })
    for(let i=0;i<28;i++){
      if(u===halfWidth&&i===dockIndex)continue
      const z0=laneZ(i/28),z1=laneZ((i+1)/28)
      const rib=(offset:number,y:number,r:number,c:Paint,n=6)=>b.rod(line(u+offset,y+h,z0),line(u+offset,y+h,z1),r,c,n)
      rib(0,.938,.052,auto?white:rail)
      rib(0,.198,.038,white)
      b.rooted(0,0,0,-1,()=>{
        rib(0,.006,.079,concrete,0)
        rib(.017*side,-.117,.054,white,0)
        rib(.012*side,-.559,.055,'bcb6ab',0)
        rib(-side*.193,-.831,.141,iron,0)
      })
      if(!auto)rib(0,1.08,.049,white)
      const n=auto?4:14
      for(let j=0;j<n;j++){
        const z=lerp(z0,z1,j/n)
        b.rod(line(u,j?.17:.015+h,z),line(u,(auto?.959:1.087)+h,z),j?(auto?.028:.018):.05,j?rail:white,0)
        if(j===0||!auto&&j===7)b.box(...line(u,.062+h,z),.158,.136,.152,iron)
      }
      if(i%2===0){
        const x=u-side*.388
        b.box(...line(x,h-.792,z0),1.103,.496,.894,concrete,.058)
        b.cyl(...line(x,h-1.626,z0),.316,1.546,paint('78868e','concrete'),8,.393)
      }
    }
  }
  for(let i=0;i<=7;i++){
    const z=laneZ(i/7)
    b.box(...line(0,-.801,z),5.039,.327,.497,'819195')
    b.box(...line(road,-.845,z),6.266,.329,.497,'819195')
    b.flat(...line(0,.003,z),bentenWidth-.177,.043,iron)
    for(const s of [-1,1])b.flat(...line(s*1.922,.006,z),.293,.297,'81958e',PI/4)
  }
  for(const [z,yaw] of [[bridgeZ,0],[islandZ,PI]]){
    for(const s of [-1,1]){
      const {width,offset}=endPost(s)
      b.at(...line(offset,.006,z),yaw,()=>{
        b.box(0,.633,0,Math.max(.281,width-.094),1.281,.473,granite,.026)
        b.box(0,1.286,0,width-.009,.089,.562,'b2a99c',.018)
        b.box(0,.202,0,width,.383,.518,'7a736d',.026)
        b.box(0,.792,.241,.268,.708,.024,metal('c4a879'))
        for(let i=0;i<6;i++)b.label(0,1.093-i*.119,.258,.108,.109,'江の島弁天橋'[i],'efd584','564938',.107)
        b.box(0,1.359,0,.184,.06,.194,lit('ffe5aa',-.911),.015)
      })
    }
  }
  // The vehicle deck continues first to the traffic signal at Route 134
  // and then fans into the real port-side slip road. At the signal the
  // lines pause for the crossing between the bridge head and the beach.
  // Cars from the island drive on the left and wait short of it.
  for(const [a,c] of [[-18.119,bridgeZ],[islandZ,-120.841]]){
    const x=bridgeX(c)+road,y=bridgeY(a),top=y-(a===islandZ?.002:.021)
    b.box(x,y-.285,(a+c)/2,carWidth,.451,a-c,paint('9e988e','concrete'))
    b.flat(x,top,(a+c)/2,carWidth,a-c,repeat('9895a0','road',2.791,(a-c)*.411,.141))
    const [,,far,near]=beachCrossing,signal=c===bridgeZ
    for(const [n,s] of signal?[[c,far-.96],[near+.52,a-.64]]:[[c,a]])
      for(const side of [-1,0,1])b.flat(x+side*2.997,top+.007,(n+s)/2,.115,s-n,side?'f1eed8':'f5b36b')
    if(!signal)continue
    for(let i=-3;i<=3;i++)b.flat(x+i*.921,top+.009,(far+near)/2,.463,near-far-.09,'f4f0da')
    b.flat(x+1.5,top+.008,far-.79,2.94,.31,'faf3e1')
  }

  // One continuous T-junction. Keep the mouth of the bridge and both
  // marked pedestrian crossings free of edge stripes and broken paint.
  const mouth=bridgeX(islandZ)+road,walk=bronzeGate.x
  const lo=-78.592,hi=portEnd
  const stripe=(l:number,r:number,z:number,d:number)=>b.flat((l+r)/2,quayY+.009,z,r-l,d,'f4f0da')
  b.flat((lo+hi)/2,quayY,-123.449,hi-lo,5.216,repeat('a39da1','road',22.349,2.048,.176))
  for(const [u,v] of [[lo,-73.408],[-69.546,walk-2.489],[walk+2.489,hi]]){
    stripe(u,v,-125.935,.091)
    if(u<mouth&&v>mouth){
      stripe(u,mouth-carWidth/2,-120.985,.091)
      stripe(mouth+carWidth/2,v,-120.985,.091)
    }else stripe(u,v,-120.985,.091)
    for(let x=u+1.178;x<v-.643;x+=3.428){
      if(Math.abs(x-mouth)>3.689)stripe(x-.534,x+.534,-123.449,.083)
    }
  }
  for(const [x,width] of [[-71.47,3.241],[walk,4.436]]){
    for(let i=0;i<6;i++)stripe(x-width/2,x+width/2,-121.411-i*.815,.373)
    for(const side of [-1,1])b.flat(x+side*(width/2+.511),quayY+.008,-123.449+side*1.244,.199,2.284,'faf3e1')
  }
  // The port road ends at a kerb with bollards. Beyond it people fish.
  b.box(hi+.113,quayY+.049,-123.449,.227,.127,5.217,repeat('cfc6b8','concrete',.11,2.1,.1))
  for(const z of portBollards){
    b.cyl(hi+.113,quayY+.473,z,.083,.777,iron,9)
    b.cyl(hi+.113,quayY+.877,z,.097,.061,'59646f',9,.061)
    b.cyl(hi+.113,quayY+.703,z,.087,.083,lit('ffe9a4',.213),9)
  }
  for(const [x,z,yaw] of [[-44.086,-20.209,-half],[-37.566,-20.172,half]]){
    b.at(x,0,z,yaw,()=>{
      b.cyl(0,2.361,0,.092,4.784,iron,8,.076)
      b.box(0,4.681,-1.278,.131,.094,2.697,rail)
      b.box(0,4.527,-2.043,.219,.545,1.57,iron,.089)
      for(let k=-1;k<=1;k++){
        b.at(.128,4.527,-2.043+k*.466,half,()=>{
          b.disc(0,0,0,.179,.106,'34323f',10)
          b.disc(0,0,.06,.145,.036,k<0?lit('5ce5bb',.898):k===0?'6c6247':'70443e',10)
        })
      }
    })
  }
}
function fixtures(w:World){
  const b=w.kit
  for(const [i,q] of wayLights.entries()){
    const [x,z]=q,y=bridgeY(z),h=i%2?4.272:4.658
    b.at(x,y,z,0,()=>{
      // Seat the lamp between the two railings, on a shoe bolted into
      // the pedestrian fascia. No pedestal projects into the walking line.
      b.box(.063,-.293,0,.38,.513,.364,iron,.016)
      b.box(.056,-.047,0,.389,.092,.411,rail,.009)
      for(const s of [-1,1])b.cyl(0,.007,s*.166,.022,.021,iron,6)
      b.cyl(0,h/2,0,.087,h,iron,8,.051)
      b.lathe(0,0,0,[[.136,0],[.136,.172],[.117,.21],[.11,.623],[.091,.71]],rail,8)
      b.rod([0,h-.289,0],[.683,h-.022,0],.041,rail,7)
      b.rod([0,h-.37,0],[-.714,h-.162,0],.037,rail,6)
      for(const s of [-1,1]){
        const a=s*.801,v=h-(s===1?.043:.18)
        b.oval(a,v,0,.579,.132,.254,rail,9)
        b.oval(a,v-.042,0,.427,.115,.203,lit('fff2c6',-3.871),9)
      }
      b.box(0,1.562,0,.193,.275,.16,'40617a')
      b.label(0,1.562,.083,.171,.118,('0'+(i+1)).slice(-2),'efe2b7','',-.879)
    })
    const lamp=w.light.lamp([x+.781,y+h-.151,z],'ffddb0',.016,7.947)
    const halo=glow(w,[x+.808,y+h-.106,z],2.368,'fff0c5',.093)
    w.tune(()=>{
      const t=w.look.lights
      lamp.dim(9.027*t)
      halo.material.opacity=.027+t*.416
    })
  }
}

/** A small delivery car shuttles between the quay and the coastal road.
 * All four turns are on the road geometry. In the port and at the beach
 * crossing it defers to someone walking in front of it. */
function delivery(w:World){
  const way:Vector3[]=[]
  const add=(x:number,z:number,y=0)=>way.push(new Vector3(x,y,z))
  for(const s of [-1,1]){
    if(s<0){
      add(-127.32,-12.664);add(-90.873,-12.664);add(-51.074,-12.664);add(-44.522,-13.137)
      add(-42.639,-16.881);add(-42.477,-25.106)
    }
    const edge=seaWay.filter((p,i)=>i%2===0)
    if(s>0)edge.reverse()
    for(const [x,z] of edge)add(x+road+s*1.636,z,bridgeY(z)-.033)
    if(s<0){
      for(const [x,z] of [[-49.953,-120.164],[-53.912,-122.065],[-65,-122.112],[-74.46,-122.192],
        [-76.618,-123.619],[-74.552,-124.721],[-58.467,-124.742],[-49.761,-124.309],[-46.427,-121.779]])add(x,z,quayY)
    }else{
      add(-39.021,-23.688);add(-39.088,-18.286);add(-41.957,-16.223)
      add(-61.778,-16.086);add(-119.453,-16.086);add(-134.641,-16.018);add(-136.62,-14.82);add(-135.873,-12.847)
    }
  }
  const path=new CatmullRomCurve3(way,true,'centripetal')
  path.arcLengthDivisions=701
  const car=w.moving(b=>compact(b,0,0,0,'578bb1','34-12'))
  const l=path.getLength(),v=new Vector3(),p=new Vector3()
  let t=.342,speed=3.926
  const read=(at:number)=>{
    path.getPointAt(at,p);path.getTangentAt(at,v)
    return {x:p.x,z:p.z,yaw:Math.atan2(v.x,v.z)}
  }
  let pose=read(t)
  // The R134 underpass runs through the plan of the road above it.
  // Only someone on this deck can stop the van or touch its bumpers.
  const sameDeck=()=>Math.abs(w.player.ground-p.y)<.68
  w.roadBlock=(x,z,u,v)=>sameDeck()&&carBlocks(pose,x,z,u,v)
  // It fades with the slab it drives on while that slab is open.
  const [left,right,south,north]=underground
  cutaway(w,car,()=>w.player.ground<-1.2&&p.z>south-1.6&&p.z<north+1.6&&p.x>left-5.6&&p.x<right+5.6?0:1)
  w.frames.push(dt=>{
    const near=p.z>beachCrossing[2]-3.4||p.z< -115
    const x=w.player.x-p.x,z=w.player.z-p.z,dot=x*v.x+z*v.z
    const shared=sameDeck()
    const clear=!shared||Math.abs(x*v.z-z*v.x)>1.477||dot<-.184||dot>7.198
    speed=damp(speed,clear?(near?2.724:6.791):3.459*blend((dot-2.879)/3.386),5.893,dt)
    const next=(t+dt*speed/l)%1,trial=read(next)
    if(shared&&approachesFoot(pose,trial,w.player.x,w.player.z)){read(t);speed=0}
    else {t=next;pose=trial}
    car.position.copy(p)
    car.rotation.set(-Math.asin(v.y),Math.atan2(v.x,v.z),0,'YXZ')
  })
}
export function bentenCrossing(w:World){
  reflect(w.moving(b=>deck(b)))
  fixtures(w)
  delivery(w)
  seaTraffic(w)
  for(const [x,z,yaw,id,scale] of [[-15.942,-72.637,-1.638,3,.792],[-64.124,-109.169,.623,1,.82],[-10.647,-91.247,.628,4,.637],[-18.318,-4.149,.456,2,.457],[-16.514,16.173,.224,5,.691]]){
    mooring(w,x,seaY,z,yaw,id,scale)
  }
  wheeling(w,-33.664,5.416,-54.682,7.421,5.293,.693,true)
  wheeling(w,-25.417,7.427,-91.673,11.554,1.023,.92)
}
