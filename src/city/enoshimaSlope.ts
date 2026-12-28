import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {PI,TAU,rng,sample,type V2} from '../engine/math'
import {paint,repeat} from '../engine/art'
import {reflect} from '../engine/water'
import {ahead} from '../engine/packet'
import {patch} from '../scenes/textiles'
import {tree,foliage,blackPine,evergreen} from '../scenes/green'
import {bounds} from './blueprint'
import {islandTown,seaY,blend} from './enoshimaSite'

/** All elevations are relative to the real pier. A forested ridge rises
 * behind the shops and around the shrine. The ramp, garden terraces and
 * bridge form holes in that field so the scene survives a reverse view. */
const strips=islandTown.paving.map(q=>bounds(q.area)).filter(q=>q[3]<=-106)
function clearance(x:number,z:number){
  let d=100
  for(const r of strips){
    const u=Math.max(r[0]-x,0,x-r[1]),v=Math.max(r[2]-z,0,z-r[3])
    d=Math.min(d,u*u+v*v)
  }
  return Math.sqrt(d)
}
const wave=(x:number,z:number)=>.61*Math.sin(x*.223+z*.151)+.53*Math.cos(x*.096-z*.18)+.21*Math.sin(x*.833-z*.41)
function crest(x:number,z:number){
  const v=wave(x,z)
  const m=Math.hypot((x+29.78)/69.6,(z+193.327)/64.906)
  const outer=blend((1.076-m+.029*v)/.412),folds=wave(z*.56-11,x*.694)
  const ridge=outer*(.967+.093*folds)*(.21+.79*blend((-z-128)/48.6))
  const natural=seaY-3.156+ridge*25.704+v*.731
  const gap=clearance(x,z)
  // South of the middle court the ground climbs to the foot of the
  // lookout, so that its wall is equally high on both sides.
  const south=13.471+3.94*blend((-z-220.3)/7.1)
  const limit=z> -138.22?.113:z> -155.41?-.222+2.234*blend((-z-138)/15.079):z> -168.032?1.994:z> -187.726?1.161+5.561*blend((-z-171.143)/19.742):
    z> -195.011?8.165:x>-36?8.516+8.895*blend((-z-195.011)/17.4):z>-205.7?8.516+3.385*blend((-z-195.011)/10.69):x< -40.881?south:17.411
  const back=.276-.529+2.834*blend((-z-163.228)/6.131)+3.411*blend((-z-171.439)/6.334)+3.185*blend((-z-181.976)/6.226)
  const lowRoad=limit+Math.min(0,back-limit)*blend((-x-52.608)/1.984)
  const cap=lowRoad+Math.max(0,gap-1.896)*.822
  const anchorage=blend((-x-83.841)/2.418)*blend((z+169.412)/6.617)
  return Math.min(cap,natural,(1-anchorage)*25-2.293)
}
function woods(b:Kit){
  const random=rng(317)
  // The rock bluff stays solid. Reserve the same canopy ids when replaying
  // a worker packet. Vegetation never shares visibility with the ground.
  if(!ahead())b.noCast(()=>{
    patch(b,132,104,(u,v)=>{
      const x=-112.829+u*164.907,z=-113.928-v*156.11
      return [x,crest(x,z),z]
    },repeat('558352','grass',36.628,26.179,.031))
    // At a low reverse angle the camera can cut below a foreground
    // hill. A second buried stratum closes the underside of the bluff,
    // down to the harbour grade, without intruding into any stair tread.
    b.rooted(0,0,0,-1,()=>{
      patch(b,57,57,(u,v)=>{
        const x=-80.344+u*63.592,z=-154.327-v*73.082
        const h=Math.min(crest(x,z)-.776,.032+.144*(-z-165.22)+.167*wave(x,z))
        return [x,h,z]
      },repeat('74825c','grass',14.771,13.617,.073))
    })
  })
  // Large crowns can hang out more than 7 m from their roots on the
  // opposite bank. Test them in local stands at their actual heights.
  // Keep individual saplings separate next to a walkable strip.
  const stands=new Map<number,Array<()=>void>>()
  for(let i=0;i<1183;i++){
    const x=-104.384+random()*147.814,z=-126-random()*133.361,y=crest(x,z)
    const dist=clearance(x,z)
    if(y<-.488||dist<1.618)continue
    const h=Math.min(9.322,2.232+dist*.688)*(random()*.519+.582)
    const lean=random()*.518-.237,angle=random()*PI
    const p=sample(['769c59','427049','a6b674','5c9862','6d9873'],random())
    const grove=()=>{
      if(dist>5.183){
        // Leaves only, seen from above as well: a dark spray close to the
        // ground and a light one over the top. No solid core shows bare.
        b.face(x,y+h*.217,z,h*1.317,h*1.193,foliage(i%3,p,.021,.063),angle-.519,-lean,-1.313)
        b.face(x,y+h*.547,z,h*1.213,h*1.071,foliage((i+2)%3,i%2?'c3ddae':'d8e9b8',.043,.107),angle+.673,lean,-1.147)
      }else{
        const H=h*.625
        b.rod([x,y-.238,z],[x+H*lean,y+H,z+.166],h*.041,'665442',5,h*.013)
        b.rod([x+H*lean*.546,y+H*.546,z+.091],[x-H*.216,y+H*.726,z+.117],h*.025,'635441',5,h*.012)
      }
      for(let j=0;j<3;j++){
        const col=j===0?'acd0b1':j===1?'bddbb5':'fff7c6'
        b.face(x,y+h*(.321+j*.139),z,h*(j===2?.919:1.548),h*.861,foliage((j+i)%3,col,.047,.119),angle+j*1.238,lean+.113*j,lean)
      }
    }
    if(dist<=5.183){
      if(!ahead())b.noCast(()=>b.rooted(x,y,z,Math.min(1.37,h*.286),grove))
      continue
    }
    const key=Math.floor((x+105)/11)+16*Math.floor((-z-126)/11)
    let stand=stands.get(key)
    if(!stand)stands.set(key,stand=[])
    stand.push(grove)
  }
  for(const [key,stand] of stands)b.section('Enoshima · grove '+key,()=>{
    if(!ahead())b.noCast(()=>{for(const draw of stand)draw()})
  },.218)
  const sites:V2[]=[[-58.118,-148.357],[-57.628,-158.829],[-58.231,-162.106],[-56.511,-169.29],
    [-56.754,-172.718],[-53.421,-177.726],[-47.236,-175.533],[-47.417,-182.591],[-34.337,-170.431],
    [-31.264,-176.558],[-35.039,-180.157],[-24.688,-185.871],[-24.521,-194.761],[-54.359,-198.076],
    [-46.892,-200.418],[-63.977,-198.516],[-66.42,-206.97],[-67.618,-214.243],[-62.558,-219.368],
    [-54.011,-219.544],[-44.168,-219.692],[-35.533,-226.116],[-24.672,-230.154],[-3.323,-227.726],
    [6.293,-217.826],[5.107,-205.716],[-2.964,-195.746],[-29.484,-164.793],[-28.771,-153.947]]
  for(const [i,[x,z]] of sites.entries()){
    const h=4.371+random()*4.673,y=crest(x,z)-.382
    if(clearance(x,z)<.523)continue
    b.section('Shrine approach canopy '+i,()=>{
      if(ahead())return
      if(i%6===0)blackPine(b,x,y,z,h,701+i,.138)
      else if(i%3===0)evergreen(b,x,y,z,h,352+i)
      else tree(b,x,y,z,h,321+i,i%2,.87)
    },.293)
  }
}
function seawardRock(b:Kit){
  const rand=rng(331)
  for(let j=0;j<98;j++){
    const a=j*TAU/98,c=Math.cos(a),s=Math.sin(a)
    const x=-29.78+c*68.057,z=-193.327+s*62.244
    if(clearance(x,z)<2.88||z>-132)continue
    const y=crest(x,z)-.713
    const r=2.337+rand()*4.422
    b.at(x,Math.max(y,seaY-1.22),z,a,()=>{
      const material=paint(sample(['7c7e69','737775','848379','919080'],rand()),'sandstone',.124)
      b.lathe(0,-2.186,0,[[r*.825,-2.493],[r,-.018],[r*.749,r*.568],[r*.404,r*.621],[r*.361,r*.693],[0,r*.721]],material,6,[rand()*.44,a,-.19])
      for(let i=0;i<3;i++){
        const t=rand()*TAU
        b.oval(r*.747*Math.cos(t),-.447,r*.81*Math.sin(t),r*.821,r*.262,r*.616,material,6,[.181,t,.416])
      }
    })
  }
}
export function forestHeadland(w:World){
  const hill=w.moving(b=>{
    woods(b)
    if(ahead())return
    seawardRock(b)
  })
  reflect(hill)
}
