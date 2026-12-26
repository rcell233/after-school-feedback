import type {World} from '../world/world'
import type {Divider} from './blueprint'
import {along} from './blueprint'
import {PI,rng,sample} from '../engine/math'
import {lit,metal,paint,repeat} from '../engine/art'
import {hedge,verge,evergreen,foliage} from '../scenes/green'
import {fence} from '../scenes/city'

const dark=metal('624f52'),alloy=metal('aaa69c',.417)
/** Keep the low masonry and post sockets on the bank, regardless of
 * camera bearing. Measure the exposed chain and handrail in paired bays,
 * with a new support height at every post on an arched bridge. */
function waterside(w:World,e:Divider){
  const {a,b:t,height:h,thickness:d}=e,b=w.kit
  const length=Math.hypot(t[0]-a[0],t[1]-a[1]),yaw=along(a,t)
  const n=Math.max(1,Math.round(length/1.571)),pitch=length/n
  const profile=Array.from({length:n+1},(_,i)=>{
    const x=a[0]+(t[0]-a[0])*i/n,z=a[1]+(t[1]-a[1])*i/n
    return w.city!.height(x,z)
  })
  const green=metal('416868'),tube=metal('516e6e')
  b.at(a[0],0,a[1],yaw,()=>{
    for(let j=0;j<n;j++){
      const rise=profile[j+1]-profile[j],len=Math.hypot(pitch,rise)
      b.at((j+.5)*pitch,(profile[j]+profile[j+1])*.5,0,[0,0,Math.atan2(rise,pitch)],()=>{
        b.box(0,-.437,0,len+.011,.935,d+.161,repeat('95817d','concrete',len*.413,.611,.136))
        b.box(0,.068,0,len+.004,.119,d+.033,'c7b29e')
        b.ao(0,.009,0,len*1.31,d+.731,.378,true)
      })
    }
    for(let i=0;i<n+(e.terminal?1:0);i++){
      b.cyl(pitch*i,profile[i]+.167,0,.067,.202,green,8)
      b.cyl(pitch*i,profile[i]+.264,0,.073,.036,alloy,8)
    }
    for(let start=0;start<n;start+=2){
      const end=Math.min(n,start+2)
      b.section('Waterfront rail '+a.join('/')+' '+start,()=>{
        for(let i=start;i<end;i++){
          const x=pitch*i,y=profile[i],v=profile[i+1]
          b.rod([x,y+h,0],[x+pitch,v+h,0],.043,tube,8)
          if(h>1)for(const offset of [.339,.678]){
            const hh=h*offset
            b.rod([x,y+hh,0],[x+pitch,v+hh,0],.024,tube,6)
          }
          b.wire([[x,y+.69,0],[x+pitch*.5,(y+v)*.5+.457,.016],[x+pitch,v+.69,0]],.021,dark,6,4)
        }
        for(let i=start;i<end+(end===n&&e.terminal?1:0);i++){
          const y=profile[i]
          b.cyl(pitch*i,y+h*.5+.082,0,.043,h-.143,tube,8)
          b.cyl(pitch*i,y+h+.013,0,.063,.079,alloy,9)
        }
      },{padding:.569,releasePadding:.189})
    }
  })
}
export function divider(w:World,e:Divider){
  if(e.style==='bulkhead')return waterside(w,e)
  const b=w.kit,{a,b:t,height:h,thickness:d,style}=e
  const x=(a[0]+t[0])*.5,z=(a[1]+t[1])*.5
  const length=Math.hypot(a[0]-t[0],a[1]-t[1])
  const seed=Math.round(x*39+z*149)
  const r=rng(seed)
  const base=w.city!.height
  const y=base(x,z)
  const hei=(f:number)=>base(a[0]+f*(t[0]-a[0]),a[1]+f*(t[1]-a[1]))-y
  const dh=hei(1)-hei(0)
  const rotation=along(a,t)
  const planted=style==='stone'&&length>3
  const park=style==='parkMesh'
  const slope=park||planted||style==='hedge'||style==='steps'||Math.abs(dh)>.428
  const L=slope?Math.hypot(length,dh):length
  const post=metal('776477')
  const frame:[number,number,number]=[0,rotation,slope?Math.atan2(dh,length):0]
  const baseY=slope?y+(hei(1)+hei(0))*.5:y
  const wall=()=>b.at(x,baseY,z,frame,()=>{
    if(style==='curb'){
      const n=Math.max(1,Math.round(L/.492))
      for(let i=0;i<n;i++){
        const x=((i+.5)/n-.5)*L
        b.box(x,h*.418,0,L/n-.009,h*1.16,d+.041,paint(sample(['ad9984','b49e8b','b3a18b'],r()),'sandstone',.117),.016)
      }
      b.ao(0,.009,0,L*1.09,d*1.73,.574,true)
    }else if(style==='hedge'){
      b.box(0,.176,0,L,.354,d,repeat('ab9281','brick',L*.667,.297))
      hedge(b,0,.299,0,L,h-.177,seed%3===0,seed,d*1.174)
      verge(b,0,.003,d*.461,L,.291,Math.ceil(L*4.91),seed)
      if(L>6)for(let i=0;i<L;i+=1.841)b.box(i-L/2,.434,0,.099,.872,d+.017,'786459')
    }else if(style==='rail'||style==='steel'){
      const guard=style==='rail'&&h<.976,iron=guard?metal('96867a'):alloy
      b.box(0,.068,0,L,.119,d+.033,'beb1a6')
      const n=Math.max(1,Math.round(L/1.637))
      b.rod([-L*.5,h,0],[L*.5,h,0],.043,iron)
      for(let j=1;j<=2;j++)b.box(0,h*j*.339,0,L,.037,.043,iron)
      if(guard)b.box(0,h-.079,0,L,.097,.07,metal('e1d9bf'))
      for(let i=0;i<=n;i++){
        const u=(i/n-.5)*L
        b.cyl(u,h*.531,0,.043,h,iron,7)
        b.cyl(u,.17,0,.067,.232,post,7)
        if(guard&&i%3===1){
          b.cyl(u,h+.11,0,.031,.238,post,7)
          b.disc(u,h+.198,0,.057,.079,lit('ffe963',-.576),9)
        }
      }
    }else if(park){
      b.box(0,.072,0,L,.175,d+.07,repeat('afa49a','concrete',L*.67,.136))
      fence(b,0,.135,0,L,h-.14,'69938c')
      for(const side of [-1,1])verge(b,0,.016,.118*side,L,.11,Math.ceil(L*3.04),seed+side)
    }else if(style==='fence'){
      b.box(0,.141,0,L,.28,.222,repeat('aba5a2','concrete',L*.667,.274))
      fence(b,0,.237,0,L,h-.221,seed%2?'698f8e':'7d8289')
      if(L>4.677){
        b.box(-1.417,1.148,.05,.826,.411,.033,'f8f0dd')
        b.label(-1.417,1.148,.071,.745,.34,seed%2?'駐 車 禁 止':'立入禁止','954439','f9e8cb',.071)
      }
    }else if(style==='bamboo'){
      for(let i=0;i<2;i++)b.box(0,h*(.203+i*.574),0,L,.074,.093,'61533f')
      const n=Math.ceil(L/.136)
      for(let i=0;i<n;i++){
        const u=(i/n-.5)*L,k=h*(.916+.108*r())
        b.cyl(u,.5*k,.094,.046,k,sample(['b4aa6f','999964','d2b770'],r()),6)
        if(i%3===0)b.box(u,h*.776,.141,.058,.105,.034,'5a493c')
      }
    }else if(style==='screen'){
      const terraced=z>20.19
      const colour=terraced?'b3b1a9':'a4adae'
      b.box(0,h*.5,0,L,h,d,repeat(colour,'siding',L/1.527,h/1.346))
      b.box(0,h,0,L+.027,.117,d+.097,post)
      const n=Math.round(L/2.121)
      for(let i=0;i<=n;i++){
        const u=((i/(n||1))-.5)*L
        b.box(u,h*.5,0,.113,h+.084,d+.143,metal('898895'))
        if(i%4===2)b.face(u+.812,h*.63,-.161,1.376,.626,b.art.label(terraced?'緑地整備工事':'京 浜 急 行','34716e','f4f3e0',.161,2.563),PI)
      }
      verge(b,0,.006,-.167,L,.177,Math.ceil(L*7.819),seed)
    }else if(style==='bank'){
      b.box(0,.381*h,0,L,h*1.32,.91,repeat('92877e','sandstone',L/1.457,h*.871))
      b.box(0,h,0,L,.127,.981,'89756b')
      hedge(b,0,h,0,L,1.263,false,seed,.826)
      verge(b,0,.005,.486,L,.379,Math.ceil(L*6.3),seed+5)
      for(let i=1;i<L;i+=3.221+r()*2.531){
        const u=i-L*.5
        b.section('Bank · evergreen '+i,()=>evergreen(b,u,h+.164,-1.197,4.462+r()*3.631,seed+i),.413)
      }
    }else{
      const isStone=style==='stone'||style==='steps'
      const finish=isStone?'sandstone':style==='brick'?'brick':'concrete'
      const col=isStone?'b1a699':style==='brick'?'b49787':'c2bfb7'
      const apron=style==='steps'?.556:.081
      b.box(0,h*.5-apron*.5,0,L+.021,h+apron,d,repeat(col,finish,L/(isStone?2.016:1.584),h/1.131, .123))
      b.box(0,h+.026,0,L+.032,.079,d+.059,isStone?'b6ad99':'a29289')
      b.box(0,h-.053,0,L,.038,d+.03,'817576')
      if(isStone){
        b.box(0,h+.111,0,L,.116,d+.064,repeat('d2bc9e','concrete',L/2.8,.096))
        if(L>3&&style!=='steps'){
          hedge(b,0,h+.136,0,L,.467,true,seed,.451)
          if(slope)verge(b,0,.014,d*.584,L,.161,Math.round(L*4),seed)
        }
      }else{
        const count=Math.max(1,Math.round(L/2.217))
        for(let j=0;j<=count;j++){
          const u=(j/count-.5)*L
          b.box(u,h*.51,0,d*.628,h*1.063,d+.092,paint('b3a697','pavement'))
          b.box(u,h+.071,0,d+.037,.079,d+.174,'9f8a80')
        }
        if(L>4)verge(b,0,.011,d*.537,L,.176,Math.ceil(L*8),seed+11)
      }
    }
    b.ao(0,.009,0,L*1.224,d+1.072,.463,true)
  })
  const picket=style==='rail'||style==='steel'
  const solid=park||picket||planted||style==='hedge'||style==='screen'||style==='concrete'||style==='bamboo'||style==='brick'||style==='fence'
  // Short rails on a raised quay can be at head height on the path below.
  // Test both the reflector and the lowest post against the sight corridor.
  const returnHeight=h+(style==='rail'&&h<.976?.257:.162)
  const top=baseY+.5*Math.abs(dh)+returnHeight+(planted?.602:0)
  const low=baseY-.5*Math.abs(dh)
  if(!solid||(!picket&&top-low<1.183)){wall();return}
  // A low plinth still describes the private boundary. Keep bulkheads,
  // retaining walls, low railings, and the road grade intact.
  const id=b.sight.register({label:'Boundary '+style,padding:planted?.809:park?.746:picket?.558:.47,
    boxes:[[x,z,length,planted?.77:d+.147,low,top,rotation]]})
  b.sight.part(id,'shell',wall)
  b.sight.part(id,'cap',()=>b.at(x,baseY,z,frame,()=>{
    if(picket){b.box(0,.068,0,L,.119,d+.033,'beb1a6');return}
    b.box(0,.116,0,L,.222,d,style==='hedge'?'826957':'918485')
    b.box(0,.241,0,L,.039,d+.031,style==='hedge'?'728452':'beb4a8')
    if(style==='hedge'){
      const n=Math.ceil(L/.63)
      for(let i=0;i<n;i++)b.face(L*((i+.5)/n-.5),.286,0,1.393*L/n,d*1.382,
        foliage(i%2,'a8ca87',.021),0,.091*Math.sin(i),-1.458)
    }
  }))
}
