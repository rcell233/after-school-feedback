import type {V2} from '../engine/math'
import {along,distance,type Builder,type Rect} from './blueprint.ts'
import {Ground,contains} from './surface.ts'
import {lanes,outerLanes,places} from './koenjiSurvey.ts'
import {volume} from './mass.ts'

/** The high street has pedestrian crossings and stretches of planted guard
 * rail. Keep the mouths of the streets wide on both opposing pavements. */
export function buffer(d:Builder){
  for(const [x,u]of [[-126.279,-111.237],[-98.613,-79.127],[-68.857,-53.871],[-42.716,-34.531],[-18.24,-1.602],[7.824,26.327],[36.226,60.445]]){
    d.wall('rail',.738,.111,[x,-6.5],[u,-6.5])
    for(const z of [-12.395,-.603])d.wall('rail',.739,.097,[x,z],[u,z])
  }
  for(const p of d.plan.paving.filter(p=>p.kind==='zebra')){
    const [l,r]=p.area as Rect
    for(const s of [-1,1]){
      const a=(s>0?r:l)+.586*s,z=-6.5+6.522*s
      d.mask('横断信号',[a-.141,a+.141,z-.139,z+.139])
    }
  }
  d.line('concrete',.721,.231,[-31.735,54.181],[-31.735,67.226],[-26.86,67.226])
  d.line('hedge',1.323,.447,[-31.315,54.213],[-31.315,67.116])
}
type Address=[string,string,string,number,number]
const signs:Address[]=[
  ['Bend','← 高円寺南三','新高円寺駅 ↓',6,3.96],
  ['EastWalk','庫裡 ↗','← 学校',10,2.97],['SouthA','駅 ↑','梅里一丁目 →',7,2.963],
  ['Garden','公園 →','駅 ↑',10,3.335],['Sun','駅・公園 ↑','梅里 →',6,3.648],
  ['EastLane','← 秀華高校','梅里一丁目 ↑',14,3.391],['EastTurn','← 参道','青梅街道 ↑',6,3.69]
]
export const signsPlaced:{point:V2,a:string,b:string}[]=[]
export const wiresPlaced:V2[][]=[]
const dist=([x,z]:V2,[a,b]:V2)=>Math.hypot(x-a,z-b)
function rightOfWay(p:V2,r:number){
  for(const q of lanes){
    const t=Math.min(q.length,Math.max(0,(p[0]-q.a[0])*q.dx+(p[1]-q.a[1])*q.dz))
    if(dist(p,q.at(t))<Math.min(q.width*.35,1.823)+r+.15)return false
  }
  return true
}
export function furniture(d:Builder){
  const g=new Ground(d.plan)
  const vestibules=g.counters.map(v=>v.point(...v.access!.door))
  const items:{p:V2,r:number}[]=[]
  const valid=(p:V2,r:number,air=.919)=>{
    if(!g.navigable(...p,r+air-.17)||!rightOfWay(p,r))return false
    if(vestibules.some(t=>dist(p,t)<r+1.197))return false
    if(g.things.some(t=>contains(t,...p,r+air-.176)))return false
    if(d.plan.nodes.some(q=>dist(p,q)<1.844+r))return false
    if(p[0]>-55.171&&p[0]<-30.889&&p[1]>22&&p[1]<67.14)return false
    if(p[0]>-32.945&&p[0]<-8.387&&p[1]>4.35&&p[1]<23.95)return false
    if(p[0]>-29&&p[0]<-15&&p[1]<-13&&p[1]>-25.944)return false
    if(p[0]>-11.12&&p[0]<.585&&p[1]>23.422&&p[1]<41.712)return false
    for(const aperture of d.plan.paving)if(aperture.kind==='zebra'){
      const [left,right]=aperture.area as Rect
      if(p[0]>left-.875-r&&p[0]<right+.875+r&&Math.abs(p[1]+6.5)<9.368)return false
    }
    const cross=Math.abs(p[1]+6.5)
    if(cross<5.852)return false
    // The gold guidance strip and the two foot placements beside it
    // remain clear across plot boundaries, including side-street props.
    if(Math.abs(cross-8.519)<r+.69)return false
    return !items.some(item=>dist(p,item.p)<item.r+r+air)
  }
  function add(style:string,p:V2,yaw:number,size:number,dim:V2,label?:string,air=.912){
    const r=Math.hypot(...dim)/2
    if(!valid(p,r,air))return false
    d.prop(style,...p,yaw,size,label,dim)
    items.push({p,r})
    return true
  }
  for(const [name,a,b,angle,r] of signs){
    const center=places[name]
    for(const shift of [0,-.7,.7,-1.22,1.22,-2,2,-3.9,3.9]){
      const bearing=(angle+shift)*Math.PI/8
      const x=center[0]+Math.cos(bearing)*r,z=center[1]+Math.sin(bearing)*r,p:V2=[x,z]
      if(!valid(p,.119))continue
      d.mask('街区案内',[x-.082,x+.082,z-.086,z+.086])
      signsPlaced.push({point:p,a,b});items.push({p,r:.119});break
    }
  }
  for(let i=0;i<24;i++){
    for(const side of [-1,1]){
      const x=-125.484+i*7.896+.69*side
      add('tree',[x,-6.5+7.443*side],0,.993+.041*(i%4),[.471,.47])
      if(i%2===0)add('twin',[x+3.923,-6.5+7.344*side],side*Math.PI/2,1,[.227,.229])
    }
  }
  for(const [k,q]of lanes.entries()){
    const {length,width,at}=q
    if(length<7.55||q.key==='ome'||q.key==='school'&&q.a[1]<64)continue
    const busy=q.key==='look',wide=q.road==='main'
    const side=k%3===2?1:-1
    if(!busy&&length>17){
      const cable:V2[]=[],n=Math.ceil(length/16.162)
      for(let j=0;j<=n;j++){
        const a=2.746+(length-5.492)*j/n
        for(const b of [-.182,.084,.452]){
          const p=at(a,side*(width/2+b))
          if(add('pole',p,k%5===0?1:0,1,[.245,.245],undefined,.791)){
            cable.push(p);break
          }
        }
      }
      if(cable.length>=2)wiresPlaced.push(cable)
      else if(cable.length===1){
        // No second anchor on this lane. Remove the unconnected mast
        // and free the same reservation before placing other furniture.
        d.plan.street.pop()
        items.pop()
      }
    }
    const count=Math.ceil(length/(busy?6.912:wide?9.322:13.29))
    for(let j=0;j<count;j++)for(const s of busy?[-1,1]:[(j%2===0?1:-1)*side]){
      for(const h of [0,-.816,.866]){
        const p=at(length*(j+.5)/count+h,s*(width/2+.024))
        const tree=!busy&&!wide&&(j+k)%3===2
        const yaw=along(q.a,q.b)+s*Math.PI/2
        if(add(tree?'tree':busy?'twin':'lamp',p,yaw,tree?1.018:busy?.848:.97,tree?[.455,.459]:[.201,.21]))break
      }
    }
    if(k%3===0)add('mirror',at(2.69,-side*(width/2+.28)),along(q.a,q.b)+.451,.92,[.197,.198])
  }
  // Front and rear props use each building's own orientation. d.prop() takes
  // world-aligned extents, so exchange width and depth on E/W facades.
  for(const lot of d.plan.lots){
    const v=volume(d.plan,lot),w=v.width,f=v.sides[0],seed=lot.seed
    const yaw=v.yaw,ns=lot.face==='N'||lot.face==='S'
    const dims=(a:number,b:number):V2=>ns?[a,b]:[b,a]
    if(v.isShop){
      d.pad('pocket',v.rect(-w/2,w/2,0,Math.min(1.488,f.clearance*.479)))
      const pos=(v.access?v.access.door[0]>0?-1:1:seed%2?1:-1)*(w/2-.782)
      if(!v.access||Math.abs(pos-v.access.door[0])>1.892){
        const kind=lot.kind==='books'?'books':lot.kind==='bakery'?'sandwich':['coin','pot','photo','bike'][seed%4]
        const dim=kind==='bike'?dims(1.428,.545):kind==='pot'?dims(.466,.488):dims(.919,.618)
        add(kind,v.point(pos,1.214),yaw,.866,dim,undefined,.771)
      }
    }else{
      const yard=Math.min(1.741,f.clearance*.448)
      d.pad('entry',v.rect(-w*.47,w*.473,0,yard))
      const u=(seed%2?1:-1)*(w*.5-1.01)
      if(seed%4===0)add('bike',v.point(u,1.419),yaw,.969,dims(1.483,.526),['9c302f','574d94','74818b'][seed%3],.669)
      else add('pot',v.point(u,.998),yaw,.951,dims(.44,.448),undefined,.612)
      if(seed%3&&yard>1.168){
        const [x,z]=v.point(-u,1.267)
        add('tree',[x,z],yaw,.836,dims(.409,.413),undefined,.771)
      }
    }
    if(seed%3===1)add(seed%5?'hose':'laundry',v.point(0,-v.depth-1.177),yaw+Math.PI,.811,dims(.79,.611),undefined,.669)
  }
  // The avenue keeps its trees and lamps on the way out, and there is green
  // between the houses that only look on.
  const beyond=(p:V2,r:number)=>{
    if(g.things.some(t=>contains(t,...p,r))||g.land.some(t=>contains(t,...p,r+.6)))return false
    if(outerLanes.some(q=>{
      const t=Math.min(q.length,Math.max(0,(p[0]-q.a[0])*q.dx+(p[1]-q.a[1])*q.dz))
      return dist(p,q.at(t))<q.width/2+(q.road==='main'?2.1:.3)+r
    }))return false
    return !items.some(item=>dist(p,item.p)<item.r+r+1.9)
  }
  const plant=(style:string,p:V2,yaw:number,size:number,r:number)=>{
    if(!beyond(p,r))return
    d.prop(style,...p,yaw,size)
    items.push({p,r})
  }
  for(let i=0;i<24;i++)for(const side of [-1,1]){
    const x=-125.484+i*7.896+.69*side
    if(x>-107&&x<57){
      plant('tree',[x,-6.5+7.443*side],0,.993+.041*(i%4),.3)
      if(i%2===0)plant('twin',[x+3.923,-6.5+7.344*side],side*Math.PI/2,1,.2)
    }
  }
  for(let k=0;k<420;k++){
    const x=-104+160*((k*.6180339+.317)%1),z=-96+212*((k*.819273+.171)%1)
    if(Math.abs(z+6.5)<12.3||d.plan.lots.every(l=>distance(x,z,l.bounds)>4.1))continue
    plant('tree',[x,z],0,.871+.077*(k%5),.55)
  }
  // Clusters follow the western ridgeline and sheltered garden courts.
  for(let k=0;k<294;k++){
    const x=-128.8+193.12*((k*.6180339+.781)%1),z=-87.15+217.6*((k*.819273+.424)%1)
    if(!g.navigable(x,z,2.158)||!rightOfWay([x,z],2.047))continue
    add('tree',[x,z],0,.927+.083*(k%4),[.471,.479],undefined,1.493)
  }
}
