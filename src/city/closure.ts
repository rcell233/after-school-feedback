import type {Kit} from '../engine/geometry'
import type {Brick} from '../engine/sight'
import {paint,repeat} from '../engine/art'

/** What stays of a building that has been taken out of the line of sight:
 * its ground floor, cut a hand above the boards. Outer walls, a passage with
 * the stairs and two rooms, or bare boards where the real rooms are known,
 * so that it reads as a house and not as a dark lid lying on the street. */
export function closure(b:Kit,shape:Brick,tone:string,seed:number,lip=.419,rooms=true){
  const [x,z,width,depth,y,,yaw=0]=shape
  const w=width-.005,d=depth-.005,across=w>d,long=across?w:d,wide=across?d:w
  b.noCast(()=>b.at(x,y-.014,z,yaw,()=>{
    const cut=repeat('cfc4b4','stucco',long*.31,.1,.05),edge=paint(tone,'wood',.1),shade='66564e'
    const boards=repeat(['b08a6a','a98c74','9f8670'][seed%3],'floor',w*.473,d*.523,.126)
    b.box(0,lip*.5,0,w,lip,d,repeat('9c9189','concrete',w*.449,d*.419))
    b.flat(0,lip+.012,0,w-.31,d-.31,boards)
    for(const side of [-1,1]){
      b.box(side*(w*.5-.083),lip+.05,0,.166,.108,d,cut)
      b.box(0,lip+.05,side*(d*.5-.083),w-.332,.108,.166,cut)
      b.box(side*(w*.5-.011),lip+.052,0,.027,.112,d+.011,edge)
      b.box(0,lip+.052,side*(d*.5-.011),w,.112,.027,edge)
      b.box(side*(w*.5-.185),lip+.021,0,.038,.021,d-.33,shade)
      b.box(0,lip+.021,side*(d*.5-.185),w-.37,.021,.038,shade)
    }
    if(!rooms||wide<3.1||long<3.6)return
    // Local u runs along the building, v from its back to its front.
    const hand=seed%2?1:-1,at=(u:number,v:number,U:number,V:number,h:number,c:Parameters<Kit['box']>[6])=>
      across?b.box(u*hand,lip+h*.5,v,U,h,V,c):b.box(v,lip+h*.5,u*hand,V,h,U,c)
    const inner=wide*.5-.166,hall=Math.min(1.31,long*.19),wall=-long*.5+.166+hall*1.9
    // One wall beside the passage and one between the rooms, both open at a door.
    at(wall,-inner*.27,.117,inner*1.46,.087,cut)
    at(wall,inner*.87,.117,inner*.26,.087,cut)
    const middle=(wall+long*.5-.166)*.5
    if(long*.5-wall>3.4){
      at((wall+middle)*.5,.09,middle-wall-.61,.117,.087,cut)
      at((middle+long*.5)*.5+.14,.09,long*.5-middle-.44,.117,.087,cut)
      at(middle+.03,-inner*.5,long*.5-wall-.41,inner*.83,.026,
        repeat('a9a07c','tatami',Math.max(2,Math.round((long*.5-wall)/1.09)),wide*.21,.051))
    }
    for(let i=0;i<7;i++)at(-long*.5+.21+hall*.5,-inner+.3+i*.257,hall*.72,.231,.031+i*.012,i%2?'b7946f':'a5835f')
  }))
}
