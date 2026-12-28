import {offset,type Builder,type Footprint,type Polygon,type Rect} from './blueprint.ts'
import type {V2} from '../engine/math'
import type {Place} from '../world/types'

// The courtyard, pavilion and its garden circuit are the walkable park.
// The hill behind them belongs to the backdrop and has no path or landings.
export const gongenBounds:Rect=[-167,-128,-62,6]
export const gateY=6.24,porchY=gateY+.462
export const hall:Rect=[-141.12,-132.04,-41.30,-32.22]
export const vestibule:Rect=[-135.91,-132.04,-32.22,-28.84]
export const porch:Rect=[-135.52,-132.43,-28.84,-27.91]
export const garden:Polygon=[[-141.24,-32.25],[-135.89,-32.25],[-135.89,-30.86],[-136.98,-30.55],[-138.97,-30.68],[-140.12,-30.07],[-141.57,-30.91]]
export const office:Polygon=[[-143.94,-21.28],[-141.6,-22.80],[-135.51,-21.53],[-133.19,-21.82],[-133.19,-16.77],[-143.94,-16.77]]
export const court:Polygon=[
  [-128,-27.557],[-128,-40.54],[-129.76,-43.41],[-134.76,-45.02],[-140.07,-44.11],[-143.94,-41.64],
  [-143.94,-21.28],[-143.94,-16.77],[-133.19,-16.77],[-131.62,-19.4],[-128,-22.21],[-128,-23.925]
]
export const flowerBed:Polygon=[[-131.33,-42.93],[-129.401,-42.511],[-128.069,-40.511],[-128.069,-30.31],[-129.57,-29.53],[-129.89,-31.11],[-129.75,-39.44]]
export const gardenBench:[number,number,number]=[-138.563,-42.894,-.061]
export const signWidths=[1.553,.86,.942]
export const signs:[number,number,number,string,string][]=[
  [-129.33,-23.314,-2.81,'金沢八景権現山公園','開園時間　9:00 〜 17:00'],
  [-132.102,-28.03,.173,'旧 円 通 寺 客 殿','公開時間　9:30 〜 16:30'],
  [-143.58,-27.192,1.295,'裏庭・手水鉢 →','山道は整備中']
]
export const cherry:V2=[-139.041,-25.182]
export const patioPosts:V2[]=[[-141.076,-24.112],[-137.147,-23.667],[-134.306,-23.387]]
export const tables:V2[]=[[-135.71,-22.578],[-138.567,-23.62]]
export const lights:V2[]=[[-128.483,-28.083],[-134.331,-44.393],[-142.451,-22.918]]
export const galleryWalls:Rect[]=[
  [-141.19,-141.05,-41.36,-32.16],[-141.12,-132.04,-41.37,-41.23],
  [-132.11,-131.97,-41.3,-28.79],[-141.14,-135.91,-32.29,-32.15],
  [-135.98,-135.84,-32.22,-28.79],[-135.91,-135.08,-28.91,-28.77],[-132.87,-132.04,-28.91,-28.77],
  [-141.12,-136.98,-37.12,-36.99],[-135.52,-132.04,-37.12,-36.99],
  [-140.85,-138.5,-41.25,-38.03],[-135.75,-132.62,-40.96,-40.11],
  [-138.047,-137.933,-37.08,-35.45],[-134.846,-134.732,-37.08,-34.85],
  [-141.12,-139.93,-33.28,-33.16],[-134.24,-132.04,-33.28,-33.16]
]
export const porchSteps=3,going=(porch[3]-porch[2])/porchSteps,rise=(porchY-gateY)/porchSteps
function containsRect(x:number,z:number,[l,r,n,s]:Rect){return x>=l&&x<=r&&z>=n&&z<=s}
const ease=(n:number)=>{const f=Math.max(0,Math.min(1,n));return f*f*(3-2*f)}
/** The park stands on a retaining wall beside the tracks. The hill runs
 * out to the north and the south, and the wall comes down with it. */
export const hillEnds:V2=[-104,4],plainY=.717
const flank=(z:number)=>Math.min(ease((z-hillEnds[0])/42),ease((hillEnds[1]-z)/20.8))
export const wallTop=(z:number)=>plainY+(gateY-.247-plainY)*flank(z)
export function hillside(x:number,z:number){
  const west=Math.max(0,-143.966-x),north=Math.max(0,-45.042-z)*ease((-129.1-x)/11.7)
  const d=Math.sqrt(.18*west*west+.14*north*north)
  const swale=.6*Math.sin(z*.48+x*.241)+.4*Math.cos(z*.29-x*.41)
  const hill=gateY-.247+Math.min(d,12.1)+ease(d/3.22)*swale
  const plain=plainY+8.7*ease((-149.5-x)/37)+.23*Math.sin(x*.21+z*.083)*ease((-131-x)/4)
  // The raised lawn beside the pergola is the crest of the south bank.
  const crest=1.13*ease((x+146.4)/2.6)*ease((-130.2-x)/3.4)*ease((z+16.99)/.19)*ease((-8.7-z)/8)
  return plain+(hill-plain)*flank(z)+crest
}
export function gongenY(x:number,z:number){
  if(!containsRect(x,z,gongenBounds))return 0
  if(containsRect(x,z,porch))return gateY+rise*Math.min(porchSteps,1+Math.floor((porch[3]-z)/going+1e-7))
  return containsRect(x,z,hall)||containsRect(x,z,vestibule)?porchY:gateY
}
export const fences:{kind:'rail'|'stone',route:V2[],h:number}[]=[]
function edge(kind:typeof fences[number]['kind'],h:number,...route:V2[]){fences.push({kind,h,route})}
edge('rail',1.205,...court.slice(0,6))
edge('stone',.77,court[5],court[6])
edge('rail',1.197,...court.slice(8).reverse())

export function gongenSite(d:Builder){
  const {land,pad,mask,wall,sight,plan}=d
  const floor=(id:string,area:Footprint,y:number,color:string)=>{
    land(area);pad('gongen.'+id,area,y,color)
  }
  floor('court',court,gateY,'d6c399')
  pad('gongen.hall',hall,porchY,'d3c589')
  pad('gongen.porch',vestibule,porchY,'cbab84')
  pad('gongen.office',office,gateY,'b3bca1')
  for(const {kind,h,route} of fences)for(let i=1;i<route.length;i++)
    wall(kind==='stone'?'stone':'rail',h,kind==='stone'?.208:.101,route[i-1],route[i],'gongen' as Place)
  mask('旧円通寺客殿',...galleryWalls)
  mask('玄関の下駄台',[-135.664,-135.222,-29.408,-29.141],[-132.72,-132.278,-29.408,-29.141])
  mask('休憩棟の鉢',[-141.709,-141.318,-23.077,-22.691])
  mask('上がり段の側石',[-135.597,-135.443,-28.871,-27.893],[-132.507,-132.353,-28.871,-27.893])
  mask('庭石と灯籠',garden)
  mask('管理休憩棟',office)
  mask('アジサイ',flowerBed)
  const circle=([x,z]:V2,r:number,n=12):Polygon=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*6.283185/n),z+r*Math.sin(i*6.283185/n)])
  mask('桜花壇',circle(cherry,1.268))
  for(const [x,z] of patioPosts)mask('庇の柱',circle([x,z],.063,6))
  for(const [x,z] of tables)mask('休憩所',circle([x,z],.803,8))
  for(const [x,z] of lights)mask('照明',circle([x,z],.096,7))
  function prop(name:string,x:number,z:number,a:number,w:number,d:number){
    const u=Math.cos(a)*w*.5,v=Math.sin(a)*w*.5
    mask(name,offset([x-u,z+v],[x+u,z-v],d))
  }
  signs.forEach(([x,z,a],i)=>prop('公園案内',x,z,a,signWidths[i],.142))
  prop('裏庭ベンチ',...gardenBench,1.657,.424)
  mask('手水鉢',[-142.535,-141.879,-35.467,-34.745])
  for(const p of [
    [-129.18,-25.74],[-135.1,-27.4],[-133.943,-30.146],[-136.435,-35.176],
    [-130.992,-38.983],[-136.432,-42.906],[-142.652,-40.234]
  ] as V2[])plan.nodes.push(p)
  sight([-135.1,-27.4],[-141.25,-34.536],'樱荫下的茅葺屋顶和庭灯')
}
