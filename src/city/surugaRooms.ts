import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {half,PI,rng} from '../engine/math'
import {ahead} from '../engine/packet'
import {guitar} from '../scenes/instruments'
import {cup,plant} from '../scenes/diningCraft'
import {books} from '../scenes/dressing'
import {iron,cream,cypress,ink,dark,tin,type Colours} from './housingStyle'
import type {Volume} from './mass'
import {cabinet,welcome} from './interiorJoinery'
import {stockWall} from './interiorArt'
import {streetGrade} from './housingGrade'
import {recordArt} from './shimoCraft'
import {cafe as coffeeBar,secondHand,desk,till,discs} from './interiorStock'

const brass=metal('c99554'),paper='f8e6bf',wax=paint('ad6d40','wood',.27),jade='305255'
const bulb=lit('ffe0a0',1.64)
type Fit=(label:string,draw:()=>void,padding?:number)=>number

/** The walk-in shops have room behind the shopkeeper as well as in
 * front of them. All joinery is laid out from the collision survey in metres,
 * facing the pavement (+z). The four sections can open independently. */
export function surugaRoom(w:World,m:Volume,c:Colours,owner:number){
  const a=m.access!,spec=m.lot.interior!,b=w.kit,f=m.sides[0]
  const W=m.width,span=W-m.wall*2,q=a.counter,d=a.depth,door=a.door[0]
  const cafe=m.lot.kind==='cafe',work=m.lot.kind==='repair',vinyl=m.lot.kind==='records'
  const floor=m.high+.047
  const fit:Fit=(label,draw,padding=.594)=>b.section(m.lot.text+' / '+label,()=>{
    if(!ahead())draw()
  },{padding,releasePadding:.217})

  b.at(f.x,floor,f.z,f.yaw,()=>{
    if(!ahead())b.sight.part(owner,'store',()=>{
      welcome(b,m,c)
      if(!vinyl){
        // Walk north along the lane: the mat points to the actual door,
        // and stays on the paving as the front of the shop peels away.
        const grade=streetGrade(w.city!.plan,m,f)
        const y=m.foundation+grade(door,.72)-floor
        const span=Math.min(1.933,a.end-a.start-.128)
        b.at(door,y,.72,-f.yaw,()=>{
          b.box(0,.009,0,1.132,.018,span,dark)
          b.flat(0,.021,0,1.073,span-.059,paint(c.accent,'cloth',.163))
          for(const s of [-1,1])b.flat(0,.024,s*(span/2-.133),.923,.024,'e5be84')
          b.flat(.135,.026,0,.672,.26,b.art.label('OPEN',cream,'',.095,2.96,32,'serif'))
          for(const s of [-1,1])b.flat(-.334,.025,s*.107,.318,.057,cream,-s*.712)
        })
      }
      // Slab, packing bench and kickboards never rise above the ankle.
      b.box(0,.062,-(m.depth+d)/2,W-.068,.127,m.depth-d+.02,c.header)
      b.box(0,.138,-(m.depth+d)/2,W-.058,.046,m.depth-d,repeat(c.trim,'floor',W*.5,1))
      b.box(0,.072,-q-.349,span,.149,.642,dark)
      b.ao(0,.006,-q,span*1.074,1.127,.43,true)
      for(const [l,r] of [[-W/2,a.start],[a.end,W/2]]){
        const x=(l+r)/2
        b.box(x,.081,-.076,r-l-.04,.168,.164,c.header)
        b.box(x,.179,-.076,r-l-.033,.037,.18,cypress)
        b.ao(x,.009,-.094,(r-l)*1.12,.371,.46,true)
      }
      for(let j=0;j<2;j++){
        const s=j?1:-1,p=spec.wings[j],x=s*(W-p)*.5
        b.box(x-s*.022,.073,-q/2,p-.044,.147,q,c.header)
        b.box(x-s*.022,.151,-q/2,p-.044,.032,q,cypress)
        b.ao(x,.008,-q/2,p*2.58,q*1.18,.48,true)
      }
    })
    fit('backbar',()=>backbar(b,m,c))
    for(const s of [-1,1])fit(s<0?'staff L':'staff R',()=>{
      const x=s*((W-m.wall)*.5-.051),z=-(q+d)*.5
      b.box(x,1.139,z,m.wall,2.262,d-q,c.header)
      b.box(x,2.295,z,m.wall+.041,.064,d-q,wax)
      b.box(x-s*.071,1.432,z,.038,1.405,d-q-.048,repeat(c.plaster,'stucco',1,1))
      for(let j=0;j<3;j++)
        b.face(x-s*.098,1.476,z+(j-1)*.52,.402,.631,sticker(2*j+3),-s*half)
    })
    // A view through the centre takes out the centre bay, never the entire
    // row. The coffee mill, deck, books, tools and till stay on their tops.
    const mid=work?3.641:cafe?3.247:2.436
    const end=(span-mid)*.5
    for(let side=-1;side<=1;side++){
      const width=(side?end:mid)-.014,u=side*(mid+end)*.5
      fit('counter '+side,()=>b.at(u,0,-q,0,()=>{
        b.box(0,.476,-.326,width,.69,.642,repeat(c.trim,'wood',width,.68))
        b.box(0,.851,-.327,width,.09,.722,work?wax:cypress,.016)
        b.box(0,.813,.011,width,.02,.048,brass)
        cabinet(b,m,c,width)
        b.at(0,.896,-.312,0,()=>{
          if(side===1)till(b,width*.248,c.accent)
          if(vinyl){
            if(side<0){
              phonograph(b,.23,0,-.008)
              b.box(-.649,.033,.048,.59,.066,.397,paper)
              b.flat(-.649,.072,.048,.57,.38,sticker(24))
              b.label(-.649,-.092,.361,.862,.15,'ご試聴はこちら',cream,ink,.366)
            }else if(!side){
              discs(b,width)
              b.label(0,-.133,.361,width-.128,.19,'下北沢　/　自主制作',cream,'972e46',.27)
            }else{
              plant(b,-width*.36,0,.018,11,.71)
              b.box(-.377,.018,0,.629,.036,.451,paper)
              b.flat(-.377,.044,0,.626,.448,sticker(5))
            }
          }else if(cafe){
            if(side===0)coffeeBar(b,width,false)
            if(side===1)phonograph(b,-width*.178,0,0)
            if(side===-1){
              b.box(-.128,.016,0,.69,.032,.446,dark)
              cup(b,-.29,.032,0,'coffee')
              cup(b,0,.032,0,'ice')
              plant(b,-width*.362,.013,-.057,611,.779)
              b.box(.771,.023,.034,.551,.043,.34,paper)
              b.flat(.771,.047,.034,.48,.28,sticker(6))
            }
          }else if(work){
            if(!side)desk(b,width,'luthier',c.name)
            else repairBench(b,side)
          }else if(side===-1)secondHand(b,width)
          else if(!side)score(b,-.097,.002,.244)
          else books(b,-width*.189,.012,0,width*.328,63,.817)
        })
      }),.453)
    }
    for(let j=0;j<2;j++){
      const side=j?1:-1,p=spec.wings[j],x=side*(W*.5-p)
      // The near edge of a fixture is its local z=0. The remaining depth
      // extends away from the customer to the wall.
      fit(j?'right':'left',()=>b.at(x,0,-q/2,-side*half,()=>{
        b.box(0,1.259,-p+.135,q,2.246,.146,c.header)
        b.box(0,2.41,-p+.156,q,.092,.218,cypress)
        if(vinyl&&!j){
          b.box(0,.429,-.373,q,.608,.728,repeat(c.trim,'wood',q,1))
          b.box(0,.788,-.38,q,.112,.791,wax)
          b.at(0,.845,-.294,0,()=>discs(b,q-.254))
          const step=Math.min(.658,(q-.068)/5)
          for(let i=-2;i<=2;i++)b.face(i*step,1.895,-.498,step-.042,step-.042,sticker(i+22))
        }else if(cafe&&j)listeningSeats(b,q)
        else if(cafe||vinyl)albums(b,q)
        else if(work)tools(b,q,!!j)
        else shelves(b,q,!!j)
      }))
    }
    // Keep the entrance free of window props. Window plinths belong to
    // their individual bays so one can remain visible across the opening.
    for(const [l,r] of [[-W/2,a.start],[a.end,W/2]]){
      fit(l< -W*.49?'street L':'street R',()=>{
        b.box((l+r)/2,.416,-.076,r-l-.072,.472,.16,c.header)
        b.box((l+r)/2,.664,-.061,r-l-.077,.051,.204,cypress)
        b.box((l+r)/2,.567,-.165,r-l-.05,.013,.019,brass)
      },.47)
    }
  })
  // A standing clerk is part of the street panel, not a floating actor in
  // the neighbouring scene. Its silhouette is measured separately from the
  // narrow worktop when looking out from behind the store.
  // Leave room on the north side of the tray. From the lane the south
  // end cabinet otherwise hides the barista all the way to the counter.
  const [x,z]=m.point(door+(cafe?.812:work?-.199:.068),-q-1.125)
  const slot=b.sight.register({label:m.lot.text+' / keeper',
    boxes:[[x,z,.982,.725,floor,floor+1.65,m.yaw]],padding:.58})
  const clerk=w.actor(spec.clerk,x,z,0,1.096)
  clerk.solid=false
  w.frames.push(()=>{
    const dx=w.player.x-x,dz=w.player.z-z
    const facing=m.yaw-w.streetYaw
    const offset=Math.atan2(dx*Math.cos(m.yaw)-dz*Math.sin(m.yaw),dx*Math.sin(m.yaw)+dz*Math.cos(m.yaw))
    const gaze=facing+(Math.hypot(dx,dz)<4.3?Math.max(-.735,Math.min(.735,offset)):0)
    clerk.face(Math.sin(gaze),Math.cos(gaze))
  })
  w.counterSections.push({actor:clerk,slot,owner})
  w.beforeDraw.push(()=>{clerk.contact.visible=b.sight.visibility(slot)>.82})
  const [u,v]=m.point(0,-q+.194)
  const glow=w.light.lamp([u,floor+2.183,v],cafe?'ffc480':work?'fff5ce':'ffda98',3.38,4.46)
  w.tune(()=>glow.dim((cafe?3.96:3.1)+w.look.lights*1.737))
}

function backbar(b:Kit,m:Volume,c:Colours){
  const a=m.access!,d=a.depth,W=m.width,w=W-.324
  const work=m.lot.kind==='repair',cafe=m.lot.kind==='cafe'
  b.box(0,1.391,-(m.depth+d)/2,W-.088,2.503,m.depth-d-.054,c.header)
  b.box(0,2.642,-(m.depth+d)/2,W-.065,.054,m.depth-d-.04,repeat(c.trim,'floor',W*.487,1))
  b.at(0,0,-d,0,()=>{
    b.face(0,1.42,.042,w,2.311,stockWall(b,m,w,2.311))
    const n=Math.round(w/(work?1.396:1.639))
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5)
      b.box(x,1.484,.117,.078,2.19,.19,c.header)
      b.box(x,2.446,.153,.109,.086,.317,brass)
    }
    b.box(0,.399,.214,w,.793,.466,repeat(c.trim,'wood',n,1,.226))
    b.box(0,.81,.233,w,.063,.512,wax)
    b.box(0,2.494,.16,w,.124,.337,c.header)
    b.box(0,2.412,.278,w,.028,.055,bulb)
    b.box(0,2.179,.281,2.066,.372,.096,brass)
    b.label(0,2.179,.337,2.018,.331,c.second,cream,c.accent,.138,0,0,'serif',32)
    for(const s of [-1,1])plant(b,s*(w/2-.371),.84,.23,s+17,.76)
    if(m.lot.kind==='records'){
      for(const s of [-1,1]){
        b.at(s*w*.243,.132,.32,0,()=>recordArt(b,w*.393))
      }
    }else if(cafe)brewing(b,w)
    else if(work)workOrders(b,w)
    else{
      for(const s of [-1,1])books(b,s*w*.247,.843,.29,w*.326,241+s,1.041)
      clock(b,0,1.487,.25)
    }
    // Small fixtures on real arms from the beam. No lit disc is left
    // suspended when the wall and its lights cut away.
    // One pendant per service bay at the coffee bar, leaving the sight
    // line between the tray and the barista clear of the support rail.
    const arms=cafe?3:n
    for(let i=0;i<arms;i++){
      const x=w*((i+.5)/arms-.5),long=d-a.counter-.319
      b.box(x,2.502,long/2,.068,.079,long,iron)
      b.rod([x,2.49,long],[x,2.212,long],.018,brass,6)
      if(work){
        b.box(x,2.24,long,.906,.128,.189,tin)
        b.box(x,2.168,long,.814,.026,.163,bulb)
      }else{
        b.cyl(x,2.13,long,.196,.162,metal(cafe?'943e2d':'326462'),10,.061)
        b.cyl(x,2.041,long,.199,.034,brass,10)
        b.oval(x,2.045,long,.122,.084,.122,bulb,7)
      }
    }
  })
}


function clock(b:Kit,x:number,y:number,z:number){
  b.disc(x,y,z,.273,.09,dark,14)
  b.disc(x,y,z+.047,.233,.021,paper,14)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    b.disc(x+.203*Math.cos(a),y+.203*Math.sin(a),z+.056,.014,.012,brass,5)
  }
  b.line([[x-.092,y+.082,z+.066],[x,y,z+.063],[x+.173,y+.027,z+.064]],.012,ink,5)
}

function brewing(b:Kit,w:number){
  // Porcelain drippers with fluted paper, pot handles and a long, slim
  // pouring spout. A fresh filter waits on the unused brass stand.
  b.at(0,.847,.283,0,()=>{
    for(let i=-1;i<2;i++){
      const x=i*.456
      b.cyl(x,.018,0,.165,.036,dark,9)
      b.rod([x-.15,.019,-.035],[x-.15,.51,-.035],.012,brass,6)
      b.box(x-.093,.456,-.038,.164,.022,.092,brass)
      b.cyl(x,.514,-.02,.041,.155,paper,10,.127)
      b.cyl(x,.601,-.02,.105,.022,i===1?paper:'5d3b33',10)
      b.cyl(x,.62,-.017,.102,.018,cream,10,.113)
      b.cyl(x,.635,-.017,.098,.009,i===1?paper:'48342e',10)
      if(i===1)continue
      b.lathe(x,.039,0,[[0,0],[.106,0],[.127,.083],[.079,.196],[.089,.218]],metal('914b2f'),10)
      b.ring(x+.12,.16,0,.063,.012,ink,[0,0,0],8)
      b.cyl(x,.272,0,.064,.039,brass,9,.011)
    }
    const r=rng(127)
    for(let i=0;i<2;i++)for(let j=0;j<6;j++){
      const x=(i?1:-1)*(w*.334-j*.376),h=.223+.232*r()
      b.cyl(x,h*.5,0,.145,h,j%2?jade:'904434',9)
      b.cyl(x,h,0,.147,.047,brass,9)
      b.face(x,h*.51,.146,.135,.126,paper)
      b.face(x,h*.53,.15,.111,.02,dark)
    }
  })
}

function phonograph(b:Kit,x:number,y:number,z:number){
  b.at(x,y,z,-.06,()=>{
    b.box(0,.054,0,.884,.111,.524,dark,.015)
    b.box(0,.119,0,.878,.036,.52,tin)
    b.cyl(-.112,.149,0,.246,.027,brass,20)
    b.cyl(-.112,.171,0,.24,.022,ink,20)
    b.cyl(-.112,.188,0,.089,.016,'e7a140',14)
    b.cyl(-.112,.212,0,.011,.042,tin,6)
    b.cyl(.336,.189,-.177,.054,.094,iron,9)
    b.line([[.336,.247,-.177],[.304,.247,.127],[.07,.214,.159]],.013,brass,6)
    b.box(.07,.207,.161,.061,.032,.047,iron)
    b.box(.266,.079,.269,.23,.036,.019,brass)
    // Sleeve propped against the hinge.
    b.at(-.082,.398,-.271,[-.147,0,0],()=>{
      b.box(0,0,0,.478,.478,.018,jade)
      b.disc(0,.034,.012,.152,.019,'dca64f',13)
      b.label(0,-.162,.014,.326,.067,'SIDE B',paper,'',.122,0,0,'serif')
    })
  })
}

function albums(b:Kit,q:number){
  b.box(0,.463,-.28,q,.66,.476,repeat('8c523e','wood',q/1.6,.79))
  b.box(0,.818,-.254,q,.054,.522,dark)
  const step=Math.min(.684,q*.197)
  for(let j=-2;j<=2;j++){
    const x=j*step
    b.box(x,.918,-.316,step-.026,.14,.344,dark)
    for(let k=0;k<5;k++){
      b.at(x,1.139-k*.018,-.435+k*.071,[k*.051-.214,0,0],()=>{
        b.box(0,0,0,.55,.559,.031,k%2?paper:'323a52')
        if(k===4)b.face(0,.043,.021,.536,.453,sticker(7+j))
      })
    }
    b.box(x,.924,-.04,step-.004,.184,.053,cypress)
    b.label(x,.925,-.007,.368,.112,['VOCAL','BOP','JAZZ','BOSSA','SOUL'][j+2],paper,ink,.128)
  }
  b.box(0,1.477,-.41,q,.099,.331,wax)
  for(let i=-1;i<=1;i++){
    if(!i)clock(b,0,1.94,-.353)
    else{
      const x=i*q*.317
      b.box(x,1.937,-.355,.599,.798,.341,dark)
      b.face(x,1.949,-.174,.546,.744,paint('52414b','speaker',.16))
      for(const [y,r] of [[1.813,.188],[2.163,.081]]){
        b.disc(x,y,-.157,r,.052,ink,11)
        b.disc(x,y,-.125,r*.53,.016,iron,10)
        b.disc(x,y,-.11,r*.341,.027,'574850',9)
      }
    }
  }
}

function listeningSeats(b:Kit,q:number){
  b.box(0,1.669,-1.366,q,1.232,.034,repeat('f0c38a','stucco',q*.59,1))
  const red=paint('964037','cloth',.162)
  b.box(0,.344,-1.024,q,.378,.836,dark)
  b.box(0,.76,-1.319,q,1.011,.204,red,.058)
  b.box(0,1.292,-1.324,q,.069,.218,cypress)
  for(let j=0;j<4;j++){
    const x=q*(j-1.5)*.236
    b.box(x,.537,-.931,q*.232,.142,.651,red,.06)
    for(let l=-1;l<=1;l++)b.box(x+l*q*.075,.955,-1.185,.307,.601,.132,red,.045)
    b.box(x,1.808,-1.312,.716,.848,.077,dark)
    b.box(x,1.808,-1.258,.659,.791,.027,paper)
    b.face(x,1.793,-1.239,.579,.685,sticker(j+2))
  }
  for(const s of [-1,1]){
    const x=s*q*.231
    b.cyl(x,.22,-.389,.329,.097,iron,9)
    b.cyl(x,.501,-.389,.078,.493,brass,8)
    b.box(x,.784,-.398,1.427,.088,.75,cypress,.021)
    b.box(x,.842,-.398,1.392,.034,.721,wax)
    cup(b,x+.366,.861,-.578,'coffee',-.473)
    b.at(x-.272,.874,-.434,.287,()=>{
      b.box(0,0,0,.427,.026,.332,paper)
      b.flat(-.088,.015,0,.174,.279,sticker(s+5))
      for(let i=-2;i<=2;i++)b.flat(.093,.019,i*.044,.162,.011,'785738')
    })
    if(s>0)cup(b,x+.042,.862,-.149,'ice',1.145)
  }
}


function shelves(b:Kit,q:number,east:boolean){
  const n=3,h=.453,dx=(q-.139)/n
  for(let i=0;i<4;i++){
    b.box((i-1.5)*dx,1.284,-.286,.064,2.23,.511,dark)
  }
  for(let i=0;i<5;i++){
    b.box(0,.29+i*h,-.278,q-.068,.059,.494,cypress)
    b.box(0,.289+i*h,-.022,q-.052,.054,.034,wax)
    for(let j=-1;j<=1;j++){
      const x=j*dx,y=.318+i*h,seed=(east?510:721)+i*31+j
      if((i+j+3+(east?1:0))%3){
        books(b,x,y,-.193,dx-.118,seed,.99)
      }else{
        // A display easel interrupts the rows of spines at different levels.
        for(let k=-1;k<=1;k++){
          b.box(x+k*.384,y+.182,-.166,.281,.359,.055,ink,0,[-.16,0,0])
          b.face(x+k*.384,y+.185,-.132,.268,.333,sticker((seed+k)%12),0,0,-.16)
        }
        b.box(x,y+.039,-.077,dx-.086,.077,.026,dark)
      }
    }
  }
  for(let j=0;j<3;j++){
    const x=(j-1)*dx
    b.box(x,2.257,-.258,dx-.163,.259,.131,dark)
    b.box(x,2.257,-.179,dx-.251,.208,.038,brass)
    b.label(x,2.257,-.154,dx-.278,.18,(east?['作曲','洋書','雑誌']:['ジャズ','バンド譜','声楽'])[j],paper,jade,.124,0,0,'serif',28)
  }
}

function score(b:Kit,x:number,y:number,z:number){
  // The last verse. At the final double bar the editor left only a
  // pencilled cue. The pencil and slips lie on the same tilted desk.
  b.at(x,y,z-.218,[-.196,.121,0],()=>{
    for(const s of [-1,1]){
      const u=s*.196
      b.box(u,.055,0,.393,.077,.354,'a5573f')
      b.box(u,.083,0,.381,.047,.343,paper)
      for(let k=-1;k<=1;k++){
        for(let j=-2;j<=2;j++)b.flat(u,.109,k*.099+j*.01,.303,.003,'725450')
        for(let j=-2;j<=2;j++){
          const note=Math.sin(j+s+k)*.017
          b.flat(u+j*.055,.111,k*.099+note,.014,.009,ink)
        }
      }
      b.flat(u-.061,.115,.053,.106,.042,s===1?'e7a169':'edc884')
    }
    b.rod([.493,.124,-.033],[.48,.124,.139],.013,jade,6)
    b.rod([.48,.124,.139],[.478,.124,.17],.013,wax,6,.001)
  })
}

function repairBench(b:Kit,side:number){
  // A small clamp and the sequence of increasingly fine files.
  if(side>0)b.at(-.339,.006,0,0,()=>{
    b.box(0,.013,0,1.023,.027,.51,paint(jade,'cloth'))
    for(let j=-3;j<4;j++){
      const u=j*.129,l=.193+j*.021
      b.box(u,.044,-.13+l/2,.037-j*.005,.031,l,tin)
      b.box(u,.046,-.164,.049,.044,.146,j>0?'412637':wax)
      b.box(u,.046,-.091,.048,.043,.02,brass)
    }
    b.box(.359,.043,.176,.25,.026,.119,paper)
    b.flat(.344,.059,.156,.16,.012,ink)
    b.flat(.322,.059,.19,.116,.008,ink)
  })
  else b.at(.103,-.023,.315,0,()=>{
    b.box(0,-.09,-.038,.152,.381,.189,metal('426679'))
    b.box(0,.041,.107,.106,.113,.178,tin)
    b.rod([0,-.111,.226],[0,.197,.226],.017,iron,7)
    b.cyl(0,.039,.213,.036,.058,tin,8,.036,[half,0,0])
    for(const s of [-1,1])b.oval(0,.043+s*.15,.226,.026,.026,.026,tin,6)
  })
}

function workOrders(b:Kit,w:number){
  for(const s of [-1,1]){
    const x=w*.308*s
    b.box(x,1.44,.218,1.864,1.101,.187,dark)
    b.face(x,1.44,.321,1.791,1.037,'be8852')
    for(let j=0;j<4;j++){
      const u=x+(j-1.5)*.382,y=1.499+.08*Math.sin(j+s)
      b.box(u,y,.337,.318,.502,.018,j%2?paper:'d0d6bd')
      b.disc(u,y+.228,.349,.022,.018,'a74229',6)
      b.label(u,y+.107,.354,.234,.106,'No. '+(261+2*s+j),cream,'79533b',.081)
      for(let i=0;i<3;i++)b.face(u-.021,y-.011-i*.059,.359,i%2?.154:.197,.017,dark)
      b.box(u,1.019,.254,.337,.298,.309,j%2?jade:'bd5941')
      b.box(u,1.044,.418,.138,.063,.021,paper)
    }
  }
  clock(b,0,1.404,.266)
}

function tools(b:Kit,q:number,east:boolean){
  if(east){
    b.box(0,1.327,-.558,q-.17,1.881,.187,repeat('9e593c','wood',q,.713))
    for(let i=-2;i<3;i++){
      const x=i*q*.184
      b.box(x,1.564,-.39,.213,.089,.29,iron)
      b.box(x,1.597,-.254,.139,.113,.141,dark)
      guitar(b,x,.557,-.166,['d69244','467e79','853432','312738','f3e7c9'][i+2],i%2?1:0,.006,1.107)
    }
    b.box(0,.367,-.369,q,.414,.682,iron)
    for(let j=0;j<14;j++){
      const x=(j-6.5)*(q-.262)/14
      b.box(x,.37,-.025,.227,.321,.046,j%3===1?'455760':'8a9699')
      b.box(x,.406,.002,.121,.051,.022,cream)
    }
  }else{
    b.box(0,.512,-.346,q,.756,.635,cypress)
    b.box(0,.884,-.328,q,.064,.639,wax)
    b.box(0,1.655,-.446,q-.117,1.417,.167,'46465a')
    for(let j=0;j<10;j++){
      const x=(j-4.5)*(q-.26)/10
      b.rod([x,2.087,-.38],[x,2.087,-.157],.02,tin,6)
      const r=.129
      b.ring(x,1.932,-.242,r,.029,j%2?brass:ink,[0,0,0],9)
      b.box(x,1.59,-.3,.244,.28,.04,['cb8051',jade,'b4ad80','a54743'][j%4])
      b.label(x,1.588,-.272,.211,.096,['009','010','011','012'][j%4],paper,'',.093)
      b.box(x,1.151,-.25,.298,.456,.322,iron)
      for(let i=0;i<3;i++){
        b.box(x,1.011+i*.142,-.072,.256,.115,.061,j%2?jade:'914547')
        b.box(x,1.022+i*.142,-.038,.131,.04,.015,tin)
      }
    }
  }
}
