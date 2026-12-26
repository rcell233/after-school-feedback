import type {Pen} from './cartographyPen'
import type {Place} from '../world/types'
import type {V2} from '../engine/math'
import {towerBase} from './cartography'

/** The surveyed floor stops at the walker-centre limit. Restore the
 * walk-through collar from the same normal, width and trim as Passage.
 * Never join rooms across a storey (including the observation tower). */
export function printDoors(p:Pen,rooms:Place[],inset=false){
  const {view:{d,layer}}=p.state
  for(const j of d.joins){
    const from=rooms.includes(j.from),to=rooms.includes(j.to)
    if(!from&&!to||layer!==towerBase&&(j.to==='candle'||j.from==='candle'))continue
    const {x,z,normal:[a,b],width}=j
    const at=(u:number,v:number):V2=>[x+u*a-v*b,z+u*b+v*a]
    const half=width*.5,reach=(j.trim??.614)+.056
    const left=from?-reach:-.146,right=to?reach:.146
    const stair=j.type==='stairs'||from!==to
    const floor=inset?'#78607b':stair?'#f5d698':'#fff0ca'
    const edge=inset?'#f4cfc4':'#846376'
    const rail=inset?'#9ff0d2':'#aa7857'
    const outer=[at(left,-half),at(right,-half),at(right,half),at(left,half)]
    p.tile(outer,floor)
    for(const sign of [-1,1]){
      const a=at(left,half*sign),b=at(right,half*sign)
      p.line([a,b],edge,inset?1.51:Math.min(4.1,p.s*.137))
    }
    if(stair){
      for(let i=0;i<3;i++){
        const u=left+(.16+i*.314)*(right-left)
        p.line([at(u,-half+.072),at(u,half-.072)],inset?'#fcca79':'#b07662',inset?1.15:1.66)
      }
    }else if(j.type!=='walk'){
      const v=at(0,-half),w=at(0,half)
      if(inset){
        p.line([v,w],'#30233c',4.71)
        p.line([v,w],rail,2.54)
      }else if(j.type==='slide'){
        p.line([v,at(0,.042)],rail,2.45)
        p.line([at(.09,-.042),at(.09,half)],rail,2.45)
        p.line([at(-.05,-.159),at(-.05,-.069)],edge,2.386)
        p.line([at(.142,.099),at(.142,.189)],edge,2.386)
      }else p.line([v,w],rail,Math.min(3,p.s*.15),[4.22,3.18])
    }
    if(!inset)for(const sign of [-1,1])p.circle(at(0,half*sign),Math.min(3.066,p.s*.152),edge)
  }
}
