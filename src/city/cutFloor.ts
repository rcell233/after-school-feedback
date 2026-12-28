import {BoxGeometry} from 'three'
import type {Kit} from '../engine/geometry'
import {repeat,type Paint} from '../engine/art'
import type {StreetPlan} from './blueprint'
import type {Volume} from './mass'
import {apartmentBays,type Colours} from './housingStyle'

// A closed house on the downhill side can stand half a metre above the
// lane. Its high concrete foundation leaves with the facade. A public
// shop always keeps the actual floor, step and counter at the same level.
export function graded(m:Volume){return !m.access&&m.high-m.low>.217}

/** Shallow section of the ground floor. Keep the street door, the party
 * walls and divisions aligned with the real frontage of this parcel.
 * Heights here are centimetres above grade, never room-sized obstacles. */
export function cutFloor(b:Kit,m:Volume,c:Colours,plan:StreetPlan){
  const {lot,access}=m,slope=graded(m)
  const w=m.width-.014,d=Math.max(.48,m.depth-(access?.depth??0)-.014)
  const halfW=w*.5,halfD=d*.5,back=-(access?.depth??0)*.5
  const stock=m.isShop||!!access
  const floor=stock?(access?'a69b89':'d8c7a6'):['b58767','a68168','ac846f','b89371'][lot.seed%4]
  const deck=stock?(access?'paver':'pavement'):'floor'
  const base=slope?.071:m.foundation+.033
  // Sample the same surface for every layer, including the angled lots.
  // The walls enter the slab a little to seal their downhill edges.
  const tile=(x:number,z:number,width:number,depth:number,top:number,paint:Paint,thickness=.038)=>{
    if(width<.012||depth<.012)return
    if(!slope){
      b.box(x,base+top-thickness*.5,z,width,thickness,depth,paint)
      return
    }
    const g=new BoxGeometry(width,1,depth,Math.ceil(width/2.46),1,Math.ceil(depth/2.46))
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const [a,h]=m.point(x+p.getX(i),z+p.getZ(i)-halfD)
      const y=plan.height(a,h)+base+top
      p.setY(i,p.getY(i)>0?y:top===0?Math.min(y-.2,m.low-.147):y-thickness)
    }
    g.computeVertexNormals()
    b.geo(g,[x,0,z],[1,1,1],paint)
    g.dispose()
  }
  b.noCast(()=>b.at(m.x,0,m.z,m.yaw,()=>{
    tile(0,back,w,d,0,repeat(floor,deck,w*.473,d*.523,.126))
    // A timber cut line on the inside edge of a dark plinth.
    for(const s of [-1,1]){
      tile(s*(halfW-.073),back,.146,d,.054,c.header,.083)
      tile(s*(halfW-.172),back,.052,d-.286,.013,'735646')
      tile(0,back+s*(halfD-.074),w-.29,.148,.055,c.header,.081)
      tile(0,back+s*(halfD-.172),w-.398,.052,.013,'735646')
    }
    if(d<2.3||w<2.48)return
    if(stock){
      // Keep the working floor clear when a shop opens. Only the stock
      // room behind the counter has this inset concrete and sill detail.
      const k=lot.kind==='warehouse'||lot.kind==='shutter'
      const x=access?.door[0]??0
      tile(x,back+halfD-.193,k?w-.55:1.176,.345,.059,'807671')
      if(d>3.211){
        tile(0,back-halfD+.538,w-.472,.604,.023,'817168')
        for(let u=.575;u<w-.32;u+=1.184)tile(u-halfW,back-halfD+.528,.052,.597,.035,c.trim)
      }
      // A closed shop is seen without its goods: rows of shelves, cut like
      // the walls, and the till beside the door. A bare slab reads as a lid.
      if(!access&&!k&&d>3.9&&w>3.3){
        const rows=Math.max(1,Math.floor((w-1.9)/1.57)),run=d-3.05
        for(let i=0;i<rows;i++){
          const u=(i-(rows-1)*.5)*1.57+.31
          tile(u,back-.17,.583,run,.169,'8e7359',.157)
          tile(u,back-.17,.483,run-.1,.176,'d9c5a0',.024)
          tile(u,back-.17,.041,run-.07,.193,'8e7359',.024)
        }
        const side=lot.seed%2?1:-1
        tile(side*(halfW-1.07),back+halfD-1.03,1.283,.549,.187,c.trim,.171)
        tile(side*(halfW-1.07),back+halfD-1.03,1.191,.457,.195,'e2d2b2',.026)
      }
      return
    }
    for(const {k,entrance:x,span,center} of apartmentBays(m)){
      if(k)tile(center-span*.5,0,.124,d-.306,.062,c.header,.084)
      const room=Math.min(span-.374,1.646)
      const door=Math.max(-halfW+room*.5+.21,Math.min(x,halfW-room*.5-.21))
      tile(door,halfD-.777,room,1.167,.022,repeat('90918c','paver',1.8,1.3,.194))
      tile(x,halfD-.102,Math.min(room,1.028),.137,.058,'c0aa86')
      tile(door,halfD-1.39,room+.047,.083,.046,'725042',.056)
      // Low closet returns and sliding door tracks. Leave a real opening
      // to the side of the entrance instead of drawing a full-width bar.
      if(d<4.462||span<2.16)continue
      const width=span-.474,deep=Math.min(3.282,d*.411)
      const z=-halfD+.294+deep*.5
      const mats=Math.min(5,Math.max(2,Math.round(width/1.091)))
      const straw=(lot.seed+k)%3===1?'98957a':'aca17b'
      tile(center,z,width,deep,.019,repeat(straw,'tatami',mats,deep*.42,.051))
      for(let i=1;i<mats;i++)tile(center-width*.5+i*width/mats,z,.036,deep,.028,'645f50')
      tile(center,z+deep*.5+.065,width,.095,.039,'765849',.048)
      if(width>2.97)tile(center+Math.sign(center-door)*width*.254,z+deep*.5+.067,width*.453,.119,.065,c.header,.055)
    }
  }))
}
