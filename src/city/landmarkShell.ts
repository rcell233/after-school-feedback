import type {Kit} from '../engine/geometry'
import type {Brick} from '../engine/sight'
import type {World} from '../world/world'
import {repeat,metal} from '../engine/art'
import type {Rect} from './blueprint'
import {closure} from './closure'
import {underLens} from './underLens'

/** Put a complete landmark on the same structural visibility system as the
 * ordinary houses. The offset is local to the currently active Kit.at(). */
export function landmark(w:World,b:Kit,name:string,shapes:Brick[],draw:()=>void,margin=.743,overhang=0,stops?:Rect[]){
  const source=shapes.map<Brick>(([x,z,W,D,y,H,yaw=0])=>{
    const [u,h,v]=b.point(x,y,z),[a,,c]=b.point(x+Math.cos(yaw),y,z-Math.sin(yaw))
    // Projecting cornices belong to visibility, never to the footprint or collision.
    return [u,v,W+overhang*2,D+overhang*2,h,h+H-y,Math.atan2(v-c,a-u)]
  })
  const s=b.sight,id=s.register({boxes:source,label:name,padding:margin,yields:stops&&underLens(w,source,stops)})
  s.part(id,'shell',draw)
  s.part(id,'cap',()=>{
    for(const [i,shape] of shapes.entries())closure(b,shape,i?'6d6473':'584e59',i+13,.296)
  })
}

/** Continuous structural beam. The facing follows the actual road rather
 * than a nominal height at the centre of the building. The upper landing
 * stays level, the number of exposed tile courses varies with the slope. */
export function streetFoot(w:World,b:Kit,x:number,z:number,width:number,depth:number,top:number,seed=0){
  const ground=w.city?.plan
  if(!ground)return
  const n=Math.ceil(width/.676),span=width/n
  const h=(x:number,z:number)=>{
    const [u,f,v]=b.point(x,0,z)
    return ground.height(...w.frame.global(u,v))-f-w.frame.y
  }
  const t=seed%2?'a49084':'998b82'
  for(let i=0;i<n;i++){
    const a=x+(i/n-.5)*width,q=a+span
    const low=Math.min(h(a,z),h(q,z),h(a,z-depth),h(q,z-depth))-.098
    if(top<=low)continue
    const rise=top-low
    b.box((a+q)*.5,top-rise*.5,z-depth*.5,span+.001,rise,depth,repeat(t,'paver',.416,rise*.743))
    b.box((a+q)*.5,top+.012,z-depth*.5,span-.009,.039,depth+.012,repeat(seed%2?'cfb29a':'bbb2ac','concrete',.532,.446))
    if(rise>.231)b.box((a+q)*.5,top-.041,z+.007,span-.018,.015,.015,metal('817774'))
    if(rise>.422){
      const k=Math.ceil((rise-.122)/.161)
      for(let j=1;j<k;j++){
        const dh=rise-j*.161,run=j*.119
        b.box((a+q)*.5,low+dh*.5,z+run*.5,span-.006,dh,run,repeat('ab9890','paver',.428,.532))
        b.box((a+q)*.5,low+dh,z+run-.015,span-.017,.014,.041,'d4c5af')
      }
    }
  }
}
