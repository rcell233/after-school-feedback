import {chromium} from 'playwright-core'
import {preview} from 'vite'

export async function launch(subpath){
  // Use a fresh loopback preview unless a specific running build was requested.
  const external=subpath?undefined:process.env.TEST_URL
  const server=external?undefined:await preview({
    base:subpath??'/',
    preview:{host:'127.0.0.1',port:0,open:false}
  })
  const base=server?.resolvedUrls.local[0]??external.replace(/\/?$/,'/')
  try{
    const args=process.env.TEST_DEFAULT_GPU==='1'?[]:[
      '--disable-background-timer-throttling','--disable-renderer-backgrounding',
      '--enable-gpu','--force-high-performance-gpu','--no-first-run',
      '--autoplay-policy=no-user-gesture-required','--ignore-gpu-blocklist'
    ]
    const browser=await chromium.launch({channel:process.env.TEST_BROWSER||'chrome',headless:true,args})
    return {browser,base,async close(){
      try{await browser.close()}finally{await server?.close()}
    }}
  }catch(e){
    await server?.close()
    throw e
  }
}

export async function worldPage({browser,base},query='scene=stage&q=2',width=1536,height=864,problems=[],deviceScaleFactor=1){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor})
  page.on('console',e=>{
    if(['warning','error'].includes(e.type())){
      const s=e.type()+' '+e.text().slice(0,940)
      console.error(s);problems.push(s)
    }
  })
  page.on('pageerror',e=>{console.error(e);problems.push(e.message)})
  page.on('response',r=>{if(r.status()>=400)problems.push(r.status()+' '+r.url())})
  await page.goto(base+'?qa&'+query,{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.game?.ready||document.querySelector('.startupError'),null,{timeout:60000})
  const error=await page.locator('.startupError').allTextContents()
  if(error.length)throw Error(error.join(' '))
  return page
}
