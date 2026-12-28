import type {World} from '../world/world'
import type {Brick} from '../engine/sight'
import type {Kit} from '../engine/geometry'
import {half,PI} from '../engine/math'
import {lit,metal,paint,repeat} from '../engine/art'
import {routeBearings,seasidePiers,seasideZ,seasideFirst,seasideLast,seasideBed,throat,railHead,parked,buffers,carPose,trackPitch,tyreOffset} from '../city/seasideCourse'
import {reflect} from '../engine/water'
import {cutaway} from '../engine/effects'

const rail=metal('817470',.48),concrete=paint('c8b8ae','concrete',.14)
const darkSteel=metal('635e6b',.432)
const shell=metal('e9e7df',.34),blue=metal('4784bf'),glass=paint('44758a','glass',.552,-.421)
function linkCar(b:Kit,j:number){
  b.box(0,.389,0,4.014,.632,1.58,rail,.145)
  b.box(0,1.495,0,5.567,2.089,1.994,shell,.148)
  b.box(0,2.567,0,5.083,.173,1.812,metal('aeb7ba'),.074)
  b.box(-.652,2.771,0,1.861,.238,1.35,metal('8c8886'),.049)
  for(let s of [-1,1]){
    for(let m of [-1,1])b.cyl(s*tyreOffset,.339,m*.732,.351,.273,'252638',12,.351,[half,0,0])
    b.at(0,0,s*1.002,s<0?PI:0,()=>{
      b.box(0,1.09,0,5.361,.239,.024,blue)
      b.box(0,.909,0,5.36,.054,.029,'58b79c')
      for(let n of [-1,1]){
        b.box(1.746*n,1.769,.014,1.629,.952,.022,'1f3341',.037)
        b.box(1.746*n,1.773,.027,1.519,.784,.017,glass)
        b.box(n*.395,1.511,.017,.769,1.857,.034,metal('858792'))
        b.box(n*.395,1.511,.041,.731,1.816,.018,shell)
        b.box(n*.395,1.764,.055,.609,.795,.016,glass)
        b.box(n*.395,1.094,.054,.725,.234,.023,blue)
        b.box(n*2.537,.754,.046,.117,.079,.06,lit('ffffb4',.876))
      }
    })
    if(j===s)b.at(s*2.783,0,0,s*half,()=>{
      b.box(0,1.794,0,1.776,1.346,.055,'213341',.067)
      b.box(0,1.814,.038,1.604,.989,.019,glass)
      b.box(0,.993,.04,1.782,.364,.036,blue)
      b.label(0,1.024,.063,.874,.142,'SEASIDE LINE','f5eebe','',.25)
      for(let n of [-1,1])b.disc(n*.687,.796,.088,.113,.057,lit('fff8bc',2.2))
    })
  }
  // Recessed ends telescope inside the bellows at a change of grade.
  for(const s of [-1,1])if(j!==s){
    const reach=trackPitch*.5-2.738+.142
    b.box(s*(2.738+reach*.5),1.386,0,reach,1.644,1.311,'393641')
    for(let n=0;n<2;n++)b.box(s*(2.821+n*.092),1.389,0,.046,1.695,1.392,rail,.017)
  }
}
/** The train, its axles, the bearings and the two sides of the track
 * all use the same profile. Test the sloping underside and the open
 * parapet separately from the moving cars. */
export function guideway(w:World){
  const f=w.frame,sight=w.kit.sight
  function anchor(b:Kit,x:number,h:number,tilt:number,draw:()=>void){
    const [u,v]=f.local(x,seasideZ)
    b.at(u,h-f.y,v,[0,-f.angle,tilt],draw)
  }
  const columns=w.moving(b=>{
    for(const {x,z,h,width,depth,signed,street,station,transfer} of seasidePiers){
      const foot=transfer?5.037:-1.571,neck=h-.34,dz=z-seasideZ
      b.section('Seaside Line pier '+x,()=>anchor(b,x,0,0,()=>{
        b.box(0,(foot+neck)/2,dz,width,neck-foot,depth,repeat('c8b6a1','concrete',1.69,(neck-foot)*.602),.074)
        if(signed){
          b.shape(0,h,0,[[-1.638,-.117],[dz+.628,-.117],[dz+.628,-1.145],
            [dz-.513,-3.087],[dz-1.059,-2.514],[-.945,-1.051],[-1.638,-.792]],1.322,concrete,.034,[0,-half,0])
          b.box(0,h-.177,dz+.19,1.445,.317,1.05,concrete,.022)
          b.at(0,0,dz+depth*.5,0,()=>{
            b.box(0,1.274,.026,.98,1.178,.065,metal('615853'))
            b.label(0,1.444,.064,.918,.759,'八 景','ebdcc7','3d7f91',.229)
            b.label(0,.895,.065,.918,.278,'SETO  16','efb46e','694d53',.118)
            b.box(0,2.334,.065,.686,.127,.331,rail)
            b.box(0,2.267,.092,.551,.026,.217,lit('ffe6af',.734))
            b.box(-.434,4.445,.028,.047,4.346,.064,rail)
            b.box(-.434,6.634,.041,.178,.218,.116,rail,.017)
            b.box(-.285,2.345,.029,.314,.056,.064,rail)
          })
        }else if(street){
          b.shape(0,h,0,[[-1.631,-.12],[dz+.512,-.12],[dz+.512,-1.416],
            [dz-.349,-1.944],[-1.631,-.603]],1.286,concrete,.033,[0,-half,0])
        }else if(station){
          b.box(0,h-.504,1.125,1.134,.813,8.231,darkSteel)
          b.shape(0,h,0,[[-2.846,-.563],[5.112,-.563],[5.112,-.839],[.443,-1.923],
            [-.444,-1.923],[-2.846,-.839]],.833,concrete,.011,[0,-half,0])
        }else{
          b.shape(0,h-.739,0,[[-.759,-1.114],[-1.53,.452],[-1.53,.639],[1.53,.639],[1.534,.451],[.749,-1.114]],1.776,concrete,.037,[0,half,0])
        }
        b.box(0,h-.233,0,1.889,.247,3.527,concrete)
        for(let y=transfer?foot+.133:.52;y<h-1.87;y+=1.553)b.box(0,y,dz,width+.043,.052,depth+.036,'a59583')
      }),{minOpacity:.28})
      if(transfer)continue
      anchor(b,x,0,0,()=>{
        b.box(0,-.835,dz,2.247,.924,2.17,paint('827568','concrete'))
        if(signed)b.box(0,.108,dz,1.626,.277,1.798,concrete,.023)
      })
    }
  })
  reflect(columns)
  const spans=(b:Kit,first:number,last:number)=>{
    for(let j=first;j<=last;j++){
      const [a,g]=routeBearings[j-1],[c,h]=routeBearings[j]
      const length=Math.hypot(c-a,h-g),pitch=Math.atan2(h-g,c-a)
      b.section('Seaside Line deck '+j,()=>anchor(b,(a+c)/2,(g+h)/2,pitch,()=>{
        b.box(0,.182,0,length,.533,3.487,repeat('a59a94','concrete',length*.39,3))
        for(const s of [-1,1]){
          b.box(0,-.128,s*.845,length,.353,.293,rail)
          b.box(0,railHead-.069,s*.741,length,.138,.247,'3e3745')
          if(s>0&&c<=throat)continue // level boarding edge
          b.box(0,.653,s*1.693,length,.548,.285,repeat('c1b3a5','concrete',length*.44,.514))
          const n=Math.ceil(length/2.095)
          for(let i=0;i<n;i++)b.box((i/n-.5)*length,1.169,s*1.694,.071,.698,.062,rail)
          b.box(0,1.503,s*1.693,length,.057,.052,rail)
        }
        if(j>1)b.box(-length*.5,.166,0,.099,.602,3.481,'756368')
      }),{overhead:true,minOpacity:.24,releasePadding:.083})
    }
  }
  w.moving(b=>spans(b,2,routeBearings.length-1))
  // The head of the line hangs over the Keikyu tracks, right in front of
  // the lens above the platform there.
  const head=w.moving(b=>{
    spans(b,1,1)
    // The bumper at the head of the siding faces out towards the bay.
    anchor(b,seasideFirst,seasideBed,0,()=>{
      b.box(0,.881,0,.343,1.125,3.382,'5f5356')
      for(let i=-2;i<=2;i++)b.box(.183,1.058,.61*i,.05,.462,.303,'f4b74e')
    })
  })
  cutaway(w,head,()=>(w.observer==='kk50'||w.observer==='train')&&Math.sin(w.streetYaw+f.angle)>.5?0:1)
  const consist=[-1,0,1].map(i=>{
    const box:Brick=[0,0,5.612,2.083,0,0,-f.angle]
    const id=sight.register({label:'Seaside Line carriage '+i,boxes:[box],minOpacity:.26,padding:.088,hold:.065})
    const car=w.moving(b=>sight.part(id,'shell',()=>linkCar(b,i)))
    reflect(car)
    return {car,box,offset:i*trackPitch}
  })
  function place(center:number){
    for(const {car,offset,box} of consist){
      const x=center+offset,{y,tilt}=carPose(x),[u,v]=f.local(x,seasideZ)
      car.position.set(u,y-f.y,v)
      car.rotation.set(0,-f.angle,tilt,'YXZ')
      box[0]=u;box[1]=v
      const rise=Math.abs(Math.sin(tilt))*2.81
      box[4]=y-f.y+.087-rise;box[5]=y-f.y+2.902+rise
    }
  }
  place(parked)
  w.frames.push((dt,t)=>{
    const end=seasideLast-buffers
    const ramp=4.12,cruise=10.455,duration=(end-parked)/cruise+ramp
    const halfCycle=duration+19.721,leg=(t+7.712)%(halfCycle*2)
    const local=Math.min(leg%halfCycle,duration)
    const d=local<ramp?local*local/(2*ramp):local<=duration-ramp
      ?local-ramp*.5
      :duration-ramp-(duration-local)**2/(2*ramp)
    place(leg<halfCycle?parked+d*cruise:end-d*cruise)
  })
}
