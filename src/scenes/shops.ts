import type { Kit } from '../engine/geometry'
import { paint,metal,lit,repeat,sticker,shelf,stall } from '../engine/art'
import { half,PI,rng,sample } from '../engine/math'
import { pane,spout } from './architecture'
import { pot,bouquet } from './green'
import { patch } from './textiles'

const silver=metal('b8b4b3'),hardware=metal('584d55'),ink='272337',wood=paint('8d5842','wood',.17)

export function sunshade(b:Kit,x:number,y:number,z:number,w:number,d:number,red:string,white=red,deep=.478){
  const n=Math.floor(w/.281)
  b.at(x,y,z,0,()=>{
    b.box(0,0,0,w+.101,.141,.198,hardware)
    for(let i=0;i<n;i++){
      const span=w/n,l=(i-(n-1)*.5)*span,c=i%2?red:white
      const p=paint(c,'cloth',.041,.117)
      patch(b,1,6,(s,t)=>[l+(s-.5)*span,-deep*(1-t)**1.44,d*(1-t)],p)
      patch(b,6,1,(s,t)=>[l+(s-.5)*span,-deep-(1-t)*(.156+.069*Math.sin(s*PI)),d+.008*(1-t)],p)
    }
    b.box(0,-deep-.017,d-.054,w+.017,.055,.055,hardware)
    for(let s of [-1,1]){
      let x=(w*.5-.072)*s
      b.rod([x,-deep-.726,0],[x,-deep-.019,d-.066],.023,hardware)
      b.rod([x,-.032,0],[x,-deep-.02,d-.057],.02,silver)
    }
  })
}

export function projectingSign(b:Kit,x:number,y:number,z:number,title:string,c:string,fg:string,side:number,h=1.668){
  b.at(x,y,z,side*half,()=>{
    b.box(0,0,0,.762,h,.223,hardware,.027)
    for(const s of [-1,1]){
      // In this rotated frame (+side) aims back at the fascia. Tie the
      // bracket to the wall even on the shop with the deep return.
      b.box(side*z*.5,.377*h*s,0,z+.018,.054,.089,hardware)
      b.at(0,0,s*.103,s===1?0:PI,()=>{
        b.box(0,0,0,.662,h-.089,.026,lit(c,-.797))
        const d=Math.min(.478,(h-.152)/title.length)
        for(let j=0;j<title.length;j++){
          b.label(0,-(j-(title.length-1)/2)*d,.016,d*1.224,d*1.138,title[j],fg,'',.52,0,0,'sans-serif',31)
        }
      })
    }
  })
}

export function awningDoor(b:Kit,x:number,z:number,w:number,c:string,sign='OPEN'){
  // Thin brass stiles around a dark glazed inset.
  b.at(x,0,z,0,()=>{
    b.box(0,1.321,0,w+.107,2.653,.099,ink)
    b.box(0,1.284,.082,w,2.536,.073,paint(c,'wood',.239))
    b.face(0,1.477,.123,w-.21,1.937,paint('624c52','glass',.34,-.256))
    for(const s of [-1,1]){
      b.box(s*(w*.5-.089),1.306,.137,.048,2.432,.053,c)
      b.box(s*.478*(w*.5-.093),1.496,.139,.039,1.958,.028,c)
    }
    for(let j=0;j<3;j++)b.box(0,.541+j*.937,.141,w-.167,.048,.033,c)
    b.box(-w*.354,1.166,.177,.039,.584,.093,metal('c5945b'))
    b.line([[.021,1.688,.152],[.14,2.013,.166],[.267,1.69,.152]],.006,'875948',5)
    b.label(.144,1.616,.161,.462,.198,sign,'fff2cf','9a3641',.292,.021,.076,'Georgia')
    b.flat(0,.012,.352,w*.987,.511,paint('48444c','cloth',.081))
  })
}

export interface Shop {
  title:string,style:number,accent:string,trim:string,wall:string,symbol?:string,seed:number,
  shade?:string,storeys?:number,marquee?:string,plain?:boolean,logotype?:string,pitched?:boolean
}
/** The upper storey is one solid box. Close it with a roof of its own, so
 * that the cladding of the walls does not run on across the top. */
function storeRoof(b:Kit,W:number,top:number,s:Shop){
  const D=4.616,z=-2.193,edge='a39c96'
  if(s.pitched){
    const run=D*.5+.283,rise=run*.412,slope=Math.atan2(rise,run),slate=repeat('626e7b','shingle',W*.571,1.583,.093)
    b.shape(0,top,z,[[-D*.5,0],[D*.5,0],[0,rise-.057]],W-.011,paint(s.wall,'stucco'),0,[0,half,0])
    for(const t of [-1,1]){
      b.box(0,top+rise*.5+.021,z+t*run*.5,W+.217,.117,Math.hypot(run,rise)+.043,slate,0,[t*slope,0,0])
      b.box(0,top+.013,z+t*(run+.003),W+.231,.094,.075,'8b7f78')
    }
    b.box(0,top+rise+.071,z,W+.243,.143,.231,'565f6c')
    return
  }
  b.box(0,top+.019,z,W-.137,.061,D-.131,repeat('9c9994','concrete',W*.347,1.593,.071))
  for(const t of [-1,1]){
    b.box(0,top+.093,z+t*(D*.5-.057),W+.037,.227,.149,edge)
    b.box(t*(W*.5-.057),top+.093,z,.149,.227,D-.071,edge)
  }
  if(W>3.7){
    // Compressor and vent of the shop below.
    const u=(s.seed%2?.217:-.193)*W
    b.box(u,top+.401,z-.913,.973,.713,.437,'d3d4cc',.021)
    b.disc(u-.141,top+.407,z-.683,.263,.021,'59626b',14)
    b.cyl(-u,top+.309,z-.514,.117,.531,'8c9094',9)
    b.cyl(-u,top+.603,z-.514,.183,.093,'777c82',9,.121)
  }
}
export function store(b:Kit,width:number,s:Shop){
  const r=rng(s.seed*466),W=width,c=s.accent,frame=paint(s.trim,'wood',.211)
  const tile=['brick','mosaic','siding','stucco'][s.seed%4]
  // Recess the display, and put shallow solid merchandise between jambs.
  const div=W-.191,doorW=Math.min(1.31,W*.258),left=s.seed%2===0?1:-1
  const center=doorW*.5*left
  const sw=div-doorW
  b.box(0,1.686,-2.471,W,3.417,3.751,repeat('866156','siding',2,1.418))
  b.box(0,.064,-.146,W,.134,1.322,repeat('d0beaa','pavement',2.983,.656))
  b.box(0,3.326,0,W,.243,1.027,frame,.016)
  for(let x of [-W/2+.09,W/2-.09])b.box(x,1.592,.013,.178,3.13,.619,frame)
  b.box(center,.391,-.046,sw,.619,.684,frame)
  b.box(center,.681,.169,sw+.092,.072,.421,wood,.009)
  b.face(center,1.662,-.564,sw,2.609,s.style<4?shelf(s.style,.703):stall(s.style-4,.718))
  b.box(center,2.906,.021,sw,.168,.449,frame)
  const n=Math.ceil(sw/1.568)
  for(let j=0;j<=n;j++){
    let x=center+(j/n-.5)*sw
    b.box(x,1.748,.196,.069,2.117,.096,frame)
    b.box(x-.018,1.748,.247,.009,2.062,.017,'d9b174')
  }
  for(let j=0;j<3;j++){
    const x=center+(j-1)*sw*.286
    b.cyl(x,2.706,-.126,.012,.288,ink,7)
    b.cyl(x,2.535,-.125,.163,.138,c,12,.033)
    b.oval(x,2.46,-.125,.124,.171,.117,lit('ffe1a7',1.993))
  }
  for(let i=0;i<Math.floor(sw/.612);i++){
    const x=center-sw/2+.339+i*.6
    if(s.style===0||s.style===2||s.style===1||s.style===5){
      b.box(x,.773,.15,.569,.175,.41,wood)
      b.face(x,.978,.135,.473,.543,sticker((i+s.seed)%18,.137),0,0,-.189)
      b.face(x,.781,.36,.161,.078,'ffdd97')
    }else if(s.style===6){
      if(i%2)bouquet(b,x,.717,.138,.639,'9e9c9d',i)
      else pot(b,x,.735,.131,.616,'cd8565',4)
    }else{
      b.cyl(x,.852,.09,.151,.239,i%2?'c59158':'943c33',12,.162)
      b.cyl(x,.992,.09,.161,.059,'aa8254')
      b.label(x,.863,.253,.162,.139,i%2?'特選':'本日','673536','f4d796',.145)
    }
  }
  awningDoor(b,-left*(div/2-doorW*.5),.109,doorW,'734d3b')
  b.box(0,3.089,.263,W-.111,.694,.226,metal(c,.235),.022)
  b.box(0,3.089,.373,W-.219,.603,.034,lit(c,-.619),.011)
  b.label(0,3.094,.407,W*.879,.596,s.title,'fff3c8','',.518,0,0,s.logotype||'Georgia')
  for(let j=0;j<3;j++){
    const x=W*.316*(j-1)
    b.rod([x,3.484,.294],[x,3.484,.711],.021,hardware)
    b.cyl(x,3.447,.724,.099,.116,ink,10,.073)
    b.cyl(x,3.382,.724,.094,.018,lit('ffe2ab',-3.104))
  }
  if(s.shade)sunshade(b,0,2.769,.289,W-.194,1.119,s.shade,s.plain?s.shade:'ffebc3',.391)
  if(s.symbol)projectingSign(b,-left*(W/2-.052),4.584,.848,s.symbol,c,'fff5db',1,1.812)
  const floors=s.storeys??2
  b.box(0,3.487+floors*1.448,-2.193,W,2.917*floors,4.616,repeat(s.wall,tile,W/2.606,1.29*floors))
  for(let i=0;i<floors;i++){
    let h=4.891+i*2.894
    for(let t of [-1,1])pane(b,t*W*.218,h,.158,W*.327,1.538,2,'8c888b',r()>.46?.615:.066,false,s.seed%3===1)
    b.box(0,h+1.401,.199,W+.051,.117,.473,metal('827275'))
    b.box(0,h+1.356,.44,W,.197,.076,paint(s.wall==='ffffff'?'875648':'c4b9ac','steel'))
  }
  storeRoof(b,W,3.487+floors*2.9065,s)
  spout(b,W*.5-.134,.319,3.494+floors*2.908,'736761')
  if(s.marquee){
    b.box(0,6.377,.466,W*.785,.752,.146,hardware)
    b.label(0,6.385,.544,W*.733,.632,s.marquee,'f8ecdc',c,.624)
  }
  b.ao(0,.008,.367,W*1.369,1.772,.782,true)
}


function jacket(b:Kit,c:string,hoodie:boolean){
  // Shoulder form on a hanging rail, hem and turned-back sleeves.
  const coat=paint(c,'cloth',.033)
  b.wire([[0,.194,0],[.054,.257,0],[0,.328,0],[-.081,.284,0],[-.033,.196,0],[0,.126,0]],.008,silver,11,5)
  b.line([[-.291,-.015,0],[0,.128,0],[.295,-.015,0]],.017,wood)
  b.shape(0,0,0,[[-.086,.064],[-.312,-.022],[-.434,-.482],[-.345,-.526],[-.228,-.282],[-.252,-.679],
    [-.074,-.706],[.216,-.676],[.227,-.236],[.326,-.571],[.438,-.524],[.309,-.021],[.092,.061]],.136,coat,.011)
  b.box(0,-.681,.019,.492,.037,.152,paint(c,'cloth'),.009)
  for(let s of [-1,1]){
    b.rod([s*.181,-.522,.077],[s*.111,-.616,.084],.011,'65616c',4)
    b.rod([s*.239,-.141,.073],[s*.185,-.318,.073],.007,'484051',5)
  }
  if(hoodie){
    b.oval(0,.081,-.041,.372,.217,.224,paint('d3d8d7','cloth'))
    b.wire([[-.118,.108,.076],[0,-.011,.129],[.118,.108,.078]],.026,'eaf0e9',8)
    for(let s of [-1,1])b.rod([s*.039,.001,.114],[s*.057,-.242,.103],.007,'6b727a',5)
    b.label(0,-.285,.095,.44,.179,'DONDON','c33628','',.072,0,.057,'Impact')
    b.box(.277,-.141,.083,.098,.137,.012,'f4e1ad',0,[0,0,-.213])
    b.box(.28,-.125,.094,.073,.023,.008,'ac5845',0,[0,0,-.213])
    b.box(0,-.519,.078,.279,.121,.022,'b6c3c1',.013)
  }else{
    b.shape(0,0,.081,[[-.132,.058],[.144,.058],[.018,-.267]],.006,'fcf4df')
    b.box(.007,-.448,.08,.017,.407,.009,'514248')
    for(let j=0;j<4;j++)b.disc(-.023,-.263-j*.119,.089,.012,.008,'d5b478',6)
  }
}
export function clothing(b:Kit,seed:number,feature?:number){
  const r=rng(seed),h=feature===undefined?1.69:1.936
  b.rod([-.996,h,0],[.994,h,0],.022,silver)
  for(const t of [-1,1]){
    b.rod([.973*t,.112,0],[.973*t,h+.052,0],.023,silver)
    b.rod([.973*t,.093,-.334],[.973*t,.093,.334],.022,hardware)
    for(const s of [-1,1])b.disc(.973*t,.049,.287*s,.047,.063,ink,7)
  }
  b.rod([-.967,.115,0],[.964,.115,0],.023,hardware)
  // Face the piece with the red print towards the entrance. Leave its
  // shoulders free and keep every hanger hooked over the same rod.
  if(feature!==undefined)b.at(feature,h-.339,0,0,()=>jacket(b,'d2d5d6',true),1.172)
  const n=feature===undefined?9:4
  for(let j=0;j<n;j++){
    const c=sample(['464257','2e2c3b','594837','ae7564','5e8d87','d39342','5a6972','945955','413841','dad1b3'],r())
    b.at(-.828+.198*j,h-.284-r()*.009,0,1.281+r()*.127,()=>jacket(b,c,false))
  }
  b.ao(0,.012,0,2.885,1.62,.731,true)
}
export function capsuleToys(b:Kit,x:number,y:number,z:number,yaw:number,cols=3,rows=3){
  const colors=['e78f57','297da3','c9424f','568966','dfa44a']
  b.at(x,y,z,yaw,()=>{
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const u=(i-(cols-1)*.5)*.496,h=j*.716
      b.at(u,h,0,0,()=>{
        const c=colors[(i+3*j)%5]
        b.box(0,.358,0,.478,.698,.409,metal('e3dacf',.17),.034)
        b.box(0,.438,.193,.417,.358,.053,'abb3b2')
        b.face(0,.432,.226,.371,.327,sticker(j+3*i,.286))
        b.box(0,.652,.046,.492,.082,.449,c,.023)
        b.box(0,.167,.209,.416,.193,.056,'beb1a2',.011)
        b.disc(-.074,.176,.266,.084,.061,c,12)
        b.box(-.074,.176,.297,.137,.037,.041,'ede5d4',.011,[0,0,.5*i-.8*j])
        b.box(.113,.147,.236,.122,.119,.047,'655061',.009)
        b.box(.112,.176,.272,.032,.019,.008,'ede5d7')
        b.label(.104,.252,.241,.142,.066,'¥200','bd3c36','f3eacb',.193,0,0,'Impact',21)
      })
    }
    b.box(0,.022,0,.497*cols,.047,.471,hardware,.016)
    b.ao(0,.002,0,.731*cols,.926,.634,true)
  })
}
export function lantern(b:Kit,x:number,y:number,z:number,text:string,c='ea513c',size=1){
  b.at(x,y,z,0,()=>{
    const red=lit(c,-1.638)
    b.rod([0,.4,0],[0,.632,0],.012,hardware)
    b.cyl(0,.009,0,.179,.883,ink)
    b.lathe(0,0,0,[[.163,-.381],[.248,-.294],[.28,-.136],[.28,.163],[.23,.31],[.143,.401]],red,18)
    for(let j=-4;j<5;j++)b.ring(0,.075*j,0,.243+.039*Math.cos(j*.391),.006,'7a3632',[half,0,0],16)
    for(let j=0;j<text.length;j++){
      const h=.541/text.length
      b.label(0,-(j-(text.length-1)*.5)*h,.298,h*1.36,h*1.286,text[j],'381e29','',.084,0,0,'serif',38)
    }
  },size)
}
