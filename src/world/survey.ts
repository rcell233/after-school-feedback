import type {SceneData} from '../engine/packet'
import type {Mode,Place} from './types'
export interface Work {id:Place,tag?:string,job:number,ready:boolean,data?:SceneData,error?:string,ms?:number}
/** Keep at most two unconsumed sets in transit. The worker has no GPU context.
 * Buffer ownership transfers exactly once. Local builds remain available
 * where module workers or offscreen canvases aren't supported. */
export class Survey {
  private thread?:Worker
  private seq=0
  private inbox=new Map<number,Work>()
  private allowed=typeof OffscreenCanvas!=='undefined'&&typeof Worker!=='undefined'
  faults:string[]=[]
  private start(){
    if(this.thread||!this.allowed)return
    try{
      this.thread=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'})
      this.thread.onmessage=ev=>{
        const {job,data,error,ms}=ev.data
        const w=this.inbox.get(job)
        if(w){
          w.data=data;w.error=error;w.ready=true;w.ms=ms
          if(error)this.faults.push(w.id+' '+error)
        }
        this.inbox.delete(job)
      }
      this.thread.onerror=ev=>{
        for(const w of this.inbox.values()){w.ready=true;w.error=ev.message}
        this.faults.push(ev.message)
        this.inbox.clear();this.thread?.terminate();this.thread=undefined;this.allowed=false
      }
    }catch(e){this.faults.push(String(e));this.allowed=false}
  }
  request(id:Place,mode:Mode,quality:number,who:number,tag?:string){
    this.start()
    const w:Work={id,tag,job:++this.seq,ready:!this.thread}
    if(this.thread){
      this.inbox.set(w.job,w)
      this.thread.postMessage({job:w.job,id,mode,quality,who,tag})
    }
    return w
  }
  cancel(request:Work){this.inbox.delete(request.job)}
  stop(){this.inbox.clear();this.thread?.terminate();this.thread=undefined}
}
