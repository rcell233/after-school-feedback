import type {V2} from '../engine/math'
import type {Builder,Rect,Polygon,PlotKind,Facing} from './blueprint'
import type {Flight} from './enoshimaSite'

/** The less crowded ascent from Higashimachi reaches the *plaza* below
 * Escar 2. It does not skip to the red Nakatsumiya sanctuary. At the
 * cemetery, the fork via Kodama shrine returns to the foot of Escar 1.
 * These are ordinary streets with the same ground on both sides. */
export const eastQuarter:Rect=[-86.241,-55.692,-161.684,-137.91]
export const switchback:Rect=[-78.132,-72.336,-169.677,-167.201]
export const fork:Rect=[-79.188,-58.347,-180.276,-174.945]
export const crossPath:Rect=[-62.441,-55.692,-167.518,-164.871]
export const meadow:Rect=[-77.536,-63.147,-195,-186.055]
export const landings:[Rect,number,string][]=[]
export const slopeFlights:Flight[]=[]
export const backShops:[Rect,PlotKind,Facing,number,string][]=[]
export const villageBed:Rect=[-85.521,-83.233,-155.361,-150.794]
export const offering:Rect=[-82.164,-78.287,-154.856,-149.718]
export const forkTemple:Rect=[-64.939,-60.178,-180.274,-178.463]
export const memorial:Rect=[-79.186,-76.572,-180.274,-176.426]
export const wildflower:Rect[]=[]
export const monument:Rect=[-67.754,-66.98,-194.82,-194.091]
export const benchSquare:Rect=[-74.357,-72.511,-187.643,-187.088]
export const mountainMouth:V2=[-76.611,-161.684]
export const berthProps:[number,number,number,number,'rope'|'chill'|'creel'|'post'][]=[
  [-50.857,-118.462,1.147,.533,'rope'],[-68.314,-117.849,1.967,.61,'creel'],
  [-56.638,-118.184,1.248,.689,'chill'],[-33.112,-118.306,.319,.326,'post'],
  [-71.243,-117.758,.437,.492,'post'],[-72.622,-118.113,.437,.492,'post'],
  [-69.744,-118.121,.954,.74,'rope']
]
// The south lookout at Kamegaoka is on the same bench as the Cocking
// Garden. Only the first section of O-Iwayamichi is within this survey.
export const kame:Polygon=[
  [-38.86,-216.967],[-36.916,-222.231],[-26.638,-224.884],[-22.292,-228.33],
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
  for(let i=2;i<kame.length;i++)d.wall('steel',1.064,.133,kame[i],kame[(i+1)%kame.length],'summit')
  d.sight([-39.383,-239.867],[-35.213,-259.143],'龟之冈展望平台')
  d.plan.nodes.push(...slopeNodes)
}
