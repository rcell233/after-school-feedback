import * as T from 'three'
import {detailLayout,detailCell,detailColumns} from './castLayout'

type Sheet={
  layout:ReturnType<typeof detailLayout>
  seen:number
  texture?:T.Texture
  retry?:number
}
export const fullPortrait=(key:string)=>import.meta.env.BASE_URL+'cast/detail-'+key+'.webp'

// Keep large textures off the main load path. The standard sprite stays
// visible until the full-colour sheet is ready, including on slow LANs.
export class ExtraCast {
  enabled=false
  private sheets=new Map<string,Sheet>()
  private now=0
  private sweepAt=0
  private loader=new T.TextureLoader()
  get(key:string){
    if(!this.enabled)return
    let sheet=this.sheets.get(key)
    if(!sheet||(sheet.retry&&sheet.retry<this.now)){
      const request:Sheet={layout:detailLayout(key),seen:this.now}
      this.sheets.set(key,request)
      sheet=request
      this.loader.load(fullPortrait(key),tex=>{
        if(this.sheets.get(key)!==request){tex.dispose();return}
        if(tex.image.width!==detailColumns*detailCell||tex.image.height!==request.layout.rows*detailCell){
          tex.dispose()
          request.retry=this.now+25
          console.warn('Unexpected cast image dimensions',key)
          return
        }
        tex.colorSpace=T.SRGBColorSpace
        tex.minFilter=T.LinearMipmapLinearFilter
        tex.magFilter=T.LinearFilter
        request.texture=tex
      },undefined,()=>{
        request.retry=this.now+25
        console.warn('Using pixel art until the original sheet is available',key)
      })
    }
    sheet.seen=this.now
    return sheet
  }
  tick(t:number){
    this.now=t
    if(t<this.sweepAt)return
    this.sweepAt=t+1
    for(const [key,sheet] of this.sheets)if(t-sheet.seen>3){
      sheet.texture?.dispose()
      this.sheets.delete(key)
    }
  }
}
