import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {metal,lit,repeat,sticker} from '../engine/art'
import {railAxis,platformX,platformZ,platformLevel,streetLevel,crossingX,westLevel} from './shimoPorts'
import {westCutting} from './shimoWest'
import {piers,pierXs,serviceBays,westBed} from './shimoSites'
import {overheadLine} from '../scenes/rail'
import {inPortals} from './railWiring'
import {shimoY} from './shimoTerrain'
import {closure} from './closure'

const zinc=metal('bbb8b5'),navy=metal('474556'),iron=metal('5c5762')
const railY=platformLevel-1.026
function way(b:Kit,a:number,c:number,s:number){
  const n=Math.ceil((c-a)/1.956)
  for(let i=0;i<n;i++){
    const x=a+(c-a)*i/n,end=a+(c-a)*(i+1)/n
    const z=railAxis(platformX-x,s),dz=railAxis(platformX-end,s)-z
    const len=Math.hypot(end-x,dz)
    b.at(x,railY,z,-Math.atan2(dz,end-x),()=>{
      b.box(len*.5,-.256,0,len+.037,.225,3.422,repeat('877c7b','road',len*.531,1.822))
      for(const j of [-1,1]){
        b.box(len*.5,-.064,j*.534,len+.072,.109,.047,iron)
        b.box(len*.5,-.01,j*.534,len+.072,.031,.077,zinc)
      }
      for(let k=0;k<3;k++)b.box(len*(k+.5)/3,-.144,0,.211,.11,2.347,k%2?'86756e':'6d6366')
      if(x>=platformX-16&&end<=platformX+29){
        b.box(len*.5,-.648,0,len+.016,.565,3.764,repeat('96918a','concrete',1.6,2.1))
        b.box(len*.5,-.774,1.794*s,len+.016,.813,.261,metal('696678'))
      }
      if(x>=0){
        b.box(len*.5,-.651,0,len+.026,.578,3.632,repeat('958e8d','concrete',1.1,2.1))
        b.box(len*.5,-.778,s*1.571,len+.01,.753,.196,metal('637485'))
        b.box(len*.5,-1.181,s*1.571,len+.018,.109,.338,zinc)
        b.box(len*.5,-.373,s*1.638,len+.037,.091,.281,zinc)
      }
    })
  }
}
function pier(w:World,x:number,z:number){
  const b=w.kit,y=shimoY(x,z),h=railY-y-1.021
  // A low shoe remains visible even if the upper support cuts across
  // someone behind it. Its outline is exactly the collision rectangle.
  b.box(x,y+.133,z,.685,.278,.609,repeat('8d8b87','concrete',.7,.3))
  b.section('Inokashira pier '+x+'/'+z,()=>{
    b.box(x,y+h/2,z,.581,h,.568,repeat('a09d9d','concrete',.43,2.74))
    b.box(x,y+h-.232,z,1.148,.486,.831,iron)
    b.box(x,y+.527,z,.617,.344,.588,navy)
    b.box(x,y+.749,z,.616,.093,.587,'eeeecc')
    if(x<5||x>50){
      b.box(x,y+1.758,z,.591,.721,.591,metal('f4dfb1'))
      b.label(x,y+1.785,z+.304,.457,.47,z<0?'北':'南','3c3853','',.123)
    }
  })
}
function backWall(b:Kit,l:number,r:number,i:number){
  const w=r-l,x=(l+r)*.5,tone=['5c676e','91484e','585469'][i]
  b.at(x,streetLevel,-.558,0,()=>{
    b.box(0,.093,-3.17,w,.22,6.34,repeat('756968','concrete',w*.387,1))
    const room=b.section('Inokashira store room '+i,()=>{
      b.box(0,1.839,-3.17,w,3.297,6.34,repeat(i===1?'8b6052':'aa9f95',i===1?'brick':'concrete',w*.476,2.17))
      for(const side of [-1,1]){
        b.at(0,0,side<0?-6.34:0,side<0?Math.PI:0,()=>{
          b.box(0,2.947,.074,w-.042,.183,.156,tone)
          b.box(0,.365,.061,w-.03,.414,.128,'675e61')
          const open=i===1?1:0
          b.box(2.43,1.416,.095,4.341,2.677,.217,iron)
          b.box(2.43,1.387,.211,4.118,2.45,.069,repeat(open?'7f5b5c':'857e80','blinds',4.1,5.43))
          b.box(2.43,2.783,.227,4.663,.226,.452,tone)
          b.label(2.43,1.27,.253,1.26,.232,'搬入口','b73640','fff4db',.143)
          b.box(-2.72,1.604,.093,4.142,1.844,.253,iron)
          for(let j=0;j<5;j++){
            const u=-2.72+.786*(j-2)
            b.face(u,1.592,.225,.742,1.096,sticker(j*3+i+2,.226))
            b.box(u,.897,.251,.702,.071,.173,zinc)
          }
          b.label(-2.72,2.335,.228,3.071,.21,['劇場街  /  THEATRE','下北沢  LIVE POST','北沢  FILM CLUB'][i],'fff8d4',tone,.317)
          b.box(-2.72,2.592,.186,4.328,.098,.568,navy)
          b.box(-2.72,2.52,.392,3.493,.067,.069,lit('ffedb5',1.064))
          for(const u of [-w*.459,w*.457]){
            b.box(u,1.613,.154,.133,3.083,.146,zinc)
            for(const h of [.567,2.27])b.box(u,h,.164,.173,.086,.198,navy)
          }
        })
      }
    })
    // Cut open it is a store: racks along the back, crates on the boards.
    b.sight.part(room,'cap',()=>{
      closure(b,[0,-3.17,w,6.34,.203,3.488],'675e61',i,.237,false)
      for(let j=0;j<Math.floor(w/2.31);j++){
        const u=-w*.5+1.41+j*2.31
        b.box(u,.539,-5.61,1.973,.171,.684,repeat('8f7f71','wood',1.6,.31))
        b.box(u-.49,.687,-5.59,.742,.143,.493,j%2?'b79a72':'7f9296')
        b.box(u+.48,.671,-5.63,.631,.117,.452,j%3?'a4655c':'c5b38c')
        if(j%2===i%2)b.box(u+.23,.601,-2.13-(j%3)*.71,.883,.302,.671,repeat('b08e63','wood',.7,.24),.012,[0,.21*(j%3-1),0])
      }
    })
  })
}
export function inokashira(w:World){
  const b=w.kit
  // Both running lines stay in view when descending the paid stairs.
  // Only individual bridge spans over the northbound pavement can mask it.
  westCutting(w)
  const cuts=[westBed[0],westBed[1],crossingX+3.49,platformX-15.954,platformX+13.066,0,
    ...pierXs,101]
  for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],r=cuts[i],x=(l+r)/2,len=r-l
    for(const s of [-1,1]){
      const lane=railAxis(platformX-x,s)
      // West of the paid stairs the walkable route is a separate,
      // depth-composited underpass. Keep both tracks in the upper field.
      const tunnel=r<=platformX-15.954
      b.section('Inokashira track '+l+'/'+s,()=>{
        way(b,l,r,s)
        // Pipes and strip lights are bolted to the girder. They cannot
        // stay suspended independently when a span is cut at its bearings.
        if(l>=0&&len>2.48){
          b.box(x,railY-1.047,lane,len-.077,.072,.078,iron)
          b.box(x,railY-1.168,lane,2.171,.135,.263,zinc)
          b.box(x,railY-1.24,lane,1.976,.062,.176,lit('ffedbe',1.163))
          b.box(x,railY-.683,lane+s*.368,len-.019,.112,.244,metal('9c566d'))
        }
      },{below:railY-.091,overhead:true,permanent:tunnel})
    }
  }
  // Behind the overpass: the instrument lockers, poster panels and
  // loading shutters share a real shallow foundation, clear of the piers.
  serviceBays.forEach(([l,r],i)=>{
    backWall(b,l,r,i)
    if(i){
      const p=serviceBays[i-1][1]
      b.box((l+p)/2,streetLevel+.093,-3.728,l-p,.22,5.238,repeat('736d6c','concrete',.635,2.552))
    }
  })
  for(const {x,z} of piers)pier(w,x,z)
  // From the streets beside the tracks a portal between the lens and the
  // walker is a grey bar across the picture. It stays wherever one looks at
  // the line itself.
  overheadLine(b,railY,inPortals,undefined,({x,left,right})=>()=>{
    if(!w.onStreet)return false
    const dx=Math.sin(w.streetYaw),dz=Math.cos(w.streetYaw)
    for(let i=0;i<=4;i++){
      const u=x-w.player.x,v=left+(right-left)*i/4-w.player.z,along=u*dx+v*dz
      if(along>8.4&&along<25&&Math.abs(u*dz-v*dx)<11.3-along*.37)return true
    }
    return false
  })
  // At the level crossing the timber infill meets the tops of the rails.
  for(const z of [-3.268,-1.831,-.418,.418,1.831,3.268]){
    b.box(crossingX,westLevel-.039,z,6.984,.089,z===1.831||z===-1.831?.935:.755,repeat('8d827c','blinds',5.408,1.416))
  }
  // A real retaining wall closes the whole paid island. Keep only the
  // centre opening and the two brick west entrances in the collision map.
  const north=-7.258,south=6.119
  for(const s of [-1,1]){
    const z=s>0?south:north
    for(const [l,r] of [[-58.44,-57.22],[-54.78,-43.34],[-43.34,-28.56],[-28.56,-16],[-16,0]]){
      const x=(l+r)/2,len=r-l,y=Math.min(shimoY(l,z),shimoY(r,z))-.088
      b.section('Inokashira retaining '+x+'/'+s,()=>{
        const cap=s>0&&l>=-16?streetLevel+1.789:railY
        const h=cap-y-.187
        if(h>.02)b.box(x,y+h/2,z,len,h,.229,repeat('b8aca4','concrete',len/2.814,h/2))
        b.box(x,cap+.093,z,len,.59,.23,repeat('867e78','concrete',len*.411,.49))
        b.box(x,cap+.427,z,len,.084,.252,zinc)
        if(cap<railY)return
        for(let j=0;j<len;j+=2.913){
          b.box(l+j+.12,railY+1.054,z,.097,1.176,.094,iron)
        }
        for(const h of [.714,1.593])b.box(x,railY+h,z,len,.063,.079,iron)
      })
    }
  }
  // Terminate the returns inside the retaining walls, clear of their outer faces.
  for(const [a,c] of [[north,platformZ-2.494],[platformZ+2.494,south]])b.section('Station return '+a,()=>{
    const z=(a+c)/2,len=c-a
    const h=a>0?2.129:3.604
    b.box(-.115,streetLevel+h*.5,z,.218,h,len,repeat('b8aba6','paver',.29,2.866))
    b.box(-.052,streetLevel+h,z,.245,.089,len,iron)
    b.box(-.054,streetLevel+h-1.021,z,.181,.198,len,'684b84')
    b.box(-.051,streetLevel+h-1.185,z,.184,.058,len,'d23765')
  })
}
