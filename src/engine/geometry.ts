import {recordBatch,recording,nextBatch,ahead,type DrawData} from './packet'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type {Paint,Dye} from './art'
import type {V2,V3} from './math'
import {half,color,v3} from './math'
import {Sight,type Brick,type Address} from './sight'
import type {Lighting} from './lighting'

type Batch={groups?:[number,number,number,number,number,number][],positions:number[],normals:number[],uv:number[],color:number[],surface:number[],index:number[],tile:string,noShadow:boolean,blend:boolean}
const cache=new Map<string,T.BufferGeometry>()
const up=new T.Vector3(0,1,0)
const quat=(angles:V3)=>new T.Quaternion().setFromEuler(new T.Euler(...angles,'YXZ'))
function primitive(id:string,build:()=>T.BufferGeometry){
  if(!cache.has(id)){
    if(cache.size>640)cache.clear()
    cache.set(id,build())
  }
  return cache.get(id)!
}
const box=new T.BoxGeometry(),plane=new T.PlaneGeometry()
const fallback:Dye={c:'ffffff'}
/** Build once in local coordinates. Collapse static meshes sharing a texture and pass.
 * Positions use metres. +X is right, +Y is up, +Z faces the audience. */
export class Kit {
  private prepared=ahead()
  private batches=new Map<string,Batch>()
  private root=new T.Matrix4()
  private layer=0
  private basePoint?:[number,number,number,number]
  /** Scene metadata, stored in centimetres. Negative values also mark
   * structural ground and landings. Positive tags never override depth. */
  rooted(x:number,y:number,z:number,r:number,build:()=>void){
    const prev=this.basePoint
    this.basePoint=[x,y,z,r]
    try{build()}finally{this.basePoint=prev}
  }
  /** A low furnishing keeps its silhouette and contact shadow when a
   * walker goes behind it. Supply a conservative local bounding sphere. */
  foreground(x:number,y:number,z:number,r:number,build:()=>void){
    this.rooted(...this.point(x,y,z),r,build)
  }
  /** Interlevel construction stays visible when its parent slab is cut. */
  stair(to:number,h:number,side:number,build:()=>void){this.rooted(to,side,h,-2,build)}
  private mat=new T.Matrix4()
  private tmp=new T.Matrix4()
  private q=new T.Quaternion()
  private norm=new T.Matrix3()
  private v=new T.Vector3()
  private s=new T.Vector3()
  private n=new T.Vector3()
  constructor(readonly light:Lighting){light.sight??=new Sight()}
  get sight(){return this.light.sight}
  get art(){return this.light.signs}
  private measured?:Map<number,{box:Brick,extent:T.Box3}>
  /** A static assembly with its own real bounds. Only use for compact
   * connected pieces (a wall with its posters, not an entire building).
   * Measure the baked positions, so the main thread sees exactly the same
   * translated/rotated part as the worker. No per-frame scene traversal. */
  section(label:string,draw:()=>void,options:number|Omit<Address,'label'|'boxes'>=.636){
    const box:Brick=[0,0,0,0,0,0]
    const slot=this.sight.register({label,boxes:[box],measured:true,...typeof options==='number'?{padding:options}:options})
    this.measured??=new Map()
    this.measured.set(slot,{box,extent:new T.Box3()})
    this.sight.part(slot,'shell',draw)
    return slot
  }
  private measure(root:Int16Array|undefined,points:Float32Array|number[]){
    if(!root||!this.measured)return
    const t=this.v
    let id=-1,dim:T.Box3|undefined
    for(let i=0,j=0;i<root.length;i+=4,j+=3){
      if(root[i+3]!==-300)continue
      if(root[i]!==id){id=root[i];dim=this.measured.get(id/100)?.extent}
      if(dim)dim.expandByPoint(t.set(points[j],points[j+1],points[j+2]))
    }
    for(const {box,extent:{min:a,max:b}} of this.measured.values()){
      if(a.x>b.x)continue
      box[0]=(a.x+b.x)*.5;box[1]=(a.z+b.z)*.5
      box[2]=b.x-a.x+.012;box[3]=b.z-a.z+.012
      box[4]=a.y;box[5]=b.y
    }
  }
  point(x:number,y:number,z:number){return new T.Vector3(x,y,z).applyMatrix4(this.root).toArray() as V3}
  /** Nested transforms are baked before upload. */
  at(x:number,y:number,z:number,rotate:number|V3,build:()=>void,scale:number|V3=1){
    const prev=this.root
    this.root=prev.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),quat(typeof rotate==='number'?[0,rotate,0]:rotate),typeof scale==='number'?new T.Vector3().setScalar(scale):v3(scale)))
    build()
    this.root=prev
  }
  noCast(build:()=>void){this.layer++;build();this.layer--}
  geo(g:T.BufferGeometry,pos:V3,size:V3,p:Paint,rotate:V3|T.Quaternion=[0,0,0]){
    if(this.prepared)return
    const a=typeof p==='string'?fallback:p
    const tile=a.tile||'plain'
    const noShadow=!!(a.noShadow||this.layer||a.blend)
    const blend=!!a.blend
    const id=tile+(blend?'a':noShadow?'b':'s')
    let batch=this.batches.get(id)
    if(!batch){
      batch={positions:[],normals:[],color:[],surface:[],uv:[],index:[],tile,noShadow,blend}
      this.batches.set(id,batch)
    }
    const m=this.mat.multiplyMatrices(this.root,this.tmp.compose(this.v.set(...pos),Array.isArray(rotate)?this.q.setFromEuler(new T.Euler(...rotate,'YXZ')):rotate,this.s.set(...size)))
    const normal=this.norm.getNormalMatrix(m)
    const c=color(typeof p==='string'?p:a.c)
    const {position,normal:ns,uv}=g.attributes
    const off=batch.positions.length/3
    const identity=this.light.sight.active??this.basePoint
    if(identity){
      const [x,y,z,r]=identity
      const spans=batch.groups??=[],q=spans.at(-1)
      if(q&&q[1]===off&&q[2]===x&&q[3]===y&&q[4]===z&&q[5]===r)q[1]+=position.count
      else spans.push([off,off+position.count,x,y,z,r])
    }
    const [u0,v0,du,dv]=a.rect??[0,0,1,1]
    const [ru,rv]=a.rep??[1,1]
    for(let i=0;i<position.count;i++){
      const v=this.v.fromBufferAttribute(position,i).applyMatrix4(m)
      const n=this.n.fromBufferAttribute(ns,i).applyMatrix3(normal).normalize()
      batch.positions.push(v.x,v.y,v.z)
      batch.normals.push(n.x,n.y,n.z)
      batch.color.push(c.r,c.g,c.b)
      batch.surface.push(a.glow||0,a.gloss||0,(a.wind||0)*(uv?.getY(i)??1))
      batch.uv.push(u0+du*ru*(uv?.getX(i)??0),v0+dv*rv*(uv?.getY(i)??0))
    }
    if(g.index)for(let i=0;i<g.index.count;i++)batch.index.push(off+g.index.getX(i))
    else for(let i=0;i<position.count;i++)batch.index.push(off+i)
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,p:Paint,r=0,rot:V3=[0,0,0]){
    if(this.prepared)return
    if(r>0){
      const g=primitive('b'+[w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,1,r))
      this.geo(g,[x,y,z],[1,1,1],p,rot)
    }else this.geo(box,[x,y,z],[w,h,d],p,rot)
  }
  /** An aluminium section sawn to length. Keep the four longitudinal
   * highlights but omit radiused end caps where the stock meets a post.
   * Solid paint only. One cached section fits every length of a run. */
  bar(x:number,y:number,z:number,length:number,h:number,d:number,p:Paint,bevel:number,rot:V3=[0,0,0]){
    if(this.prepared)return
    const g=primitive('bar'+[h,d,bevel],()=>{
      const a=d*.5,b=h*.5,r=Math.min(bevel,a*.99,b*.99)
      const profile=new T.Shape()
      profile.moveTo(-a+r,-b);profile.lineTo(a-r,-b)
      profile.lineTo(a,-b+r);profile.lineTo(a,b-r)
      profile.lineTo(a-r,b);profile.lineTo(-a+r,b)
      profile.lineTo(-a,b-r);profile.lineTo(-a,-b+r);profile.closePath()
      return new T.ExtrudeGeometry(profile,{depth:1,bevelEnabled:false})
        .translate(0,0,-.5).rotateY(half)
    })
    this.geo(g,[x,y,z],[length,1,1],p,rot)
  }
  /** Like box, but placed from the bottom. */
  base(x:number,y:number,z:number,w:number,h:number,d:number,p:Paint,r=0){
    this.box(x,y+h/2,z,w,h,d,p,r)
  }
  face(x:number,y:number,z:number,w:number,h:number,p:Paint,yaw=0,tilt=0,slope=0){
    this.geo(plane,[x,y,z],[w,h,1],p,[slope,yaw,tilt])
  }
  flat(x:number,y:number,z:number,w:number,d:number,p:Paint,yaw=0){
    this.face(x,y,z,w,d,p,yaw,0,-half)
  }
  label(x:number,y:number,z:number,w:number,h:number,text:string,fg='fff6e8',bg='',glow=.1,yaw=0,tilt=0,font='sans-serif',sz=40){
    this.face(x,y,z,w,h,this.art.label(text,fg,bg,glow,w/h,sz,font),yaw,tilt)
  }
  cyl(x:number,y:number,z:number,r:number,h:number,p:Paint,n=12,top=r,rot:V3=[0,0,0]){
    if(this.prepared)return
    const ratio=Math.round(1000*top/r)/1000
    this.geo(primitive('c'+[n,ratio],()=>new T.CylinderGeometry(ratio,1,1,n)),[x,y,z],[r,h,r],p,rot)
  }
  disc(x:number,y:number,z:number,r:number,depth:number,p:Paint,n=20){
    this.cyl(x,y,z,r,depth,p,n,r,[half,0,0])
  }
  oval(x:number,y:number,z:number,w:number,h:number,d:number,p:Paint,n=12,rot:V3=[0,0,0]){
    if(this.prepared)return
    this.geo(primitive('o'+n,()=>new T.SphereGeometry(.5,n,Math.max(5,Math.floor(n*.6)))),[x,y,z],[w,h,d],p,rot)
  }
  ring(x:number,y:number,z:number,r:number,tube:number,p:Paint,rot:V3=[0,0,0],n=24){
    if(this.prepared)return
    const ratio=Math.max(.002,Math.round(1000*tube/r)/1000)
    this.geo(primitive('t'+[n,ratio],()=>new T.TorusGeometry(1,ratio,6,n)),[x,y,z],[r,r,r],p,rot)
  }
  /** Cylindrical or rectangular strut between two world points. */
  rod(a:V3,b:V3,r:number,p:Paint,n=8,top=r){
    if(this.prepared)return
    const v=v3(b).sub(v3(a)),h=v.length()
    if(h<.00001)return
    const q=new T.Quaternion().setFromUnitVectors(up,v.normalize())
    const mid=v3(a).lerp(v3(b),.5).toArray() as V3
    const ratio=Math.round(1000*top/r)/1000
    if(n===0)this.geo(box,mid,[r*2,h,top*2],p,q)
    else this.geo(primitive('c'+[n,ratio],()=>new T.CylinderGeometry(ratio,1,1,n)),mid,[r,h,r],p,q)
  }
  line(points:V3[],r:number,p:Paint,n=6){
    for(let i=1;i<points.length;i++)this.rod(points[i-1],points[i],r,p,n)
  }
  wire(points:V3[],r:number,p:Paint,segments=18,sides=5){
    if(this.prepared)return
    if(points.length===2){this.rod(points[0],points[1],r,p,sides);return}
    const path=new T.CatmullRomCurve3(points.map(v3))
    this.geo(new T.TubeGeometry(path,segments,r,sides,false),[0,0,0],[1,1,1],p)
  }
  /** XY polygon extruded in Z. The front cap is at z+d/2. */
  shape(x:number,y:number,z:number,points:V2[],d:number,p:Paint,bevel=0,rot:V3=[0,0,0]){
    if(this.prepared)return
    const shape=new T.Shape(points.map(p=>new T.Vector2(...p)))
    const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:!!bevel,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel})
    this.geo(geo.translate(0,0,-d/2),[x,y,z],[1,1,1],p,rot)
  }
  lathe(x:number,y:number,z:number,profile:V2[],p:Paint,n=12,rot:V3=[0,0,0]){
    if(this.prepared)return
    this.geo(primitive('l'+[n,...profile.flat()],()=>new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),n)),[x,y,z],[1,1,1],p,rot)
  }
  ao(x:number,y:number,z:number,w:number,d:number,strength=.6,square=false,yaw=0){
    this.flat(x,y+.006,z,w,d,{c:'0c0920',tile:square?'aobox':'ao',blend:true,glow:strength},yaw)
  }
  private cutout(tile:string,uv:ArrayLike<number>){
    // Geometry-only surveys do not load a texture atlas.
    const mask=tile==='crowns'&&this.light.assets?.crownMask
    if(mask)return {...mask,uv}
  }
  // The depth-writing batch decides what can hide someone. Its contact
  // decals, transparent glazing and shadows still follow the part's
  // opacity on the GPU, but cannot extend the part across a walking lane.
  private bindSight(root:Int16Array|undefined,points:Float32Array,index:ArrayLike<number>|undefined,
                    tile:string,uv:ArrayLike<number>,blend:boolean){
    if(!root||blend)return
    this.measure(root,points)
    if(!recording())this.sight.bind(root,points,index,this.cutout(tile,uv))
  }
  /** Finalise the merged buffers. Materials are cached by the lighting rig. */
  finish(to:T.Object3D){
    if(this.prepared){
      for(const v of nextBatch()){
        this.bindSight(v.root,v.position,v.index,v.tile,v.uv,v.blend)
        const g=new T.BufferGeometry()
        g.setAttribute('position',new T.BufferAttribute(v.position,3))
        g.setAttribute('normal',new T.BufferAttribute(v.normal,3))
        g.setAttribute('uv',new T.BufferAttribute(v.uv,2))
        g.setAttribute('pigment',new T.BufferAttribute(v.pigment,3))
        g.setAttribute('surface',new T.BufferAttribute(v.surface,3))
        if(v.root)g.setAttribute('footing',new T.BufferAttribute(v.root,4))
        g.setIndex(new T.BufferAttribute(v.index,1))
        const [x,y,z,r]=v.sphere
        g.boundingSphere=new T.Sphere(new T.Vector3(x,y,z),r)
        const mesh=new T.Mesh(g,this.light.material(v.tile,v.blend))
        mesh.name='set/'+v.tile
        if(!v.noShadow)mesh.layers.enable(1)
        if(v.blend)mesh.renderOrder=1
        else mesh.layers.enable(3)
        to.add(mesh)
      }
      return
    }
    const record:DrawData[]=[]
    for(const batch of this.batches.values()){
      const {positions,normals,uv,index,color,surface,tile,noShadow,blend}=batch
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setAttribute('pigment',new T.Float32BufferAttribute(color,3))
      g.setAttribute('surface',new T.Float32BufferAttribute(surface,3))
      let root:Int16Array|undefined
      if(batch.groups){
        root=new Int16Array(4*positions.length/3)
        for(const [a,b,x,y,z,r] of batch.groups){
          const u=Math.round(x*100),v=Math.round(y*100),w=Math.round(z*100),t=Math.round(100*r)
          for(let j=a*4;j<b*4;j+=4){root[j]=u;root[j+1]=v;root[j+2]=w;root[j+3]=t}
        }
        g.setAttribute('footing',new T.BufferAttribute(root,4))
      }
      g.setIndex(index)
      this.bindSight(root,g.attributes.position.array as Float32Array,g.index?.array,tile,g.attributes.uv.array,blend)
      g.computeBoundingSphere()
      if(recording()){
        const s=g.boundingSphere!,a=g.attributes
        record.push({
          root,position:a.position.array as Float32Array,normal:a.normal.array as Float32Array,
          pigment:a.pigment.array as Float32Array,surface:a.surface.array as Float32Array,
          uv:a.uv.array as Float32Array,index:g.index!.array as Uint16Array|Uint32Array,
          sphere:[s.center.x,s.center.y,s.center.z,s.radius],tile,noShadow,blend
        })
      }
      const mesh=new T.Mesh(g,this.light.material(tile,blend))
      mesh.name='set/'+tile
      if(!noShadow)mesh.layers.enable(1)
      if(blend)mesh.renderOrder=1
      else mesh.layers.enable(3)
      to.add(mesh)
    }
    if(recording())recordBatch(record)
    this.batches.clear()
  }
}
