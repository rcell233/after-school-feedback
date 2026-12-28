import {withHost,root} from './atlas-host.mjs'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
export const checkInteractions=base=>withHost(base,async p=>{
 const report=[]
 const ready=()=>p.evaluate(()=>readyForCapture())
 const ctrl=async c=>{await p.locator('[data-map="'+c+'"]').first().click();await ready()}
 // Where the mark of a pin is on the screen. It has to be the ground the map takes it for.
 const point=async key=>p.evaluate(k=>{
   const hit=panel.hits.find(h=>h.pin.key===k)
   if(!hit)return
   const [x,y]=hit.at,[a,c]=panel.toGround([x,y]),tile=panel.ppm
   if(Math.hypot(a-hit.pin.mark[0],c-hit.pin.mark[1])>1/tile)throw Error('map projection drift '+k+' '+[a,c]+' for '+hit.pin.mark)
   return [x*kit.S.u,y*kit.S.u,document.elementFromPoint(x*kit.S.u,y*kit.S.u)?.id]
 },key)
 // Clear of the boards that lie over the map.
 const centre=async key=>{
   await p.evaluate(k=>{const pin=panel.layout().find(o=>o.pin.key===k)?.pin;if(pin)panel.go(panel.spot(pin),true)},key)
   await ready()
 }
 for(const [width,height] of [[1440,864],[1280,720],[1536,864],[1920,1080],[1024,640],[854,480],[393,852]]){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>inspect('room',[-.695,-1.336]))
   await ready()
   const closet=await point('place-closet')
   if(closet){await p.mouse.click(closet[0],closet[1]);await ready()}
   const first=await p.evaluate(()=>panel.chosen.target.id)
   // One level up after the other: the house, the town, the whole line.
   await ctrl('world')
   assert.equal(await p.evaluate(()=>panel.view.layer),'街面')
   await ctrl('world')
   assert.equal(await p.evaluate(()=>panel.view.regional),true)
   // Into the town by the wheel, with the mouse over it.
   const town=await p.evaluate(()=>geo.districts.findIndex(d=>d.name==='shimokita'))
   const hub=await p.locator('[data-map="city-'+town+'"]').boundingBox()
   await p.mouse.move(hub.x+hub.width/2,hub.y+hub.height/2)
   for(let i=0;i<12&&await p.evaluate(()=>panel.view.regional);i++){
     await p.mouse.wheel(0,-181);await ready()
   }
   const city=await p.evaluate(()=>panel.view.d.name)
   // A house is chosen with the first click and opened with the second.
   await centre('place-stage')
   const gate=await point('place-stage')
   if(gate){await p.mouse.click(gate[0],gate[1]);await ready();await p.waitForTimeout(340);const again=await point('place-stage');await p.mouse.click(again[0],again[1]);await ready()}
   const floor=await p.evaluate(()=>panel.view.layer)
   const stair=await point('place-steps')
   if(stair){await p.waitForTimeout(340);await p.mouse.click(stair[0],stair[1]);await ready()}
   const selected=await p.evaluate(()=>panel.chosen.target.id)
   const fields={width,height,first,city,selected,floor,hub,gate}
   console.log(width,first,city,selected,floor,gate)
   report.push(fields)
   await p.locator('#skin input').focus()
   await p.keyboard.type('STARRY')
   await p.keyboard.press('Enter')
   await ready()
   const found=await p.evaluate(()=>panel.chosen.target.id)
   assert.equal(found,'stage')
   assert.equal(await p.evaluate(()=>game.destination?.id),'stage')
 }
 await p.setViewportSize({width:1440,height:864})
 await p.evaluate(()=>{inspect('shuka',[-9.612,6.411]);panel.recentre()})
 await ready()
 for(const id of ['school','festival']){
   // The floors of the school, by the words under its name.
   await p.evaluate(id=>{panel.setLayer(Atlas.layerOf(id))},id)
   await ready()
   await centre('place-'+id)
   // Both marks are brought to the same spot. Two quick clicks there would zoom in.
   await p.waitForTimeout(340)
   const pin=await point('place-'+id)
   assert.ok(pin,id+' missing in the school')
   await p.mouse.click(pin[0],pin[1]);await ready()
   assert.equal(await p.evaluate(()=>game.destination?.id),id)
   assert.equal(await p.evaluate(()=>panel.trace.available),true)
 }
 await writeFile(root+'/input-sizes.json',JSON.stringify(report,null,2))
 for(const item of report)assert.ok(item.city==='shimokita'&&item.selected==='steps'&&item.first==='closet'&&item.floor==='STARRY · B1',JSON.stringify(item))
})
