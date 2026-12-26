import * as T from 'three'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,repeat} from '../engine/art'
import {color} from '../engine/math'
import type {CarSection} from './carSection'
import {railState,currentPart,nodes,routes,doorXs,doorSpacing,type Sign} from '../world/network'

const chrome=metal('c8c4bf',.721),skin=metal('d1c9ba',.446),steel=metal('a59a90',.528)
const frame=metal('968985',.527),rubber='372e39',dark=metal('4e4858',.333)
const lining=metal('e9ded1',.296),grip=metal('bfb9ba',.707)

export type TrainSlot='seat'|'back'|'priority'|'piping'|'cheek'|'strip'|'strip2'|'strip3'|'doorAccent'|'strapRing'|'strapBelt'|'strapPriority'
export type TrainPalette=Record<TrainSlot,string>
const SLOTS:TrainSlot[]=['seat','back','priority','piping','cheek','strip','strip2','strip3','doorAccent','strapRing','strapBelt','strapPriority']

/** Distinct per-line Tokyo rail car interior palettes (defaulting to coastal OE). */
export const TRAIN_THEMES:Record<string,TrainPalette>={
  // Coastal Enoshima / Enoden sea-green plush & warm beach-cream trim
  OE:{
    seat:'2c7e7a',back:'37948d',priority:'3c6f9c',piping:'74c7bc',cheek:'ebe2cc',
    strip:'2890b4',strip2:'6dc29b',strip3:'52a8a0',doorAccent:'318d8a',
    strapRing:'f7f4ec',strapBelt:'8f7d62',strapPriority:'f0b443'
  },
  // Keikyu Main Line: warm crimson-red plush, blue-grey priority seats, ivory trim
  KK:{
    seat:'b92544',back:'c92e4e',priority:'5e7696',piping:'e65b70',cheek:'efe4d6',
    strip:'ce3055',strip2:'f3ead8',strip3:'ce3055',doorAccent:'c83252',
    strapRing:'f7f1e6',strapBelt:'b58d64',strapPriority:'eb9a36'
  },
  // Tokyo Metro Marunouchi Line: deep burgundy-crimson seats + sleek metro grey trim
  M:{
    seat:'941c33',back:'a6233b',priority:'4e586c',piping:'cb4c5e',cheek:'c2c6cd',
    strip:'c52a40',strip2:'666b76',strip3:'e4e6ea',doorAccent:'a8283e',
    strapRing:'dde1e7',strapBelt:'656a76',strapPriority:'e69034'
  },
  // Keio Inokashira Line: pastel blue-green seats, lavender priority & rainbow strip
  IN:{
    seat:'48929e',back:'58a5b0',priority:'8a7bb8',piping:'8ad1d4',cheek:'e4eeef',
    strip:'57a8b5',strip2:'9c83c5',strip3:'efa299',doorAccent:'59a4b0',
    strapRing:'d8f0f1',strapBelt:'7784a8',strapPriority:'f1a858'
  },
  // JR Shonan-Shinjuku Line: fresh JR emerald-green moquette + Shonan amber twin stripe
  JS:{
    seat:'2e7d58',back:'399167',priority:'597b99',piping:'6dbb8e',cheek:'e3e8e0',
    strip:'348b62',strip2:'ee963a',strip3:'348b62',doorAccent:'368f63',
    strapRing:'eef3ec',strapBelt:'4f555f',strapPriority:'f3ba32'
  },
  // JR Chuo Rapid / Sobu: warm terracotta-amber seats + iconic vermilion/gold strip
  JC:{
    seat:'c45a2a',back:'d66b36',priority:'4e7296',piping:'f09750',cheek:'ece4da',
    strip:'e76828',strip2:'f2b544',strip3:'e76828',doorAccent:'df672a',
    strapRing:'f4eee5',strapBelt:'545058',strapPriority:'f5be36'
  },
}
export const TRAIN_BASE=TRAIN_THEMES.OE

/** Recolors vertex-pigment slots in place on line change (0 extra draw calls). */
export function createLinePainter(){
  const baseRgb=SLOTS.map(k=>{const c=color(TRAIN_BASE[k]);return [c.r,c.g,c.b] as const})
  const themeRgb=new Map<string,readonly (readonly [number,number,number])[]>()
  for(const [code,pal] of Object.entries(TRAIN_THEMES)){
    themeRgb.set(code,SLOTS.map(k=>{const c=color(pal[k]);return [c.r,c.g,c.b] as const}))
  }
  const groups:T.Group[]=[]
  const compiled=new Map<T.BufferAttribute,Uint8Array>()
  let active=''
  const mapAttr=(attr:T.BufferAttribute)=>{
    let map=compiled.get(attr)
    if(map)return map
    const arr=attr.array as Float32Array,n=attr.count
    map=new Uint8Array(n).fill(255)
    for(let i=0;i<n;i++){
      const r=arr[i*3],g=arr[i*3+1],b=arr[i*3+2]
      for(let s=0;s<baseRgb.length;s++){
        const t=baseRgb[s]
        if(Math.abs(r-t[0])+Math.abs(g-t[1])+Math.abs(b-t[2])<.002){map[i]=s;break}
      }
    }
    compiled.set(attr,map)
    return map
  }
  return {
    add(g:T.Group){groups.push(g);return g},
    apply(line?:string){
      const code=line&&themeRgb.has(line)?line:'OE'
      if(code===active)return
      active=code
      const pal=themeRgb.get(code)!
      for(const g of groups){
        g.traverse(o=>{
          if(!(o instanceof T.Mesh))return
          const attr=o.geometry.getAttribute('pigment') as T.BufferAttribute|undefined
          if(!attr)return
          const slots=mapAttr(attr),arr=attr.array as Float32Array
          let dirty=false
          for(let i=0;i<slots.length;i++){
            const s=slots[i]
            if(s===255)continue
            const c=pal[s]
            arr[i*3]=c[0];arr[i*3+1]=c[1];arr[i*3+2]=c[2]
            dirty=true
          }
          if(dirty)attr.needsUpdate=true
        })
      }
    }
  }
}

// Both viewing directions share the same low section. A passenger on the
// platform can still see closed doors move into their pockets. Keep the
// sill and lower frame at their physical depth throughout the crossing.
const cutHeight=.445
function doorFoot(b:Kit,s:Sign,inside:boolean){
  const z=inside?-1.591:1.641,face=s*.414
  b.box(face,cutHeight/2,z,.819,cutHeight,.071,skin)
  b.box(face,.265,z+.041,.651,.319,.024,lining)
  b.box(s*.042,.223,z+.036,.047,.446,.032,chrome)
  b.box(s*.012,.223,z+.029,.029,.446,.049,rubber)
  b.box(s*.772,.223,z+.023,.057,.446,.059,grip)
  for(const dir of [-1,1]){
    const offset=z+dir*.059
    b.box(face,.209,offset,.722,.135,.016,metal(TRAIN_BASE.doorAccent,.32))
    b.box(s*.085,.244,offset+dir*.012,.032,.38,.012,'fbd56e')
    b.box(face,.062,offset,.741,.041,.016,frame)
  }
}
function thresholds(b:Kit,side:Sign){
  const z=side<0?-1.579:1.594
  for(const x of doorXs){
    b.box(x,.015,z*.975,1.649,.035,.258,repeat('c2c1b1','blinds',3,1,.336))
    b.box(x,.014,z*.851,1.633,.022,.137,'efc44d')
    for(let i=-3;i<=3;i++)b.box(x+i*.217,.027,z*.851,.098,.005,.093,'443c45',0,[0,-.34,0])
    for(const s of [-1,1]){
      b.box(x+s*.875,.284,z,.095,.568,.173,frame)
      b.box(x+s*.835,.276,z+.093,.071,.552,.034,rubber)
      b.box(x+s*.875,.558,z,.109,.043,.191,chrome)
    }
  }
  for(let j=-1;j<=1;j++){
    const x=j*doorSpacing,t=side<0?-1.619:1.599
    b.box(x,.244,t,4.723,.492,.137,side<0?lining:skin)
    b.box(x,.237,t+side*.076,4.719,.161,.02,metal(TRAIN_BASE.strip,.35))
    b.box(x,.109,t+side*.075,4.719,.036,.02,metal(TRAIN_BASE.strip2,.35))
    b.box(x,.476,t,4.718,.042,.163,chrome)
  }
}

function doorLeaf(b:Kit,s:Sign,n:number,inside:boolean){
  const z=inside?-1.591:1.641
  const face=s*.414
  b.box(face,.759,z,.819,.628,.071,skin)
  b.box(face,1.992,z,.821,.328,.074,skin)
  for(let i of [-1,1]){
    b.box(face+i*.321,1.437,z,.184,.986,.069,skin)
    b.box(face+i*.229,1.456,z+.037,.037,.816,.031,rubber)
    b.box(face,1.455+i*.388,z+.042,.456,.04,.031,rubber)
    b.box(face,1.448+i*.387,z+.052,.455,.014,.029,chrome)
  }
  b.box(s*.042,1.292,z+.036,.047,1.694,.032,chrome)
  b.box(s*.012,1.303,z+.029,.029,1.716,.049,rubber)
  b.box(s*.772,1.285,z+.023,.057,1.68,.059,grip)
  b.box(face,.696,z+.041,.651,.5,.024,lining,.012)
  b.box(face,.811,z+.061,.039,.166,.016,frame)
  if(inside){
    // Subtle per-line interior door accent stripe & safety edge band
    b.box(face,.986,z+.044,.716,.038,.014,metal(TRAIN_BASE.doorAccent,.32))
    b.box(s*.078,1.268,z+.046,.022,1.644,.012,metal(TRAIN_BASE.strip2,.28))
  }
  b.disc(face,1.425,z+.042,.097,.028,lit('fef9d7',.237),14)
  b.disc(face,1.458,z+.061,.044,.018,'498975',12)
  b.label(face,1.383,z+.072,.162,.061,'あぶない','923834','',.259,0,0,'sans-serif',16)
  b.label(s*.635,1.989,z+.041,.158,.141,''+n,'43322d','fef5dc',.093,0,0,'sans-serif',24)
  if(!inside)b.box(face,.775,z+.067,.819,.093,.019,steel)
}
function jambs(b:Kit,near:boolean){
  const z=near?1.594:-1.579
  for(let s of [-1,1]){
    b.box(s*.875,1.394,z,.095,1.65,.173,frame)
    b.box(s*.835,1.357,z+.093,.071,1.61,.034,rubber)
    if(!near){
      b.box(s*.927,1.359,-1.464,.052,1.889,.084,grip)
      b.wire([[s*1.02,.656,-1.547],[s*1.016,.646,-1.373],[s*1.018,.711,-1.308],[s*1.018,1.859,-1.308],[s*.998,2.047,-1.363],[s*1.01,2.05,-1.518]],.029,grip,15,8)
    }
  }
  b.box(0,2.364,z,1.744,.457,.154,near?steel:skin)
  b.box(0,2.302,z+.083,1.5,.271,.069,dark,.022)
  b.box(0,2.297,z+.12,1.416,.211,.012,'211f28')
}

function roof(b:Kit){
  b.box(0,2.734,.073,21.022,.295,3.481,metal('aba5a5'),.117)
  b.box(.211,2.983,.002,12.776,.337,2.332,frame,.068)
}
function outer(b:Kit){
  for(let x of doorXs)b.at(x,0,0,0,()=>jambs(b,true))
  b.box(0,2.579,1.646,20.955,.079,.063,chrome)
  for(let j=0;j<3;j++){
    const x=(j-1)*doorSpacing
    b.box(x,.785,1.599,4.807,.59,.139,skin)
    b.box(x,2.347,1.598,4.781,.627,.143,skin)
    for(let s of [-1,1]){
      b.box(x+s*2.096,1.554,1.598,.613,1.133,.151,skin)
      b.box(x+s*1.794,1.56,1.676,.053,1.029,.047,dark)
      b.box(x+s*1.81,1.567,1.711,.014,1.002,.019,chrome)
    }
    b.box(x,1.554,1.669,.065,1.052,.043,silverMetal)
    for(let h of [1.079,2.058]){
      b.box(x,h,1.672,3.595,.052,.043,rubber)
      b.box(x,h+.027,1.694,3.644,.019,.032,silverMetal)
    }
    b.box(x,1.771,1.67,3.617,.042,.035,steel)
  }
}
const silverMetal=metal('b7b5b6',.634)

const secondBand:Record<string,string>={
  KK:'f3ead8',JS:'ee963a',IN:'58a8b2',M:'eceae6',JC:'f2b23e',OE:'5ab89a'
}
function stripe(b:Kit,code:string,color:string,leaf=false){
  const kk=code==='KK'
  const band=metal(color,.42)
  const accent=metal(secondBand[code]??color,.38)
  for(let j=0;j<(leaf?4:3);j++){
    const x=(j-(leaf?1.5:1))*doorSpacing,w=leaf?.744:4.727,z=leaf?1.723:1.687
    if(kk&&!leaf)b.box(x,.752,z-.001,w,.528,.021,band)
    b.box(x,.805,z+.012,w,.256,.021,band)
    b.box(x,.608,z+.009,w,.069,.022,accent)
    if(!leaf)b.box(x,2.421,z+.012,w,kk?.331:.107,.021,band)
  }
}
export function rollingStock(w:World,section:CarSection,registerTheme?:(g:T.Group)=>void){
  const b=w.kit
  const plinth=w.moving(b=>{thresholds(b,-1);thresholds(b,1)})
  registerTheme?.(plinth)
  const leaf=(s:Sign,inside:boolean)=>w.moving(b=>{
    for(const x of doorXs)b.at(x,0,0,0,()=>doorFoot(b,s,inside))
    section.flank(inside?-1:1,()=>{
      doorXs.forEach((x,i)=>b.at(x,0,0,0,()=>doorLeaf(b,s,i+1,inside)))
    })
  })
  section.roof(()=>roof(b))
  section.flank(-1,()=>{for(const x of doorXs)b.at(x,0,0,0,()=>jambs(b,false))})
  section.flank(1,()=>outer(b))
  const interiorPanels=([-1,1] as Sign[]).map(s=>{
    const g=leaf(s,true)
    registerTheme?.(g)
    return {g,s}
  })
  // Interior door-header route strip (below LED board, themed per active line)
  const doorHeaderTrim=w.moving(b=>section.flank(-1,()=>{
    for(const x of doorXs){
      b.box(x,2.151,-1.494,1.62,.036,.018,metal(TRAIN_BASE.strip,.34))
      b.box(x,2.126,-1.494,1.62,.014,.016,metal(TRAIN_BASE.strip2,.3))
    }
  }))
  registerTheme?.(doorHeaderTrim)
  const paintBands=routes.map(line=>({code:line.line,g:w.moving(b=>section.flank(1,()=>stripe(b,line.line,line.color)))}))
  const outsidePanels=([-1,1] as Sign[]).map(s=>{
    const g=leaf(s,false)
    registerTheme?.(g)
    const bands=routes.map(r=>({code:r.line,group:w.moving(b=>section.flank(1,()=>b.at(s*.413,0,0,0,()=>stripe(b,r.line,r.color,true))),g)}))
    return {g,s,bands}
  })
  const openings=([-1,1] as Sign[]).map(side=>({side,g:w.moving(b=>{
    const z=side<0?-1.579:1.594,led=lit('82fda6',1.632)
    for(const x of doorXs){
      for(const s of [-1,1])b.box(x+s*.876,.583,z,.079,.014,.157,led)
      b.box(x,.036,z,1.456,.01,.041,led)
    }
    section.flank(side,()=>{
      for(const x of doorXs)b.box(x,2.502,side<0?-1.436:1.78,1.452,.035,.019,led)
    })
  })}))
  const caption=(title:string,s:number)=>w.moving(b=>section.flank(s,()=>doorXs.forEach((x,i)=>{
    const z=s>0?1.723:-1.448
    b.label(x,2.288,z,1.391,.225,title,s>0?'ffbf61':i%2?'ffa746':'73dfa3','',1.177)
  })))
  const captions=Object.entries(nodes).map(([key,[jp,,,num]])=>{
    const title=jp+'　'+num
    return {key,fromPlatform:caption(title,1),inside:caption(title,-1)}
  })
  const plain=caption('片瀬江ノ島',-1)
  w.frames.push((dt,t)=>{
    const data=railState(w)
    const section=data&&currentPart(data.leg,data.progress).part
    const near=data?.side===-1,amount=data?.doors??0,line=section?.route.line??'OE'
    for(const {g,s} of interiorPanels)g.position.x=s*(near?0:amount)*.877
    for(const {g,s,bands} of outsidePanels){
      g.position.x=s*(near?amount:0)*.876
      bands.forEach(({group,code})=>group.visible=code===line)
    }
    paintBands.forEach(({g,code})=>g.visible=code===line)
    const label=data&&(data.arrival?data.at:section?.to)
    captions.forEach(({key,fromPlatform,inside})=>{
      fromPlatform.visible=key===section?.to
      inside.visible=key===label
    })
    plain.visible=!data
    for(const {side,g} of openings)
      g.visible=!!data&&side===-data.side&&amount>.01&&(data?.phase!=='warning'||Math.sin(t*11.86)>0)
  })
}
