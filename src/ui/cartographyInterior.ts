import type {Place} from '../world/types'
import type {V2} from '../engine/math'
import type {Rect} from '../city/blueprint'
import {doorXs} from '../world/network'
import type {Pen} from './cartographyPen'
import {global} from './cartography'
import type {RoomSurvey} from './cartographyFloors'

const edge='#81616a',warm='#fff4ce',wood='#d9a171',oak='#bb7b5c'
const enamel='#658c90',rose='#c97783',paper='#fff9e4',vinyl='#675567'
const pi=Math.PI

/** Small printed symbols in the local coordinate system of each room.
 * Room boundaries, collision and pins are all surveyed separately. */
class Interior{
  readonly c:CanvasRenderingContext2D
  readonly scale:number
  constructor(p:Pen,id:Place){
    const c=this.c=p.ctx
    this.scale=p.s
    const at=(u:V2)=>p.at(id==='train'?u:global(id,u))
    const [x,z]=at([0,0]),[a,b]=at([1,0]),[d,e]=at([0,1])
    c.save()
    c.transform(a-x,b-z,d-x,e-z,x,z)
  }
  finish(){this.c.restore()}
  block(x:number,z:number,w:number,h:number,tone:string,r=0,ink?:string,pen=1){
    const c=this.c
    if(w<=0||h<=0)return
    if(!ink&&!r){
      c.fillStyle=tone;c.fillRect(x-w*.5,z-h*.5,w,h)
      return
    }
    c.beginPath();c.roundRect(x-w*.5,z-h*.5,w,h,Math.min(r,h*.5,w*.5))
    c.fillStyle=tone;c.fill()
    if(ink){c.strokeStyle=ink;c.lineWidth=pen/this.scale;c.stroke()}
  }
  panel(x:number,z:number,w:number,h:number,color:string,r=.068){
    this.block(x+.025,z+.052,w+.027,h+.03,'#53374638',r+.03)
    this.block(x,z,w,h,color,r,edge,.97)
    if(this.scale>16&&Math.min(w,h)>.19)
      this.block(x,z-h*.5+.046,w-.084,.042,'#fff6cc97',.014)
  }
  disc(x:number,z:number,r:number,color:string,ink?:string,pen=1){
    const c=this.c
    c.beginPath();c.arc(x,z,r,0,pi*2)
    c.fillStyle=color;c.fill()
    if(ink){c.strokeStyle=ink;c.lineWidth=pen/this.scale;c.stroke()}
  }
  turn(x:number,z:number,a:number,draw:()=>void){
    const c=this.c
    c.save();c.translate(x,z);c.rotate(a);draw();c.restore()
  }
  book(x:number,z:number,a:number,tone=paper,w=.39,h=.31){
    this.turn(x,z,a,()=>{
      this.block(0,0,w,h,tone,.025,edge,.73)
      if(this.scale<20)return
      this.block(0,0,.021,h,edge)
      this.block(w*.23,-.041,w*.29,.021,'#b38873')
      this.block(w*.23,.028,w*.29,.021,'#b38873')
    })
  }
  green(x:number,z:number,r=.227){
    this.disc(x,z,r,'#99aa74','#688575')
    for(let i=0;i<5;i++){
      const a=2.4*i,u=r*.556*Math.sin(a),v=r*.556*Math.cos(a)
      this.disc(x+u,z+v,r*.421,['#79a07a','#bdd18c','#688b77'][i%3])
    }
    this.disc(x-.014,z-.03,r*.34,'#e1df91')
  }
  pillow(x:number,z:number,color:string,a=0){
    this.turn(x,z,a,()=>{
      this.block(0,.027,.856,.83,'#86607026',.19)
      this.block(0,0,.78,.77,color,.174,edge,.77)
      this.block(0,0,.612,.612,'#fff5e51a',.126,'#fff4db91',.8)
      this.disc(0,0,.048,'#77485866')
    })
  }
  coffee(x:number,z:number){
    this.disc(x,z,.104,paper,edge,.73)
    this.disc(x,z,.059,'#996444')
  }
}

function tatami(p:Interior){
  // Two horizontal pairs at the ends, two mats down the centre and
  // two vertical mats at the sides. Match the piping on the real floor.
  const mat=(x:number,z:number,w:number,h:number)=>{
    const vertical=w<h
    p.block(x,z,w,h,vertical?'#e8dca7':'#f4e6b2',.022,'#89996c',1.45)
    if(p.scale<28)return
    const gap=.131
    for(let i=gap;i<Math.max(w,h)-.02;i+=gap)
      if(vertical)p.block(x,z+i-h/2,w-.057,.015,'#b096583a')
      else p.block(x+i-w/2,z,.015,h-.063,'#b096583a')
  }
  for(const s of [-1,1]){
    mat(-1.884,s*2.37,3.768,1.58);mat(1.884,s*2.37,3.768,1.58)
    mat(0,.79*s,3.77,1.58);mat(2.826*s,0,1.884,3.16)
  }
}
function bedroom(p:Interior,party:boolean){
  tatami(p)
  p.panel(3.134,.272,.584,4.368,wood)
  p.block(3.106,-.78,.437,.715,'#82788a',.064,edge)
  p.block(3.081,-.761,.308,.466,'#d9d2bc')
  for(let i=0;i<12;i++)p.block(3.12,.582+.109*i,.397,.071,[rose,paper,oak,enamel][i%4])
  p.panel(2.983,-2.397,.807,.708,'#b9d6cc')
  p.block(2.991,-2.402,.608,.56,'#d8e6d9',.17,'#8e9f98',.91)
  if(party){
    p.pillow(0,1.086,'#92a2be',.036);p.pillow(1.524,.108,'#e699ab',.104)
    p.pillow(-1.55,-.121,'#bf9881')
    p.panel(-.016,-.096,2.04,1.204,'#dc9862',.174)
    p.book(-.42,-.126,-.17,paper,.721,.461)
    p.disc(.453,-.185,.343,paper,edge)
    for(let i=0;i<6;i++)p.disc(.453+.172*Math.sin(i*1.047),-.185+.172*Math.cos(i*1.047),.076,rose)
    p.coffee(.021,.282);p.coffee(.697,.193)
  }else{
    p.panel(-2.382,.149,2.011,1.211,wood)
    p.book(-1.954,.154,.061,paper,.563,.433)
    p.disc(-3.03,.507,.177,rose,edge)
    p.disc(-3.03,.507,.098,warm)
    p.block(-2.941,-.249,.51,.192,vinyl,.039)
    p.pillow(-.789,.466,'#92a3bd',.087)
    p.pillow(.297,1.343,'#df91a5',.628)
    p.panel(1.733,2.76,1.363,.53,'#e9a6ac',.106)
    p.block(1.72,2.703,.816,.316,paper,.105)
    p.panel(-3.083,-1.654,.6,.554,oak)
    p.panel(2.092,-1.92,.654,.537,vinyl)
    p.block(2.092,-1.962,.457,.218,'#847891',.02,'#524650')
    p.turn(2.195,-1.494,.266,()=>{
      p.disc(0,.031,.198,'#4c3c49',warm,.71)
      p.disc(-.021,-.203,.142,'#4c3c49')
      p.block(0,-.456,.082,.68,'#4c3c49')
      p.block(0,-.809,.134,.197,vinyl,.03)
      p.block(0,-.01,.152,.052,'#e6b55d')
    })
  }
}

function living(p:Interior){
  p.block(.065,1.328,5.767,3.689,'#eecda3',.36,'#c18b74',1)
  p.block(.065,1.328,5.414,3.365,'#fff2c832',.27,'#fff0d0',1.53)
  p.panel(-2.092,1.302,1.357,3.339,'#5d8380',.191)
  for(let i=-1;i<=1;i++)p.block(-1.967,1.302+i*.958,.92,.914,'#84ada0',.113,'#547477',.8)
  p.panel(.238,1.167,1.097,2.08,wood,.202)
  p.book(.204,1.73,-.069)
  p.coffee(.321,.694)
  p.panel(-3.022,-2.334,2.703,1.258,wood)
  for(const i of [-1,1])for(const j of [-1,1]){
    p.panel(-3.022+i*.799,-2.334+j*.846,.579,.492,oak)
    p.disc(-3.022+i*.842,-2.334+j*.379,.175,paper,'#be925e',.88)
  }
  p.green(-3,-2.342,.228)
  p.panel(4.703,.221,.673,3.137,wood)
  p.block(4.699,.128,.208,2.604,vinyl,.084)
  p.green(4.436,-2.675,.425)
}
function classroom(p:Interior,blocks:Rect[],cafe:boolean){
  p.panel(.154,4.798,2.071,.838,wood)
  if(cafe){
    for(const [l,r,n,s] of blocks.slice(1)){
      const x=(l+r)/2,z=(n+s)/2
      if(r-l<1){
        p.panel(x,z,.487,.464,'#ba7966',.143)
        continue
      }
      const w=r-l-.34,h=s-n-.34
      p.panel(x,z,w,h,'#ce8691',.137)
      p.block(x,z,w-.255,h-.21,'#fff4da',.117)
      p.coffee(x-.514,z-.191);p.coffee(x+.572,z+.232)
      p.disc(x,z,.238,'#f3c05e','#c17d5d',.78)
      p.disc(x+.063,z-.063,.097,'#c86461')
    }
    return
  }
  // Keep the same desk and chair centres as the classroom collision
  // survey, including the three occupied seats left pulled out.
  for(let i=0;i<25;i++){
    const desk=blocks[i*2+1],seat=blocks[i*2+2]
    if(!desk||!seat)break
    const x=(desk[0]+desk[1])*.5,z=(desk[2]+desk[3])*.5
    const back=(seat[2]+seat[3])*.5
    p.panel(x,back,.478,.46,'#b87e65')
    p.panel(x,z,.942,.564,i===1?'#d79386':'#e3b473')
    if(p.scale>18){
      if(i%7===1)p.book(x,z,-.085,paper,.401,.263)
      else if((i*3)%7>4)p.block(x+.278,z+.075,.204,.054,enamel,.018)
    }
  }
  p.panel(-2.293,-3.877,.382,.274,vinyl,.092)
}
function stage(p:Interior){
  for(let i=-6;i<6;i++)for(let j=-4;j<1;j++)
    p.block(i+.5,j+.114,1.009,1.012,(i+j)%2?'#b2a3ad':'#ffefd2')
  for(const s of [-1,1]){
    p.panel(s*4.576,-2.625,1.044,.805,vinyl)
    p.block(s*4.576,-2.615,.898,.512,'#908090',.02,'#4a3e52')
    for(let i=-1;i<=1;i++)p.disc(s*4.579+i*.231,-2.368,.048,'#f6cf81')
    p.panel(s*5.632,0,.812,1.016,'#493a50')
    p.block(s*3.71,.607,5.212,.122,'#6c4b5e')
  }
  for(const x of [-3.8,-1.43,.96,3.74])p.panel(x,.225,.911,.437,'#625267')
  p.panel(.327,-2.979,2.136,1.274,'#8b7985',.119)
  for(const [x,z,r] of [[.336,-2.679,.371],[-.274,-3.11,.283],[.807,-3.159,.235]]){
    p.disc(x,z,r,'#fff0d3','#4a3f5e',1.207)
    p.disc(x,z,r*.758,'#dccbbf')
  }
  for(const x of [-.528,1.177]){
    p.disc(x,-2.685,.291,'#f0bf65','#9e6748')
    p.disc(x,-2.685,.067,'#766066')
  }
  p.panel(-3.62,3.91,2.303,1.874,vinyl)
  if(p.scale>=12)for(let i=0;i<8;i++){
    const x=-4.512+i*.249
    p.block(x,3.869,.042,1.094,'#bdacb6')
    p.block(x,3.571+.404*Math.sin(i*4.774),.126,.118,i%3?paper:'#ef8c81',.018)
  }
}
function bar(p:Interior){
  p.panel(.02,-2.196,5.721,1.016,'#a66c58',.117)
  p.block(.025,-2.129,5.382,.636,'#e2a05d',.035)
  for(const x of [-2.03,-1.206,-.375]){
    p.disc(x,-1.053,.317,vinyl,edge)
    p.disc(x,-1.077,.218,'#987286')
    p.coffee(x,-2.052)
  }
  p.panel(3.499,.543,2.135,1.374,wood)
  p.book(3.287,.591,.13,paper,.756,.483)
  p.coffee(4.148,.259)
}
function domestic(p:Interior,id:Place){
  if(id==='closet'){
    p.panel(.866,.156,.969,.899,wood)
    p.block(.877,-.056,.757,.332,vinyl,.043)
    p.block(.873,-.071,.622,.214,'#bbcde2')
    p.block(.891,.296,.619,.25,vinyl,.029)
    p.panel(.801,-1.239,.777,.715,'#6e5765')
    p.disc(.784,-1.166,.244,'#494050',paper,.68)
    p.disc(.784,-1.166,.084,'#947989')
    p.pillow(-.34,.386,'#a88d97',-.073)
  }else if(id==='genkan'){
    p.panel(3.99,-3.101,.565,1.512,wood)
    p.block(2.711,-2.771,1.248,.549,'#bb8b75',.096,edge)
    for(let i=-1;i<=1;i++)p.block(2.711+i*.321,-2.771,.031,.459,'#f3d3a6')
    p.green(3.887,-5.059,.204)
  }
}
export function printRoom(p:Pen,id:Place,room:RoomSurvey){
  if(p.s<9.2)return
  const art=new Interior(p,id),blocks=room.blocks??[]
  const dressed=!!room.dressed&&room.dressed.blocks===room.blocks
  if(id==='room')bedroom(art,dressed)
  else if(id==='living')living(art)
  else if(id==='school')classroom(art,blocks,dressed)
  else if(id==='stage')stage(art)
  else if(id==='bar')bar(art)
  else if(id==='genkan'||id==='closet')domestic(art,id)
  art.finish()
}

/** Show the full width measured to the window ledges. The inset
 * centre line in the collision survey is the clearance of a body. */
export function printCoach(p:Pen){
  const a=new Interior(p,'train'),q=p.state.g.traffic?.signal
  const open=q&&q.phase!=='running'?-q.side:0
  a.block(0,0,21.022,2.881,'#f6dcb4',.151)
  a.block(0,0,20.571,1.068,paper,.02)
  for(const side of [-1,1]){
    for(const x of [-6.416,0,6.416]){
      a.panel(x,side*1.051,4.388,.803,vinyl,.108)
      for(let i=-2;i<=2;i++){
        const priority=Math.abs(x)>5&&Math.sign(i)===Math.sign(x)&&Math.abs(i)===2
        a.block(x+i*.846,side*1.035,.804,.627,priority?'#bf7179':'#73aaa6',.06)
        a.block(x+i*.846,side*1.184,.72,.064,'#fff9ce79')
      }
    }
    for(const x of doorXs){
      a.block(x,side*.906,1.373,1.127,open===side?'#ffefd0':'#ead7b9')
      a.block(x,side*1.252,1.389,.072,'#ad806c')
      for(let j=-2;j<=2;j++)a.block(x+j*.241,side*1.173,.097,.062,'#ce8b5b')
    }
  }
  a.finish()
}
