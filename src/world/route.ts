import {clearsFurniture} from './walkSpan'
import type {World} from './world'
import type {V2} from '../engine/math'
/** A short grid search on the current footprint. Visibility pruning keeps paths smooth
 * around furniture and narrow landings. Keyboard movement always cancels it. */
export function pathTo(w:World,tx:number,tz:number,stop=.1,from?:V2):V2[]{
  const step=.185
  const [x,z]=from??[w.player.x,w.player.z]
  const limit=23000
  const ok=(a:number,b:number)=>w.inside(a,b)&&!w.actors.some(v=>v!==w.player&&v.solid&&v.root.visible&&Math.hypot(v.x-a,v.z-b)<.46)
  const door=(x:number,z:number)=>w.exits.some(e=>e.accepts(x,z,false)===true)
  const pass=(p:V2,q:V2)=>{
    if(!clearsFurniture(p,q,w.barriers,door))return false
    const n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/.1)
    for(let i=1;i<=n;i++)if(!ok(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n))return false
    return true
  }
  if(pass([x,z],[tx,tz]))return [[tx,tz]]
  const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
  type Point={i:number,j:number,p:V2,prev?:Point}
  const start:Point={i:0,j:0,p:[x,z]}
  const queue:Point[]=[start],marked=new Set([0])
  let nearest=start,best=Math.hypot(x-tx,z-tz)
  for(let q=0;q<queue.length&&q<limit&&best>stop;q++){
    const prev=queue[q]
    for(const [a,b] of dirs){
      const i=prev.i+a,j=prev.j+b,idx=i*1024+j
      if(marked.has(idx))continue
      const p:V2=[x+step*i,z+step*j]
      if(!ok(...p)){marked.add(idx);continue}
      if(a&&b&&(!ok(p[0],prev.p[1])||!ok(prev.p[0],p[1])))continue
      if(!pass(prev.p,p))continue
      marked.add(idx)
      const v={i,j,p,prev},d=Math.hypot(tx-p[0],tz-p[1])
      queue.push(v)
      if(d<best){best=d;nearest=v}
    }
  }
  const reverse:V2[]=[]
  for(let p:Point|undefined=nearest;p;p=p.prev)reverse.push(p.p)
  const result:V2[]=[]
  let i=reverse.length-1
  while(i>0){
    let n=0
    while(n<i-1&&!pass(reverse[i],reverse[n]))n++
    result.push(reverse[n])
    i=n
  }
  return result
}
