import type {World} from '../world/world'
import {metal,paint,repeat} from '../engine/art'
import {rng,half} from '../engine/math'
import {eastPlatform} from './eastPlatform'
import {overheadLine} from '../scenes/rail'
import {kkTracks,kqBase,kqPortals,kkContact} from './railWiring'
import {tree,hedge} from '../scenes/green'
import {bicycle} from '../scenes/sidewalk'
import {gutter,manhole} from '../scenes/road'

/** Keikyu right of way, north is -Z. Keep these coordinates independent
 * of the station's rendering radius. The paired inner running lines are
 * collinear with the two tracks beside the playable platform at KK50. */
export function reserve(w:World){
  // The four tracks extend 267 m. Batching them with the pavement made
  // every sleeper and catenary pass through the renderer inside the house.
  // Keep the rail strip independent, beyond the distant fog at street level.
  w.landscape(b=>rightOfWay(w,b))
  w.landscape(cycleParking)
}

// Behind the brick wall, accessed from the south service lane. Keep
// the train-side fence, roofs and wheel stands outside the walking strip.
function cycleParking(b:World['kit']){
  const steel=metal('819096'),dark=metal('546469'),edge=metal('b4c5c3')
  b.flat(-96.788,.004,-3.912,7.27,19.517,repeat('a69e98','road',2.64,7.36,.265))
  b.at(-100.1,0,-3.93,half,()=>{
    gutter(b,0,.016,0,19.29)
    for(let i=-4;i<=4;i++){
      const x=2.119*i
      b.box(x,1.217,-.199,2.128,1.332,.034,repeat('63777b','mesh',1.113,.767))
      for(const h of [.57,1.87])b.box(x,h,-.199,2.121,.049,.049,steel)
      for(const s of [-1,1])b.box(x+s*1.041,1.151,-.199,.038,1.614,.069,dark)
    }
  })
  // The cantilever falls towards the railway, with a gutter and downpipe
  // on the low edge. The aisle and uncovered return row face the lane.
  b.at(-98.519,0,-4.418,0,()=>{
    const trim=metal('376675'),slope=.112
    for(let i=-2;i<=2;i++){
      const z=i*2.414
      b.box(-1.054,.219,z,.338,.426,.358,'aaa199',.027)
      b.box(-1.054,1.318,z,.125,2.304,.115,trim)
      b.rod([-1.055,1.702,z],[-.139,2.439,z],.043,steel,6)
      b.box(0,2.469,z,2.582,.117,.079,trim,0,[0,0,slope])
    }
    b.at(0,2.563,0,[0,0,slope],()=>{
      b.box(0,0,0,2.694,.075,10.113,repeat('608590','siding',1,3.967,.171))
      for(let k=-7;k<=7;k++)b.box(0,.048,k*.707,2.636,.036,.021,edge)
      for(const s of [-1,1]){
        b.box(s*1.314,-.054,0,.091,.166,10.194,trim)
        b.box(0,-.046,s*5.061,2.623,.141,.083,edge)
      }
    })
    b.cyl(-1.214,1.19,4.815,.046,2.392,steel,9)
    for(const x of [-.724,.724]){
      b.box(x,2.383,4.829,.041,.44,.041,dark)
      b.box(x,2.194,4.891,.041,.049,.169,dark)
    }
    b.box(0,2.171,4.964,2.192,.451,.112,trim,.022)
    b.label(0,2.182,5.027,2.066,.365,'駅前駐輪場   定期','fff4db','285462',.113)
    b.ao(0,.021,0,3.929,13.44,.776,true)
  })
  for(const [i,x] of [-98.396,-94.536].entries()){
    const dir=i?1:-1,z0=i?-3.848:-6.957
    const tones=i?['ad7161','','344c63','ded9bc','','799e92','393e47']:['7c5363','394762','','b9a382','','526f73','b35a5c']
    for(const [j,tone] of tones.entries()){
      const z=z0+j*.887,ax=x+dir*.595
      b.flat(x,.014,z-.436,2.234,.033,'d8cca7')
      b.flat(x-dir*1.113,.014,z,.034,.876,'ded4b8')
      for(const q of [-.093,.093]){
        b.rod([ax-dir*.315,.046,z+q],[ax+dir*.135,.464,z+q],.019,steel,6)
        b.rod([ax+dir*.135,.464,z+q],[ax+dir*.237,.042,z+q],.019,steel,6)
      }
      b.box(ax,.042,z,.718,.073,.313,dark,.016)
      if(tone)bicycle(b,x,.019,z,i?0:half*2,tone,(j+i)%3!==1)
    }
  }
  for(const [x,z] of [[-98.49,-11.84],[-94.624,-9.142],[-94.624,4.294],[-98.49,4.294]]){
    b.box(x,.154,z,2.287,.334,1.456,repeat('a58775','brick',2.135,1.226),.032)
    hedge(b,x,.283,z,2.114,.87,z>0,Math.round(x*z),1.302)
  }
  tree(b,-94.542,.254,-9.148,4.673,201,0,.842)
  tree(b,-98.45,.237,4.206,4.113,239,1,.862)
  manhole(b,-96.491,.018,1.586,.291)
}

function rightOfWay(w:World,b:World['kit']){
  const r=rng(8849)
  const steel=metal('837272')
  const part=(x:number,a:number,c:number)=>{
    b.at(x,kqBase,(a+c)/2,half,()=>{
      const l=c-a
      b.box(0,-.302,0,l,.26,3.314,repeat('979095','road',l/2.108,1.518))
      for(let i=-l*.5+.23;i<l*.5;i+=.624)b.box(i,-.153,0,.232,.129,2.254,r()<.5?'736569':'877d7b')
      for(const s of [-1,1]){
        b.box(0,-.065,s*.534,l,.103,.055,steel)
        b.box(0,-.014,s*.534,l,.028,.081,metal('dbc6af'))
      }
    })
  }
  // A non-navigable railway embankment continues under the retaining
  // wall. Neither its edges nor a water plane become crossing shortcuts.
  // End the raised ballast outside the east apron. A uniform rectangular
  // plinth used to cover the paving and tactile turn at the public stairs.
  const railWest=-127.812,edge=-105.558,apronEdge=-100.444
  b.box((railWest+edge)/2,-1.276,-14,edge-railWest,2.714,267,repeat('8b857d','road',7.06,107.51))
  for(const [n,s] of [[-147.5,-35.035],[-19.125,119.5]]){
    b.box((edge+apronEdge)/2,-1.276,(n+s)/2,apronEdge-edge,2.714,s-n,repeat('8b857d','road',1.623,(s-n)/2.48))
  }
  b.box((edge+apronEdge)/2,-1.452,-27.08,apronEdge-edge,2.714,15.91,repeat('8b857d','road',1.623,6.419))
  b.box(-128.281,-.842,-14,1.407,3.597,267,repeat('998579','brick',1.367,153))
  b.box(-158.913,-.247,-14,60.718,1.965,267,repeat('63945e','grass',35,109))
  b.box(-100.578,-.554,32.733,.255,2.115,102.672,repeat('90817c','concrete',1.6,49))
  for(const x of kkTracks){
    part(x,-147.5,119.5)
  }
  b.at(0,0,0,half,()=>overheadLine(b,kqBase,kqPortals,kkContact))
  eastPlatform(w,b)
  for(let i=2;i<=12;i++){
    const z=i*6.166
    tree(b,-130.812-r()*1.931,.672,z,7.272+3.17*r(),7521+i*93,i%3?0:1,1.152)
    hedge(b,-128.917,1.008,z,3.224,1.473,true,i+171,1.89)
  }
  for(let i=0;i<11;i++){
    const z=2.847+i*5.646
    b.box(-110.749,.817,z,2.747,1.485,5.694,repeat('bfae98','concrete',2.7,2.51))
    b.box(-110.749,1.587,z,2.866,.109,5.695,'e2d0b1')
    if(i%2)continue
    b.box(-110.6,2.682,z,1.31,2.13,.858,paint('b9beb6','siding'))
    b.box(-110.6,3.768,z,1.423,.119,1.034,'74666b')
    b.box(-109.909,2.824,z,.086,.468,.588,paint('5e616d','mesh'))
  }
}
