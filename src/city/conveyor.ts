import type {Conveyor} from './blueprint.ts'

const runs=new WeakMap<Conveyor,ReturnType<typeof tangents>>()
function tangents(c:Conveyor){
  const dx=c.b[0]-c.a[0],dz=c.b[1]-c.a[1]
  const l=Math.hypot(dx,dz)
  return {u:dx/l,v:dz/l,l}
}
function track(c:Conveyor){
  let t=runs.get(c)
  if(!t){t=tangents(c);runs.set(c,t)}
  return t
}
export function carrierAt(list:readonly Conveyor[],x:number,z:number){
  for(const c of list){
    const {u,v,l}=track(c)
    const dx=x-c.a[0],dz=z-c.a[1]
    const d=dx*u+dz*v
    if(d>=0&&d<l+.013&&Math.abs(dx*v-dz*u)<c.width*.5+.025)return track(c)
  }
}
/** Segment clipping in the machine's own frame. Staircases physically next
 * to the belt remain bidirectional, including on diagonals at each landing. */
export function respectsFlow(list:readonly Conveyor[],x:number,z:number,X:number,Z:number){
  for(const c of list){
    const {u,v,l}=track(c)
    const ds=(X-x)*u+(Z-z)*v
    if(ds>=-1e-7)continue
    const dx=x-c.a[0],dz=z-c.a[1]
    const s=dx*u+dz*v
    if(s<0||s+ds>l)continue
    const h=dx*v-dz*u,dh=(X-x)*v-(Z-z)*u
    const h0=h+dh*Math.max(0,(l-s)/ds),h1=h+dh*Math.min(1,-s/ds)
    if(Math.min(h0,h1)<c.width*.5&&Math.max(h0,h1)>-c.width*.5)return false
  }
  return true
}
