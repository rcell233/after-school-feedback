import type {Builder,Polygon,Rect} from './blueprint.ts'
import {facade,northStair,southDoor,flightX} from './shimoDining.ts'
import {parcel,type MapXZ} from './shimoPorts.ts'

/** Leave a recessed sill for each door, including the player's radius. */
function recessed(p:MapXZ,left:number,right:number,back:number,x:number,w:number):Polygon{
  const l=x-w*.5,r=x+w*.5
  return [p(left,back),p(right,back),p(right,0),p(r,0),p(r,-.216),p(l,-.216),p(l,0),p(left,0)]
}
const tea=facade(southDoor).map,cafe=facade(northStair).map
export const cornerLots={
  izakaya:recessed(tea,-5.436,6.349,-8.568,.25,2.4),
  coffee:recessed(cafe,-6.55,6.55,-10,flightX,1.8),
}
export function wingSites(d:Builder){
  const mask=(m:MapXZ,k:string,...q:Rect[])=>d.mask(k,...q.map(r=>parcel(m,...r)))
  d.mask('友和ビル',cornerLots.izakaya)
  d.mask('La chic',cornerLots.coffee)
  mask(tea,'木桶',[-4.83,-3.29,0,.632])
  mask(tea,'菜单',[-2.241,-1.342,0,.823])
  mask(tea,'灯箱',[2.306,3.124,0,.639])
  mask(tea,'盆景',[4.336,5.748,0,.592])
  mask(cafe,'咖啡厅导牌',[-4.031,-3.39,0,.744])
  mask(cafe,'花盆',[-2.516,-1.313,0,.629])
  mask(cafe,'座椅',[3.076,4.68,0,.597])
  mask(cafe,'绿植',[5.593,6.28,0,.64])
  d.pad('mews',parcel(tea,-5.34,6.248,-.07,1.38),.007,'bbac9d')
  d.pad('mews',parcel(cafe,-7.2,6.551,-.07,1.43),.007,'c1b9b0')
}
