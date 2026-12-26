import type {Builder} from './blueprint.ts'
import type {V2} from '../engine/math'
import {spot} from './shimoSurvey.ts'

// North is the box office. Leave the lane to the south door and the two
// turns at the ends of the book arcade completely open.
const [centre,axis]=spot('T')
export const lobbyEdge=axis+3.155
export const rallyLamps=[centre-8.277,centre+8.277]
export const matineeSeat:V2=[centre-3.604,lobbyEdge]
export const cycleZ=27.313
export const cycleBays=[28.537,29.538,30.539]

export function theatreWalk({prop,mask}:Builder){
  for(const [i,x] of rallyLamps.entries()){
    const side=i===0?1:-1
    mask('劇場通り 街灯',[x-.144,x+.144,lobbyEdge-.144,lobbyEdge+.144])
    prop('bloom',x+side*1.541,lobbyEdge,Math.PI,.918,undefined,[2.334,.533])
  }
  prop('bench',...matineeSeat,Math.PI,.955,undefined,[1.944,.677])
  // The empty stand still has steel wheel guides at the back. A free bay
  // should be walkable up to the hoop, with no invisible parked bicycle.
  for(const [i,x] of cycleBays.entries()){
    if(i===1)mask('駐輪スタンド',[x-.147,x+.147,cycleZ+.302,cycleZ+.847])
    else prop('bike',x,cycleZ,-Math.PI/2,.954,i===0?'367777':'ad5946',[.623,1.637])
  }
}
