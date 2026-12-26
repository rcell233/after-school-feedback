import type {World} from '../world/world'
import type {V2} from '../engine/math'
import {offset,type Polygon,type StreetPlan} from './blueprint.ts'
import {roadPainter,type RoadPainter} from './shimoMesh.ts'
import {intersections} from './junctions.ts'
import {centralFork,shimoStreets,type Lane} from './shimoSurvey.ts'
import {atPort,shimoPorts} from './shimoPorts.ts'
import {cycleBays,cycleZ,lobbyEdge,rallyLamps} from './theatreWalk.ts'

const cream='efe5c7'
const swatch:Record<string,[string,string,number,number]>={
  promenade:['d7c9b3','paver',2.042,.009],
  mews:['c4bfaf','pavement',2.247,.007],
  tarmac:['827e88','road',2.531,.005],
  works:['c2b09a','sand',2.302,-.001],
  forecourt:['cbbaa4','pavement',1.652,.002],
  photo:['adadb5','concrete',1.828,.002],
  park:['bcb6a8','road',2.166,.009],
  vacant:['c4b3a4','sand',2.217,.002],
  station:['decfbd','paver',2.2,.006],
  citywalk:['c5aba3','paver',2.4,.001],
  crossing:['a59ba5','road',2.138,.003],
  lane:['a6a0ab','road',2.338,.002],
  walk:['c7b4a4','pavement',2.34,.003],
  ramp:['c8b39b','paver',2.41,.006],
  asphalt:['9895a2','road',2.65,.005],
  avenue:['a09da8','road',2.382,.009],
  paved:['c4a999','paver',2.234,.005],
  plaza:['d7c1a8','paver',2.103,.004],
  theatre:['aa9ca4','road',2.268,.007],
  alley:['b0a3a5','road',2.394,.005],
  arcade:['b3a7a4','pavement',2.15,.006],
  planted:['98ab78','grass',2.13,.004],
  garden:['a3ac76','grass',2.31,.004],
  brick:['c5967a','brick',2.029,.003],
  walkcourt:['b8b1b0','concrete',1.59,.001]
}
function circle(x:number,z:number,r:number,n=16):Polygon{
  return Array.from({length:n},(_,i)=>[x+r*Math.cos(Math.PI*2*i/n),z+r*Math.sin(Math.PI*2*i/n)])
}
const streets=intersections(shimoStreets)
function detail(q:Lane,k:number,{patch}:RoadPainter){
  const {width:w,length:l,at,road}=q
  if(road==='flight'||road==='crossing'||road==='promenade'||road==='mews'||q.key==='park'||q.key==='venue')return
  const broad=road==='asphalt'
  const {span,cross,yaw}=streets.ends(q)
  const stripe=(a:number,b:number,u:number,v:number,c:string,h:number,tile='plain',scale=1.52)=>{
    if(b-a>.012)patch(offset(at(a,u),at(b,u),v),h,c,tile,scale,.152,yaw)
  }
  const badges=road==='station'||road==='arcade'||road==='plaza'
  if(q.key==='central-promenade'&&q.start==='N')return
  if(badges){
    // Keep the guide on the same continuous line through seams. Only
    // mark actual turns and decisions, not every control point.
    const side=road==='arcade'?-w*.222:0
    const a=cross[0]>.08?.21:0,b=l-cross[1]>.08?l-.21:l
    stripe(a,b,side,.229,'db9b3f',.012,'pavement',.57)
    for(const s of [-1,1])stripe(a,b,side+s*.069,.014,'ffe297',.016)
    for(const i of [a>0 ? a : -1,b<l ? b : -1])if(i>=0)stripe(i-.21,i+.21,side,.43,'ecae46',.018,'paver',.561)
    return
  }
  if(road==='ramp')return // Physical treads own this part of the square.
  const crossing=broad&&['AzumaN','Azuma'].includes(q.start)&&cross[1]-cross[0]>4.24
  const start=cross[0]+(crossing?3.12:0),end=cross[1]
  for(const s of [-1,1]){
    const edge=w/2-.214
    const [a,b]=span(edge*s,.29)
    stripe(a,b,edge*s,.386,'a29797',.011,'concrete',1.127)
    stripe(a,b,(edge+.115)*s,.058,'6c6268',.013)
    if(b-a>3.6){
      const m=a+(b-a)*(.42+.18*s)
      stripe(m-.297,m+.297,edge*s,.288,'4d4a57',.014)
      for(let j=-3;j<=3;j++)stripe(m+j*.075,m+j*.075+.03,edge*s,.281,'999093',.017)
    }
    if(!broad&&road!=='paved'&&w<4.14&&s===1)continue
    const col=road==='paved'?'d6a565':cream
    const u=(edge-.352)*s,[x,y]=span(u,.59)
    stripe(crossing?Math.max(start,x):x,y,u,broad?.106:.074,col,.014)
  }
  if(broad){
    stripe(start,end,0,.115,'e1a850',.013)
    for(const s of [-1,1])for(let i=start;i+1.28<end;i+=4.84)stripe(i,i+1.28,s*2.872,.086,cream,.014)
    if(crossing){
      for(let i=-5;i<=5;i++)stripe(cross[0]+.09,cross[0]+2.36,i*.681,.354,cream,.018)
      stripe(start-.262,start-.094,1.81,3.187,cream,.019)
    }
  }else if(road==='asphalt'&&start>1.1&&end-start>5.1){
    stripe(start+.055,start+.18,0,w-1.424,cream,.016)
    for(let x=.27;x<1.28;x+=.311)stripe(start+x,start+x+.142,w*.283,.421,cream,.017)
  }
  if(l>9.54&&end-start>3.9&&k%4!==2){
    const [x,z]=at(start+(end-start)*(.32+(k%5)*.088),k%2?-.561:.635)
    patch(circle(x,z,.372),.015,'584e5f')
    patch(circle(x,z,.349),.017,'80787e','concrete',.552,.29)
    patch(circle(x,z,.287),.019,'645c67','mesh',.466,.271)
    patch(circle(x,z,.103,8),.021,'a28d7e')
  }
}
function theatreCourt({patch}:RoadPainter){
  // Continue the copper-set paving bands around each return, leaving a
  // break in front of the passage. Their inner line drains into the grate.
  for(const [l,r] of [[8.862,17.208],[21.195,33.283]]){
    const z=lobbyEdge-.564
    patch(offset([l,z],[r,z],.16),.011,'957361','brick',.734)
    for(const s of [-1,1])patch(offset([l,z+s*.103],[r,z+s*.103],.039),.012,'d9ba91')
    for(const x of [l,r]){
      patch(offset([x,z-.073],[x,z+.078],.325),.014,'574c58')
      for(let j=-2;j<=2;j++)patch(offset([x+j*.058,z-.069],[x+j*.058,z+.073],.017),.017,'a89885')
    }
  }
  for(const x of rallyLamps){
    patch(circle(x,lobbyEdge,.381,8),.012,'8a7060','concrete',.755)
    patch(circle(x,lobbyEdge,.328,8),.014,'bea997','concrete',.535)
  }
  for(let i=0;i<=cycleBays.length;i++){
    const x=cycleBays[0]+(i-.5)*(cycleBays[1]-cycleBays[0])
    patch(offset([x,cycleZ-.98],[x,cycleZ+.812],.055),.012,'ede3c6')
    for(const d of [-.104,.104])patch(offset([x,cycleZ-.98],[x+d,cycleZ-.98],.055),.012,'ede3c6')
  }
}
export function sidewalks(plan:StreetPlan){
  const painter=roadPainter()
  const courses=streets.courses(plan,key=>{
    const style=swatch[key]
    if(!style)return
    const [c,tile,size,h]=style
    return {c,tile,size,h}
  })
  painter.beds(courses)
  theatreCourt(painter)
  shimoStreets.forEach((p,i)=>detail(p,i,painter))
  // Worn earth around the springs, bark mulch under the old trees and
  // drain covers at the tap. Paint through the terrain triangulation.
  for(const [x,z,r] of [[-12.812,-31.13,1.94],[-2.74,-35.57,1.45],[-.6,-31.78,1.74],
      [-13.94,-27.411,1.49],[-8.23,-33.256,.834],[-3.27,-32.047,.786]]){
    painter.patch(circle(x,z,r*.77,12),.012,r<1?'c4b790':'a59e7a','sand',1.48)
  }
  for(const [r,h,c] of [[.397,.013,'9e9992'],[.208,.017,'635c61'],[.062,.019,'7c7571']] as const)
    painter.patch(circle(4.26,-29.585,r),h,c,r===.208?'mesh':'concrete',.66)
  const paint=(a:V2,b:V2)=>painter.patch(offset(a,b,.354),.021,'e3ac47','pavement',.387)
  const [guide,centre]=centralFork
  paint([shimoPorts.inC.x,shimoPorts.inC.z],centralFork);paint([guide,-7.049],[guide,9.388])
  for(const z of [centre,-7,9.39])painter.patch([[guide-.28,z-.279],[guide+.28,z-.279],[guide+.28,z+.279],[guide-.28,z+.279]],.023,'f6c758','paver',.497)
  for(const [id,p] of Object.entries(shimoPorts)){
    if(id==='club')continue
    const band=(a:number,b:number,w:number)=>offset(atPort(p,-a),atPort(p,-b),w)
    painter.patch(band(.06,.415,p.width-.088),.016,'e9ad49','paver',.485)
    painter.patch(band(.062,.123,p.width-.11),.019,'f6db8f')
    painter.patch(band(.414,1.31,.32),.016,'eab760','pavement',.371)
  }
  return painter
}

export function shimoFabric(w:World){
  sidewalks(w.city!.plan).upload(w.kit)
}
