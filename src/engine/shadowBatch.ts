import * as T from 'three'

// Only these procedural patterns are opaque at every texel, including
// the mip chain. A new texture keeps its own alpha test by default.
const solid=new Set([
  'plain','glass','stucco','shingle','siding','sandstone','mosaic','pavement',
  'ceramic','bark','sand','grass','mesh','speaker','brick','tile','paver',
  'check','concrete','blinds','wood','floor','tatami','steel','cloth','road'
])

function eligible(o:T.Object3D):o is T.Mesh{
  if(!(o instanceof T.Mesh)||!o.visible||!o.layers.isEnabled(1)||!o.name.startsWith('set/')||
     !solid.has(o.name.slice(4))||!o.geometry.index||o.material.transparent||
     o.material.defines?.TRACK_WINDOW||o.material.defines?.ACTOR)return false
  // Kit geometry is baked in its parent's coordinate system. Never
  // combine independently animated children or large landscape sheets.
  if(!o.matrix.equals(identity)||(o.geometry.boundingSphere?.radius??0)>45)return false
  const a=o.geometry.getAttribute('surface')?.array
  if(!a)return false
  for(let i=2;i<a.length;i+=3)if(a[i]!==0)return false
  return true
}
const identity=new T.Matrix4()

/** Keep colour batches intact. The sun only needs positions and indices
 * for solid architecture. Each moving parent owns its own depth mesh so
 * doors, signs, awnings and decorations still move and hide as a unit. */
export function batchSun(scene:T.Scene){
  const groups=new Map<T.Object3D,T.Mesh[]>()
  scene.traverse(o=>{
    if(!o.parent||!eligible(o))return
    const list=groups.get(o.parent)
    if(list)list.push(o)
    else groups.set(o.parent,[o])
  })
  let depth:T.ShaderMaterial|undefined
  for(const [parent,parts] of groups){
    if(parts.length<2)continue
    let n=0,m=0
    for(const {geometry:g} of parts){
      n+=g.attributes.position.count
      m+=g.index!.count
    }
    const xyz=new Float32Array(n*3)
    const indices=n>65535?new Uint32Array(m):new Uint16Array(m)
    let vertex=0,index=0
    for(const part of parts){
      const {attributes:{position},index:tri}=part.geometry
      xyz.set(position.array,vertex*3)
      const src=tri!.array
      for(let i=0;i<src.length;i++)indices[index++]=vertex+src[i]
      vertex+=position.count
      part.layers.disable(1)
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.BufferAttribute(xyz,3))
    geometry.setIndex(new T.BufferAttribute(indices,1))
    geometry.computeBoundingSphere()
    depth??=new T.ShaderMaterial({
      name:'Sun depth',side:T.DoubleSide,colorWrite:false,
      vertexShader:`void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
      fragmentShader:'void main(){gl_FragColor=vec4(1.);}'
    })
    const mesh=new T.Mesh(geometry,depth)
    mesh.name='Sun depth'
    mesh.layers.set(1)
    parent.add(mesh)
  }
}
