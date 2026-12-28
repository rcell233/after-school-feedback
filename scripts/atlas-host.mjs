/** The map page with a stand-in for the game. It never creates a Game or
 * a WebGL context. Out-of-band QA can run during a rendering capture. */
import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
export const root=process.env.ATLAS_REPORT||'.qa/atlas'
export async function withHost(base,run,width=1440,height=864){
 const browser=await chromium.launch({channel:process.env.TEST_BROWSER||'chrome',headless:true,args:['--disable-gpu','--no-first-run','--disable-background-timer-throttling']})
 try{
  const p=await browser.newPage({viewport:{width,height}})
  const url=new URL('atlas-check',base).href
  const issues=[]
  await p.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Atlas QA</title><main id="ui"><div id="skin"><div id="catch" style="pointer-events:auto"></div><div id="hands"></div></div></main></html>'}))
  p.on('pageerror',e=>issues.push(e.message))
  p.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url())})
  await mkdir(root,{recursive:true})
  await p.goto(url)
  await p.evaluate(async()=>{
   await import('/src/ui/style.css')
   const {Kit}=await import('/src/ui/kit.ts')
   const {HUD}=await import('/src/ui/pix.ts')
   const {AtlasPanel}=await import('/src/ui/atlasPanel.ts')
   const A=window.Atlas=await import('/src/ui/cartography.ts')
   const {atlasJourney}=window.routes=await import('/src/ui/atlasRoute.ts')
   const {roomSurvey}=await import('/src/ui/cartographyFloors.ts')
   const {districtFor,districts}=window.geo=await import('/src/world/layout.ts')
   const {atlas,route}=await import('/src/world/stops.ts')
   await Promise.all(['12px Pixel','19px KuaiLe'].map(f=>document.fonts.load(f,'放课后')))
   // Whoever leads stands on the map, so it needs the four of them.
   const cast={}
   await Promise.all([0,1,2,3].map(async n=>{const img=new Image();img.src='/cast/'+n+'.png';await img.decode();cast['cast'+n]=img}))
   window.Profile={visited:['room','home','living','closet','stage','park','shuka']}
   window.mock=(id='room',at=A.centreOf(id))=>{
     const height=()=>id==='candle'?18.778:0
     const world={id,mode:'day',player:{x:at[0],z:at[1],pos:{x:at[0],y:height(),z:at[1]},dir:0,who:0},frame:A.frameFor(id),height,terrain:height,actors:[0,1,2,3].map(who=>({who,costume:''})),exits:[],spots:[]}
     return {w:world,panel:'map',selected:id,profile:Profile,assets:{originals:{enabled:false},get:key=>({image:cast[key]})},sound:{click:()=>{}},screen:{yaw:0,framing:{automatic:true}},guide:{trail:[]},
       setDestination(dest){this.destination=dest},cancelNavigation(){this.destination=undefined},command(name){(this.said??=[]).push(name)},fastTravel(to){this.went=to}}
   }
   const skin=document.querySelector('#skin'),hands=document.querySelector('#hands'),grab=document.querySelector('#catch')
   let kit
   window.inspect=(id='room',at,dest)=>{
     window.panel?.leave()
     const g=window.game=mock(id,at)
     g.destination=dest
     if(kit)kit.game=g
     else kit=window.kit=new Kit(g,skin,hands)
     window.panel=new AtlasPanel(kit)
   }
   // The same hands and the same frame as in src/ui/hud.ts.
   const cell=e=>kit.S.at([e.clientX,e.clientY])
   for(const [event,name] of [['pointerdown','down'],['pointermove','move'],['pointerup','up'],['pointercancel','up'],['wheel','wheel']])grab.addEventListener(event,e=>window.panel?.[name]?.(cell(e),e))
   hands.addEventListener('click',e=>{const b=e.target.closest('[data-cmd]');if(b)game.command(b.dataset.cmd)})
   addEventListener('keydown',e=>{if(!(e.target instanceof HTMLInputElement))window.panel?.key?.(e)})
   let last=performance.now(),drawn=0
   const frame=t=>{
     const dt=Math.min(.05,(t-last)/1000)
     last=t
     if(window.panel){
       kit.now+=dt;kit.dt=dt
       kit.S.fit(panel.rows??HUD);kit.S.clear();kit.hands.begin();panel.draw(kit.now,dt);kit.hands.end()
       drawn++
     }
     requestAnimationFrame(frame)
   }
   requestAnimationFrame(frame)
   const until=async test=>{for(let i=0;i<600&&!test();i++)await new Promise(resolve=>requestAnimationFrame(resolve))}
   // At rest and laid down, with the picture of this floor unpacked, and two frames later.
   window.readyForCapture=async()=>{
     await until(()=>panel.still&&(kit.now-panel.born>.4))
     const n=drawn
     await until(()=>drawn>n+1)
   }
  })
  await run(p,issues)
  if(issues.length)throw Error(issues.slice(0,10).join('\n'))
 }finally{await browser.close()}
}
