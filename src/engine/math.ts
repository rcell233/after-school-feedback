import {Color, Vector3, MathUtils} from 'three'
export type V3=[number,number,number]
export type V2=[number,number]
export const PI=Math.PI, TAU=Math.PI*2, half=PI/2
export const {clamp,lerp,degToRad:rad,smoothstep}=MathUtils
export const damp=(a:number,b:number,k:number,dt:number)=>lerp(a,b,1-Math.exp(-k*dt))
export function rng(seed:number){
  return ()=>{let t=seed+=0x6d2b79f5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
}
export function hash(s:string){
  let v=3
  for(let i=0;i<s.length;i++)v=(v*31+s.charCodeAt(i))|0
  return v
}
export const v3=(p:V3)=>new Vector3(...p)
const lut=new Map<string,Color>()
/** Cached, treat as immutable. */
export function color(hex:string){
  if(!lut.has(hex))lut.set(hex,new Color('#'+hex.replace('#','')))
  return lut.get(hex)!
}
export function sample<T>(items:T[],r:number){return items[Math.min(items.length-1,Math.floor(r*items.length))]}
export function stamp(sec:number){
  return String(Math.floor(sec/60)).padStart(2,'0')+'∶'+String(Math.floor(sec%60)).padStart(2,'0')
}
