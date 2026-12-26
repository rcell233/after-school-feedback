import {respectsFlow} from './conveyor.ts'
import type {V2} from '../engine/math'
import type {Ground} from './surface.ts'
type Veto=(x:number,z:number)=>boolean
export interface PathStats { expanded:number; ms:number; reached:boolean; length:number; cells:number }
const SQ=Math.SQRT2
/** Long-distance clicks run on a metre grid independent of the currently
 * visible sections. Every proposed shortcut is checked against the real
 * polygons, including the maximum climb between neighbouring footfalls. */
export class CityPaths {
  readonly d=.213
  private columns:number
  private rows:number
  private x0:number
  private z0:number
  private pass:Uint8Array
  private near:Uint8Array
  private links:Uint16Array
  private open:Uint32Array
  private done:Uint32Array
  private cost:Float32Array
  private prev:Int32Array
  private heights:Float32Array
  private id=0
  private tested=0
  private g:Ground
  private queue:number[]=[]
  private scores:number[]=[]
  private sweep=0
  last:PathStats={expanded:0,ms:0,reached:false,length:0,cells:0}
  constructor(g:Ground){
    this.g=g
    const [l,r,n,s]=g.plan.extent
    this.x0=l-1;this.z0=n-1
    this.columns=Math.ceil((r-l+2)/this.d);this.rows=Math.ceil((s-n+2)/this.d)
    const count=this.columns*this.rows
    this.pass=new Uint8Array(count)
    this.near=new Uint8Array(count)
    this.links=new Uint16Array(count)
    this.open=new Uint32Array(count)
    this.done=new Uint32Array(count)
    this.cost=new Float32Array(count)
    this.prev=new Int32Array(count)
    this.heights=new Float32Array(count)
  }
  private x(k:number){return this.x0+k%this.columns*this.d}
  private z(k:number){return this.z0+Math.floor(k/this.columns)*this.d}
  private k(x:number,z:number){return Math.round((x-this.x0)/this.d)+Math.round((z-this.z0)/this.d)*this.columns}
  private free(k:number){
    if(k<0||k>=this.pass.length)return false
    const flags=this.pass
    if(flags[k])return flags[k]===1
    const x=this.x(k),z=this.z(k)
    this.tested++
    if(!this.g.navigable(x,z)){flags[k]=2;return false}
    flags[k]=1;this.heights[k]=this.g.height(x,z)
    if(this.g.nearEdge(x,z))this.near[k]=1
    return true
  }
  edge(x:number,z:number,u:number,v:number){
    const a=this.k(x,z),b=this.k(u,v)
    if(!this.free(a)||!this.free(b)||Math.abs(this.heights[a]-this.heights[b])>.233)return false
    return this.g.clear(x,z,u,v)
  }
  private corridor(a:number,k:number,j:number,x:number,z:number,u:number,v:number){
    if(!this.near[a]&&!this.near[k]&&Math.abs(this.heights[k]-this.heights[a])<.071)return true
    const bit=1<<j,keys=this.links
    if(!(keys[a]&bit)){
      const ok=this.g.clear(x,z,u,v)
      keys[a]|=ok?(bit|bit<<8):bit
      if(!this.g.plan.conveyors){
        const reverse=1<<(j^(j<4?1:3))
        keys[k]|=ok?(reverse|reverse<<8):reverse
      }
    }
    return !!(keys[a]&(bit<<8))
  }
  warm(limit=750){
    const end=Math.min(this.pass.length,this.sweep+limit)
    while(this.sweep<end)this.free(this.sweep++)
  }
  private put(k:number,s:number){
    let i=this.queue.length
    const list=this.queue,c=this.scores
    while(i){
      const j=(i-1)>>1
      if(c[j]<=s)break
      list[i]=list[j];c[i]=c[j];i=j
    }
    list[i]=k;c[i]=s
  }
  private pop(){
    const list=this.queue,c=this.scores,k=list[0]
    const end=list.pop()!,score=c.pop()!,n=list.length
    if(n){
      let i=0
      while(i*2+1<n){
        let j=i*2+1
        if(j+1<n&&c[j+1]<c[j])j++
        if(c[j]>=score)break
        list[i]=list[j];c[i]=c[j];i=j
      }
      list[i]=end;c[i]=score
    }
    return k
  }
  find(from:V2,to:V2,reach=.08,avoid?:Veto,limit=Infinity):V2[]{
    const start=performance.now(),[x,z]=from,[u,v]=to
    const {g,columns:n,queue,scores,d,cost,done,prev,open,heights}=this
    const tag=++this.id
    this.last={expanded:0,ms:0,reached:false,length:0,cells:0}
    const last=this.last
    const clear=([a,b]:V2,[c,f]:V2)=>{
      if(!g.clear(a,b,c,f))return false
      if(avoid){
        const len=Math.ceil(Math.hypot(c-a,f-b)/.157)
        for(let i=1;i<=len;i++)if(avoid(a+(c-a)*i/len,b+(f-b)*i/len))return false
      }
      return true
    }
    const finish=(path:V2[])=>{
      last.ms=+(performance.now()-start).toFixed(3);last.cells=this.tested
      let a=x,b=z
      for(const [q,r] of path){last.length+=Math.hypot(q-a,r-b);a=q;b=r}
      last.reached=Math.hypot(a-u,b-v)<=Math.max(reach,.164)
      return path
    }
    if(clear(from,to))return finish([[u,v]])
    queue.length=scores.length=0
    const seed=this.k(x,z)
    let best=Math.hypot(x-u,z-v),end=-1
    for(let ring=1;ring<=3&&!queue.length;ring++)for(let i=-ring;i<=ring;i++)for(let j=-ring;j<=ring;j++){
      if(ring>1&&Math.max(Math.abs(i),Math.abs(j))!==ring)continue
      const k=seed+i+j*n
      if(!this.free(k))continue
      const a=this.x(k),b=this.z(k)
      if(!clear(from,[a,b]))continue
      cost[k]=Math.hypot(x-a,z-b)/d
      prev[k]=-1
      open[k]=tag
      this.put(k,cost[k]+Math.hypot(u-a,v-b)/d)
    }
    // Each step is shorter than the diameter at a point obstacle. Corner
    // cutting is still disallowed so the follower cannot skim a railing.
    const steps=[1,-1,n,-n,n+1,n-1,1-n,-1-n]
    const horizontal=[0,0,0,0,1,-1,1,-1]
    const maxDistance=reach>.15?reach:.154
    const straightTarget=g.walkable(u,v)
    const directed=straightTarget&&g.plan.conveyors
    while(queue.length&&last.expanded<limit){
      const a=this.pop()
      if(done[a]===tag)continue
      done[a]=tag
      last.expanded++
      const px=this.x(a),pz=this.z(a)
      const r=Math.hypot(px-u,pz-v)
      // The nearest cell may be beyond a one-way tread. Accept a real
      // forward link into the target even if its cell is a little farther.
      if(directed&&r<=.4&&clear([px,pz],to)){best=r;end=a;break}
      if(r<best){
        best=r;end=a
        if(r<=maxDistance&&(!directed||reach>.15))break
      }
      if(!straightTarget&&end>=0&&r>best+7&&last.expanded>1089)break
      for(let j=0;j<8;j++){
        const k=a+steps[j]
        if(done[k]===tag||!this.free(k)||Math.abs(heights[k]-heights[a])>.233)continue
        if(j>3&&(!this.free(a+horizontal[j])||!this.free(k-horizontal[j])))continue
        const step=cost[a]+(j>3?SQ:1)
        if(open[k]===tag&&step>=cost[k]-.0001)continue
        const gx=this.x(k),gz=this.z(k)
        if(g.plan.conveyors&&!respectsFlow(g.plan.conveyors,px,pz,gx,gz))continue
        if(avoid?.(gx,gz))continue
        if(!this.corridor(a,k,j,px,pz,gx,gz))continue
        open[k]=tag;prev[k]=a;cost[k]=step
        const dx=Math.abs(gx-u),dz=Math.abs(gz-v)
        const octile=(Math.max(dx,dz)+.41421356*Math.min(dx,dz))/d
        this.put(k,step+octile*1.064)
      }
    }
    if(end===-1)return finish([])
    const back:V2[]=[]
    if(straightTarget&&clear([this.x(end),this.z(end)],to)&&best<=Math.max(.4,reach))back.push([u,v])
    for(let q=end;q!==-1;q=prev[q])back.push([this.x(q),this.z(q)])
    back.push(from)
    const out:V2[]=[]
    for(let i=back.length-1;i>0;){
      // Exponentially increasing strides, followed by a binary search,
      // bound shortcut testing even on winding paths hundreds of metres long.
      let ok=i-1,no=-1
      for(let leap=2;i-leap>=0;leap*=2){
        if(!clear(back[i],back[i-leap])){no=i-leap;break}
        ok=i-leap
      }
      while(ok-no>1){
        const mid=(ok+no)>>1
        if(clear(back[i],back[mid]))ok=mid
        else no=mid
      }
      if(!clear(back[i],back[ok]))break
      out.push(back[ok]);i=ok
    }
    return finish(out)
  }
}
