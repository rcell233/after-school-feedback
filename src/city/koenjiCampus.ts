import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {cutaway} from '../engine/effects'
import {metal,paint,repeat,lit} from '../engine/art'
import {middle,type Rect} from './blueprint.ts'
import {besideSchool} from './koenjiSurvey.ts'

/** The public street continues on all four sides of the school. These
 * closed exterior volumes share the exact seats of the locker hall, gym,
 * covered walk, festival court and rear wing. The school rooms supply the
 * close details through the two real openings. */
const gym:Rect=[-92.668,-72.38,57.414,77.958]
const gate:Rect=[-63.021,-49.622,56.789,65.643]
const south:Rect=[-69.831,-58.45,81.401,106.147]
const classroom:Rect=[-58.489,-46.941,78.873,89.611]
const link:Rect=[-73.269,-56.873,71.937,76.142]
const roof=metal('657581',.34),trim=metal('c4c1b8'),sill=metal('797d85')
function classroomBlock(b:Kit,plot:Rect,h:number,count:number,seed:number){
  const [x,z]=middle(plot),W=plot[1]-plot[0],D=plot[3]-plot[2]
  const hall=plot===gym,front=plot===gate
  b.at(x,-.332,z,0,()=>{
    const plaster=repeat(hall?'c9bdb1':'e3d9c9','stucco',W*.414,h*.43)
    const brick=repeat(hall?'966963':'a6554d','brick',W*.586,2.77)
    if(front){
      // The east face of the ground floor is the arch in shuka. Leave
      // the entire lobby hollow, including the plinth under the sliders.
      // A solid proxy here intersected the inner leaf and filled the glass.
      b.base(0,4.018,0,W,h-4.101,D,plaster)
      const skin=(y:number,height:number,extra:number,material:typeof brick|string)=>{
        const t=.16
        for(const s of [-1,1])b.box(0,y,s*(D*.5+extra-t*.5),W,height,t,material)
        b.box(-W*.5-extra+t*.5,y,0,t,height,D+2*extra,material)
      }
      skin(1.989,4.041,.031,brick)
      skin(.182,.416,.081,'967f79')
    }else{
      b.base(0,-.31,0,W,h+.227,D,plaster)
      b.box(0,1.989,0,W+.063,4.041,D+.061,brick)
      b.box(0,.182,0,W+.172,.416,D+.162,'967f79')
    }
    b.box(0,4.018,0,W+.197,.196,D+.197,'cdc4b3')
    for(let f=0;f<4;f++){
      if(front&&f===1)continue
      const width=f%2?D:W,depth=f%2?W:D
      const n=hall?(f%2?5:6):Math.max(2,Math.round(width/3.137)),span=(width-.782)/n
      b.at(0,0,0,f*Math.PI/2,()=>b.at(0,0,depth/2,0,()=>{
        for(let j=0;j<count;j++){
          const y=hall?h*.667:j===0?2.11:6.167+(j-1)*3.364
          for(let k=0;k<n;k++){
            const u=span*(k-(n-1)/2),r=span*.829,H=hall?2.469:1.711
            b.box(u,y,.066,r+.137,H+.136,.132,sill)
            b.face(u,y,.139,r,H,paint(hall?'9fc4cb':(k+j+seed)%3?'7f93a6':'8b9fae','glass',.337,hall?-.12:-.31))
            // Curtains drawn to the sides of a classroom, some of them half shut.
            if(!hall)for(const s of [-1,1]){
              const drawn=r*((k*5+j*3+seed+s)%4===0?.31:.147)
              b.face(u+s*(r-drawn)*.5,y,.144,drawn,H-.05,repeat('ede3cc','cloth',drawn*3.1,1.7,.1,.05))
            }
            b.box(u,y+.304,.155,r,.068,.073,trim)
            b.box(u,y,.159,.063,H,.069,trim)
            b.box(u,y-H/2-.069,.142,r+.237,.084,.266,'eee4d2')
            if(!j&&k>0)b.box(u-span*.5,h*.492,.108,.178,h-.076,.225,'c9ac97')
          }
        }
        b.rod([width*.5-.266,0,.177],[width*.5-.266,h-.103,.177],.082,sill,7)
        for(let k=0;k<4;k++)b.box(width*.5-.266,1.088+1.92*k,.182,.228,.071,.216,'b9ab96')
        if(hall&&f%2===1){
          b.box(0,1.574,.098,3.57,3.124,.157,repeat('87837a','blinds',2.571,2))
          b.box(0,3.325,.514,4.016,.156,1.131,roof)
          b.box(0,3.184,.651,.923,.068,.171,lit('ffe8b0',.841))
        }
      }))
    }
    if(hall){
      const beam=Math.hypot(W/2+.47,1.839),pitch=Math.atan2(1.839,W/2+.47)
      for(const side of [-1,1]){
        b.box(side*(W/2+.47)*.5,h+.817,0,beam,.198,D+.866,repeat('6b7f86','siding',4.251,D*.32),0,[0,0,-side*pitch])
        const n=Math.ceil(beam/.552)
        for(let j=0;j<n;j++)b.box(side*(W/2+.47)*(j+.5)/n,h+1.864-1.839*(j+.5)/n,0,.071,.054,D+.884,roof)
      }
      // Close both gable ends, including the one facing the rear lane.
      for(let i=0;i<32;i++)b.box(0,h+.056*i-.072,0,W*(32-i)/32,.065,D,'b5afab')
      b.box(0,h+1.81,0,.341,.154,D+.991,'9bb4b9')
    }else{
      b.box(0,h-.064,0,W+.594,.262,D+.613,trim)
      b.box(0,h+.079,0,W,.082,D,repeat('8c8e96','concrete',W*.394,D*.463))
      for(const s of [-1,1]){
        b.box(0,h+.207,s*D*.496,W+.135,.312,.183,'b5b3b1')
        b.box(s*W*.496,h+.207,0,.164,.312,D+.171,'b5b3b1')
      }
      b.box(.24*W,h+.874,.074*D,3.127,1.612,2.37,repeat('c4bcac','paver',1.67,1.17))
      b.box(.24*W,h+1.714,.074*D,3.43,.101,2.578,roof)
      for(let i=0;i<3;i++){
        b.box(-W*.277,h+.427,-D*.316+i*1.375,1.864,.691,1.187,trim,.03)
        b.cyl(-W*.277,h+.796,-D*.316+i*1.375,.383,.069,'585663',10)
      }
    }
  })
}
function grounds(b:Kit){
  // Exterior planted strips and a clay sports ground. The latter belongs
  // to the school and is viewed through the fence on the long western road.
  b.flat(-71.99,-.358,60.916,45.361,9.51,repeat('bfad96','pavement',19,5))
  b.flat(-66.278,-.357,87.631,56.434,43.902,repeat('bcb7ab','concrete',26,19))
  b.flat(-82.14,-.342,93.226,22.632,29.65,repeat('cba87c','sand',11,14))
  for(const s of [-1,1]){
    b.flat(-82.11+s*8.221,-.327,93.23,.128,22.623,'f0dfb9')
    b.flat(-82.11,-.326,93.23+s*11.24,16.624,.119,'f0dfb9')
    const z=93.23+s*11.211
    for(const t of [-1,1]){
      b.cyl(-82.11+t*2.238,.576,z,.047,1.861,'dddace',7)
      b.rod([-82.11+t*2.238,1.507,z],[-82.11+t*2.238,-.293,z+s*1.133],.041,trim,7)
      b.box(-82.11+t*2.238,-.247,z+s*.589,.087,.089,1.24,'deddd1')
    }
    b.box(-82.11,1.524,z,4.567,.088,.091,'f3eddd')
    for(let j=-8;j<=8;j++)b.rod([-82.11+j*.253,1.461,z],[-82.11+j*.253,-.293,z+s*1.124],.011,'b1b6ad',4)
  }
  b.flat(-82.11,-.325,93.226,16.624,.088,'f4e6c4')
  b.flat(-48.515,-.341,71.142,17.648,10.982,repeat('b88b74','paver',9,5))
}
function passage(b:Kit){
  // The distant arcade is open end to end, just like the real gallery.
  b.box(middle(link)[0],3.083,middle(link)[1],16.874,.201,4.711,repeat('698887','siding',9,3))
  for(let i=0;i<6;i++){
    const x=-71.427+i*2.658
    for(const side of [-1,1])b.box(x,1.496,74.013+1.963*side,.113,3.714,.104,trim)
  }
}
export function campusExterior(w:World){
  const b=w.kit
  grounds(b)
  // The neighbouring room supplies its own trusses, wall and roof.
  const arcade=w.moving(passage)
  cutaway(w,arcade,()=>w.onStreet&&w.observer!=='shuka'?1:0)
  const bodies:[Rect,number,number][]=[[gym,8.219,1],[gate,14.715,4],[south,8.397,2],[classroom,8.397,2]]
  for(const [i,[r,h,n]]of bodies.entries()){
    const g=w.moving(kit=>kit.section('Campus exterior '+i,()=>classroomBlock(kit,r,h,n,i+1),.577))
    cutaway(w,g,()=>{
      if(!w.onStreet)return 0
      const {x,z}=w.player
      if(r===gate&&besideSchool(x,z,w.streetYaw))return 0
      return 1
    })
  }
}
