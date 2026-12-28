import {Game} from './world/game'
import {watch} from './world/revive'
/** The file that did not arrive, if that is what went wrong. A picture only leaves an event behind, everything else the words of the browser. */
function missing(e:unknown){
  if(e instanceof Event)return ((e.target as Partial<HTMLImageElement>|null)?.src??'').split('?')[0].split('/').pop()!
  return /fetch|import|network/i.test(String(e))?String(e):undefined
}
function fail(error:unknown){
  console.error(error)
  const ui=document.querySelector('#ui')!
  ui.replaceChildren()
  const message=document.createElement('section')
  message.className='startupError'
  const heading=document.createElement('h1');heading.textContent='舞台没有亮起来'
  const file=missing(error),help=document.createElement('p')
  help.textContent=file===undefined?'请用支持 WebGL 2 的浏览器打开，并确认已启用硬件加速。':'有文件没下载下来。看看网络，再试一次。'
  const info=document.createElement('pre');info.textContent=file??String(error);info.hidden=!info.textContent
  const retry=document.createElement('button');retry.textContent='重新连接';retry.onclick=()=>location.reload()
  message.append(heading,help,info,retry);ui.append(message)
}
try{
  const game=new Game()
  if(import.meta.env.DEV||game.params.has('qa'))Object.assign(window,{game})
  watch(game,fail)
  game.init().catch(fail)
}catch(e){fail(e)}
