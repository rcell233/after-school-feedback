import {PlaneGeometry} from 'three'
import type {Kit} from '../engine/geometry'
import {PI,half,rng,sample,type V2} from '../engine/math'
import {metal,paint,repeat} from '../engine/art'
import {foliage} from '../scenes/green'
import {along} from './blueprint'

/** Pieces shared by everything that lies past the last walkable street:
 * open ground, lanes, roofs in rows, woods. Seen from 15 m or more. */
export type Level=(x:number,z:number)=>number
export const ease=(n:number)=>{const f=Math.max(0,Math.min(1,n));return f*f*(3-2*f)}
export const steps=(a:number,b:number,n:number)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
const rail=metal('a6b5b4',.381)

/** Open ground hung over chosen columns. Each column runs from its own
 * northern to its own southern edge, so a shore may bend. The texture
 * is laid in metres and does not stretch with the size of a cell. */
export function terrain(b:Kit,xs:readonly number[],rows:number|readonly number[],reach:(x:number)=>V2,level:Level,c:string,tile='grass',freq=2.9){
  const ts=typeof rows==='number'?steps(0,1,rows):rows
  const n=xs.length-1,m=ts.length-1,g=new PlaneGeometry(1,1,n,m),p=g.attributes.position,uv=g.attributes.uv
  for(let j=0,i=0;j<=m;j++)for(let k=0;k<=n;k++,i++){
    const x=xs[k],[n0,s0]=reach(x),z=n0+(s0-n0)*ts[j]
    p.setXYZ(i,x,level(x,z),z)
    uv.setXY(i,x/freq,-z/freq)
  }
  g.computeVertexNormals()
  b.geo(g,[0,0,0],[1,1,1],paint(c,tile,.067))
  g.dispose()
}
/** A lane across that ground, with a kerb on either side. */
export function lane(b:Kit,[l,r,n,s]:readonly [number,number,number,number],level:Level,c='aaa6ac'){
  const up=(x:number,z:number)=>level(x,z)+.057,wide=r-l>s-n,d=Math.max(r-l,s-n),count=Math.ceil(d/2.7)
  terrain(b,wide?steps(l,r,count):steps(l,r,2),wide?2:count,()=>[n,s],up,c,'road',2.53)
  for(const side of [-1,1])for(let i=0;i<count;i++){
    const t=i/count,q=(i+1)/count
    const p:V2=wide?[l+(r-l)*t,side<0?n:s]:[side<0?l:r,n+(s-n)*t],e:V2=wide?[l+(r-l)*q,p[1]]:[p[0],n+(s-n)*q]
    const y=up(...p),v=up(...e),k=Math.hypot(e[0]-p[0],e[1]-p[1])
    b.box((p[0]+e[0])*.5,(y+v)*.5-.03,(p[1]+e[1])*.5,Math.hypot(k,v-y)+.01,.137,.171,repeat('cbc3b7','concrete',k/2.4,.09),0,
      [0,along(p,e),Math.atan2(v-y,k)])
  }
}
/** A strip of paving on level ground. */
export function pad(b:Kit,[l,r,n,s]:readonly [number,number,number,number],y:number,c:string,tile='paver',scale=2.168){
  b.flat((l+r)*.5,y,(n+s)*.5,r-l,s-n,repeat(c,tile,(r-l)/scale,(s-n)/scale,.148))
}
/** Post and rail along an edge nobody can reach. */
export function guard(b:Kit,p:V2,q:V2,h=.937,level:Level=()=>0){
  const d=Math.hypot(p[0]-q[0],p[1]-q[1]),n=Math.max(1,Math.round(d/2.31))
  const at=(t:number)=>level(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
  b.at(p[0],0,p[1],along(p,q),()=>{
    for(let i=0;i<n;i++){
      const y=at(i/n),v=at((i+1)/n),k=d/n
      for(const u of [h,h*.52])b.box(k*(i+.5),(y+v)*.5+u,0,Math.hypot(k,v-y)+.01,u===h?.069:.043,u===h?.069:.043,rail,0,[0,0,Math.atan2(v-y,k)])
    }
    for(let i=0;i<=n;i++)b.box(d*i/n,at(i/n)+h*.49,0,.071,h,.071,rail)
  })
}
export function kerbstones(b:Kit,l:number,r:number,z:number,c='d6cdc0'){
  b.rooted(0,0,0,-1,()=>b.box((l+r)*.5,-.112,z,r-l,.216,.19,repeat(c,'concrete',(r-l)/2.8,.096,.131)))
}
/** Masonry with a coping under the edge of raised ground. The course of
 * the crown is given in metres along the wall. */
export function masonry(b:Kit,p:V2,q:V2,crown:(t:number)=>number,foot:number,c='918372',depth=.31){
  const d=Math.hypot(p[0]-q[0],p[1]-q[1]),n=Math.max(1,Math.ceil(d/3.7))
  b.at(p[0],0,p[1],along(p,q),()=>{
    b.shape(0,0,0,[[0,foot],...steps(0,1,n).map(t=>[d*t,crown(t)] as V2),[d,foot]],depth,repeat(c,'sandstone',.413,.413,.107))
    for(let i=0;i<n;i++){
      const y=crown(i/n),v=crown((i+1)/n),k=d/n
      b.box(k*(i+.5),(y+v)*.5+.031,0,Math.hypot(k,v-y)+.011,.133,depth+.079,repeat('b9ac99','concrete',k/2.3,.1),0,[0,0,Math.atan2(v-y,k)])
    }
  })
}

export function house(b:Kit,x:number,y:number,z:number,w:number,h:number,d:number,yaw:number,seed:number){
  const r=rng(seed*71+9)
  const wall=sample(['e4d5c0','c9c2bb','b9aa99','c8d1d1','d2c9bd','d1b8a6'],r()),slate=sample(['56738a','787e88','98877e','5e666e','866956'],r())
  const flat=seed%4===0,rise=Math.min(1.413,d*.267),run=d*.5+.243
  b.at(x,y,z,yaw,()=>{
    b.base(0,-1.61,0,w,h+1.61,d,repeat(wall,'stucco',w/3.1,h/2.7,.13))
    if(flat){
      b.box(0,h+.057,0,w+.17,.187,d+.17,'9d9a97')
      b.box(0,h+.161,0,w-.143,.041,d-.143,repeat('b3b0aa','concrete',w/3,d/3))
      b.box(-w*.221,h+.513,-d*.13,1.413,.697,1.117,'cfcabd')
    }else{
      b.shape(0,h,0,[[-d*.5,0],[d*.5,0],[0,rise]],w-.02,paint(wall,'stucco'),0,[0,half,0])
      for(const s of [-1,1])b.box(0,h+rise*.5+.027,s*run*.5,w+.313,.113,Math.hypot(run,rise)+.071,repeat(slate,'shingle',w/2.3,run/1.7,.09),0,[s*Math.atan2(rise,run),0,0])
      b.box(0,h+rise+.077,0,w+.331,.121,.207,'5b606c')
    }
    const floors=Math.max(1,Math.floor(h/2.713)),n=w>6.3?3:2
    for(let i=0;i<floors;i++)for(const s of [-1,1])for(let j=0;j<n;j++){
      const u=((j+.5)/n-.5)*w,k=w/n*.537,g=i*2.713+1.547
      b.box(u,g,s*(d*.5+.017),k+.117,1.173,.049,'ece4d6')
      b.box(u,g,s*(d*.5+.047),k,1.057,.029,paint(r()>.7?'8d9aa5':'5f7486','glass',.411,-.214))
      if((i+j+seed)%3===0)b.box(u,g+.683,s*(d*.5+.147),k+.217,.067,.297,slate)
    }
    b.ao(0,.013,0,w*1.23,d*1.27,.427,true)
  })
}
/** Two crossed cards per crown and a trunk: enough beyond the last roofs. */
export function crown(b:Kit,x:number,y:number,z:number,h:number,i:number,turn:number,warm=i%2===0){
  if(h>4.7)b.box(x,y+h*.16,z,.057*h,h*.39,.053*h,paint('77605c','bark'))
  b.face(x,y+.311*h+h*.17,z,1.374*h,h,foliage(i%3,warm?'d9e4bd':'a4cda9',.03,.109),turn)
  b.face(x,y+.288*h+h*.17,z,h*1.108,h*.869,foliage((i+1)%3,'adc6a2',.031,.089),1.02+turn)
}
/** Kitchen gardens in long beds: leaf crops, beans on canes, bare soil. */
export function allotment(b:Kit,[l,r,n,s]:readonly [number,number,number,number],y:number,seed:number){
  const rand=rng(seed),w=r-l,rows=Math.max(1,Math.floor((s-n)/1.137))
  b.flat((l+r)*.5,y+.013,(n+s)*.5,w,s-n,repeat('9d7f63','sand',w/2.1,(s-n)/2.1,.05))
  for(let j=0;j<rows;j++){
    const z=n+(j+.5)*(s-n)/rows,kind=(seed+j*5)%4
    b.box((l+r)*.5,y+.061,z,w-.37,.121,.571,repeat('86684f','sand',w/1.7,.4,.04),.03)
    if(kind===3)continue
    const m=Math.floor((w-.6)/(kind===2?.93:.61))
    for(let i=0;i<m;i++){
      const x=l+.42+(i+.5)*(w-.84)/m+(rand()-.5)*.09
      if(kind===0){
        b.oval(x,y+.207,z,.337+rand()*.07,.217,.331,sample(['8fb36b','7ba568','a3bd72'],rand()),7)
        b.face(x,y+.241,z,.557,.353,foliage(i%3,'d3e8a8',.012),rand()*PI,0,-.6)
      }else if(kind===1){
        for(const k of [0,half])b.face(x,y+.303,z,.411,.437+rand()*.13,{c:'cfe3a0',tile:'tuft',wind:.014},k+rand()*.3)
      }else{
        b.rod([x-.17,y+.05,z-.19],[x+.03,y+1.517,z],.017,'b99c6b',4)
        b.rod([x+.17,y+.05,z+.19],[x-.03,y+1.517,z],.017,'b99c6b',4)
        for(const k of [.3,1.7])b.face(x,y+.813,z,.713,1.187,foliage(i%3,'bcd98f',.021),k+rand()*.4)
        b.face(x,y+.347,z,.597,.737,foliage((i+1)%3,'a5c67c',.013),rand()*1.3)
      }
    }
    if(kind===2)b.rod([l+.5,y+1.463,z],[r-.5,y+1.463,z],.016,'b99c6b',4)
  }
}
