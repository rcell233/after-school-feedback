/** Plain DOM host for deterministic map checks. It never creates a Game or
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
  await p.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Atlas QA</title><main id="ui"><article id="overlay" class="modal" data-view="map"></article></main></html>'}))
  p.on('pageerror',e=>issues.push(e.message))
  p.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url())})
  await mkdir(root,{recursive:true})
  await p.goto(url)
  await p.evaluate(async()=>{
   await import('/src/ui/style.css')
   const {AtlasPanel}=await import('/src/ui/atlasPanel.ts')
   const A=window.Atlas=await import('/src/ui/cartography.ts')
   const {atlasJourney}=window.routes=await import('/src/ui/atlasRoute.ts')
   const {roomSurvey}=await import('/src/ui/cartographyFloors.ts')
   const {districtFor,districts}=window.geo=await import('/src/world/layout.ts')
   const {atlas,route}=await import('/src/world/stops.ts')
   window.Profile={visited:['room','home','living','closet','stage','park','shuka']}
   window.mock=(id='room',at=A.centreOf(id))=>{
     const world={id,player:{x:at[0],z:at[1],dir:0,who:0},frame:A.frameFor(id),height:()=>id==='candle'?18.778:0}
     return {w:world,selected:id,profile:Profile,assets:{originals:{enabled:false}},sound:{click:()=>{}},screen:{yaw:0,framing:{automatic:true}},setDestination(dest){this.destination=dest},cancelNavigation(){this.destination=undefined}}
   }
   window.inspect=(id='room',at,dest)=>{
     window.panel?.destroy()
     const g=window.game=mock(id,at)
     g.destination=dest
     window.panel=new AtlasPanel(g,document.querySelector('#overlay'))
   }
   window.readyForCapture=async()=>{
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
     await Promise.all([...document.images].map(img=>img.decode().catch(()=>null)))
     await document.fonts.ready
   }
  })
  await run(p,issues)
  if(issues.length)throw Error(issues.slice(0,10).join('\n'))
 }finally{await browser.close()}
}
