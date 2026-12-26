import {ids,type Place} from './types.ts'

// Only old bookmarks are redirected. Retired stations cannot count as
// visited story locations that the player has never actually reached.
const previous:Record<string,Place>={
  kk37:'kk50',js13:'kk50',yokohama:'kk50',js19:'platform',in01:'platform',
  markcity:'platform',shibuya:'platform',js20:'m03',oh01:'platform',m08:'m03',
  jc05:'jc03',shinjuku:'m03',eastgate:'jc03',westgate:'platform',passage:'m03',
  oe13:'oe16',en13:'oe16',fujihall:'oe16',oh07:'platform',ohgate:'shimoeast',
  ohbase:'platform',overpass:'shimoeast',m03b:'m03',under:'m03',umetwo:'umeone',
  jc03b:'jc03',shimosouth:'shimoeast',
}
const playable=new Set<string>(ids)
export function landingFor(key:string|null):Place|undefined{
  if(!key)return
  if(playable.has(key))return key as Place
  if(Object.hasOwn(previous,key))return previous[key]
}
export function restoreScrapbook(visited:unknown,stamps:unknown){
  const stops=new Set<Place>()
  if(Array.isArray(visited))for(const id of visited)if(playable.has(id))stops.add(id)
  const keepsakes:Record<string,string>={}
  if(stamps&&typeof stamps==='object')for(const [key,value] of Object.entries(stamps)){
    if(typeof value!=='string')continue
    const id=key.split('#')[0]
    // Retain old souvenirs, including two identical labels from different stops.
    keepsakes[playable.has(id)&&key.includes('#')?key:'train#'+key]=value
  }
  return {visited:[...stops],stamps:keepsakes}
}
