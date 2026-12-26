import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {half,PI,clamp,type V2} from '../engine/math'
import {metal,lit,repeat,paint} from '../engine/art'
import {treads,stepValue,parapet,signBar} from './railworks'
import {posterBox} from './metropolis'
import {marks,tactile} from './boarding'
import {type StopId} from '../world/network'

export const aluminium=metal('bcbdc1',.593),iron=metal('3b394c',.419),body=metal('666776',.427),tube=lit('fffedc',1.947)
const glass=metal('587587',.664),rail=metal('918789',.551),dot='f3bc4b'
/** The x values belong to the station grid. a is the landing in this world,
 * b belongs to the receiving floor. Width between the metal handrails. */
export interface Flight {a:number,b:number,z:number,d:number,h:number}
export const run=(a:number,b:number,h:number,d:number,z=0):Flight=>({a,b,z,d,h})
const steps=(f:Flight)=>Math.round(Math.abs(f.h)/.17)
export function gradient(f:Flight,x:number){
  const t=clamp((x-f.a)/(f.b-f.a),0,1)
  return stepValue(t,steps(f),f.h)
}
export function flight(b:Kit,f:Flight,steel=false,section?:(side:number,rail:()=>void)=>void){
  const n=steps(f),len=Math.abs(f.b-f.a),w=f.d
  b.at(f.a,0,f.z,f.a<f.b?0:PI,()=>{
    treads(b,0,0,0,n,len,f.h,w+.084,steel)
    for(const s of [-1,1]){
      const z=s*(w*.5+.027)
      const rail=()=>{
      parapet(b,0,0,z,len,f.h,0,true,true)
      const phi=Math.atan2(f.h,len)
      b.box(len*.5,f.h*.5+.237,z,Math.hypot(len,f.h),.436,.073,body,0,[0,0,phi])
      b.box(len*.5,f.h*.5+.415,z,Math.hypot(len,f.h),.053,.079,aluminium,0,[0,0,phi])
      for(let k=0;k<n;k+=4)b.box((k+.383)*len/n,(k+.383)*f.h/n+.291,z-s*.038,.112,.075,.029,tube)
      }
      if(section){
        section(s,rail)
        // Low continuous edge still reads as a supported flight on the cut side.
        b.box(len*.5,f.h*.5+.051,z,Math.hypot(len,f.h),.125,.081,body,0,[0,0,Math.atan2(f.h,len)])
      }else rail()
    }
  })
}
/** An occupied stair is a continuous assembly through the full height of
 * the station. The steel stringer bears on a closed concrete wedge. The
 * two linings have a shared sign band and a sloped light chase. Only the
 * lining nearer the lens is sectioned; a tiled return closes the other side. */
export function permits(runs:Flight[],cut:Flight[],x:number,z:number){
  for(const f of runs){
    const t=(x-f.a)*Math.sign(f.b-f.a)
    if(t<-.158||t>Math.abs(f.b-f.a)+.172)continue
    const v=Math.abs(z-f.z)
    if(v>f.d*.5+.265)continue
    if(v>f.d*.5-.128||t>Math.abs(f.b-f.a)+.011)return false
  }
  for(const f of cut){
    const t=(x-f.b)*Math.sign(f.a-f.b)
    if(t>.002&&t<Math.abs(f.b-f.a)+.243&&Math.abs(z-f.z)<f.d*.5+.26)return false
  }
  return true
}
export function climb(runs:Flight[],x:number,z:number){
  for(const f of runs){
    if((x-f.a)*Math.sign(f.b-f.a)<0||Math.abs(z-f.z)>f.d*.5)continue
    if(Math.abs(x-f.a)<Math.abs(f.b-f.a)+.071)return gradient(f,x)
  }
  return 0
}
export function paving(b:Kit,l:number,r:number,n:number,s:number,shade='c1b9ac',base=-.427){
  const d=s-n,len=r-l
  if(d<.01||len<.01)return
  const x=(l+r)*.5,z=(n+s)*.5
  b.box(x,(base-.035)*.5,z,len,-base-.035,d,repeat('8f8992','concrete',len*.475,d*.435))
  b.box(x,-.026,z,len,.05,d,repeat(shade,'paver',len*.614,d*.614,.197))
}
export function ribbed(b:Kit,x:number,z:number,d:number,angle=0){
  b.at(x,.004,z,angle,()=>{
    b.box(d*.5,0,0,d,.009,.319,paint(dot,'paver',.157))
    for(let j=-2;j<=2;j++)b.box(d*.5,.008,j*.06,d,.01,.03,'ffe582')
    const m=Math.ceil(d/.321)
    for(let i=1;i<m;i++)b.box(i*d/m,.009,0,.012,.007,.319,'b7873b')
    for(const u of [0,d])b.flat(u,.021,0,.327,.327,tactile(b))
  })
}
function ranges(l:number,r:number,cuts:[number,number][]){
  let a=l
  const out:[number,number][]=[]
  for(const [n,s] of cuts.sort((a,b)=>a[0]-b[0])){
    if(n>a+.001)out.push([a,Math.min(n,r)])
    a=Math.max(a,s)
  }
  if(a<r)out.push([a,r])
  return out
}
/** Tile the floor strips around real holes. No upper slab crosses a stair. */
export function tileAround(b:Kit,l:number,r:number,n:number,s:number,holes:Flight[],shade='c5baad',base=-.465){
  const xs=[...new Set([l,r,...holes.flatMap(h=>[h.a,h.b]).filter(x=>x>l&&x<r)])].sort((x,y)=>x-y)
  for(let j=0;j<xs.length-1;j++){
    const x=(xs[j]+xs[j+1])*.5
    const cuts=holes.filter(q=>(q.b-x)*(q.a-x)<0).map(q=>[q.z-q.d*.5-.055,q.z+q.d*.5+.055] as V2)
    for(const [a,c] of ranges(n,s,cuts))paving(b,xs[j],xs[j+1],a,c,shade,base)
  }
}
export function railing(b:Kit,f:Flight,incoming:boolean){
  const start=incoming?f.b:f.a,end=incoming?f.a:f.b
  for(const s of [-1,1]){
    const d=Math.abs(end-start),x=Math.min(start,end)
    const z=f.z+s*(f.d*.5+.11)
    const edge=b.sight.register({label:'Landing guard '+start+'/'+s,padding:.337,boxes:[[x+d*.5,z,d,.13,.137,1.214]]})
    b.sight.part(edge,'shell',()=>{
      parapet(b,x,0,z,d,0,0,true,true)
      b.box(x+d*.5,.479,z,d,.719,.079,repeat('9e9aa1','blinds',d*1.21,1.3,.302))
      b.box(x+d*.5,.854,z,d,.052,.109,aluminium)
    })
    b.box(x+d*.5,.063,z,d,.16,.131,body)
  }
  parapet(b,end,0,f.z+f.d*.5+.111,f.d+.222,0,half,true,true)
  b.box(end,.401,f.z,.078,.831,f.d+.14,body)
}
export function stairView(w:World,runs:Flight[],entry:V2,bounds:[number,number,number,number],yaw:number,width=11.793){
  const [x,z]=entry
  w.entry={x,z,dir:0}
  w.bounds=bounds
  w.height=(x,z)=>climb(runs,x,z)
  w.camera([x,1.35+w.height(x,z),z],width,29.439,yaw,
    {followX:1,followZ:1,xMin:bounds[0],xMax:bounds[1],zMin:bounds[2],zMax:bounds[3],fov:26.384})
  w.frames.push(()=>{
    if(!w.endPhoto)w.view.target[1]=1.363+w.height(x,z)*.59+w.player.ground*.41
  })
}
export function hanging(w:World,x:number,y:number,z:number,d:number,jp:string,en:string,colour='f7c156',num='↑',angle=0){
  // A board is one object, including both faces, lettering and hangers.
  // Its true projected obstruction depends on orientation and height.
  const b=w.kit
  const id=b.sight.register({label:'Sign '+jp+'/'+x,boxes:[[x,z,d,.211,y-.352,y+1.258,angle]],padding:.42})
  b.sight.part(id,'shell',()=>b.at(x,y,z,angle,()=>{
    signBar(b,0,0,0,d,jp,en,colour,num)
    b.at(0,0,-.009,PI,()=>signBar(b,0,0,0,d,jp,en,colour,num))
  }))
}
/** Long wall modules use the same metre scale as platform doors. Pilasters
 * enclose shallow lit advertising pockets, fire cabinets and utility panels. */
export function lining(b:Kit,x:number,z:number,len:number,yaw=0,tone='2f90b2',salt=0,h=3.948){
  b.at(x,0,z,yaw,()=>{
    const count=Math.ceil(len/5.345),pitch=len/count
    b.box(len*.5,h*.5-.178,0,len,h+.352,.224,repeat('ada9a6','paver',len/1.325,h*.654,.168))
    b.box(len*.5,.172,.156,len,.378,.126,iron)
    b.box(len*.5,.382,.185,len,.045,.092,aluminium)
    b.box(len*.5,2.67,.13,len,.264,.073,tone)
    for(const y of [2.833,2.918,h-.475])b.box(len*.5,y,.143,len,.042,.069,rail)
    for(let j=0;j<count;j++){
      const X=pitch*(.5+j),i=j+salt
      b.box(j*pitch+.126,h*.5,.175,.261,h,.394,metal('a09b98'))
      b.box(j*pitch+.126,.289,.305,.266,.592,.155,iron)
      if(pitch<1.91)continue
      b.box(X,3.271,.408,pitch*.638,.156,.462,body)
      b.box(X,3.181,.462,pitch*.592,.048,.227,tube)
      if(i%4===1){
        for(let k=-1;k<=1;k++){
          const u=X+k*pitch*.196
          b.box(u,1.275,.168,pitch*.179,1.835,.176,metal(k===0?'af4446':'85808a'),.014)
          b.box(u,1.673,.266,pitch*.132,.432,.035,k===0?'983c41':iron)
          b.label(u,1.675,.289,pitch*.114,.149,k===0?'消火栓':'設備','fff2ca','',.44)
          b.disc(u,1.279,.298,.088,.055,k===0?lit('ff462b',1.831):body)
          for(let t=0;t<5;t++)b.box(u,.551+t*.054,.27,pitch*.138,.029,.039,body)
        }
      }else if(i%4===3){
        b.box(X,1.37,.16,pitch*.79,1.607,.179,iron,.023)
        b.box(X,1.367,.256,pitch*.754,1.522,.036,glass)
        for(let j=-1;j<=1;j++)b.box(X+j*pitch*.202,1.366,.299,.038,1.534,.054,aluminium)
        b.box(X,1.819,.287,pitch*.745,.104,.051,tone)
      }else posterBox(b,X,1.481,.182,pitch*.659,1.549,i+57)
    }
  })
}
export function platformFloor(w:World,id:StopId,l:number,r:number,holes:Flight[],tone:string){
  const b=w.kit
  tileAround(b,l,r,-2.677,2.677,holes,'b1a8a3',-1.39)
  for(const s of [-1,1]){
    const x=(l+r)*.5,len=r-l
    b.box(x,-.723,2.578*s,len,1.349,.212,repeat('91898a','concrete',len*.83,1.629))
    b.box(x,-.093,2.629*s,len,.189,.098,repeat('bcb5ac','blinds',len*2.3,.18))
    for(let k=0;k<4;k++)b.box(x,-.296-.094*k,2.714*s,len,.049,.051,k===1?aluminium:iron)
    for(let j=0;j<4;j++)b.box(x,.003,(2.019+j*.121)*s,len,.009,.063,j===1?tone:'f5e6c8')
    const n=Math.ceil(len/.324)
    const dots=tactile(b)
    for(let i=0;i<n;i++){
      const u=l+(i+.5)*len/n
      b.flat(u,.013,1.853*s,len/n+.002,.296,dots)
      if(!(i%2))b.box(u,.011,2.485*s,.319,.019,.149,paint('b75551','road'))
      if(i%7===0){
        b.box(u,-.627,2.675*s,.157,.783,.144,body)
        b.box(u,-.169,2.666*s,.372,.144,.148,body)
      }
    }
  }
  marks(w,id)
}
