import type {World} from './world'
import type {V2,V3} from '../engine/math'
export const ids=['stage','bar','backstage','studio','steps','street','mural','park','home','living','room','closet','school','hall','rooftop','festival','station','train','bay','island','guitars','platform','shrine','katase','approach','summit','escar','candle','bend','genkan','upstairs','upperhall','alley','seto','flowers','rotary','skywalk','kk50','m03','jc03','oe16','umeone','ome','itsuka','matsu','shuka','foyer','flight','fair','gallery','yard','clinic','saka','canal','boatyard','sento','market','minami','ocean','mill','jinja','gongen','ochano','kandagawa','meidai','suruga','nichidai','guitars2','shimoeast','ichiban','donguri','westmb','eastin','ochagate','kurosawa','lookstreet','umehill','kaomise','lachicsteps','lachic'] as const
export type Place=typeof ids[number]
export type Mode='day'|'sunset'|'night'|'rain'
export const modes:Mode[]=['day','sunset','night','rain']
export type Direction=0|1|2|3|4|5|6|7
export type Maker=(w:World)=>void
export type HotKind='talk'|'inspect'|'door'|'play'|'box'|'snap'|'ride'|'cat'|'light'|'listen'|'rest'|'guitar'|'closet'|'spot'
export type Hot={
  id:string
  title:string
  x:number
  z:number
  h?:number
  r:number
  kind:HotKind
  lines?:string[]
  to?:Place
  from?:V2
  who?:number
  anchored?:boolean
  bandPhoto?:true|'pair'
  suppressed?:boolean
  stamp?:string
  effect?:()=>void
}
export type Frame=(dt:number,t:number,beat:number)=>void
export type Entry={x:number,z:number,dir?:number}
export type View={
  target:V3,width:number,pitch:number,yaw:number,fov:number,
  followX:number,followZ:number,xMin:number,xMax:number,zMin:number,zMax:number
}
export type Area=[number,number,number,number]
export interface Stop{title:string,sub:string,region:string,num:string,theme:string,mode:Mode,caption:string}
