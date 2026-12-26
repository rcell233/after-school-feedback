import * as T from 'three'
import type {World} from '../world/world'
import {SurfaceIndex,landingIndex,type SurfaceRange} from './surfaceIndex'

type Footprint={plain:boolean,channels:number[]}
type Batch={mesh:T.Mesh,coverage?:{value:number},foot:Footprint}
type SiteMeta={count:number,batches:Batch[],details:T.Object3D[]}

const cache=new WeakMap<T.BufferGeometry,Footprint>()

// A merged sign atlas may serve many buildings, including untagged signs.
// The same packed identity is used on workers and in assembly() in lightShaders.
function footprint(geometry:T.BufferGeometry):Footprint{
  const saved=cache.get(geometry)
  if(saved)return saved
  const a=geometry.getAttribute('footing')?.array
  const indices=new Set<number>()
  let plain=!a
  if(a)for(let i=0;i<a.length;i+=4){
    const x=a[i],y=a[i+1],z=a[i+2],tag=a[i+3]
    if(i&&tag===a[i-1]&&z===a[i-2]&&y===a[i-3]&&x===a[i-4])continue
    if(tag< -250)indices.add(4*Math.round(x*.01)+Math.round(y*.01))
    else plain=true
  }
  const result={plain,channels:[...indices]}
  cache.set(geometry,result)
  return result
}

function inspectSite(w:World):SiteMeta{
  const batches:Batch[]=[],details:T.Object3D[]=[]
  w.scene.traverse(o=>{
    // Light shafts, dust and contact shading leave with their own room.
    if((o instanceof T.Sprite||o instanceof T.Points||o instanceof T.Mesh)&&
       o.material.transparent&&!o.material.depthWrite&&
       !o.layers.isEnabled(3)&&(o.material.blending===T.AdditiveBlending||o.material.defines?.BLENDED||o.material.defines?.DAYLIGHT))
      details.push(o)
    if(!(o instanceof T.Mesh))return
    const m=o.material
    if(!(m instanceof T.ShaderMaterial)||m.defines?.BLENDED||m.defines?.ACTOR)return
    // Include cutaways even if the first frame finds them closed.
    if(o.layers.isEnabled(3)||m.defines?.CUTAWAY)
      batches.push({mesh:o,coverage:m.uniforms.coverage,foot:footprint(o.geometry)})
  })
  return {count:w.scene.children.length,batches,details}
}

const sites=new WeakMap<World,SiteMeta>()
const subsets=new WeakMap<T.Mesh,SurfaceIndex|null>()
export function planSurfaces(site:World){
  let meta=sites.get(site)
  if(!meta||meta.count!==site.scene.children.length){
    meta=inspectSite(site)
    sites.set(site,meta)
  }
  const {sight,common}=site.light
  const skipStable:T.Mesh[]=[],skipMoving:T.Mesh[]=[],moving:T.Mesh[]=[],upper:number[]=[]
  const ranges:SurfaceRange[]=[],opaque:SurfaceRange[]=[]
  const plane=common.floorPlane.value
  const atLanding=plane.w===3&&plane.x===0&&plane.y===0&&plane.z<0
  let minimum=1,maximum=0
  for(const {mesh,coverage,foot} of meta.batches){
    if(!mesh.visible||!mesh.layers.isEnabled(3))continue
    if(atLanding&&!coverage&&mesh.name.startsWith('set/')){
      const source=mesh.geometry,geometry=landingIndex(source,common.shaft.value)
      if(geometry){
        if(source!==geometry)opaque.push({source,mesh,geometry})
        // A stair (tag -2) has no sight channel or soft prop mask.
        skipMoving.push(mesh)
        continue
      }
    }
    const alpha=coverage?.value??1
    let stable=false,high=0
    if(alpha>.001){
      const fade=common.setAlpha.value
      stable=foot.plain&&alpha>=.999
      if(foot.plain&&alpha<.999){
        high=alpha*fade
        minimum=Math.min(minimum,high)
      }
      let masked=false
      for(const channel of foot.channels){
        const show=sight.opacity(channel)*alpha
        if(show<.999)masked=true
        if(show>=.999)stable=true
        else if(show>.001){
          minimum=Math.min(minimum,show*fade)
          high=Math.max(high,show*fade)
        }
      }
      if((masked||high&&stable)&&mesh.name.startsWith('set/')){
        let subset=subsets.get(mesh)
        if(subset===undefined){
          subset=SurfaceIndex.forBatch(mesh.geometry)??null
          subsets.set(mesh,subset)
        }
        subset?.select(mesh,sight,alpha,opaque,ranges)
      }
    }
    if(!stable)skipStable.push(mesh)
    if(!high)skipMoving.push(mesh)
    else{moving.push(mesh);upper.push(high);maximum=Math.max(maximum,high)}
  }
  const occupants:T.Mesh[]=[]
  function submitOccupant(mesh:typeof site.player.body,show:number){
    mesh.material.uniforms.coverage.value=show
    if(show>=.999)return
    skipStable.push(mesh)
    if(show<=.001)return
    occupants.push(mesh);moving.push(mesh);upper.push(show)
    minimum=Math.min(minimum,show);maximum=Math.max(maximum,show)
  }
  for(const {actor,slot} of site.counterSections){
    if(!actor.root.visible||actor===site.player)continue
    submitOccupant(actor.body,sight.visibility(slot))
  }
  return {site,occupants,ranges,opaque,details:meta.details,batches:meta.batches,skipStable,skipMoving,moving,minimum,maximum,upper}
}
export type SurfacePlan=ReturnType<typeof planSurfaces>
