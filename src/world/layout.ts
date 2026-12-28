import {westConcourse,platformLevel,platformX,platformZ,westX,streetLevel} from '../city/shimoPorts'
import {koenjiTown} from '../city/koenjiPlan'
import {koenjiFrames} from '../city/koenjiSurvey'
import {shimoTown,shimoFrames,shimoPorts} from '../city/shimo'
import {diningFrames,diningJoins} from '../city/shimoDining'
import {ochanoTown} from '../city/ochanoPlan'
import {jr} from '../city/railWiring'
import {ochanoFrames,ochanoJoins} from '../city/ochanoPorts'
import {bridgeOrigin,baseDeck,northAxis,turnZ,northWidth,northClear} from '../city/westPassSite'
import {islandTown} from '../city/enoshimaSite'
import {enoshimaFrames,enoshimaPorts} from '../city/enoshimaPorts'
import type {StreetPlan} from '../city/blueprint'
import {floralFrame} from '../city/flowerApproach'
import {bayFrame,shrineFrame} from '../city/hakkeiHarbour'
import {coastTown} from '../city/hakkei'
import type {Place} from './types'
import {rad,type V2,type V3} from '../engine/math'

/** A rigid frame in metres. No scale correction is allowed at a pedestrian seam. */
export class Frame {
  readonly angle:number
  readonly c:number
  readonly s:number
  constructor(public x=0,public y=0,public z=0,public yaw=0){
    this.angle=rad(yaw)
    this.c=+Math.cos(this.angle).toFixed(10)
    this.s=+Math.sin(this.angle).toFixed(10)
  }
  global(x:number,z:number):V2{return [this.x+this.c*x+this.s*z,this.z-this.s*x+this.c*z]}
  local(x:number,z:number):V2{
    x-=this.x;z-=this.z
    return [this.c*x-this.s*z,this.s*x+this.c*z]
  }
  into(other:Frame,x:number,z:number):V2{return other.local(...this.global(x,z))}
  point(other:Frame,x:number,y:number,z:number):V3{
    const [u,v]=this.into(other,x,z)
    return [u,y+this.y-other.y,v]
  }
}
export type Shot={
  target:V3,width:number,pitch:number,yaw:number,fov:number
}
export type Threshold={
  id:string,from:Place,to:Place,x:number,z:number,normal:V2,width:number,level:number,
  type:'walk'|'leaf'|'slide'|'stairs'|'rail',
  clearHalfWidth?:number,
  titles?:[string,string],
  range?:number,shot?:Shot,
  /** Recessed landings need clearance along the wall as well as through the opening. */
  recessed?:boolean,trim?:number,open?:boolean
}
export interface District{
  town?:StreetPlan
  name:string
  frames:Partial<Record<Place,Frame>>
  joins:Threshold[]
}
const clubFloor:District={
  name:'shimokita',
  frames:{
    stage:new Frame(),
    bar:new Frame(11.72,0,7.94,-90),
    backstage:new Frame(11.42,.65,-2.88),
    studio:new Frame(21.02,.65,-2.88),
    steps:new Frame(13.536,2.47,3.721),
    bend:new Frame(13.028,5.32,-4.75),
    street:new Frame(8.05,5.32,-15.75)
  },
  joins:[
    {id:'turn',from:'street',to:'bend',x:8.05,z:-6.75,normal:[0,1],level:5.32,width:6.251,type:'walk',
      range:4.36,shot:{target:[8.87,6.67,-6.42],width:12.71,pitch:28,yaw:-10,fov:29}},
    {id:'corner',from:'bend',to:'steps',x:19.38,z:-2.75,normal:[0,1],level:5.32,width:3.655,type:'walk',
      range:4.206,shot:{target:[18.55,6.57,-2.69],width:11.72,pitch:31,yaw:-6,fov:27}},
    {id:'live',from:'steps',to:'bar',x:11.72,z:1,normal:[-1,0],level:2.47,width:1.55,clearHalfWidth:.476,type:'leaf',
      titles:['推开隔音门','推门上街'],range:2.71,
      shot:{target:[11.621,3.412,1.03],width:7.612,pitch:36.72,yaw:-14.23,fov:28}},
    {id:'floor',from:'bar',to:'stage',x:6.62,z:3.03,normal:[-1,0],level:0,width:1.612,type:'walk',
      range:3.477,shot:{target:[6.391,1.553,2.379],width:12.151,pitch:25.429,yaw:-21.371,fov:28.4}},
    {id:'wing',from:'stage',to:'backstage',x:6.62,z:-2.126,normal:[1,0],level:.65,width:1.342,type:'leaf',
      titles:['推门进后台','推门登台'],range:2.961,
      shot:{target:[6.628,1.968,-2.218],width:9.514,pitch:29.014,yaw:-14.336,fov:26.882}},
    {id:'rehearsal',from:'backstage',to:'studio',x:16.22,z:-1.016,normal:[1,0],level:.65,width:1.272,clearHalfWidth:.421,type:'leaf',
      titles:['打开练习室的门','打开隔音门'],range:2.761,
      shot:{target:[16.22,1.863,-1.309],width:8.879,pitch:27.641,yaw:-13.774,fov:27.14}}
  ]
}
export function framesOf(data:Record<string,[number,number,number,number]>){
  return Object.fromEntries(Object.entries(data).map(([k,p])=>[k,new Frame(...p)])) as Partial<Record<Place,Frame>>
}
// The compact theatre set keeps its native metre grid. Its axis follows the
// south wall of the last lane. Every exit, normal and shot uses one transform.
const anchor=new Frame(...shimoFrames.bend)
const [cx,cz]=anchor.global(-19.38,2.75)
export const club=new Frame(cx,0,cz,anchor.yaw)
function rig(f:Frame){
  const [x,z]=club.global(f.x,f.z)
  return new Frame(x,f.y,z,f.yaw+club.yaw)
}
function rigGate(t:Threshold):Threshold{
  const [x,z]=club.global(t.x,t.z),[nx,nz]=t.normal
  const normal:V2=[club.c*nx+club.s*nz,-club.s*nx+club.c*nz]
  const cut={...t,x,z,normal}
  if(t.shot){
    const s=t.shot
    cut.shot={...s,target:club.point(new Frame(),...s.target),yaw:s.yaw+club.yaw}
  }
  return cut
}
export const shimoLayers={
  platform:new Frame(platformX,platformLevel,platformZ),
  westmb:new Frame(westX,westConcourse,platformZ,180),
  eastin:new Frame(platformX,streetLevel,platformZ)
}
function outdoors(k:keyof typeof shimoPorts,to:Place,angle:number,step=true):Threshold{
  const port=shimoPorts[k]
  return {id:'shim-'+k,...port,to,type:step?'stairs':'walk',range:step?3.48:2.913,trim:step?.346:.236,
    shot:{target:[port.x,port.level+(step?1.44:1.646),port.z],pitch:step?32.626:25.656,yaw:angle,width:step?11.856:12.547,fov:26.771}}
}
function floorLink(id:string,from:keyof typeof shimoLayers,to:keyof typeof shimoLayers,
  u:number,v:number,sign:number,width:number,offset=0):Threshold{
  const f=shimoLayers[to],[x,z]=f.global(u,v)
  return {id,from,to,x,z,level:f.y,normal:[sign*f.c,-sign*f.s],width,type:'stairs',
    range:3.259,trim:.227,shot:{target:[x,f.y+1.467,z],pitch:31.489,yaw:f.yaw+offset,width:10.926,fov:25.247}}
}
export const shimokita:District={
  name:'shimokita',town:shimoTown,
  frames:{
    ...framesOf(shimoFrames),...framesOf(diningFrames),...shimoLayers,
    ...Object.fromEntries(['stage','bar','backstage','studio','steps'].map(k=>[k,rig(clubFloor.frames[k as Place]!)]))
  },
  joins:[
    ...clubFloor.joins.filter(q=>q.id!=='turn'&&q.id!=='corner').map(rigGate),
    ...diningJoins,
    {id:'corner',...shimoPorts.club,to:'steps',type:'stairs',trim:.315,range:4.968,
      shot:{target:[shimoPorts.club.x,6.466,shimoPorts.club.z],width:11.357,pitch:38.5,yaw:0,fov:25.643}},
    outdoors('wn','westmb',0),outdoors('ws','westmb',0),
    outdoors('inC','eastin',0,false),
    floorLink('in-west','westmb','platform',-15.954,0,1,1.841),
    floorLink('in-central','eastin','platform',13.066,0,-1,2.588),

  ]
}
export const ochano:District={
  name:'ochano',town:ochanoTown,
  frames:{...framesOf(ochanoFrames),jc03:new Frame(jr.x,jr.y,jr.z),ochagate:new Frame(10.8,0,-6.8)},
  joins:[...ochanoJoins,
    {id:'ochafour',from:'ochagate',to:'jc03',x:27.942,z:jr.z,level:jr.y,normal:[1,0],width:2.422,type:'stairs',trim:.238,
      range:3.622,shot:{target:[28.386,-4.337,-11.061],pitch:28.611,yaw:4.944,width:11.17,fov:26.553}},
  ]
}
export const enoshima:District={
  name:'enoshima',town:islandTown,
  frames:{...framesOf(enoshimaFrames),oe16:new Frame(24.75,0,0)},
  joins:[
    {id:'dragon',...enoshimaPorts.oe16,to:'oe16',type:'walk',trim:.276,range:3.474,
      shot:{target:[12.242,1.641,.057],pitch:25.771,yaw:-25.653,width:12.591,fov:26.795}},
    {id:'lantern',...enoshimaPorts.candle,to:'candle',type:'walk',trim:.225,range:1.849,
      shot:{target:[-20.837,19.837,-211.032],pitch:24.064,yaw:-18.52,width:10.821,fov:25.485}}
  ]
}
// A walk seam can extend the ordinary room bounds. Keep its usable
// edge on the room side of the projecting window sill in the hall
// and stair cells, including the overlap strip past the last post.
export const stairSill={z:-6.486,depth:.354}
export const landingBack=stairSill.z+stairSill.depth/2+.499
export const landingPost=-4.91,landingTurn=landingPost-.235
// Keep both ends of the first step and the landing inside the same
// clearance envelope. The two posts have different offsets from centre.
// Shared exterior/interior datum for the genkan jambs and their returns.
export const porchWall={z:-2.426,depth:.164}
export const entryStairs={x:3.926,z:-4.444,back:-.504,front:.536}
const footCentre=(entryStairs.back+entryStairs.front)/2
const footClear=(entryStairs.front-entryStairs.back)/2
const landingCentre=(landingBack+landingTurn)/2
const landingClear=(landingTurn-landingBack)/2

/** The home's ground datum is the street. The parallel rear kitchen wing
 * is set back from the two white gables, so the landing can face the road. */
export const hakkei:District={
  name:'hakkei',town:coastTown,
  frames:{
    ...Object.fromEntries(coastTown.marks.map(m=>[m.id,new Frame()])),
    alley:new Frame(-18.896,0,-8.416),
    bay:new Frame(...bayFrame),
    seto:new Frame(-54,0,-34),
    shrine:new Frame(...shrineFrame),
    flowers:new Frame(...floralFrame),
    rotary:new Frame(bridgeOrigin[0],0,bridgeOrigin[1],90),
    skywalk:new Frame(bridgeOrigin[0],baseDeck,bridgeOrigin[1],90),
    kk50:new Frame(northAxis,1.612,turnZ-21.94,90),
    home:new Frame(),
    genkan:new Frame(0,.443,0),
    living:new Frame(-3.282,.632,-9.29),
    upstairs:new Frame(entryStairs.x,.632,entryStairs.z),
    upperhall:new Frame(entryStairs.x,3.862,entryStairs.z),
    room:new Frame(-.934,3.862,-5.186,90),
    closet:new Frame(-5.948,3.862,-5.186,90)
  },
  joins:[
    {id:'northsteps',from:'skywalk',to:'kk50',x:northAxis,z:turnZ,level:baseDeck,normal:[0,-1],width:northWidth,clearHalfWidth:northClear,type:'stairs',
      range:3.813,shot:{target:[-121.798,7.09,-25.84],width:11.343,pitch:32.127,yaw:79.142,fov:26.538}},
    {id:'porch',from:'home',to:'genkan',x:2.679,z:-2.301,level:.443,width:1.481,normal:[0,-1],type:'leaf',
      titles:['开门回家','打开家门'],range:2.438,
      shot:{target:[2.804,1.752,-2.827],width:8.279,pitch:26.75,yaw:-8.214,fov:27}},
    {id:'family',from:'genkan',to:'living',x:2.136,z:-6.159,level:.632,width:1.614,normal:[-1,0],type:'slide',
      titles:['拉开客厅的门','拉开通往玄关的门'],range:2.551,
      shot:{target:[1.856,1.875,-6.321],width:9.628,pitch:26.124,yaw:15.833,fov:28}},
    {id:'flight',from:'genkan',to:'upstairs',x:entryStairs.x,z:entryStairs.z+footCentre,level:.632,width:1.457,clearHalfWidth:footClear,normal:[1,0],type:'stairs',
      range:1.831,shot:{target:[4.191,2.047,-4.553],width:7.734,pitch:31.584,yaw:-6.673,fov:27}},
    {id:'south',from:'upstairs',to:'upperhall',x:4.808,z:entryStairs.z+landingCentre,level:3.862,width:1.457,clearHalfWidth:landingClear,normal:[-1,0],type:'walk',
      range:1.764,shot:{target:[4.572,4.977,-9.537],width:7.133,pitch:34.172,yaw:11.31,fov:28}},
    {id:'tatami',from:'upperhall',to:'room',x:2.458,z:-5.186,level:3.862,width:1.556,normal:[-1,0],type:'slide',
      titles:['拉开和室的门','去楼梯口'],range:2.226,
      shot:{target:[2.294,5.139,-5.315],width:8.528,pitch:29.667,yaw:53.88,fov:28}},
    {id:'practice',from:'room',to:'closet',x:-4.027,z:-4.394,level:3.862,width:1.624,normal:[-1,0],clearHalfWidth:.58,type:'slide',
      titles:['钻进壁橱','回到和室'],range:1.746,
      shot:{target:[-4.185,4.93,-4.681],width:6.631,pitch:25.515,yaw:83.749,fov:24}}
  ]
}
export const koenji:District={
  name:'koenji',town:koenjiTown,
  frames:{
    m03:new Frame(0,-4.628,0),
    umeone:new Frame(0,-4.628,0),
    ...framesOf(koenjiFrames),
    foyer:new Frame(-49.567,-0.332,61.199),
    flight:new Frame(-60.297,-0.332,65.676),
    fair:new Frame(-48.622,-0.332,65.676),
    gallery:new Frame(-57.422,-0.332,73.854),
    yard:new Frame(-66.682,-0.332,75.7),
    hall:new Frame(-62.243,4.06,93.929),
    rooftop:new Frame(-69.56,5.341,91.6),
    school:new Frame(-52.422,4.06,83.922),
    clinic:new Frame(-62.5,4.06,100.093),
    festival:new Frame(-82.585,-0.332,62.568)
  },
  joins:[
    {id:'umeticket',from:'m03',to:'umeone',x:-5.638,z:2.677,level:-4.628,normal:[0,1],width:6.016,recessed:true,type:'walk',
      shot:{target:[-5.721,-3.127,2.813],width:11.267,pitch:32.066,yaw:14.449,fov:26.897},range:2.654},
    {id:'umeexit',from:'umeone',to:'ome',x:-15.982,z:9.472,level:0,normal:[-1,0],width:2.39,recessed:true,type:'stairs',
      shot:{target:[-16.292,1.266,9.242],width:11.539,pitch:25.657,yaw:-23.168,fov:26.457},range:4.302},
    {id:'arch',from:'shuka',to:'foyer',x:-49.567,z:61.199,level:-0.332,normal:[-1,0],width:2.416,recessed:true,type:'slide',titles:['推开昇降口的玻璃门','回到学校正门'],
      shot:{target:[-49.54,1.082,60.849],width:11.179,pitch:26.541,yaw:26.216,fov:25.7},range:4.34},
    {id:'firstFlight',from:'foyer',to:'flight',x:-60.297,z:65.676,level:-0.332,normal:[0,1],width:2.821,recessed:true,type:'stairs',
      shot:{target:[-60.285,1.359,65.47],width:10.071,pitch:37.884,yaw:4.73,fov:25.7},range:3.289},
    {id:'secondFlight',from:'flight',to:'hall',x:-60.297,z:75.971,level:4.06,normal:[0,1],width:2.824,recessed:true,type:'stairs',
      shot:{target:[-60.29,5.131,75.844],width:9.883,pitch:30.331,yaw:-8.417,fov:25.7},range:3.512},
    {id:'rear',from:'hall',to:'school',x:-58.112,z:80.072,level:4.06,normal:[1,0],width:1.719,clearHalfWidth:.66,recessed:true,type:'slide',titles:['拉开教室后门','从后门去走廊'],
      shot:{target:[-58.085,5.296,79.875],width:9.781,pitch:28.963,yaw:-14.476,fov:25.7},range:2.748},
    {id:'front',from:'hall',to:'school',x:-58.112,z:87.772,level:4.06,normal:[1,0],width:1.719,clearHalfWidth:.66,recessed:true,type:'slide',titles:['拉开教室前门','从前门去走廊'],
      shot:{target:[-58.104,5.212,87.703],width:10.757,pitch:28.959,yaw:-13.937,fov:25.7},range:2.87},
    {id:'sickbay',from:'hall',to:'clinic',x:-62.5,z:100.093,level:4.06,normal:[-1,0],width:1.65,clearHalfWidth:.626,recessed:true,type:'slide',titles:['轻轻拉开保健室的门','从保健室回到走廊'],
      shot:{target:[-62.494,5.378,99.882],width:9.871,pitch:25.479,yaw:14.994,fov:25.7},range:2.83},
    {id:'roofdoor',from:'hall',to:'rooftop',x:-69.56,z:91.6,level:5.341,normal:[-1,0],width:1.72,clearHalfWidth:.64,recessed:true,type:'leaf',titles:['推开天台的铁门','推门回到楼梯间'],
      shot:{target:[-70.35,6.65,91.6],width:10.4,pitch:24.5,yaw:-14,fov:26},range:3.1},
    {id:'tents',from:'shuka',to:'fair',x:-44.163,z:65.676,level:-0.332,normal:[0,1],width:5.2,recessed:true,type:'walk',
      shot:{target:[-44.37,1.564,65.734],width:14.764,pitch:27.818,yaw:6.623,fov:25.7},range:4.417},
    {id:'recess',from:'foyer',to:'fair',x:-52.501,z:65.676,level:-0.332,normal:[0,1],width:2.214,recessed:true,type:'slide',titles:['推开中庭的门','去换鞋处'],
      shot:{target:[-52.442,1.325,65.567],width:12.341,pitch:28.642,yaw:4.063,fov:25.7},range:3.616},
    {id:'pavillion',from:'fair',to:'gallery',x:-57.422,z:73.854,level:-0.332,normal:[-1,0],width:2.963,recessed:true,type:'walk',
      shot:{target:[-57.372,1.058,73.807],width:11.679,pitch:24.433,yaw:15.713,fov:25.7},range:3.629},
    {id:'backsteps',from:'gallery',to:'yard',x:-66.682,z:75.7,level:-0.332,normal:[0,1],width:1.697,recessed:true,type:'slide',titles:['打开后门','从后门回去'],
      shot:{target:[-66.722,1.015,75.677],width:9.089,pitch:27.347,yaw:9.964,fov:25.7},range:2.74},
    {id:'gymnasium',from:'gallery',to:'festival',x:-72.671,z:73.854,level:-0.332,normal:[-1,0],width:2.326,recessed:true,type:'leaf',titles:['打开体育馆的门','从体育馆出去'],
      shot:{target:[-72.67,1.185,73.806],width:11.086,pitch:26.617,yaw:14.824,fov:25.7},range:4.341}
  ]
}
export const districts=[ochano,enoshima,koenji,shimokita,hakkei]
export const districtFor=(id:Place)=>districts.find(d=>d.frames[id]!==undefined)
export const singleFrame=new Frame()
