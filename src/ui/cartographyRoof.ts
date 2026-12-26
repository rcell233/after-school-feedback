import type {Pen} from './cartographyPen'
import type {V2} from '../engine/math'
import {bounds,shape,type Footprint,type Lot,type StreetPlan} from '../city/blueprint'
import {volume,type Volume} from '../city/mass'

type Form='flat'|'ridge'|'hip'|'glass'
interface Roof {
  p:V2[]
  W:number
  D:number
  form:Form
  tint:string
  eave:string
  seed:number
  shop:boolean
}
const houses=['#d8bfa8','#bbbbb8','#c8b3aa','#e3bba3','#c4b4a6','#dbbf9f']
const fronts=['#ddb08c','#d6a389','#e2ba8a','#cf9d83','#ddb794']
const towers=['#c6b7b1','#d1b7a6','#bfbbb8','#dbb298','#b9b4b4']
const tint=(list:string[],seed:number)=>list[seed%list.length]
const records=new WeakMap<Lot,Roof>()

function colour(m:Volume){
  const {model,seed,text,kind}=m.lot
  if(model==='home')return '#e39794'
  if(m.access)return '#87b6a9'
  if(model==='flowers')return '#e6b89c'
  if(kind==='clinic'||kind==='laundry'||kind==='warehouse')return '#b6bfc0'
  if(text?.includes('楽器')||text?.includes('ギター'))return '#dba283'
  if(model||kind==='apartments')return tint(towers,seed)
  return tint(m.isShop?fronts:houses,seed)
}
function eave(m:Volume){
  if(m.access)return '#347c73'
  if(!m.isShop)return '#91776c'
  const {kind,text}=m.lot
  if(kind==='books'||kind==='tea')return '#666369'
  if(kind==='studio'||text?.includes('楽器'))return '#915c58'
  return '#a76951'
}

/** A survey-ordered quadrilateral. Edge 3→2 always faces the street,
 * including a parcel rotated to follow the Shimokitazawa shopping arcade. */
function surveyRoof(t:StreetPlan,l:Lot){
  let r=records.get(l)
  if(r)return r
  const m=volume(t,l),w=m.width/2,d=m.depth
  const form:Form=m.roof==='glass'?'glass':
    m.roof==='parapet'||l.model&&l.model!=='home'?'flat':
    m.roof==='hip'||m.roof==='bath'||m.roof==='cross'?'hip':'ridge'
  r={p:[m.point(-w,-d),m.point(w,-d),m.point(w,0),m.point(-w,0)],W:m.width,D:d,
    tint:colour(m),form,eave:eave(m),seed:l.seed,shop:m.isShop}
  records.set(l,r)
  return r
}

// Construct the strokes in the roof's local axes. All pen widths are in CSS
// pixels. At overview scale retain only the silhouette and a light-facing plane.
function print(p:Pen,r:Roof){
  const {p:v,W,D,form,tint,shop,eave,seed}=r
  const [a,b,c,d]=v
  const w=W*p.s,h=D*p.s,minor=Math.min(w,h)
  if(minor<1)return
  const shade=Math.min(4.1,Math.max(.61,p.s*(form==='flat'?.486:.357)))
  p.tile(v,'#63465a42',undefined,0,shade*.63,shade)
  const edge=Math.min(1.15,Math.max(.52,p.s*.119))
  p.tile(v,tint,'#977d71',edge)
  if(minor<6.5)return
  const f=(u:number,t:number):V2=>[a[0]+(b[0]-a[0])*u+(d[0]-a[0])*t,a[1]+(b[1]-a[1])*u+(d[1]-a[1])*t]
  const pts=(x:number,y:number,U:number,T:number)=>[f(x,y),f(U,y),f(U,T),f(x,T)]
  const stroke=(x:number,y:number,X:number,Y:number,tone:string,size=1)=>p.line([f(x,y),f(X,Y)],tone,size)
  const glint='#fff7dc92',seam='#79565666'
  if(form==='flat'||form==='glass'){
    const u=Math.min(.083,2.45/w),t=Math.min(.083,2.45/h)
    p.tile(pts(u,t,1-u,1-t),'#fff7e332',minor>17?'#8b646153':undefined,.859)
    if(minor>18){
      stroke(u,1-t,1-u,1-t,glint,1.22)
      stroke(1-u,t,1-u,1-t,glint,1.22)
      if(form==='glass'){
        for(let j=1;j<5;j++)stroke(j/5,t,j/5,1-t,glint,.87)
      }else{
        // Parapet, lift housing and air-conditioning fans.
        const x=seed%2?.123:.621,y=seed%3?.162:.536
        const box=pts(x,y,x+.245,y+.292)
        p.tile(box,'#62495940',undefined,0,1.12,1.58)
        p.tile(box,'#edddc5','#977a758c',.71)
        if(minor>37){
          for(const u of [.057,.175]){
            const [a,b]=p.at(f(x+u,y+.151))
            p.disk(a,b,Math.min(3.47,minor*.047),'#ad9a8b','#fff6dd',.642)
          }
          const edge=seed%2?.696:.233
          for(const j of [0,1,2])stroke(edge,.28+j*.141,edge+.106,.28+j*.141,'#af89736b',1.46)
        }
      }
    }
  }else{
    const across=w>h
    const cut=form==='hip'?.385*minor/Math.max(w,h):.013
    const l=across?f(cut,.5):f(.5,cut),u=across?f(1-cut,.5):f(.5,1-cut)
    p.tile(across?[a,b,u,l]:[a,l,u,d],'#fff6d44a')
    p.tile(across?[d,l,u,c]:[b,c,u,l],'#85494b19')
    if(form==='hip'){
      p.tile(across?[a,d,l]:[a,b,l],'#fffbee31')
      p.tile(across?[b,c,u]:[d,c,u],'#68424220')
      if(minor>22){
        p.line(across?[a,l,d]:[a,l,b],seam,.776)
        p.line(across?[b,u,c]:[d,u,c],seam,.776)
      }
    }
    if(minor>15){
      p.line([l,u],seam,1.48)
      const g=.87/minor
      stroke(across?cut:.5-g,across?.5-g:cut,across?1-cut:.5-g,across?.5-g:1-cut,glint,.72)
    }
    if(minor>34&&form==='ridge'){
      const count=Math.min(16,Math.ceil(minor/8))
      for(let i=1;i<count;i++){
        const k=i/count
        if(Math.abs(k-.5)<.04)continue
        if(across)stroke(.03,k,.97,k,'#935e5133',.675)
        else stroke(k,.029,k,.973,'#935e5133',.675)
      }
    }
  }
  if(minor<11||p.s<2)return
  const hem=Math.min(3.72,p.s*(shop?.338:.189))
  stroke(.035,1-hem*.51/h,.965,1-hem*.51/h,eave,hem)
  if(shop&&w>=32&&hem>1.31){
    const n=Math.min(18,Math.ceil(w/7))
    for(let i=1;i<n;i+=2)
      stroke(.035+.926*i/n,1-hem*.51/h,.035+.926*(i+.65)/n,1-hem*.51/h,'#fff0cead',hem*.74)
  }
}

export function printLot(p:Pen,t:StreetPlan,l:Lot){
  if(p.visible(l.bounds))print(p,surveyRoof(t,l))
}


/** Bespoke public buildings have collision polygons, not necessarily Lots.
 * Decorate real rectangular wings only. A fence, planted strip or a stair
 * stringer can also be four points with a large axis-aligned envelope. */
export function printWing(p:Pen,kind:string,area:Footprint){
  if(!/駅|学校|高校|劇場|ビル|券売所|茶屋|飲食|店舗|参道の店|海の家|宮$|社殿|社務所|境内社|売店|客殿|管理休憩棟|庫裡|理容|スタジオ|食堂|La chic|店$|ギャラリー|カツ|夜光|珈琲|小麦|B–SIDE|文庫|バーガー|書房|花と本|カレー|shed/.test(kind)||
     /校地|広場|整備/.test(kind))return false
  const v=shape(area)
  if(v.length!==4)return false
  const [a,b,c,d]=v,W=Math.hypot(a[0]-b[0],a[1]-b[1]),D=Math.hypot(a[0]-d[0],a[1]-d[1])
  if(Math.min(W,D)<2.07||Math.max(W,D)>68||
    Math.hypot(b[0]+d[0]-a[0]-c[0],b[1]+d[1]-a[1]-c[1])>.12)return false
  const landmark=/参道の店|海の家|宮$|社殿|社務所|境内社|客殿|庫裡/.test(kind)
  const seed=kind.codePointAt(1)??3
  const colour=landmark?'#acb1a6':/高校/.test(kind)?'#e1b38e':/駅/.test(kind)?'#bdc5c2':tint(fronts,seed)
  print(p,{p:v,W,D,seed,tint:colour,shop:false,form:landmark?'hip':Math.min(W,D)<5?'ridge':'flat',eave:'#986859'})
  return true
}

export function printGrove(p:Pen,area:Footprint){
  p.tile(area,'#98b589','#739576',.76)
  const [l,r,n,s]=bounds(area)
  if(Math.min(r-l,s-n)*p.s<11)return
  const c=p.ctx
  c.save()
  p.path(shape(area),true)
  c.clip()
  const scale=Math.min(p.s*1.387,15),cols=Math.min(12,Math.ceil(p.s*(r-l)/scale)),rows=Math.min(9,Math.ceil(p.s*(s-n)/scale))
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=l+(i+(j%2?.732:.341))*(r-l)/cols,z=n+(j+.524)*(s-n)/rows
    tree(p,x,z,scale*(.547+.135*Math.sin(x*27+z*14)))
  }
  c.restore()
}
export function tree(p:Pen,x:number,z:number,r:number){
  const [u,v]=p.at([x,z])
  p.disk(u+r*.165,v+r*.229,r,'#3f715840')
  p.disk(u,v,r,'#729873')
  if(r>3.4){
    p.disk(u+r*.36,v-r*.174,r*.567,'#9bbb7f')
    p.disk(u-r*.31,v+r*.135,r*.644,'#91b477')
  }
  p.disk(u-r*.156,v-r*.198,r*.731,'#abc985')
  if(r>6.3)p.disk(u-r*.343,v-r*.317,r*.373,'#c5da97')
}
