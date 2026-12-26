import fs from 'node:fs'
import path from 'node:path'

const MiB=1024**2
const room=8*1024*MiB
function free(dir){
  const {bavail,bsize}=fs.statfsSync(dir)
  return bavail*bsize
}
function bytes(dir){
  let n=0
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
    if(e.isSymbolicLink())continue
    const p=path.join(dir,e.name)
    if(e.isDirectory())n+=bytes(p)
    else if(e.isFile())n+=fs.statSync(p).size
  }
  return n
}
/** Only new recordings share the quota. Archived evidence is never evicted.
 * Refusing to capture must not silence the per-frame diagnostic checks. */
export function captureBudget(dir,perRun=64,total=1536,remaining=free,size=bytes){
  fs.mkdirSync(dir,{recursive:true})
  let used=0,existing=size(dir),space=remaining(dir),checkedAt=0
  let reason=''
  const allow=(length,refresh=false)=>{
    if(used-checkedAt>=4*MiB||refresh){
      space=remaining(dir)
      existing=Math.max(existing,size(dir)-used)
      checkedAt=used
    }
    if(!Number.isSafeInteger(length)||length<0)throw RangeError('Capture size')
    if(space-(used-checkedAt)-length<room)reason='less than 8 GiB free'
    if(used+length>perRun*MiB)reason='run limit '+perRun+' MiB'
    if(existing+used+length>total*MiB)reason='capture limit '+total+' MiB'
    return !reason
  }
  return {
    allow,
    record(n){if(!allow(n))return false;used+=n;return true},
    get reason(){return reason},get used(){return used},
    requireRoom(){
      if(!allow(perRun*MiB,true))throw Error('Capture paused in '+dir+' · '+reason)
    }
  }
}
export function checkFree(dir){
  fs.mkdirSync(dir,{recursive:true})
  if(free(dir)<room)throw Error('Capture paused · less than 8 GiB free in '+dir)
}
