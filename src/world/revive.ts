// The graphics card can be taken away at any time: a driver update, a long sleep, a telephone that needs the memory.
// Everything drawn so far is gone with it, the pictures of the interface as well, so the page starts again and puts the walkers back where they stood.
import type {Game} from './game'
import type {Place} from './types'

const slot='after-school/return'
export interface Spot{id:Place,x:number,z:number,who:number}
let again=false
/** Where they stood, if this page has been started again for that reason. */
export function returning():Spot|undefined{
  try{
    const v=JSON.parse(sessionStorage.getItem(slot)??'null') as Spot|null
    sessionStorage.removeItem(slot)
    if(v&&typeof v.id==='string'&&isFinite(v.x)&&isFinite(v.z)){again=true;return v}
  }catch{}
  return undefined
}
export function watch(game:Game,fail:(e:unknown)=>void){
  const began=performance.now()
  let lost=false
  const go=()=>{
    if(document.visibilityState!=='visible'){document.addEventListener('visibilitychange',go,{once:true});return}
    location.reload()
  }
  game.screen.canvas.addEventListener('webglcontextlost',()=>{
    if(lost)return
    lost=true;game.paused=true
    // Lost twice within moments: starting again by itself would never end.
    if(again&&performance.now()-began<20000)return fail(new Error('显卡连续两次中断了画面'))
    if(game.ready)try{
      const {id,player}=game.w
      sessionStorage.setItem(slot,JSON.stringify({id,x:player.x,z:player.z,who:game.profile.who} satisfies Spot))
    }catch{}
    setTimeout(go,300)
  })
}
