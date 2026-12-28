import type {V2} from '../engine/math'
import {middle,offset,shape,type Polygon,type Rect,type StreetPlan} from './blueprint.ts'
import {intersections} from './junctions.ts'
import {roadPainter,type RoadPainter} from './shimoMesh.ts'
import {koenjiPlanes} from './koenjiTerrain.ts'
import {lanes,outerLanes,wells,campusWells,places,omeRoad,type Lane} from './koenjiSurvey.ts'
import {bays} from './koenjiSites.ts'

const paint:Record<string,[number,string,string,number]>={
  entry:[-.002,'b4aea7','concrete',1.17],pocket:[-.001,'c6ada0','paver',1.077],
  sand:[.003,'c7ba93','sand',1.755],templewalk:[.005,'b6b0aa','sandstone',.923],
  park:[-.001,'ae997c','sand',1.775],yard:[-.001,'bc9e84','brick',1.713],
  service:[.001,'a8a0a6','road',2.213],lane:[.002,'a19ca4','road',2.654],
  paver:[.004,'b89b90','paver',1.587],arcade:[.005,'c4a999','paver',1.929],
  plaza:[.002,'c6bdb5','pavement',1.625],
  main:[.006,'9a96a2','road',2.873],avenue:[.008,'9495a2','road',2.758],
  works:[.009,'c7a57f','sand',2.11],bays:[.002,'8f8f9b','road',2.31]
}
function disc(p:V2,r:number):Polygon{
  return Array.from({length:12},(_,i)=>[p[0]+r*Math.cos(i*Math.PI/6),p[1]+r*Math.sin(i*Math.PI/6)])
}
const streets=[...lanes,...outerLanes],roads=intersections(streets)
function strip(q:Lane,p:RoadPainter,k:number){
  const {length:l,at,width:w,road}=q,side=w*.5
  if(road==='avenue')return
  const {span,cross,yaw}=roads.ends(q)
  const mark=(a:number,b:number,u:number,width:number,h:number,c:string,tile='plain',size=.944)=>{
    if(b-a>.018)p.patch(offset(at(a,u),at(b,u),width),h,c,tile,size,.152,yaw)
  }
  const half=q.key==='plum'||q.key==='garden'?1:-1,broad=road==='main',market=road==='arcade'
  for(const s of [-1,1]){
    const v=s*(side-.217)
    const [a,b]=span(v,.246)
    mark(a,b,v,.407,.01,market?'a57963':'a29ba1','concrete')
    mark(a,b,v+s*.072,.071,.012,'675d67')
    const [start,end]=span(v-s*.338,.546)
    if(market){
      mark(start,end,v-s*.242,.08,.013,'f4ddb8')
      for(let t=start+.258;t+.133<end;t+=.942)mark(t,t+.133,v-s*.477,.111,.014,'e1d7b7')
    }else if(broad||s===half||q.key==='school'||w>4.85){
      if(q.key==='school'&&q.start==='Beside'&&q.end==='School')mark(start,l-1.46,v-s*.365,.078,.013,'f1e8d6')
      else if(q.key==='school'&&q.start==='School')mark(1.46,end,v-s*.365,.078,.013,'f1e8d6')
      else mark(start,end,v-s*.365,.078,.013,'f1e8d6')
    }
    if(k%4!==1&&l>8){
      for(let t=a+1.438;t<b-.393;t+=7.683){
        mark(t-.374,t+.374,v,.34,.014,'534f5b')
        for(let j=0;j<9;j++)mark(t-.341+j*.079,t-.307+j*.079,v,.308,.017,'9d9896')
      }
    }
  }
  if(broad&&q.start!=='Junction'){
    const start=cross[0]
    mark(start,cross[1],0,.124,.011,'dcad59')
    if(q.start==='Turn')mark(start+.08,start+.34,1.52,2.78,.013,'f1e8d6')
  }
  if(l>9.321&&cross[1]-cross[0]>4){
    const center=at(cross[0]+(cross[1]-cross[0])*(.42+k%3*.109),.927*half)
    p.patch(disc(center,.344),.013,'474956','steel')
    p.patch(disc(center,.298),.015,'7a7982','blinds',.462)
    p.patch(disc(center,.094),.017,'aba097','steel')
  }
}
export function koenjiPaving(plan:StreetPlan){
  const p=roadPainter(koenjiPlanes,[...wells,...campusWells].map(shape))
  const rect=(r:Rect,y:number,c:string,tile='plain',size=1.63)=>p.patch(shape(r),y,c,tile,size)
  const beds=roads.courses(plan,key=>{
    const material=paint[key]
    if(!material)return
    const [h,c,tile,size]=material
    return {h,c,tile,size}
  })
  beds.push({outline:shape([-154,88,-17.064,4.184]),h:0,c:'c0b2ad',tile:'pavement',size:2.112},
    {outline:shape([-155,91,-12.609,-.391]),h:.001,c:'9495a2',tile:'road',size:2.758})
  for(const q of streets)if(q.road==='main'||q.road==='arcade'){
    const extra=q.road==='main'?4.24:2.946
    beds.push({outline:offset(q.a,q.b,q.width+extra,.984),h:-.001,
      c:q.road==='main'?'c1b2a7':'c4bbae',tile:'pavement',size:1.61,yaw:roads.ends(q).yaw})
  }
  p.beds(beds)
  streets.forEach((q,i)=>strip(q,p,i))
  const zebra=plan.paving.filter(q=>q.kind==='zebra')
  const crossings=[places.Junction[0],...zebra.map(q=>middle(q.area as Rect)[0])]
  for(const s of [-1,1]){
    const at=(a:number,b:number,t:number,w:number,y:number,c:string,tile='plain')=>
      rect([a,b,-6.5+t*s-w/2,-6.5+t*s+w/2],y,c,tile)
    for(let t=-132;t<65;t+=1.884){
      if(crossings.some(x=>Math.abs(t+.942-x)<4.648))continue
      at(t,t+1.873,omeRoad.halfWidth,.285,.01,'b3a9a5','concrete')
      at(t,t+1.882,omeRoad.shoulder,.098,.011,'e6dcc9')
      if(Math.round(t)%2===0)at(t,t+1.652,omeRoad.divider,.068,.011,'f1e8d6')
      if(t< -41||t> -17)at(t,t+1.88,8.519,.297,.01,'e5aa50','paver')
    }
  }
  for(const item of zebra){
    const [x]=middle(item.area as Rect),[l,r]=item.area as Rect
    for(let i=-8;i<=8;i++){
      const z=-6.5+i*.708
      rect([l+.048,r-.048,z-.201,z+.201],.015,'efe8da','road',1.716)
    }
    for(const s of [-1,1]){
      // Traffic keeps left, so either half has its stop line on the side
      // the cars come from: the north half in the west, the south in the east.
      const z=-6.5+s*6.592,u=(s>0?r:l)+.917*s
      rect([l+.496,r-.496,z-.186,z+.186],.016,'e3ac4f','paver',.612)
      rect([u-.131,u+.131,-6.5+Math.min(0,s*5.586),-6.5+Math.max(0,s*5.586)],.014,'efe5d5','road')
      for(const aim of r-l>5?[places.Junction[0],places.Stop[0]]:[x]){
        rect([aim-.161,aim+.161,Math.min(z,z+2.079*s),Math.max(z,z+2.079*s)],.014,'e6af50','paver',.612)
      }
    }
  }
  // The bays of the car park, open to the garden lane.
  for(let i=0;i<=bays.x.length;i++){
    const x=bays.x[0]+(i-.5)*(bays.x[1]-bays.x[0])
    rect([x-.048,x+.048,50.63,55.37],.009,'e9e2d3','road',1.3)
  }
  rect([bays.x[0]-1.33,bays.x[4]+1.33,55.31,55.41],.009,'e9e2d3','road',1.3)
  // Worn crossing stripes immediately in front of the school gate.
  for(let i=0;i<6;i++){
    const x=-34.908+(i-2.5)*.787
    rect([x-.211,x+.211,59.911,62.481],.016,'f5edda','road',1.144)
  }
  return p
}
