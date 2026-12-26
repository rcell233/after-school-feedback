import * as T from 'three'
import type {Sight} from './sight'

type Run={from:number,to:number,channel:number,mask:number}
const solid=1,translucent=2
const ordinary=-1

/**
 * A Kit draw can contain an entire street. Cache two index lists into the
 * same immutable vertex buffer, one for opaque paint and one for the
 * fade passes. The original draw remains available to sunlight, reflections,
 * picking and the next frame. No memory is allocated for an uncut batch.
 *
 * Primitive indices are appended in authoring order. Each triangle carries
 * one identity (unmarked, rooted, or a structural address). Never reorder
 * surviving triangles: adjacent trim sometimes shares a depth value.
 */
export class SurfaceIndex {
  private readonly source:T.BufferGeometry
  private readonly runs:Run[]
  private constructor(source:T.BufferGeometry,runs:Run[]){
    this.source=source
    this.runs=runs
  }
  private opaque?:T.BufferGeometry
  private faded?:T.BufferGeometry

  static forBatch(g:T.BufferGeometry){
    const a=g.getAttribute('footing')?.array,idx=g.index?.array
    if(!a||!idx||idx.length<768||g.groups.length||g.drawRange.start||g.drawRange.count!==Infinity)return
    const runs:Run[]=[]
    let last:Run|undefined
    for(let i=0;i<idx.length;i+=3){
      const n=4*idx[i],tag=a[n+3]
      const channel=tag< -250?Math.round(a[n]*.01)*4+Math.round(a[n+1]*.01):ordinary
      if(last?.channel===channel)last.to=i+3
      else{
        last={from:i,to:i+3,channel,mask:0}
        runs.push(last)
      }
    }
    if(runs.length>1)return new SurfaceIndex(g,runs)
  }

  private gather(bit:number,geometry:T.BufferGeometry|undefined,count:number,changed:number){
    const src=this.source.index!
    if(!count||count===src.count)return
    const g=geometry??indexBuffer(this.source)
    if(!geometry||(changed&bit)!==0){
      const ix=g.index!
      let cursor=0
      for(const {from,to,mask} of this.runs){
        if(!(mask&bit))continue
        ix.array.set(src.array.subarray(from,to),cursor)
        cursor+=to-from
      }
      ix.clearUpdateRanges()
      ix.addUpdateRange(0,count)
      ix.needsUpdate=true
      g.setDrawRange(0,count)
    }
    return g
  }

  select(mesh:T.Mesh,sight:Sight,alpha:number,opaque:SurfaceRange[],faded:SurfaceRange[]){
    let changed=0,stable=0,moving=0
    for(const run of this.runs){
      const id=run.channel
      const opacity=id<0?alpha:alpha*sight.opacity(id)
      const mask=opacity<=.001?0:opacity<.999?translucent:solid
      changed|=run.mask^mask
      run.mask=mask
      if(mask&solid)stable+=run.to-run.from
      if(mask&translucent)moving+=run.to-run.from
    }
    const source=this.source
    const a=this.gather(solid,this.opaque,stable,changed)
    if(a){this.opaque=a;opaque.push({mesh,geometry:a,source})}
    const b=this.gather(translucent,this.faded,moving,changed)
    if(b){this.faded=b;faded.push({mesh,geometry:b,source})}
  }
}

export function indexBuffer(src:T.BufferGeometry,indices?:number[]){
  const g=new T.BufferGeometry()
  for(const [name,attribute] of Object.entries(src.attributes))g.setAttribute(name,attribute)
  g.boundingSphere=src.boundingSphere
  g.boundingBox=src.boundingBox
  if(indices){
    if(indices.length)g.setIndex(indices)
    else{g.setIndex(src.index);g.setDrawRange(0,0)}
  }else{
    const n=src.index!.count
    const a=src.index!.array instanceof Uint32Array?new Uint32Array(n):new Uint16Array(n)
    g.setIndex(new T.BufferAttribute(a,1).setUsage(T.DynamicDrawUsage))
  }
  src.addEventListener('dispose',()=>g.dispose())
  return g
}

// At a landing below a station slab, the only visible triangles of
// the floor above are the tagged descending flights. Do this *after*
// the shadow pass. Clipping to the particular tread remains per-pixel.
const landings=new WeakMap<T.BufferGeometry,Map<number,T.BufferGeometry>>()
export function landingIndex(src:T.BufferGeometry,shaft:T.Vector4){
  const {x:side,y:level}=shaft
  const idx=src.index?.array
  if(!idx||src.groups.length||src.drawRange.start||src.drawRange.count!==Infinity)return
  const key=2*Math.round(level*100)+Number(side>0)
  let views=landings.get(src)
  if(!views)landings.set(src,views=new Map())
  const cached=views.get(key)
  if(cached)return cached
  const a=src.getAttribute('footing')?.array
  const keep:number[]=[]
  if(a)for(let i=0;i<idx.length;i+=3){
    const n=idx[i]*4
    // All three vertices of a triangle have one identity. Allow a small
    // tolerance on the GPU's discard edges (centimetres in the buffer).
    if(Math.abs(a[n+3]+200)>20||Math.abs(a[n+2]-level*100)>18.1||a[n+1]*side>2.11)continue
    keep.push(idx[i],idx[i+1],idx[i+2])
  }
  const result=keep.length===idx.length?src:indexBuffer(src,keep)
  views.set(key,result)
  return result
}

export type SurfaceRange={mesh:T.Mesh,geometry:T.BufferGeometry,source:T.BufferGeometry}
