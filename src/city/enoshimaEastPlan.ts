import type {V2} from '../engine/math'
import type {Builder,Rect,Polygon} from './blueprint'
import type {Flight} from './enoshimaSite'

/** The wooded east flank has no paths of its own. What used to stand in
 * its trees now has a place on the way up: the car blessing at the end of
 * the port road, the notice at the mouth of the back alley, the signpost
 * between stairs and escalator, the stone basin in the lower court. */
export const landings:[Rect,number,string][]=[]
export const slopeFlights:Flight[]=[]
export const blessing={x:-78.293,z:-123.449,area:[-83.421,-78.197,-125.431,-121.467] as Rect}
export const alleyNotice:V2=[-55.914,-127.187]
export const trailPost:V2=[-54.341,-194.607]
export const stoneBasin={x:-62.031,z:-193.407,scale:.627}
export const portEnd=-19.261,portBollards=[-125.571,-124.156,-122.741,-121.326]
export const berthProps:[number,number,number,number,'rope'|'chill'|'creel'|'post'][]=[
  [-50.857,-118.462,1.147,.533,'rope'],[-68.314,-117.849,1.967,.61,'creel'],
  [-56.638,-118.184,1.248,.689,'chill'],[-33.112,-118.306,.319,.326,'post'],
  [-71.243,-117.758,.437,.492,'post'],[-72.622,-118.113,.437,.492,'post'],
  [-69.744,-118.121,.954,.74,'rope']
]
// The south lookout at Kamegaoka is on the same bench as the Cocking
// Garden. Only the first section of O-Iwayamichi is within this survey.
export const kame:Polygon=[
  [-38.86,-216.967],[-36.916,-222.231],[-26.638,-224.884],[-22.292,-227.748],
  [-24.608,-234.971],[-33.379,-237.437],[-36.116,-237.437],[-36.116,-240.823],
  [-42.594,-240.823],[-42.594,-237.437],[-44.316,-237.437],[-48.935,-232.917],
  [-48.465,-226.131],[-46.731,-220.812],[-43.632,-218.219]
]
export const sunsetCafe:Rect=[-32.276,-25.416,-234.119,-230.416]
export const parkBed:Rect[]=[
  [-35.841,-33.041,-235.482,-231.563],[-47.283,-45.537,-231.917,-226.642],
  [-42.109,-38.756,-226.634,-223.753],[-37.849,-33.284,-229.718,-227.347],
  [-44.918,-42.505,-223.232,-220.836]
]
export const sunsetBench:V2[]=[[-43.745,-233.976],[-40.893,-228.03]]
export const slopeNodes:V2[]=[
  [-37.408,-221.962],[-39.6,-230.2],[-39.35,-238.9],[-28.672,-228.1]
]
export function lateralHeight(x:number,z:number){
  if((z< -217.335||z<=-216.967&&x> -46.967)&&x>=-49.116&&x<=-22.29)return 18.616
}
export function hillsideSite(d:Builder){
  d.land(kame)
  d.pad('enoshima.kame',kame,18.616)
  for(const [x,z,a,b,style]of berthProps)d.mask('桟橋の'+style,[x-a*.5,x+a*.5,z-b*.5,z+b*.5])
  d.mask('島の植栽',...parkBed)
  d.mask('夕日茶屋',sunsetCafe)
  d.mask('夕日の道標',[-38.555,-38.347,-236.682,-236.556])
  for(const [x,z]of sunsetBench)d.mask('亀ヶ岡のベンチ',[x-.929,x+.929,z-.253,z+.253])
  // The first three edges are shared with the garden. Both are paved.
  for(let i=3;i<kame.length;i++)d.wall('steel',1.064,.133,kame[i],kame[(i+1)%kame.length],'summit')
  const {area,x,z,scale}={...stoneBasin,area:blessing.area}
  d.mask('車祓所',area)
  for(const z of portBollards)d.mask('車止め',[portEnd+.03,portEnd+.196,z-.083,z+.083])
  d.mask('林の手水鉢',[x-1.234*scale,x+1.234*scale,z-1.482*scale,z+1.482*scale])
  for(const [u,v]of [alleyNotice,trailPost])d.mask('木の道標',[u-.174,u+.174,v-.126,v+.126])
  d.sight([-39.383,-239.867],[-35.213,-259.143],'龟之冈展望平台')
  d.plan.nodes.push(...slopeNodes)
}
