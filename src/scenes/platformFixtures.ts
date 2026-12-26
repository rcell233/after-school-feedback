import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {railState,doorXs,halfPlatform} from '../world/network'
import {steel,dark,silver} from './metropolis'

const ink='303242',red='d84152',snow='fffee9'
export function metroGates(w:World,s:-1|1=-1){
  const b=w.kit,z=s*(halfPlatform-.118)
  // Test the full envelope of the two moving leaves and their pockets.
  // A foreground screen is one unit even when the train opens its doors.
  const gates=doorXs.map(x=>{
    const slot=b.sight.register({label:'Platform doors '+s+'/'+x,
      boxes:[[x,z,5.216,.34,.003,1.366]],padding:.37,releasePadding:.237})
    b.sight.part(slot,'shell',()=>{
      for(let side of [-1,1]){
        const v=x+side*1.713
        b.box(v,.604,z,1.777,1.192,.16,metal('ccc9c5'),.063)
        b.box(v,.242,z,1.787,.282,.177,'b3b1b6')
        b.box(v,.967,z,1.782,.118,.174,red)
        b.box(v,1.187,z,1.746,.062,.137,silver,.021)
        b.box(x+side*.875,.693,z,.126,1.33,.214,'e9e1cf',.034)
        b.box(x+side*.877,1.101,z-.104*s,.076,.218,.056,lit('e1b552',.641))
        b.label(x+side*1.205,.742,z+.091,.565,.237,side===1?'６ 両':'M','33313e','eee8d8',.145)
      }
    })
    return {slot,x}
  })
  for(const x of [-6.416,0,6.416])
    b.section('Platform screen '+s+'/'+x,()=>{
      b.box(x,.616,z,1.291,1.229,.181,'c5c1bd',.027)
      b.box(x,.971,z,1.297,.114,.189,red)
      b.box(x,1.229,z,1.342,.051,.178,steel)
      b.box(x,.657,z+.096,.902,.451,.024,silver)
      b.label(x,.658,z+.118,.769,.341,'注意',ink,'fbc15c',.336)
    },.36)
  const leaves=[-1,1].map(u=>({u,obj:w.moving(b=>{
    for(const {slot,x} of gates)b.sight.part(slot,'shell',()=>{
      const v=x+u*.416
      b.box(v,.551,z,.835,1.087,.09,metal('c8c7c9',.716),.031)
      b.box(v,.797,z,.737,.413,.096,paint('7a8299','glass',.428))
      b.box(v,.466,z,.832,.163,.094,red)
      b.box(v,.105,z,.821,.157,.102,steel)
      b.box(v+u*.339,.495,z,.053,.883,.108,dark)
    })
  })}))
  w.frames.push(()=>{
    const r=railState(w),k=r?.side===s?r.doors:0
    for(const {obj,u} of leaves)obj.position.x=u*k*.859
  })
}
export function floorGuide(b:Kit,x:number,y:number,z:number,txt:string,c:string,width=1.394){
  b.flat(x,y+.019,z,width,.512,b.art.label(txt,snow,c,.134,width/.512,44))
}

/** Slab, return and tiled surface between the platform and fare hall. */
export function stationHallFloor(b:Kit,x:number,z:number,width:number,length:number){
  const silver=metal('aea9a4',.621),steel=metal('535163',.417)
  // A real cut edge under the platform and service level. Keep the
  // return inside the footprint so adjoining bays meet without z fighting.
  const W=width-.016,L=length-.016
  b.box(x,-.465,z,W,.18,L,repeat('525064','concrete',W*.349,L*.364))
  b.box(x,-.572,z,W-.026,.043,L-.026,metal('898594'))
  b.box(x,-.719,z,W-.049,.259,L-.049,repeat('343344','blinds',W*1.298,L*.967))
  b.box(x,-.895,z,W-.014,.108,L-.014,metal('514b56'))
  b.box(x,-2.529,z,W-.031,3.18,L-.031,repeat('2d2a3d','concrete',W*.327,L*.361))
  b.box(x,-.202,z,width,.372,length,repeat('c2bcad','pavement',width*.751,length*.75,.216))
  b.flat(x,.002,z,width,length,repeat('dfd6c7','paver',width*.517,length*.516,.214))
  for(let i=0;i<length/3.4;i++){
    const v=z+length*.5-i*3.392-.079
    b.flat(x,.006,v,width,.117,silver)
    b.flat(x,.009,v+.064,width,.019,steel)
  }
  for(let s of [-1,1]){
    b.flat(x+(width*.5-.489)*s,.007,z,.331,length,repeat('968984','pavement',.316,length*.683,.214))
    b.flat(x+(width*.5-.728)*s,.008,z,.074,length,'e9d9c9')
    b.flat(x+(width*.5-.791)*s,.007,z,.036,length,'8b7e7d')
  }
}
