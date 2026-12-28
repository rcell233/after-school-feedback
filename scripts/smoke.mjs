// Exercise the built app from a nested URL, as on a project site.
import assert from 'node:assert/strict'
import {readdir} from 'node:fs/promises'
import {launch} from './browser.mjs'

const app=await launch('/after-school-feedback/')
try{
  const {base,browser}=app
  const errors=[]
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{
    if(r.status()>=400)errors.push(r.status()+' '+r.url())
    if(/^https?:/.test(r.url())&&!r.url().startsWith(base))errors.push('Outside deployment path: '+r.url())
  })
  async function visit(params,id){
    await page.goto(base+'?qa&'+params,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.game?.ready||document.querySelector('.startupError'),null,{timeout:60000})
    assert.equal(await page.locator('.startupError').count(),0,errors.join('\n'))
    assert.equal(await page.evaluate(()=>game.w.id),id)
    assert.equal(await page.evaluate(()=>game.screen.renderer.getContext().isContextLost()),false)
  }
  await visit('q=0','room')
  assert.equal(await page.evaluate(()=>game.assets.originals.enabled),false)
  const z=await page.evaluate(()=>game.w.player.z)
  await page.keyboard.down('ArrowDown')
  await page.waitForFunction(z=>Math.abs(game.w.player.z-z)>.06,z)
  await page.keyboard.up('ArrowDown')
  await page.waitForFunction(()=>game.sound.playing?.source.buffer?.duration>0)
  await page.keyboard.press('u')
  await page.waitForFunction(()=>game.w.player.body.material.uniforms.tex.value.image.width>768)
  await page.keyboard.press('u')
  await page.waitForFunction(()=>game.w.player.body.material.uniforms.tex.value.image.width===768)
  const mode=await page.evaluate(()=>game.w.mode)
  await page.keyboard.press('t')
  await page.waitForFunction(mode=>game.w.mode!==mode,mode)
  await page.keyboard.press('m')
  await page.locator('#skin input').focus()
  await page.keyboard.type('STARRY')
  await page.keyboard.press('Enter')
  await page.waitForFunction(()=>game.destination?.id==='stage')
  // The map of its floor has come up and is at rest.
  await page.waitForFunction(()=>game.ui.page.still)
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>game.panel==='free')
  assert.deepEqual(await page.evaluate(()=>game.survey.faults),[])
  console.log('Room, movement, audio, both sprite modes, weather and route selection OK')

  await visit('q=0&scene=stage&mode=night','stage')
  await page.keyboard.press('r')
  await page.waitForFunction(()=>game.gig?.ready&&game.sound.playing?.track==='signal')
  assert.deepEqual(await page.evaluate(()=>game.survey.faults),[])
  console.log('STARRY performance OK')

  if(process.argv.includes('--media')){
    const files=(await readdir('public',{recursive:true})).filter(p=>/\.(webp|png|mp3)$/.test(p)).map(p=>p.replaceAll('\\','/'))
    await page.evaluate(async files=>{
      const ctx=new OfflineAudioContext(1,1,44100)
      for(const file of files){
        const res=await fetch(file)
        if(!res.ok)throw Error('Missing '+file)
        try{
          if(file.endsWith('.mp3')){
            const audio=await ctx.decodeAudioData(await res.arrayBuffer())
            if(!audio.length)throw Error('Empty sample')
          }else{
            const image=await createImageBitmap(await res.blob())
            image.close()
          }
        }catch(error){throw Error(file+' '+error)}
      }
    },files)
    console.log('Decoded',files.length,'media files')
  }
  assert.deepEqual(errors,[])
}finally{
  await app.close()
}
