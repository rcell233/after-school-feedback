import {Texture} from 'three'
import {Assets} from '../engine/art'
import {buffers,record,recordSigns} from '../engine/packet'
import {World} from './world'
import type {Mode,Place} from './types'
import {streetSheet} from '../city/build'
import {scenes} from '../scenes'

const dummy=new Texture()
class WorkerAtlas extends Assets{
  override get(name:string){return dummy}
}
const atlas=new WorkerAtlas()
self.onmessage=(event:MessageEvent<{job:number,id:Place,mode:Mode,quality:number,who:number,tag?:string}>)=>{
  const {job,id,mode,quality,who,tag}=event.data
  const start=performance.now()
  try{
    const data=record(()=>{
      const w=new World(atlas,id,mode,quality)
      w.active=false
      if(tag)streetSheet(w,tag)
      else scenes[id]!(w)
      w.finish(who)
      recordSigns(w.light.signs.ctx,w.light.signs.usedHeight)
      w.dispose()
    })
    const ms=performance.now()-start
    self.postMessage({job,id,data,ms},{transfer:buffers(data)})
  }catch(e){
    self.postMessage({job,id,error:e instanceof Error?e.stack:String(e)})
  }
}
