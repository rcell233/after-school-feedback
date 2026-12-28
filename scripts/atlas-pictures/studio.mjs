// The game on a development server and in a browser with a graphics card, for the scripts that take its picture.
import {createServer} from 'vite'
import {chromium} from 'playwright-core'

export async function studio(){
  const server=await createServer({logLevel:'error',server:{host:'127.0.0.1',port:0,hmr:false,ws:false,watch:null}})
  await server.listen()
  const base=server.resolvedUrls.local[0]
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER||'chrome',headless:true,args:[
    '--disable-background-timer-throttling','--disable-renderer-backgrounding','--enable-gpu',
    '--force-high-performance-gpu','--ignore-gpu-blocklist','--no-first-run','--mute-audio'
  ]})
  const began=Date.now()
  return {
    log:(...a)=>console.log(((Date.now()-began)/1000).toFixed(1).padStart(6)+' s',...a),
    /** One page of the running game. Every page has its own storage, so nobody's settings get in. */
    async open(query,width,height){
      const context=await browser.newContext({viewport:{width,height}}),page=await context.newPage()
      page.on('pageerror',e=>console.error(query,e.message))
      await page.goto(base+'?qa&'+query,{waitUntil:'domcontentloaded'})
      await page.waitForFunction(()=>window.game?.ready&&!window.game.busy&&!document.querySelector('#loader'),null,{timeout:120000,polling:50})
      return page
    },
    /** An empty page that can load the sources, without a game in it. */
    async blank(){
      const page=await browser.newPage(),url=new URL('atlas-pictures',base).href
      await page.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Atlas pictures</title>'}))
      await page.goto(url)
      return page
    },
    async close(){try{await browser.close()}finally{await server.close()}}
  }
}
/** What a page hands over as a data URL, as the bytes of a file. */
export const bytes=url=>Buffer.from(url.slice(url.indexOf(',')+1),'base64')
