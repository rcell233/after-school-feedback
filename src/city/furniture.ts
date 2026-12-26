import type {World} from '../world/world'
import {bounds,distance,type ObjectPlan} from './blueprint'
import {contains} from './surface'
import {paint} from '../engine/art'
import {half} from '../engine/math'
import {streetFixture} from './propsRoad'
import {leafLitter,parkBoard,vinylBeds,zelkovaSeat} from './shimoPark'
import {parkFurniture} from './gardenPark'
import {trader} from './stalls'
import {seafront} from './propsMarine'
import {facility} from './propsFacilities'
import {domestic} from './propsHome'
import {handcart,seedlings,mooringCleat,loadingBay} from './yardDetails'

const platformKinds=new Set(['bench','fruit','bloom','drink','tea','shade','books','lockers','phone','sandwich','net','ice','laundry'])
/** The wall-clock stream can reload an adjacent sheet while this one is
 * still alive. Resolve ground from the survey, never another sheet's meshes. */
function footLevel(w:World,x:number,z:number){
  const city=w.city!
  let y=city.height(x,z)
  for(const pad of city.plan.paving){
    if(pad.level<=y||!raisedPads.has(pad.kind))continue
    const box=bounds(pad.area)
    if(distance(x,z,box))continue
    if(typeof pad.area[0]!=='number'&&!contains({box,area:pad.area,polygon:pad.area as [number,number][],label:pad.kind,pad:0},x,z))continue
    y=pad.level
  }
  return y
}
const raisedPads=new Set(['stone','market','walk','wood','gravel','garden'])

/** Props and their motions share the district transform. The raised paving in
 * the bath courtyard, stalls, park and wharf needs the same contact plane. */
function freeArm(w:World,p:ObjectPlan){
  // A swan-neck fixture can move its arm independently of its footing.
  // Move both the light target and its metalwork into the clear angle.
  const {x,z,size}=p,plan=w.city!.plan
  const neighbors=plan.lots.filter(l=>distance(x,z,l.bounds)<size*1.525)
  if(!neighbors.length)return p.yaw
  let yaw=p.yaw,best=-1
  for(const d of [0,half,-half,2*half]){
    const a=p.yaw+d
    const u=x+size*.814*Math.cos(a),v=z-size*.814*Math.sin(a)
    const opening=Math.min(...neighbors.map(l=>distance(u,v,l.bounds)))
    if(!d&&opening>size*.51)return a
    if(opening>best){best=opening;yaw=a}
  }
  return yaw
}
export function streetFurniture(w:World,p:ObjectPlan){
  const b=w.kit,city=w.city!
  const {x,z,style}=p
  let base=footLevel(w,x,z)
  const [l,r,n,s]=p.obstacle?bounds(p.obstacle):[x-.235,x+.235,z-.235,z+.235]
  const dx=p.bed?.width??r-l,dz=p.bed?.depth??s-n
  if(platformKinds.has(style)){
    const levels=[base]
    if(p.bed)for(const [u,v] of p.bed.corners)levels.push(footLevel(w,u,v))
    else for(const u of [l+.027,r-.027])for(const v of [n+.027,s-.027])levels.push(footLevel(w,u,v))
    const lo=Math.min(...levels),hi=Math.max(...levels)
    if(hi-lo>.036&&hi-lo<.591){
      const top=hi+.013,bottom=lo-.058
      b.at(x,0,z,p.bed?.yaw??0,()=>{
        b.box(0,(top+bottom)/2,0,dx-.018,top-bottom,dz-.018,paint('79747b','concrete',.13),.009)
        b.box(0,top-.017,0,dx-.004,.044,dz-.004,paint('baafa0','sandstone'),.006)
      })
      base=top+.005
    }
  }
  const smallBike=style==='bike'&&Math.max(dx,dz)<1.52
  const yaw=style==='pole'?0:style==='lamp'?freeArm(w,p):style==='slide'&&dx>dz?p.yaw-half:
    smallBike&&!p.bed&&Math.abs(Math.sin(p.yaw*2))>.4?Math.round(p.yaw/half)*half:p.yaw
  // A compact stall uses the same joinery, with shorter worktops.
  const shortMarket=style==='fruit'&&Math.max(dx,dz)<1.6
  const island=city.plan.marks[0].id==='katase'
  const k=style==='pole'?1:p.size
  const kx=shortMarket?.723:smallBike?.863:style==='net'&&island?.842:
    style==='basket'&&island?Math.min(.929,Math.max(dx,dz)/1.468):1
  const kz=smallBike?.87:style==='bloom'&&Math.min(dx,dz)<.65?.911:1
  // Power pole brackets align with the conductor ends in fabric.ts. Their
  // orientation field selects transformer equipment instead of rotating it.
  b.at(x,base,z,yaw,()=>{
    switch(style){
      case 'pole':case 'guide':case 'mirror':case 'lamp':case 'twin':
        streetFixture(w,b,p,base);break
      case 'leafLitter':leafLitter(b,p.x,p.z,base);break
      case 'seedlings':seedlings(b,p.z);break
      case 'handcart':handcart(b);break
      case 'mooring':mooringCleat(b);break
      case 'loadingBay':loadingBay(b);break
      case 'vinylBeds':vinylBeds(b,dx,dz);break
      case 'zelkovaSeat':zelkovaSeat(b);break
      case 'parkBoard':parkBoard(b);break
      case 'wheel':case 'spring':case 'tap':case 'slide':case 'bloom':
      case 'littleShrine':case 'glass':case 'hydrant':
        parkFurniture(w,b,p);break
      case 'tea':case 'cutFlowers':case 'fruit':case 'basket':case 'books':case 'shade':case 'sandwich':
        trader(b,p);break
      case 'net':case 'ice':case 'wind':case 'coil':case 'crate':
        seafront(w,b,p);break
      case 'stack':case 'phone':case 'lockers':
        facility(w,b,p);break
      case 'drink':case 'tree':case 'hose':case 'laundry':case 'photo':case 'tires':case 'air':
      case 'coin':case 'bike':case 'car':case 'bench':case 'pot':
        domestic(w,b,p,r-l,s-n);break
    }
  },[kx*k,k,kz*k])
}
