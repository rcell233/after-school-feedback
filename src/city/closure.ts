import type {Kit} from '../engine/geometry'
import type {Brick} from '../engine/sight'
import {metal,repeat} from '../engine/art'

/** The frontmost silhouette is a closed architectural section. A private
 * address never opens into an invented room, even with its ridge lowered.
 * Keep a continuous loaded bearing, slate coping and sheet-metal seams. */
export function closure(b:Kit,shape:Brick,tone:string,seed:number,lip=.419){
  const [x,z,width,depth,y,,yaw=0]=shape
  const w=width-.005,d=depth-.005
  b.noCast(()=>b.at(x,y-.014,z,yaw,()=>{
    const girder=metal('393444',.201),cap=metal('867786',.337)
    b.box(0,lip*.5,0,w,lip,d,repeat('77676a','concrete',w*.449,d*.419))
    b.box(0,lip,0,w+.048,.104,d+.048,girder)
    b.flat(0,lip+.054,0,w-.085,d-.085,repeat(tone,'steel',w*.311,d*.318,.218))
    for(const side of [-1,1]){
      b.box(side*(w*.5-.054),lip+.087,0,.114,.11,d,cap)
      b.box(0,lip+.087,side*(d*.5-.056),w-.21,.11,.117,cap)
      b.box(0,lip+.064,side*(d*.5-.135),w-.234,.035,.057,girder)
    }
    const n=Math.ceil(w/.748)
    for(let j=1;j<n;j++)b.box((j/n-.5)*w,lip+.063,0,.038,.038,d-.276,girder)
    if(w>3.6&&d>3.1){
      const side=seed%2?1:-1
      b.at((w*.325-.14)*side,lip+.097,(d*.374-.32)*(seed%3===1?1:-1),0,()=>{
        b.box(0,.097,0,.921,.231,.772,metal('696774'))
        for(let i=0;i<7;i++)b.box(0,.212,-.279+.091*i,.807,.043,.052,girder)
        b.box(-side*.412,.022,-.547,.127,.057,.418,cap)
      })
    }
  }))
}
