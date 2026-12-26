import {cutaway} from '../engine/effects'
import type {World} from '../world/world'
import {paint,metal,sticker} from '../engine/art'
import {PI} from '../engine/math'

/** Built to skinned aperture width. Local +Z is the interior of the first room.
 * The interior and exterior handles are fixed to the very same moving leaf. */
export function hinged(w:World,id:string,x:number,y:number,z:number,yaw:number,width:number,h:number,col:string,
    first:string,second:string,swing=1,window=true){
  const b=w.kit,rim=metal('514751',.394),alloy=metal('c3bab3')
  const span=width-.056
  b.at(x,y,z,yaw,()=>{
    for(const s of [-1,1]){
      b.box(s*(width*.5+.03),h*.5,0,.12,h+.1,.311,rim,.016)
      b.box(s*width*.5,h*.5,0,.039,h+.07,.213,alloy,.007)
      b.box(s*width*.5,h*.5,-.119,.037,h+.03,.021,'34303e')
      b.ao(s*width*.5,.006,0,.649,.674,.738)
    }
    b.box(0,h+.044,0,width+.186,.142,.304,rim,.015)
    b.box(0,.014,0,width,.028,.336,alloy,.007)
    for(let j=0;j<3;j++)b.cyl(-span*.5,.217+j*(h-.434)*.5,.048,.029,.174,alloy,9)
    for(let s of [-1,1])b.label(0,h+.244,s*.179,Math.min(1.28,width-.04),.283,s===1?first:second,'f5efd2','302937',.579,s>0?0:PI,0,'sans-serif',31)
  })
  const leaf=w.moving(b=>{
    b.box(span*.5,h*.494,0,span,h-.063,.112,paint(col,'steel',.14),.019)
    for(let k of [-1,1])b.at(span*.5,.029,.066*k,k===1?0:PI,()=>{
      const side=k*span*.397
      b.box(0,.176,0,span-.131,.251,.018,rim)
      b.box(side,1.072,.011,.114,.344,.038,alloy,.017)
      b.disc(side,1.04,.049,.054,.037,rim)
      b.rod([side,1.039,.058],[side,1.038,.126],.031,alloy)
      b.box(side-.08*k,1.042,.136,.219,.036,.049,alloy,.013)
      b.label(side,1.348,.04,.131,.191,k===swing?'引':'押','452932','f7dfb9',.18)
      if(window){
        b.box(-.083*k,h*.671,.048,.417,.702,.04,rim,.017)
        b.face(-.083*k,h*.671,.076,.357,.634,paint('666d7f','glass',.31))
        b.face(-.083*k,h*.671,.078,.355,.634,{c:'767076',tile:'wire',rep:[3,5],blend:true,glow:.408})
      }else{
        b.face(.072,h*.652,.011,.456,.628,sticker(k>0?2:13,.164),0,.081)
      }
      b.box(0,h-.177,.019,.463,.109,.086,rim)
    })
  })
  leaf.position.set(x-Math.cos(yaw)*span*.5,y,z+Math.sin(yaw)*span*.5)
  leaf.rotation.y=yaw
  w.frames.push(()=>leaf.rotation.y=yaw-swing*(w.threshold(id)?.angle??0)*1.54)
  return leaf
}

/** Timber pocket door. Both sides have a handle, and its sliding direction
 * follows the wall even if the adjoining room uses a different frame. */
export function pocket(w:World,id:string,x:number,y:number,z:number,yaw:number,width:number,h:number,sign=1,paper=false,visibility?:()=>number){
  const cedar=paint('79533e','wood',.281),rail=paint('553831','wood',.087)
  const rails=w.moving(b=>b.at(x,y,z,yaw,()=>{
    for(const s of [-1,1]){
      b.box(s*(width*.5+.047),h*.5,0,.113,h+.079,.228,cedar,.013)
      b.box(s*(width*.5+.016),h*.5,.121,.061,h+.076,.031,rail)
    }
    b.box(0,h+.041,0,width+.194,.127,.226,cedar,.013)
    b.box(0,.016,0,width+.176,.032,.236,cedar,.008)
    for(const s of [-1,1])b.box(0,.032,.04*s,width,.006,.012,'553937')
  }))
  if(visibility)cutaway(w,rails,visibility)
  const d=w.moving(b=>{
    b.box(0,h*.494,0,width-.016,h-.069,.082,paper?'f2e8ce':paint('896049','wood',.14),.006)
    for(let s of [-1,1])b.at(0,0,.043*s,s===1?0:PI,()=>{
      for(const i of [-1,1])b.box((width*.5-.042)*i,h*.494,0,.062,h-.067,.043,rail,.006)
      for(const y of [.073,h-.086])b.box(0,y,0,width-.042,.074,.047,rail)
      if(!paper){
        for(let i=0;i<2;i++){
          b.box(.284*(2*i-1),1.398,.019,.478,1.617,.037,cedar,.014)
          b.face(.284*(2*i-1),1.398,.045,.383,1.519,paint('959393','glass',.286,-.311))
        }
        for(let k=-1;k<2;k++)b.box(k*.38,.33,.025,.014,.388,.006,'5a4036')
      }
      const pos=-(width*.5-.156)*s*sign
      if(paper){
        b.disc(pos,1.082,.043,.072,.018,metal('423838'))
        b.ring(pos,1.082,.059,.068,.012,metal('ad8257'))
      }else{
        b.box(pos,1.072,.026,.103,.316,.034,metal('b99b78'),.015)
        b.box(pos,1.072,.046,.064,.262,.012,'432f32',.014)
      }
    })
  })
  if(visibility)cutaway(w,d,visibility)
  d.rotation.y=yaw
  w.frames.push(()=>{
    const delta=sign*(width-.061)*(w.threshold(id)?.angle??0)
    d.position.set(x+Math.cos(yaw)*delta,y,z-Math.sin(yaw)*delta)
  })
  return d
}
