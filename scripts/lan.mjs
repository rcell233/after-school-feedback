// Local Wi-Fi preview. The in-memory build leaves dist and dev servers alone.
import {build} from 'vite'
import {createServer} from 'node:http'
import {createHash} from 'node:crypto'
import {networkInterfaces} from 'node:os'
import {readFileSync,readdirSync,watch} from 'node:fs'
import {join,extname} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
// Bind only to a private interface. Never guess between a VPN and a LAN.
const requested=process.argv[2]
const available=Object.entries(networkInterfaces()).flatMap(([name,addresses])=>
  (addresses??[]).filter(a=>a.family==='IPv4'&&!a.internal&&
    /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))
    .map(a=>({name,...a})))
const wifi=requested?available.find(a=>a.name===requested):available.length===1?available[0]:undefined
if(!wifi){
  const names=[...new Set(available.map(a=>a.name))]
  console.error(names.length?'请用 npm run lan -- "网卡名称" 指定网络。可用网卡为 '+names.join('、'):'没有可用的局域网 IPv4 地址。')
  process.exit(1)
}
const port=5192,host=wifi.address
const int=ip=>ip.split('.').reduce((n,b)=>(n<<8)|Number(b),0)
const mask=int(wifi.netmask)
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.woff':'font/woff','.woff2':'font/woff2',
  '.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.txt':'text/plain; charset=utf-8'}
// Injected only into the LAN preview. Keep the game and its ordinary builds untouched.
function livePreview(version){
  if(new URLSearchParams(location.search).get('live')==='0')return
  async function check(){
    if(!document.hidden){
      try{
        const r=await fetch('/__lan/status',{cache:'no-store',signal:AbortSignal.timeout(5000)})
        const next=r.ok&&(await r.json()).version
        if(next&&next!==version)return announce()
      }catch{/* Retry after Wi-Fi reconnects. */}
    }
    setTimeout(check,2500)
  }
  function announce(){
    const box=document.createElement('div'),label=document.createElement('span')
    box.style.cssText='position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;align-items:center;gap:10px;padding:8px 12px;background:#201e32f5;color:white;font:14px sans-serif;white-space:nowrap;border-radius:8px;box-shadow:0 3px 12px #0004'
    box.append(label)
    function button(title,action){
      const b=document.createElement('button')
      b.textContent=title
      b.style.cssText='all:unset;cursor:pointer;color:#ffb9d3;padding:6px 3px;font-weight:bold'
      b.onclick=action
      box.append(b)
      return b
    }
    const reload=button('立即刷新',()=>location.reload())
    button('稍后',()=>{
      clearInterval(timer)
      reload.textContent='刷新看新版'
      box.replaceChildren(reload)
    })
    document.body.append(box)
    let seconds=6
    function tick(){
      if(document.hidden)return
      if(seconds===0)return location.reload()
      label.textContent='新版已就绪 · '+seconds--+' 秒后刷新'
    }
    const timer=setInterval(tick,1000)
    tick()
  }
  check()
}

async function bundle(){
  const files=new Map()
  function add(name,data){
    const type=types[extname(name)]
    if(!type)return
    const body=Buffer.from(data)
    const etag='"'+createHash('sha256').update(body).digest('hex')+'"'
    files.set('/'+name,{body,type,etag})
  }
  const result=await build({root,base:'./',build:{write:false},logLevel:'error'})
  for(const file of result.output)add(file.fileName,file.type==='chunk'?file.code:file.source)
  for(const folder of ['art','audio','audio/sfx','cast','views','licenses']){
    const dir=join(root,'public',folder)
    for(const file of readdirSync(dir,{withFileTypes:true})){
      if(file.isFile()&&!file.name.startsWith('.'))add(folder+'/'+file.name,readFileSync(join(dir,file.name)))
    }
  }
  const html=files.get('/index.html')?.body.toString()
  if(!html?.includes('</body>'))throw Error('缺少游戏入口')
  const hash=createHash('sha256').update(livePreview.toString())
  for(const path of [...files.keys()].sort())hash.update(path).update(files.get(path).etag)
  const version=hash.digest('hex').slice(0,16)
  const script='<script>('+livePreview.toString()+')("'+version+'")</script>'
  add('index.html',html.replace('</body>',()=>script+'</body>'))
  return {files,version,builtAt:new Date().toISOString()}
}

let current,previous,building=false,dirty=false,failed=false,timer
const server=createServer((req,res)=>{
  const ip=req.socket.remoteAddress
  if(!ip||((int(ip)^int(host))&mask)!==0||req.headers.host!==host+':'+port)
    return res.writeHead(403).end()
  if(req.method!=='GET'&&req.method!=='HEAD')return res.writeHead(405,{Allow:'GET, HEAD'}).end()
  const path=req.url.split('?')[0]
  if(path==='/__lan/status'){
    const state=building||dirty?'building':failed?'last-good':'ready'
    res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
    return res.end(req.method==='HEAD'?undefined:JSON.stringify({version:current.version,builtAt:current.builtAt,state}))
  }
  // A client may still be requesting hashed assets from the previous index.
  const file=current.files.get(path==='/'?'/index.html':path)??(path.startsWith('/assets/')&&previous?.files.get(path))
  if(!file)return res.writeHead(404).end()
  res.setHeader('ETag',file.etag)
  res.setHeader('Cache-Control','no-cache')
  if(req.headers['if-none-match']===file.etag)return res.writeHead(304).end()
  res.writeHead(200,{'Content-Type':file.type,'Content-Length':file.body.length,
    'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'})
  res.end(req.method==='HEAD'?undefined:file.body)
})

// Serialize builds and publish a complete snapshot only after edits have settled.
function schedule(){
  dirty=true
  clearTimeout(timer)
  if(!building)timer=setTimeout(rebuild,1200)
}
async function rebuild(){
  building=true
  dirty=false
  try{
    const next=await bundle()
    failed=false
    if(dirty||current?.version===next.version)return
    previous=current
    current=next
    if(!previous)server.listen(port,host,()=>console.log('http://'+host+':'+port+'/',process.pid))
    console.log(current.builtAt,current.version,current.files.size+' files')
  }catch(error){
    failed=true
    console.error('LAN build failed. Waiting for the next edit.',error)
  }finally{
    building=false
    if(dirty)schedule()
  }
}
for(const folder of ['src','public'])watch(join(root,folder),{recursive:true},schedule)
watch(root,(_event,name)=>{
  if(!name||/^(index\.html|tsconfig\.json|package\.json|vite\.config\.[cm]?[jt]s)$/.test(name))schedule()
})
await rebuild()
