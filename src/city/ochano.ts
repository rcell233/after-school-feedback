import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import type {Dye,Paint} from '../engine/art'
import type {Rect} from './blueprint.ts'
import {ochanoY,lanes,limitWorks,guardLines,ochaDatum,ochaLon,ochaEast,lowerLimit} from './ochanoPlan.ts'
import {ahead} from '../engine/packet.ts'
import {jr} from './railWiring.ts'
export {ochanoTown,ochanoY} from './ochanoPlan.ts'
export {ochanoFrames,ochanoPorts,ochanoJoins} from './ochanoPorts.ts'

const tarmac=(x:number,z:number)=>ochanoY(x,z)<ochaDatum(z)-.025
const sorted=(v:number[])=>[...new Set(v)].sort((a,b)=>a-b)
const cement:Dye={c:'cbbcb2',tile:'concrete',gloss:.169}
const brown:Dye={c:'5d4145',gloss:.42}
const yellow:Dye={c:'edbf59',tile:'tile',gloss:.204}
const cuts=[65.22,75.924]
function plane(b:Kit,l:number,r:number,n:number,s:number,offset:number,p:Paint){
  const delta=ochaDatum(s)-ochaDatum(n),len=Math.hypot(s-n,delta)
  b.face((l+r)/2,(ochaDatum(n)+ochaDatum(s))/2+offset,(n+s)/2,r-l,len,p,0,0,-Math.PI/2-Math.atan2(delta,s-n))
}
function stripe(b:Kit,x:number,z:number,w:number,d:number,p:Paint,y=0){
  const edges=sorted([z-d/2,...cuts.filter(q=>q>z-d/2&&q<z+d/2),z+d/2])
  for(let j=1;j<edges.length;j++)plane(b,x-w/2,x+w/2,edges[j-1],edges[j],y,p)
}
/** Partition the paving into coplanar strips at the real changes of slope.
 * The UVs are keyed to world coordinates, so the road and stone courses
 * match across every renderer-owned rectangular slice. */
function plaza(b:Kit,bounds:Rect){
  const [l,r,n,s]=bounds
  const xs=sorted([l,r,...lanes.flatMap(f=>[f[0],f[1]]).filter(x=>x>l&&x<r),...[-10.8,10.8,24.56].filter(x=>x>l&&x<r)])
  const zs=sorted([n,s,...[...lanes.flatMap(f=>[f[2],f[3]]),...cuts,34,42.8,47.48,56.28].filter(z=>z>n&&z<s)])
  for(let iz=1;iz<zs.length;iz++){
    const a=zs[iz-1],d=zs[iz],z=(a+d)/2
    for(let ix=1;ix<xs.length;ix++){
      const u=xs[ix-1],v=xs[ix],x=(u+v)/2
      // No street paving beneath the shop's flush timber sill.
      if(x>10.8&&x<24.56&&(z>34&&z<42.8||z>47.48&&z<56.28))continue
      const road=tarmac(x,z),main=Math.abs(x)<10.8
      const tile=road?'road':main?'ceramic':z<3?'paver':'concrete'
      const c=road?(main?'b5afb2':'a3a1a6'):main?(z<-.4?'d8c8b2':'e4ccb4'):z<4?'c9b3aa':'d4cccc'
      const f=road?3.869:main?2.058:2.473
      const dye:Dye={c,tile,gloss:road?.189:.144,rect:[u/f,-d/f,(v-u)/f,(d-a)/f]}
      plane(b,u,v,a,d,road?-.074:0,dye)
      if(road)continue
      for(const q of [u,v])if(tarmac(q+(q===u?-.002:.002),z)){
        b.rod([q,ochaDatum(a)-.032,a],[q,ochaDatum(d)-.032,d],.042,cement,0,.042)
      }
      for(const t of [a,d])if(tarmac(x,t+(t===a?-.002:.002))){
        b.box(x,ochaDatum(t)-.033,t,v-u,.082,.104,cement)
      }
    }
  }
}
function tactile(b:Kit){
  const h=6.124
  const ends=[[-61.528,-2.103],[2.063,22.991],[27.063,74.335],[79.587,95.915]]
  for(const s of [-1,1]){
    for(const [a,c] of ends){
      const x=8.615*s
      const n=Math.ceil((c-a)/1.828),d=(c-a)/n
      for(let j=0;j<n;j++){
        const z=a+(j+.5)*d
        stripe(b,x,z,.316,d+.012,{...yellow,rep:[.33,d/.822]},.011)
      }
      for(const i of [-1,1])stripe(b,x+i*.092,(a+c)/2,.023,c-a,'ffe28d',.015)
      for(const z of [a+.206,c-.206])stripe(b,x,z,.639,.398,{c:'ffc658',tile:'tile'},.017)
    }
    for(const z of [-58.583,3.651,72.343,80.404]){
      stripe(b,s*(h+1.19),z,2.261,.377,yellow,.018)
      stripe(b,s*(h+.501),z,.737,.663,{c:'e8bc50',tile:'tile'},.02)
    }
    for(const [a,c] of guardLines){
      for(const dist of [h-.281,h-.404])stripe(b,s*dist,(a+c)*.5,.034,c-a,'8a7780',-.065)
      stripe(b,s*(h-.562),(a+c)/2,.093,c-a,'dfd7cf',-.063)
      const n=Math.max(1,Math.round((c-a)/1.92))
      for(let i=0;i<n;i++){
        const x=s*6.19,z=a+(c-a)*(i+.5)/n
        const top=ochaDatum(z),w=(c-a)/n- .109
        const bar=(k:number)=>[x,ochaDatum(z+w*k),z+w*k] as [number,number,number]
        const p=bar(-.5),q=bar(.5),p1=bar(-.407),q1=bar(.407)
        b.line([[x,p[1],p[2]],[x,p[1]+.752,p[2]],[x,p1[1]+.876,p1[2]],
          [x,q1[1]+.876,q1[2]],[x,q[1]+.752,q[2]],[x,q[1],q[2]]],.041,brown,6)
        for(const f of [.259,.652])b.rod([x,p[1]+f,p[2]],[x,q[1]+f,q[2]],.024,brown,0)
        if(i%3===1){
          // Follow the grade. The cast frame covers both gutter joints
          // without clipping the white edge marking further in the lane.
          stripe(b,s*5.825,z,.391,.756,'5e5560',-.061)
          stripe(b,s*5.825,z,.327,.679,{c:'90848b',tile:'mesh'},-.057)
          b.box(x,top+.672,z-w*.5,.094,.068,.104,'ffd167')
        }
      }
    }
    for(const [a,c] of [[-60.138,-54.284],[-51.803,-11.721],[10.660,26.233],[29.488,68.637],[84.86,95.336]]){
      const num=Math.ceil((c-a)/5.739)
      for(let i=0;i<num;i++)stripe(b,s*3.024,a+(i+.45)*(c-a)/num,.112,(c-a)/num*.481,'f3eddb',-.063)
    }
    stripe(b,s*.094,(-56.262-10.21)*.5,.062,46.052,'e9c78e',-.065)
    stripe(b,s*.091,(8.418+68.216)*.5,.061,59.798,'dfb779',-.065)
    stripe(b,s*.094,90.197,.062,11.656,'e2b786',-.065)
    for(const z of [-9.018,6.547,69.802,83.196])stripe(b,3.021*s,z,4.812,.327,'efead6',-.065)
  }
  for(const z of [-58.576,-6.858,4.238,72.622,80.984]){
    const d=z<0?2.926:2.831
    for(let k=-6;k<=6;k++)stripe(b,k*.869,z,.396,d,'fff6e5',-.062)
  }
  for(const [x,z,w,l] of [[-8.687,.048,3.031,3.139],[8.041,.062,3.084,3.142],
    [8.886,25.027,3.106,3.193],[-8.697,76.932,2.993,4.163],[8.718,76.942,3.083,4.139]]){
    for(let k=-2;k<=2;k++)stripe(b,x,z+k*l*.197,w,l*.092,'fef5e0',-.061)
  }
  for(const [x,z] of [[-1.651,-1.034],[-2.956,-36.602],[4.801,37.277],[-4.63,64.212],
    [36.044,50.624],[14.787,24.286],[-29.926,14.417],[-18.694,76.426]]){
    const y=ochanoY(x,z)
    b.cyl(x,y+.004,z,.331,.012,{c:'504758',gloss:.394},16)
    b.flat(x,y+.012,z,.439,.441,{c:'968785',tile:'mesh'})
  }
}
function crossLanes(b:Kit){
  // Paint footprints, grates and gutter stones vary by cross-street.
  // A road along the back of the shops has no centre marking.
  for(const [x,n,s,width] of [
    [-57.143,2.077,74.486,3.67],[-31.055,2.217,74.486,2.746],
    [36.006,27.861,74.155,2.784],[42.262,2.113,22.991,2.637]
  ]){
    const d=s-n
    for(let side of [-1,1]){
      const u=x+(width*.5-.136)*side
      stripe(b,u,(n+s)/2,.062,d,'dedad4',-.064)
      for(let j=0;j<Math.ceil(d/7.947);j++){
        const z=n+(j+.389)*d/Math.ceil(d/7.947)
        stripe(b,u-.139*side,z,.183,.614,{c:'696872',tile:'mesh'},-.062)
        stripe(b,u-.018*side,z,.148,.658,'86818a',-.061)
      }
    }
    for(let end of [-1,1]){
      const z=end<0?n+.997:s-.994
      stripe(b,x,z,width*.814,.208,'f7edcf',-.063)
      for(let j=0;j<3;j++){
        const v=z-end*(1.253+j*.526)
        b.flat(x,ochanoY(x,v)+.015,v,.487,.514,b.art.label('止まれ'[j],'f8ebcc','',.059,1,21),end===-1?0:Math.PI)
      }
    }
    for(let i=1;i<d/17;i++){
      const v=n+i*14.72
      b.cyl(x+.441,ochanoY(x,v)+.004,v,.366,.012,brown,12)
      b.flat(x+.441,ochanoY(x,v)+.015,v,.537,.521,{c:'806c5e',tile:'mesh'})
    }
  }
  for(const [a,d,z] of [[-61.776,-8.73,.078],[8.448,60.552,.078],[10.754,60.618,25.078],
    [-60.941,-10.231,76.917],[10.231,60.391,76.917]]){
    for(let s of [-1,1]){
      stripe(b,(a+d)*.5,z+s*1.542,d-a,.047,'e3d9cb',-.068)
      const n=Math.ceil((d-a)/5.307)
      for(let i=0;i<n;i++){
        const x=a+(i+.56)*(d-a)/n
        if(Math.abs(ochanoY(x,z+s*2.186)-ochaDatum(z+s*2.186))>.013)continue
        stripe(b,x,z+s*1.97,.348,.264,{c:'76757f',tile:'mesh'},.013)
      }
    }
  }
}
function roadworks(b:Kit){
  for(const [k,area] of limitWorks.entries()){
    const [a,c,d,e]=area,x=(a+c)/2,z=(d+e)/2,rev=c-a<e-d
    const L=Math.max(c-a,e-d),n=Math.ceil(L/2.506)
    for(let j=0;j<n;j++){
      const t=((j+.5)/n-.5)*L,q=rev?x:x+t,s=rev?z+t:z
      const w=L/n,h=1.937+.246*(k%2),low=Math.min(ochanoY(q,s),ochaDatum(s)-.089)
      b.at(q,low,s,rev?Math.PI/2:0,()=>{
        b.box(0,h/2-.105,0,w+.032,h+.369,.437,{c:'c5c8c6',tile:'steel',gloss:.174})
        b.box(w/2,h/2,.008,.069,h+.187,.471,{c:'909193',gloss:.518})
        for(const side of [-1,1]){
          b.box(0,.347,.234*side,w,.129,.043,'557787')
          b.box(0,.223,.235*side,w,.043,.043,'75adac')
          if(j%4===1)b.label(0,1.339,.249*side,1.476,.423,'工 事 中','395b78','f2ebd4',.14,side>0?0:Math.PI)
        }
      })
    }
  }
}
export function ochanoFabric(w:World){
  if(ahead())return
  const b=w.kit
  b.rooted(0,0,0,-1,()=>{
  plaza(b,[ochaLon,ochaEast,-3.55,lowerLimit])
  plaza(b,[-10.8,10.8,-56.349,-3.55])
  plaza(b,[-27.52,23.991,-70.027,-56.349])
  tactile(b)
  crossLanes(b)
  })
  roadworks(b)
  // A structural deck ends before the railway clearance and is separated
  // from the river girders, which can be seen from the street and trains.
  const {soffit,top,z,length,halfWidth}=jr.deck
  b.box(0,(top+soffit)*.5,z,halfWidth*2,top-soffit,length,{c:'7f7e88',tile:'concrete',rep:[12,21]})
  b.box(0,-4.913,-3.326,126.361,9.632,.297,{c:'979186',tile:'sandstone',rep:[47.118,4.021]})
  b.box(-1.479,-4.947,-56.619,51.546,9.713,.326,{c:'917f79',tile:'sandstone',rep:[17.381,3.814]})
  for(const s of [-1,1]){
    for(const z of [-4.148,-29.3,-55.91]){
      b.box(s*8.819,-6.231,z,1.229,11.271,.817,{c:'857a79',tile:'concrete',rep:[.871,4.124]})
      b.box(s*8.819,-1.148,z,1.919,1.071,.938,'9c9690')
    }
    // The steel fascia stops beneath the ceramic walking surface.
    b.box(10.659*s,-.509,-29.944,.254,.97,52.791,{c:'829696',tile:'steel',rep:[.232,14.25]})
    b.box(10.614*s,-1.277,-42.617,.23,1.566,24.843,'78959a')
    for(let j=0;j<17;j++)b.box(10.597*s,-1.166,-30.357-1.524*j,.282,1.948,.068,'678487')
  }
}
