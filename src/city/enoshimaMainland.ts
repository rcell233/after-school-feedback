import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {PI,TAU,half,rng,sample,type V2} from '../engine/math'
import {lit,metal,paint,repeat} from '../engine/art'
import {ahead} from '../engine/packet'
import {reflect} from '../engine/water'
import {patch} from '../scenes/textiles'
import {fanPalm} from '../scenes/enoshimaGardens'
import {foliage,hedge,verge,blackPine} from '../scenes/green'
import {gutter,manhole} from '../scenes/road'
import {woodBench} from '../scenes/recreation'
import {along} from './blueprint'
import {guard,house,kerbstones} from './outskirts'
import {footprint} from './fabric'
import {pad as pave,reveal} from './enoshimaGround'
import {compact} from '../scenes/city'
import {bankEast,bankWest,blend,carPark,eastBank,islandBlocks,lane,outerApproach,riverside,seaY,shoreEnds,
  streetY,westQuay,enoshimaY} from './enoshimaSite'

const kerb='d6cdc0'
const centre=(bankEast+bankWest)*.5,reach=(bankWest-bankEast)*.5
/** The coastal highway keeps its shore on either side of the district.
 * Inland there is a footway with a belt of pines, on the seaward side a
 * low flood wall. Nothing stands on open water any more. */
function highwayShore(b:Kit){
  const [east,west]=shoreEnds
  for(const [l,r] of [[east,-36.078],[-32.562,bankEast]])pave(b,[l,r,-10.64,25.21],-.022,'ccbfb3')
  pave(b,[-36.078,-32.562,-5.214,25.21],-.022,'ccbfb3')
  reveal(b,eastBank,-.032,seaY-.321,'7e7780','brick',[0])
  reveal(b,riverside,-.021,seaY-.274,'747a89','brick',[0,1])
  // Behind the terminus: the footway, the lane with its houses, and the
  // sidings that run out beyond the last platform.
  pave(b,[12.25,west,-10.64,-9.036],-.018,'c3bcb7')
  pave(b,[bankWest,west,13.971,25.21],-.022,'ccbfb3')
  pave(b,[58.18,west,-9.041,13.976],-.026,'a49c94','road')
  // The corner between the ticket hall and the embankment: a switch box.
  pave(b,[7.47,12.27,9.457,13.996],-.021,'b7b0a6','concrete',1.93)
  b.at(10.017,0,12.143,0,()=>{
    b.box(0,.071,0,2.613,.187,1.413,'9c9891')
    b.box(0,.963,0,2.317,1.617,1.087,'b9c4bb',.023)
    for(const u of [-.571,.571]){
      b.box(u,.971,-.551,1.087,1.477,.027,'c8d1c7')
      for(let j=0;j<6;j++)b.box(u,.417+j*.079,-.571,.687,.031,.017,'8e9a94')
      b.box(u,1.297,-.571,.283,.193,.013,'f2c644')
    }
    b.box(0,1.803,0,2.417,.073,1.193,'98a59d')
    b.ao(0,.004,0,3.117,1.917,.527,true)
  })
  for(const [l,r] of [[12.25,west],[east,-100.531]])kerbstones(b,l,r,-10.545)
  guard(b,[12.25,-10.41],[west,-10.41])
  for(const [l,r] of [[east,-100.54],[33.449,west]]){
    const d=r-l,x=(l+r)*.5
    b.box(x,-1.017,-18.247,d,2.043,.347,repeat('97928d','concrete',d/3.1,.846,.107))
    b.box(x,.271,-18.247,d,.571,.283,repeat('b5afa7','concrete',d/2.4,.253,.127))
    b.box(x,.577,-18.247,d,.071,.339,'cfc8bb')
    for(let i=1;i<d/4.17;i++)b.box(l+i*4.17,.271,-18.098,.031,.549,.019,'837f7c')
  }
  const rand=rng(2719)
  for(let i=0;i<16;i++){
    const x=-140.517+i*2.594,z=-3.817+rand()*3.27
    b.rooted(x,0,z,.9,()=>blackPine(b,x,-.021,z,5.133+rand()*2.417,411+i,.17+rand()*.09))
  }
  for(const [l,r] of [[-142.7,-122.9],[-121.7,-101.63]]){
    const d=r-l,x=(l+r)*.5
    b.box(x,.039,-2.177,d,.167,5.361,repeat('8f897e','sandstone',d/2.2,.1))
    b.flat(x,.126,-2.177,d-.231,5.131,repeat('7d9a5b','grass',d/2.6,2.077))
    verge(b,x,.121,-2.177,d-.7,4.73,Math.ceil(d*3.9),Math.round(-l))
  }
}
/** The lane behind the terminus and those between the hotels. */
function lanes(b:Kit){
  pave(b,lane,-.011,'aaa6ac','road')
  const [l,r,n,s]=lane
  for(const z of [n+.231,s-.237])gutter(b,(l+r)*.5,-.004,z,r-l-.071)
  for(let x=l+3.4;x<r;x+=6.92)b.flat(x,-.004,(n+s)*.5,.083,.973,'ece5d2')
  for(const x of [-3.117,21.643,44.18])manhole(b,x,-.004,15.327,.357)
  const east=shoreEnds[0]
  pave(b,[east,-40.227,8.115,10.983],-.014,'aaa6ac','road')
  for(const z of [8.343,10.742])gutter(b,(east-40.227)*.5,-.006,z,-40.227-east-.051)
  // The footway pauses at each side street: a dropped kerb and its line.
  for(const [l,r] of [[-52.123,-49.416],[-77.835,-75.171]]){
    pave(b,[l,r,-6.43,8.123],-.01,'aaa6ac','road')
    b.flat((l+r)*.5,-.003,-6.117,r-l-.32,.217,'f1ead7')
    b.label((l+r)*.5+.02,-.002,-4.713,1.213,.813,'止まれ','f3ecda','',-.2)
    manhole(b,l+1.062,-.006,2.417,.357)
  }
  pave(b,[-77.835,-75.171,10.975,25.21],-.01,'aaa6ac','road')
}
/** Between two hotels there is a pay car park, as everywhere along the
 * coast. The bays face the lane in the middle, a low hedge the houses. */
function parking(b:Kit){
  const [l,r,n,s]=carPark,x=(l+r)*.5,line='eee8dc'
  pave(b,[l,r,n,s],-.007,'a29ca6','road',2.33)
  pave(b,[x-2.11,x+2.11,-6.43,n+.02],-.0065,'a29ca6','road',2.33)
  for(const z of [n+.117,s-.117])for(const [a,c] of z<0?[[l,x-2.2],[x+2.2,r]]:[[l,r]])
    b.box((a+c)*.5,.053,z,c-a,.139,.177,repeat(kerb,'concrete',(c-a)/2.1,.1))
  for(const u of [l+.117,r-.117])b.box(u,.053,(n+s)*.5,.177,.139,s-n,repeat(kerb,'concrete',(s-n)/2.1,.1))
  b.section('Car park · hedge',()=>hedge(b,x,.071,s-.529,r-l-.61,.913,false,1291,.553),.3)
  const cars=['c9d2d6','8e3f3c','4f6d8e',undefined,'e2ddcf','56605a'],plates=['31-08','72-15','','','46-90','58-23']
  for(let i=0;i<4;i++)for(const side of [-1,1]){
    const z=n+1.213+i*2.517,u=side<0?l+.29:r-.29
    for(const v of i?[z+2.517]:[z,z+2.517])b.flat(u-side*1.773,.001,v,3.413,.083,line)
    b.box(u-side*.617,.043,z+1.258,.139,.093,1.583,'d3c9ae')
    const car=i<3?cars[i*2+(side+1)/2]:undefined
    // Each one is parked with its nose toward the lane.
    if(car)b.section('Car park · car '+side+i,()=>compact(b,u-side*1.997,z+1.258+(i%2?.041:-.037),-side*half,car,plates[i*2+(side+1)/2]||'20-61'),.3)
  }
  b.section('Car park · sign',()=>b.at(x+3.017,0,n+.713,0,()=>{
    b.box(0,1.717,0,.137,3.433,.137,'5c6470')
    b.box(0,3.013,0,1.313,1.417,.193,'f4c433',.031)
    for(const s of [-1,1]){
      const yaw=s<0?PI:0
      b.label(-.357*s,3.263,s*.104,.517,.717,'P','ffffff','27518f',.21,yaw,0,'Arial')
      b.label(.293*s,3.413,s*.104,.557,.317,'空','4b9a52','fff8dd',.31,yaw)
      b.label(.293*s,3.037,s*.104,.587,.263,'24時間','2b2c38','',.05,yaw)
      b.label(0,2.547,s*.104,1.157,.307,'30分 ¥200','c8402f','fff8dd',.11,yaw)
    }
    b.at(-.913,0,.041,0,()=>{
      b.box(0,.711,0,.517,1.423,.383,'dfe2dc',.021)
      b.box(0,1.137,.197,.383,.337,.021,paint('3f5f74','glass',.41,-.2))
      b.box(0,.783,.197,.317,.117,.021,'f4c433')
      b.box(0,1.473,0,.617,.071,.483,'5c6470')
    })
    b.ao(-.31,.006,0,1.917,.813,.513,true)
  }),.4)
}
/** Paving works just past the barrier. New sand, a stack of the same
 * blocks, and four cones: this is where Subana-dori is closed. */
function pavingWorks(b:Kit){
  const l=-39.227,r=-35.613,n=6.587,s=10.214
  b.flat((l+r)*.5,.001,(n+s)*.5,r-l,s-n,repeat('d9b98b','sand',1.63,1.71,.03))
  for(const z of [n,s])b.box((l+r)*.5,.014,z,r-l+.09,.071,.083,'8d6d50')
  for(const x of [l,r])b.box(x,.014,(n+s)*.5,.083,.071,s-n,'8d6d50')
  const rand=rng(733)
  for(let i=0;i<4;i++)for(let j=0;j<5-i;j++)
    b.box(l+.413+i*.427,.022,n+.317+j*.419,.407,.047,.399,paint(sample(['d1ad8a','c9a582','dab793'],rand()),'pavement'))
  b.at(-34.887,0,8.347,.113,()=>{
    b.box(0,.071,0,1.213,.143,1.017,paint('8f6b4b','wood'))
    for(let k=0;k<3;k++)for(let i=0;i<3;i++)for(let j=0;j<2;j++)
      if(k<2||i+j<3)b.box((i-1)*.389,.231+k*.171,(j-.5)*.467,.369,.153,.441,paint(sample(['d1ad8a','c6a17e','ddbb98'],rand()),'pavement'))
    b.ao(0,.004,0,1.697,1.451,.553,true)
  })
  for(const [x,z] of [[l,n],[r,n],[l,s],[r,s]]){
    b.box(x,.036,z,.383,.061,.383,'44434f')
    b.cyl(x,.367,z,.143,.647,paint('e8632f','plain',.246),10,.031)
    for(const [y,k] of [[.337,.106],[.493,.073]])b.cyl(x,y,z,k,.091,'fff5e0',10,k-.021)
  }
}

/** Across the highway lies the quay of the fishing harbour, as seen from
 * the terminus: a footway, two lawns with palms, a wide promenade with
 * benches, and nets by the river mouth. */
function harbourPark(b:Kit){
  b.rooted(0,0,0,-1,()=>footprint(b,westQuay,-.013,'c9c0b2','pavement',2.31))
  reveal(b,westQuay,-.019,seaY-.273,'878789','sandstone')
  const [l,r]=[westQuay[0][0],westQuay[1][0]]
  kerbstones(b,l,r,-18.213)
  pave(b,[l+.02,r-.02,-20.783,-18.309],-.007,'c3bcb7')
  const rand=rng(1187)
  for(const [i,[a,c]] of [[-6.913,3.614],[7.213,20.047]].entries()){
    const n=-24.411,s=-20.991,d=c-a,x=(a+c)*.5,z=(n+s)*.5
    b.box(x,.031,z,d,.193,s-n,repeat('b7ac9b','sandstone',d/2.1,.11))
    b.flat(x,.131,z,d-.243,s-n-.243,repeat('7d9a5b','grass',d/2.6,1.27))
    for(let j=0;j<2;j++){
      const w=(d-.613)*.5
      b.section('Harbour park · hedge '+i+j,()=>hedge(b,x+(j-.5)*(w+.05),.127,s-.467,w,.573,j===1,611+i*3+j,.607),.4)
    }
    const m=Math.round(d/3.71)
    for(let j=0;j<m;j++){
      const u=a+(j+.5)*d/m+rand()*.31,v=z-.283+rand()*.263
      b.section('Harbour park · palm '+i+j,()=>fanPalm(b,u,.121,v,4.917+rand()*1.143,833+i*7+j),{padding:.4,releasePadding:.2})
      b.ao(u,.133,v,1.113,.997,.567)
    }
    verge(b,x,.127,z-.42,d-.9,s-n-1.27,Math.ceil(d*5.3),917+i)
  }
  // Benches look out to sea, in the gaps between the lamps.
  for(const x of [-3.483,1.217,10.917,16.183])woodBench(b,x,-.007,-26.217,PI,1.847,'58757a')
  for(const [x,z] of [[-6.137,-26.783],[5.387,-27.317],[13.561,-27.483],[21.913,-24.917]])b.section('Harbour park · lamp '+x,()=>{
    b.cyl(x,.243,z,.119,.487,'4c5d69',9,.087)
    b.cyl(x,1.947,z,.051,3.817,metal('5c717c',.36),8,.038)
    for(const s of [-1,1]){
      b.rod([x,3.717,z],[x+s*.413,3.893,z],.023,metal('5c717c',.36),6)
      b.oval(x+s*.497,3.907,z,.363,.171,.363,lit('fff1c9',-2.1),10)
      b.cyl(x+s*.497,3.997,z,.193,.057,'4c5d69',10,.097)
    }
  },.4)
  for(let i=2;i<westQuay.length;i++){
    const p=westQuay[i-1],q=westQuay[i]
    seaRail(b,p,q)
  }
  seaRail(b,westQuay.at(-1)!,[westQuay[0][0],-18.41])
  manhole(b,4.713,-.004,-19.617,.337)
  manhole(b,22.317,-.004,-26.913,.337)
}
/** The chain rail of the river bank, continued around the harbour. */
function seaRail(b:Kit,p:V2,q:V2){
  const d=Math.hypot(p[0]-q[0],p[1]-q[1]),n=Math.max(1,Math.round(d/1.913)),k=d/n
  const green=metal('516e6e'),cap=metal('aaa69c',.417)
  b.at(p[0],0,p[1],along(p,q),()=>{
    b.box(d/2,.061,0,d+.03,.143,.227,repeat('c7b29e','concrete',d/2.4,.1))
    b.box(d/2,1.083,0,d,.073,.073,green)
    b.box(d/2,.593,0,d,.041,.041,green)
    for(let i=0;i<=n;i++){
      b.cyl(i*k,.587,0,.045,1.061,green,7)
      b.cyl(i*k,1.127,0,.063,.071,cap,8)
    }
  })
}

/** The far bank of the river and the hills of Katase. Mesh columns follow
 * the two banks, so the stream keeps its width and its stone walls until
 * it is lost between the houses. */
const course=(z:number)=>centre+9.317*blend((z-71)/92)
const width=(z:number)=>reach-3.183*blend((z-63)/88)
const wave=(x:number,z:number)=>.61*Math.sin(x*.223+z*.151)+.53*Math.cos(x*.096-z*.18)+.21*Math.sin(x*.833-z*.41)
const inland=(x:number,z:number)=>Math.abs(x-course(z))-width(z)
function profile(x:number,z:number){
  const d=inland(x,z),rise=blend((z-38.33)/58.438),stream=blend((d-3.1)/27.4)
  return -.148+stream*rise*(17.867+8.721*Math.sin(x*.038+z*.057)+wave(.4*x,z*.375)*4.87)
}
function upstream(b:Kit){
  const columns=[-203,-171,-143,-119,-98,-80,-65,-52,-41,-32,-24,-17,-11,-6,-2.5,0]
  const near=24.941,far=164.922
  b.noCast(()=>{
    for(const s of [-1,1]){
      patch(b,columns.length-1,34,(u,v)=>{
        const z=far-(far-near)*v,j=Math.round((s<0?u:1-u)*(columns.length-1))
        const x=course(z)+s*(width(z)-columns[j])
        return [x,profile(x,z),z]
      },repeat('769e68','grass',38,31.875,.05))
      patch(b,1,34,(u,v)=>{
        const z=far-(far-near)*v,x=course(z)+s*width(z)
        return [x,(s<0?1-u:u)*2.576-2.727,z]
      },repeat('7e7780','brick',1.1,46,.06))
      patch(b,1,34,(u,v)=>{
        const z=far-(far-near)*v,x=course(z)+s*(width(z)+(s<0?1-u:u)*.447)
        return [x,-.071,z]
      },repeat('c7b29e','concrete',.2,46,.1))
    }
  })
}
/** Roofs in rows along the contour lines. The rows leave room for each
 * other, and for the river. Farther up only trees show. */
function hillTown(b:Kit){
  const rand=rng(5289)
  b.noCast(()=>{
    for(let row=0;row<5;row++)for(let col=0;col<31;col++){
      const x=-186.4+col*9.913+rand()*1.27,z=31.217+row*8.917+rand()*.97
      const w=5.113+rand()*3.017,d=4.417+rand()*2.153,h=3.317+rand()*2.943+(row===2&&col%7===3?5.4:0)
      const skip=rand()<.137
      if(inland(x,z)<w*.5+3.413||skip)continue
      house(b,x,profile(x,z),z,w,h,d,rand()*.117-.058,Math.floor(rand()*997))
    }
    // The second row behind the hotels, on level ground.
    for(const [i,x] of [-137.4,-128.6,-119.8,-111.1,-99.8,-91.6,-83.1,-70.7,-62.4,-54.7].entries())
      house(b,x,-.022,14.917+(i%3)*.413,6.317+(i%4)*.337,5.217+(i*7%5)*.623,5.213+(i%2)*.417,.012*((i%3)-1),217+i*31)
    for(const [i,x] of [-139.2,-127.9,-116.1,-107.2].entries())
      house(b,x,-.022,3.917,6.917+(i%2)*.8,5.817+(i%3)*1.31,4.713,0,617+i*37)
    for(const [i,x] of [45.217,53.413,62.187,71.093,80.214,88.913].entries())
      house(b,x,-.022,21.213,6.513+(i%3)*.317,5.317+(i%2)*2.413,5.317,.01*(i%2),813+i*29)
    for(let i=0;i<276;i++){
      const x=-191.2+rand()*376,z=71.4+rand()*82.3
      if(inland(x,z)<3.7)continue
      const y=profile(x,z),h=3.117+rand()*5.913
      b.face(x,y+.311*h,z,1.374*h,h,foliage(i%3,i%2?'a4cda9':'d9e4bd',.03,.109),rand()*.663-.315)
      b.face(x,y+.288*h,z,h*1.108,h*.869,foliage((i+1)%3,'adc6a2',.031,.089),1.02)
    }
  })
}
/** East Beach ends at a groyne. It leans on the sea wall of the highway
 * and carries armour blocks on the side of the open bay. */
function groyne(b:Kit){
  const x=-101.747,rand=rng(4177)
  b.shape(x,0,0,[[18.13,.107],[27.313,.107],[38.217,-.483],[46.913,-.697],[47.713,seaY-1.21],[18.13,seaY-1.21]],2.117,
    repeat('a39d95','concrete',.34,.41,.107),.021,[0,half,0])
  for(let i=0;i<46;i++){
    const t=i/45,v=-19.217-t*29.4,u=x-1.717-rand()*1.613
    armour(b,i<41?u:x+(i-43)*.913,seaY+.013+rand()*.513*(1-t*.5),i<41?v:-48.713-rand()*.7,.913+rand()*.347,rand()*TAU,rand)
  }
  b.cyl(x,-.097,-46.017,.193,1.317,paint('c8523d','steel',.21),9,.153)
  b.cyl(x,.613,-46.017,.121,.217,lit('ff6a4b',.513),8,.093)
}
function armour(b:Kit,x:number,y:number,z:number,s:number,yaw:number,r:()=>number){
  const c=paint(sample(['a8a49c','9a978f','b1aca2'],r()),'concrete',.09)
  b.at(x,y,z,[r()*.9-.45,yaw,r()*.9-.45],()=>{
    for(const [u,v,w] of [[0,1,0],[.943,-.333,0],[-.471,-.333,.816],[-.471,-.333,-.816]] as const)
      b.rod([0,0,0],[u*.713,v*.713,w*.713],.267,c,6,.193)
  },s)
}
/** The terminus and the row of shops below the shrine have full models of
 * their own, which leave the picture with distance. These stand in for
 * them, so that neither tracks nor street are ever bare from afar. */
function standIns(w:World){
  w.scenery.push({area:[12.25,58.21,-14.04,14.04],detail:'oe16',node:w.moving(b=>b.noCast(()=>{
    b.box(35.23,-1.717,0,45.96,.783,14.09,repeat('776d69','road',27,8))
    for(const s of [-1,1]){
      b.box(35.23,-.643,s*7.253,45.96,1.524,.416,'b0a99e')
      const lawn=s<0?1.583:6.569
      b.box(35.23,-.668,s*(7.47+lawn*.5),45.96,1.422,lawn,repeat('81865a','grass',14,lawn*.304))
      b.box(35.23,.341,s*8.171,45.96,.617,s<0?.957:1.247,repeat('5f8c4b','grass',19,.5))
      for(const z of [3.313,4.483])b.box(35.23,-1.213,s*z,45.96,.127,.079,'8f8d92')
    }
    b.box(35.93,-.643,0,44.57,1.293,4.913,repeat('a7a3a6','concrete',19,2))
    b.box(36.71,3.213,0,34.17,.171,4.717,'63626b')
    for(let i=0;i<7;i++)b.box(21.13+i*5.11,1.593,0,.197,3.157,.197,'7f838a')
  }))})
  w.scenery.push({area:[-56,-27.5,-168,-134],detail:'approach',node:w.moving(b=>b.noCast(()=>{
    for(const [i,[[l,r,n,s]]] of islandBlocks.entries()){
      const x=(l+r)*.5,z=(n+s)*.5
      house(b,x,enoshimaY(i<2?r:l,z),z,s-n-.04,6.217,r-l-.7,half,641+i*3)
    }
    for(const [i,[l,r,n,s]] of outerApproach.entries())
      house(b,(l+r)*.5,streetY,(n+s)*.5,s-n-.04,i%3===0?4.377:5.828,r-l-.1,half,703+i*3)
    for(const [x,z,yaw,width,k] of [[-4.937,1.393,1.283,5.29,0],[4.997,1.141,-1.327,5.317,1],[-5.986,7.13,1.521,6.537,2],[5.986,7.13,-1.521,6.537,3]])
      b.at(x-40,streetY,z-163.4,yaw,()=>house(b,0,0,-2.113,width,6.171,4.117,0,809+k*2))
  }))})
}
export function mainland(w:World){
  const b=w.kit
  b.noCast(()=>{
    highwayShore(b)
    lanes(b)
  })
  parking(b)
  standIns(w)
  pavingWorks(b)
  harbourPark(b)
  reflect(w.moving(b=>{
    if(ahead())return
    upstream(b);hillTown(b);groyne(b)
  }))
}
