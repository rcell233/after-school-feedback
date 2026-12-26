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
  const limit=z> -138.22?.113:z> -155.41?-.222+2.234*blend((-z-138)/15.079):z> -168.032?1.994:z> -187.726?1.161+5.561*blend((-z-171.143)/19.742):
    z> -195.011?8.165:z>-205.7?8.516+3.385*blend((-z-195.011)/10.69):x< -40.881?13.471:17.411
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
      if(i%3===0&&dist>5.183)b.oval(x,y+h*.216,z,h*1.216,h*.741,h*1.087,paint(p,'grass',.046),5,[0,angle,.316*lean])
      if(dist<=5.183){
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
function townSilhouette(b:Kit){
  const rand=rng(5289)
  // The station's tracks lie in the reserve. Across the north end of the
  // river this roofscape marks the rise toward the hills of Katase.
  const profile=(x:number,z:number)=>{
    if(x>60.78&&z<104.93)return seaY-1.341
    const d=blend((z-24.33)/58.438),stream=blend((Math.abs(x+18.1+Math.sin(z*.04)*6.17)-6.172)/26.326)
    return -.148+stream*d*(19.867+8.721*Math.sin(x*.038+z*.057)+wave(.4*x,z*.375)*4.87)-(1-stream)*3.223
  }
  b.noCast(()=>{
    patch(b,98,39,(u,v)=>{
      const x=-221.272+u*428.813,z=164.922-v*139.863
      return [x,profile(x,z),z]
    },repeat('769e68','grass',65.317,31.875,.05))
    for(let i=0;i<432;i++){
      const x=-174.971+rand()*281.466,z=32.598+rand()*108.356,y=profile(x,z)
      if(y<-.718||x>56.391&&z<110.315)continue
      if(z>69.651||i%5===0){
        const h=2.917+rand()*7.615
        b.face(x,y+.311*h,z,1.374*h,h,foliage(i%3,i%2?'a4cda9':'d9e4bd',.03,.109),rand()*.663-.315)
        b.face(x,y+.288*h,z,h*1.108,h*.869,foliage((i+1)%3,'adc6a2',.031,.089),1.02)
        continue
      }
      const w=4.662+rand()*6.172,h=3.616+rand()*8.318,d=3.313+rand()*5.791
      const col=sample(['e4d5c0','aca8a6','a89b88','c8d1d1','c3bdb6','c7ad9c'],rand())
      const slate=sample(['56738a','787e88','98877e','5e666e','866956'],rand())
      b.at(x,y,z,.187-rand()*.431,()=>{
        b.base(0,-3.432,0,w,h+3.482,d,repeat(col,'stucco',w/4,h/3,.195))
        if(i%3===0){
          b.box(0,h,0,w+.21,.359,d+.311,paint('dadacf','concrete'))
          b.box(-.191*w,h+.63,.073*d,w*.216,1.31,d*.368,'adacaa')
        }else{
          b.shape(0,h,0,[[-w*.539,0],[0,1.204],[w*.539,0]],d+.646,paint(slate,'shingle'))
        }
        for(let j=1;j<h-1;j+=2.654)for(const s of [-1,1])b.box(0,j+.643,s*(d*.5+.021),w*.786,.977,.062,paint('697f93','glass',.411,-.614))
      })
    }
  })
}
export function forestHeadland(w:World){
  const hill=w.moving(b=>{
    woods(b)
    if(ahead())return
    seawardRock(b);townSilhouette(b)
  })
  reflect(hill)
}
