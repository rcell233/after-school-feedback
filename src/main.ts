import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700-italic.css'
import '@fontsource/archivo-black/latin-400.css'
import {Game} from './world/game'
function fail(error:unknown){
  console.error(error)
  const ui=document.querySelector('#ui')!
  ui.replaceChildren()
  const message=document.createElement('section')
  message.className='startupError'
  const heading=document.createElement('h1');heading.textContent='舞台没有亮起来'
  const help=document.createElement('p');help.textContent='请用支持 WebGL 2 的浏览器打开本地服务地址，并确认已启用硬件加速。'
  const info=document.createElement('pre');info.textContent=String(error)
  const retry=document.createElement('button');retry.textContent='重新连接';retry.onclick=()=>location.reload()
  message.append(heading,help,info,retry);ui.append(message)
}
try{
  const game=new Game()
  if(import.meta.env.DEV||game.params.has('qa'))Object.assign(window,{game})
  game.init().catch(fail)
}catch(e){fail(e)}
