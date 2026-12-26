import {withHost,root} from './atlas-host.mjs'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
export const checkInteractions=base=>withHost(base,async p=>{
 const report=[]
 const ready=()=>p.evaluate(()=>readyForCapture())
 const ctrl=async c=>{await p.locator('[data-map="'+c+'"]').first().click();await ready()}
 const point=async key=>p.evaluate(async k=>{
   const hit=panel.hits.find(h=>h.pin.key===k)
   if(!hit)return
   const b=panel.canvas.getBoundingClientRect()
   const {toPixel}=await import('/src/ui/cartographyPen.ts')
   const [u,v]=toPixel(panel.view,panel.w,panel.h,hit.pin.mark)
   const x=b.left+u,y=b.top+v
   const [a,c]=panel.world([u,v])
   if(Math.hypot(a-hit.pin.mark[0],c-hit.pin.mark[1])>1e-7)throw Error('map projection drift '+k)
   return [x,y,document.elementFromPoint(x,y)?.className]
 },key)
 for(const [width,height] of [[1440,864],[1280,720],[1536,864],[1920,1080],[1024,640],[854,480],[393,852]]){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>inspect('room',[-.695,-1.336]))
   await ready()
   const closet=await point('place-closet')
   if(closet){await p.mouse.dblclick(closet[0],closet[1]);await ready()}
   const first=await p.evaluate(()=>panel.chosen.target.id)
   await ctrl('world')
   const hub=await point('city-shimokita')
   if(hub){
     await p.mouse.move(hub[0],hub[1])
     for(let i=0;i<12&&await p.evaluate(()=>panel.view.regional);i++){
       await p.mouse.wheel(0,-181);await ready()
     }
   }
   const city=await p.evaluate(()=>panel.view.d.name)
   const gate=await point('door-corner-bend')
   if(gate){await p.mouse.click(gate[0],gate[1]);await ready()}
   const selected=await p.evaluate(()=>panel.chosen.target.id)
   if(await p.locator('[data-map="cross"]').count())await ctrl('cross')
   const floor=await p.evaluate(()=>panel.view.layer)
   const fields={width,height,first,city,selected,floor,hub,gate}
   console.log(width,first,city,selected,floor,gate)
   report.push(fields)
   await p.locator('.am-find input').fill('STARRY')
   await p.keyboard.press('Enter')
   await ready()
   const found=await p.evaluate(()=>panel.chosen.target.id)
   assert.equal(found,'stage')
   assert.equal(await p.locator('[data-map="target"]').count(),0)
   assert.equal(await p.evaluate(()=>game.destination?.id),'stage')
 }
 await p.setViewportSize({width:1440,height:864})
 await p.evaluate(()=>{inspect('shuka',[-9.612,6.411]);panel.recentre()})
 await ready()
 for(const id of ['school','festival']){
   const pin=await point('place-'+id)
   assert.ok(pin,id+' missing on school ground')
   await p.mouse.click(pin[0],pin[1]);await ready()
   assert.equal(await p.evaluate(()=>game.destination?.id),id)
   assert.equal(await p.evaluate(()=>panel.trace.available),true)
 }
 await writeFile(root+'/input-sizes.json',JSON.stringify(report,null,2))
 for(const item of report)assert.ok(item.city==='shimokita'&&item.selected==='steps'&&item.first==='closet'&&item.floor==='STARRY · B1',JSON.stringify(item))
})
