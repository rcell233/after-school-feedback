import {wireSpan,normalContact,kkContact,type Portal} from '../city/railWiring'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,repeat,paint} from '../engine/art'
import {half,PI,rng} from '../engine/math'
import {glow} from '../engine/effects'

const edge=metal('c7c9c7'), steel=metal('a6acae'), dark=metal('434755',.227), line=metal('292938',.263)
const tar=metal('515660',.266), wire=metal('373548',.238)
const carLength=15.95

/** Small reflected silhouettes behind the side windows. A separate image is used
 * for each seat bay so faces don't repeat on consecutive panes. */
function glass(b:Kit,seed:number){
  return {...b.art.make('rail'+seed,115,58,d=>{
    const r=rng(seed*133+7)
    const rect=(x:number,y:number,w:number,h:number,c:string)=>{d.fillStyle='#'+c;d.fillRect(x,y,w,h)}
    rect(0,0,115,58,'8a8991')
    rect(0,0,115,9,'736871')
    rect(0,3,113,2,'fff1bf');rect(0,6,115,2,'d9be8f')
    for(let j=0;j<4;j++){
      const x=j*32-5
      rect(x,12,26,35,'555568')
      rect(x+1,13,24,30,'8290a4')
      rect(x+1,13,24,6,'fbe0a6');rect(x+2,21,23,17,'a1babe')
      for(let n=0;n<3;n++)rect(x+4+n*7,30-r()*7|0,6,11,'718a89')
    }
    rect(0,48,115,10,'a4555a')
    for(let x=0;x<115;x+=14){
      rect(x,7,1,8,'e4d2a9');rect(x-2,14,5,2,'e4d2a9')
    }
    for(let j=0;j<5;j++){
      if(r()<.27)continue
      const x=j*24+(r()*8|0)
      const high=r()>.61
      const y=(high?14:32)+(r()*6|0)
      const coat=['746879','3f455d','936567','5b6877','bfab98'][Math.floor(r()*5)]
      rect(x-8,y+14,19,33,coat);rect(x-5,y+11,13,4,coat)
      rect(x-2,y+6,8,7,'c18f7e');rect(x-3,y-1,10,10,'343547')
      rect(x-5,y,6,7,'343547');rect(x-1,y-2,7,3,'343547')
      if(high){rect(x+6,y+12,8,4,coat);rect(x+13,y+3,4,12,coat);rect(x+14,y-3,2,9,'d8a58a')}
    }
    d.globalAlpha=.286
    for(let j=-50;j<160;j+=39)for(let y=0;y<58;y++){
      const x=j+Math.floor((58-y)*.62)
      rect(x,y,10,1,'edf6ff');rect(x+12,y,3,1,'edf6ff')
    }
    d.globalAlpha=1;rect(0,17,117,1,'969ba3')
  },-.592),gloss:.55}
}

function bogies(b:Kit){
  for(let x of [-5.396,5.396]){
    b.box(x,.519,0,2.91,.488,1.675,tar)
    for(let s of [-1,1]){
      const u=x+s*.936
      b.disc(u,.386,0,.388,1.274,dark,16)
      b.disc(u,.386,.624,.389,.166,tar,16)
      b.disc(u,.386,.71,.317,.038,line,16)
      b.disc(u,.386,.743,.167,.114,tar,12)
      b.box(u,.408,.872,.389,.311,.225,'60616b')
      b.disc(u,.391,1.02,.113,.136,dark,12)
      for(let k=0;k<4;k++)b.cyl(u-s*.397,.486+k*.069,.831,.129,.056,dark,8)
    }
    b.box(x,.641,.842,2.577,.131,.156,dark)
    b.box(x,.456,.914,.912,.236,.191,tar)
  }
  for(let i=0;i<5;i++){
    const u=-2.984+1.423*i
    b.box(u,.627,.238,1.327,.527,1.426,i%2?tar:metal('6d7476'))
    b.face(u,.651,.959,1.153,.366,repeat('635e60','speaker',3,1))
    b.box(u,.419,.991,1.233,.066,.073,'484b54')
    b.box(u+.543,.658,.994,.054,.389,.061,'8f8a85')
  }
}
function pantograph(b:Kit,x:number,contact:number){
  b.at(x,3.781,0,0,()=>{
    for(let s of [-1,1]){
      for(let i=0;i<4;i++)b.cyl(.573*s,.032+i*.063,0,.112,.05,'949993',10)
      b.rod([-.789,.22,s*.379],[.811,.22,s*.379],.044,tar)
      b.line([[.529,.223,s*.263],[-.623,.747,s*.263],[.432,1.318,s*.263]],.031,dark)
      b.rod([.43,1.337,s*.819],[.43,1.215,s*1.05],.028,tar)
    }
    b.rod([-.331,.214,0],[-.682,.778,0],.039,line)
    b.rod([.449,1.333,-.861],[.449,1.333,.855],.027,tar)
    b.rod([.314,1.333,-.861],[.314,1.333,.855],.027,tar)
  },[1,(contact-3.781-.015)/1.36,1])
}
// Services on the through tracks use their own destination blinds.
function localBadge(tone:string){
  if(tone==='ce3055')return {brand:'K E I K Y U',destination:'特急　三崎口'}
  if(tone==='3a91b5')return {brand:'odakyu',destination:'各停　成城学園前'}
  if(tone==='f1c337')return {brand:'J R',destination:'各停　総武線'}
  return {brand:'K E I O',destination:'各停　渋谷'}
}
function cab(b:Kit,tone:string,back=false){
  b.at(7.79,0,0,half,()=>{
    b.box(0,2.242,.068,2.585,2.734,.327,metal(tone),.151)
    b.box(0,2.582,.206,2.419,1.836,.176,line,.085)
    for(let s of [-1,1]){
      const x=s*.75
      b.box(x,2.482,.303,.785,1.177,.042,metal('40536a'),.019)
      b.box(x,2.964,.331,.745,.134,.014,metal('648294'))
      b.rod([x-.25,1.949,.371],[x+.163,2.479,.368],.019,tar)
      b.rod([x+.14,2.226,.372],[x+.202,2.755,.37],.023,line)
      b.box(s*.922,1.505,.22,.479,.231,.133,dark,.046)
      b.disc(s*.823,1.513,.303,.069,.059,lit(back?'ff5946':'ffecb6',3.078),12)
      b.disc(s*1.012,1.513,.3,.055,.048,back?'b9a577':'9f3940',12)
    }
    b.box(0,2.147,.328,.66,2.091,.059,metal(tone),.025)
    b.box(0,2.495,.367,.497,1.113,.036,metal('3d4b64'),.016)
    b.label(0,3.278,.304,1.208,.263,localBadge(tone).destination,'ffcd66','181421',1.544)
    b.label(-.828,3.266,.304,.478,.158,'27','f2bd8e','1c1923',.923)
    b.label(.682,1.224,.259,.707,.226,'1723','f0f1d9','',.32)
    for(let s of [-1,1])b.shape(0,0,.018,[[s*.244,.323],[s*1.113,.427],[s*1.273,.841],[s*.227,.855]],.209,steel,.021)
    b.box(0,.599,.166,.314,.197,.517,tar)
    b.box(0,.599,.457,.494,.273,.201,dark)
  })
}
/** 4 pairs of doors, three bays of long seating. A shortened wheelbase and the
 * tapered cheeks of the cab keep the colour band visible in the narrow shot. */
function leaf(b:Kit,i:number,j:number,tone:string){
  const x=(i-1.5)*3.866
      const u=x+j*.325
      b.box(u,2.124,1.304,.629,2.161,.042,steel)
      b.bar(u,2.363,1.329,.048,1.218,.465,dark,.042,[0,half,0])
      b.face(u,2.36,1.354,.401,1.141,glass(b,i+10))
      b.face(u,2.052,1.363,.318,.244,lit('e8d9c4',.1))
      b.box(u,2.09,1.368,.25,.034,.012,tone)
}
function coach(b:Kit,tone:string,head:boolean,tail=false,open=false,section?:number){
  const kk=tone==='ce3055'
  const matte=tone==='71bcac'
  const roof=matte?metal('707682',.223):steel
  const vents=matte?metal('828893',.248):edge
  const skin=metal(kk?'ae2142':'c6cac9',.496),band=metal(tone,.337)
  const {brand,destination}=localBadge(tone)
  const body=()=>{
    b.box(0,2.225,0,15.592,2.759,2.543,skin,.145)
    b.box(0,3.611,0,15.422,.236,2.358,roof,.113)
    b.box(-.665,3.804,.052,6.874,.252,1.694,vents,.067)
    b.flat(-.678,3.934,.059,6.359,1.486,repeat('747982','blinds',5,1))
    for(let i=0;i<6;i++)b.box(-3.598+i*1.15,3.943,.058,.043,.045,1.48,steel)
    if(!head)pantograph(b,5.48,tone==='bc2845'?kkContact:normalContact)
    if(head)cab(b,tone)
    if(tail)b.at(0,0,0,PI,()=>cab(b,tone,true))
    else {
      b.box(-7.852,2.103,0,.377,2.45,1.66,'484956')
      for(let i=0;i<4;i++)b.box(-7.673-i*.102,2.17,0,.045,2.533,1.754,'5c5d68')
    }
    // The line can be seen from either platform and both sides of the
    // crossing. Only the platform side of a stopping service can open.
    for(const side of [1,-1])b.at(0,0,0,side===1?0:PI,()=>{
      if(kk)b.box(0,2.434,1.271,15.507,1.286,.024,metal('ece3d7',.327))
      b.box(0,1.576,1.271,15.462,.239,.029,band)
      b.box(0,1.387,1.272,15.446,.046,.026,band)
      b.box(0,3.323,1.276,15.31,.134,.019,band)
      for(let i=0;i<4;i++)b.box(0,.946+i*.095,1.273,15.389,.028,.031,i===0?tar:steel)
      b.box(0,3.548,1.212,15.553,.08,.101,'787980')
      for(let i=0;i<3;i++){
        const x=(i-1)*3.866
        b.box(x,2.411,1.275,2.311,1.202,.054,tar,.025)
        b.face(x,2.408,1.307,2.232,1.111,glass(b,i+Number(head)*4))
        b.box(x,2.439,1.312,.035,1.14,.051,steel)
        b.box(x,2.766,1.314,2.237,.039,.061,steel)
        b.box(x,1.826,1.311,2.33,.041,.059,edge)
      }
      for(let i=0;i<4;i++){
        const x=(i-1.5)*3.866
        b.box(x,2.124,1.273,1.342,2.259,.04,line)
        if(open&&side===1){
          b.face(x,2.128,1.306,1.27,2.201,lit('eddbb4',.831))
          b.face(x,2.232,1.31,1.164,1.072,glass(b,1+i))
          b.box(x,1.439,1.334,1.27,.111,.042,'b34447')
          b.box(x,1.227,1.334,1.27,.301,.042,tar)
        }else for(let j of [-1,1]){
          leaf(b,i,j,tone)
        }
        b.box(x,1.013,1.286,1.372,.061,.174,edge)
        b.box(x-.79,3.143,1.292,.091,.081,.071,lit('f16351',.522))
      }
      for(let s of [-1,1]){
        b.box(s*7.117,2.411,1.284,.824,1.171,.073,dark)
        b.face(s*7.117,2.41,1.325,.74,1.046,glass(b,5))
        b.label(s*7.069,1.244,1.315,.718,.208,brand,kk?'eadfce':'204879','',.224)
      }
      b.label(3.822,3.187,1.303,1.024,.187,destination,'ffca76','282331',1.172)
    })
  }
  bogies(b)
  if(section===undefined)body()
  else{
    // Continuous underframe and floor remain in section. An entire passing
    // train shares one address, so carriages never flicker one by one.
    b.box(0,.97,0,15.538,.188,2.452,edge)
    b.flat(0,1.066,0,15.504,2.379,repeat('898991','floor',6,2))
    for(const side of [-1,1])b.box(0,1.07,side*1.204,15.392,.093,.06,band)
    b.sight.part(section,'shell',body)
  }
}
export function localTrain(w:World,tone='76c9c0',n=3,stops=false,occluder?:number|{body:number}){
  const root=w.piece()
  const trackSide=typeof occluder==='number'?occluder:0
  const section=typeof occluder==='object'?occluder.body:trackSide?w.kit.sight.register({
    label:'Passing train on the parallel line',boxes:[],permanent:true,
    open:()=>trackSide*Math.cos(w.streetYaw)>.21&&w.player.ground<2.842
  }):undefined
  w.moving(b=>coach(b,tone,true,false,stops,section),root)
  const mid=w.moving(b=>coach(b,tone,false,false,stops,section),root)
  mid.position.x=-carLength
  if(n===2)mid.visible=false
  for(let i=2;i<n-1;i++){
    const m=mid.clone()
    m.position.x=-carLength*i;root.add(m)
  }
  const last=w.moving(b=>coach(b,tone,false,true,stops,section),root)
  last.position.x=-(n-1)*carLength
  if(stops){
    const doors=[-1,1].map(s=>w.moving(b=>{
      for(let k=0;k<n;k++)b.at(-carLength*k,0,.065,0,()=>{
        for(let i=0;i<4;i++)leaf(b,i,s,tone)
      })
    },root))
    root.userData.open=(v:number)=>{doors[0].position.x=-.62*v;doors[1].position.x=.62*v}
  }
  const light=glow(w,[8.215,1.49,.829],2.679,'ffefb4',.792,'glow',root)
  w.tune(()=>light.material.opacity=.136+.765*w.look.lights)
  return root
}

/** The running surface of the rail is y, one metre below the platform. */
export function track(b:Kit,z:number,y:number,span:number,roadWidth=0){
  const rand=rng(137)
  b.box(0,y-.286,z,span,.214,3.351,repeat('98919a','road',span/2.098,1.56))
  for(let x=-span/2;x<span*.5;x+=.624){
    if(Math.abs(x)<roadWidth/2)continue
    b.box(x,y-.148,z,.237,.122,2.296,rand()<.6?'857d78':'8c8279')
    if(Math.abs(x)<12.2)for(let s of [-1,1]){
      b.box(x,y-.084,z+s*.553,.203,.054,.286,tar)
      b.box(x,y-.064,z+s*.65,.092,.063,.082,'76655e')
      for(let k=0;k<2;k++){
        const r=.041+rand()*.076
        b.box(x+.222+rand()*.085,y-.167,z+s*rand()*1.681,r,.038+r*.407,r*.662,rand()>.55?'706967':'5f5a5a',0,[rand()*.73,rand()*2,rand()])
      }
    }
  }
  for(let s of [-1,1]){
    b.box(0,y-.066,z+s*.534,span,.105,.042,metal('765453'))
    b.box(0,y-.014,z+s*.534,span,.028,.081,metal('c2ae9d'))
  }
  if(roadWidth){
    for(let k=-1;k<=1;k++){
      const u=z+k*1.098
      b.box(0,y-.127,u,roadWidth,.217,k===0?.86:1.006,repeat('91888c','concrete',3,.547))
      for(let j of [-1,1])b.box(0,y-.018,u+j*(k===0?.429:.49),roadWidth,.027,.044,tar)
    }
  }
}
function gantry(b:Kit,p:Portal,y:number,h:number,whole=false){
  const {x,left,right}=p,z=(left+right)*.5,width=right-left
  // A bearer across the ends of the sleepers ties both pole feet into
  // the track bed, even on curves and on narrow elevated decks.
  b.box(x,y-.279,z,.518,.227,width+.48,metal('6e6c74'))
  const beam=metal('847e7f'),bolt=metal('645d65')
  for(let s of [-1,1]){
    const u=z+s*width*.5
    b.box(x,y-.11,u,.476,.247,.481,bolt)
    const support=()=>{
      b.cyl(x,y+h*.5,u,.126,h,paint('aa9c8f','concrete'),10,.096)
      b.cyl(x,y+.45,u,.192,.971,bolt,10)
      for(let k=0;k<5;k++)b.cyl(x,y+h-.073-k*.756,u,.148,.077,bolt,8)
      b.box(x,y+h-.418,u,.488,.091,.363,beam)
      for(let t of [-1,1])b.rod([x+t*.182,y+h-.418,u],[x+t*.182,y+h+.02,u],.027,beam,5)
      b.rod([x,y+h-1.405,u],[x,y+h-.415,u-s*1.154],.042,bolt,0)
      b.box(x,y+h+.268,u,.089,.731,.088,bolt)
      b.box(x,y+h+.631,u,.085,.077,1.479,bolt)
      for(let t of [-1,1]){
        const v=u+t*.567
        b.lathe(x,y+h+.692,v,postInsulator,'8b9287',7)
      }
    }
    if(whole)support()
    else b.section('Rail mast '+x+'/'+s,support,{minOpacity:.35,hold:.11})
  }
  for(let s of [-1,1]){
    for(let v of [y+h-.391,y+h])b.box(x+s*.151,v,z,.074,.065,width,beam)
    const n=Math.round(width/.325)
    for(let i=0;i<n;i++)b.rod([x+s*.149,y+h-.398*(i%2),z+width*(i/n-.5)],[x+s*.149,y+h-.391*(1-i%2),z+width*((i+1)/n-.5)],.021,beam,0)
  }
}
const postInsulator:[number,number][]=[[0,0]]
for(let i=0;i<4;i++)postInsulator.push([.087-i*.008,.06*i+.009],[.038,.06*i+.057])
postInsulator.push([0,.239])
const insulator:[number,number][]=[[0,0]]
for(let i=0;i<6;i++)insulator.push([.094,.055*i+.009],[.048,.055*i+.053])
insulator.push([0,.331])
// Keep short ironwork on the truss. The contact and messenger leave the
// same shoe in either direction. Include both terminal hangers. Over a
// viaduct the portals are as high as the lens. With aside such a portal
// comes out as a whole, masts, truss and hangers.
export function overheadLine(b:Kit,y:number,portals:Portal[],contact=normalContact,aside?:(p:Portal)=>()=>boolean){
  const h=y+contact
  for(const [i,p] of portals.entries()){
    const {x,tracks}=p
    const hanger=(z:number)=>{
      b.box(x,h+.878,z,.388,.071,.139,steel)
      b.lathe(x,h+.546,z,insulator,'887f82',7)
      b.rod([x,h+.067,z],[x+.229,h+.814,z+.626],.022,line,5)
      b.rod([x+.229,h+.814,z+.626],[x+.151,h+.879,z+.626],.027,steel,5)
    }
    if(aside&&!p.underDeck)b.section('Rail portal '+x,()=>{
      gantry(b,p,y,contact+1.269,true)
      tracks.forEach(hanger)
    },{open:aside(p)})
    else if(!p.underDeck)gantry(b,p,y,contact+1.269)
    for(const [j,z] of tracks.entries()){
      const lift=p.underDeck?.lift??.547
      if(p.underDeck){
        // The deck carries the mast load. Keep both wire endpoints
        // continuous and terminate each anchor just inside the slab.
        const start=lift+.0715,end=p.underDeck.top
        b.box(x,h+(start+end)*.5,z,.181,end-start,.137,steel)
        b.cyl(x,h+lift+.054,z,.062,.127,dark,8)
        for(const k of [0,1])b.cyl(x,h+lift+.034+k*.057,z,.09,.034,'a1a098',8)
      }else if(!aside)hanger(z)
      b.box(x,h+lift,z,.14,.066,.093,dark)
      b.rod([x,h,z],[x,h+lift,z],.012,tar,5)
      if(!i)continue
      const a=portals[i-1],curve=wireSpan(a,p,j,contact===kkContact)
      b.rod([a.x,h,a.tracks[j]],[x,h,z],.015,wire,5)
      for(let k=1;k<curve.length;k++){
        const u=curve[k-1],v=curve[k]
        b.rod([u.x,h+u.h,u.z],[v.x,h+v.h,v.z],.014,tar,4)
        if(k>1)b.rod([u.x,h,u.z],[u.x,h+u.h,u.z],.01,tar,4)
      }
    }
  }
}
