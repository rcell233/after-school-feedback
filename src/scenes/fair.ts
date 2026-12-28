import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {PI,half,TAU,damp,smoothstep} from '../engine/math'
import {cutaway,glow} from '../engine/effects'
import {outdoor,sunShaft} from './outside'
import {canopyShade,hedge,pot,tree,bouquet} from './green'
import {fence} from './city'
import {manhole,gutter} from './road'
import {aBoard} from './sidewalk'
import {pane} from './architecture'
import {passer} from './extras'
import {notice} from './campus'
import {bunch,bunting,schoolArrow,candy,aluminium,ivory,text,ink,white} from './schoolTrim'

const awning=paint('fffcf6','cloth',.197,.154),wood=paint('b98053','wood',.16)
const booths=[
  ['たこやき','b72638','fff3e0','６コ   200 円','１−４'],
  ['わたあめ','1885be','ffecec','１本   100 円','２−３'],
  ['チュロス！','f586a3','743d30','１本   150 円','２−１'],
  ['とうもろこし','ffc62d','ba3939','１本   200 円','３−１']
]
function sweets(b:Kit,x:number,y:number,z:number,k:number){
  b.at(x,y,z,[.15,.34*k,-.185+.131*k],()=>{
    b.cyl(0,.278,0,.012,.562,wood,6)
    for(let i=0;i<8;i++){
      const c=i<4?'f7a7c1':k%2===0?'8ee2f7':'fbe693'
      b.oval(.121*Math.sin(i*2.357),.416+.053*i,.104*Math.cos(i*2.357),.281,.279,.311,lit(c,.277),7)
    }
    b.oval(0,.789,0,.354,.276,.331,lit('fff3ea',.187),8)
  })
}
// Each menu illustration is a paper cut-out, including the pink cat on the churro stand.
function special(b:Kit,k:number){
  const [name,c,fg,,room]=booths[k]
  return b.art.make('menu'+k,460,103,g=>{
    function blob(x:number,y:number,w:number,h:number,t:string,a=0){
      g.fillStyle='#'+t;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill()
    }
    const txt=(v:string,x:number,y:number,size:number,col:string,a=0)=>{
      g.save();g.translate(x,y);g.rotate(a)
      g.font='900 '+size+'px "Yu Gothic","Microsoft YaHei",sans-serif'
      g.textAlign='center';g.textBaseline='middle'
      g.fillStyle='#'+col;g.strokeStyle='#'+(k===2?'ffdb92':k===3?'fffcef':'71294c')
      g.lineWidth=6;g.lineJoin='round'
      g.strokeText(v,0,0);g.fillText(v,0,0);g.restore()
    }
    g.fillStyle='#'+c;g.fillRect(0,0,460,103)
    for(let i=0;i<38;i++)for(let y of [4,99])blob(i*12+4,y,3,3,'fff2c9')
    for(let i=0;i<name.length;i++){
      const z=295/name.length
      txt(name[i],56+z*(i+.5),51+3*Math.sin(i*2.811+k),Math.min(69,z+5),fg,.11*Math.cos(i*1.999+k))
    }
    txt(room,34,52,18,ivory,-.24)
    if(k===2){
      for(let s of [-1,1]){
        blob(401+s*16,36,11,22,text,s*.591)
        blob(401+s*16,36,9,18,'ffddd3',s*.591)
        blob(401+s*35,74,9,12,text,.273)
        blob(401+s*35,74,7,10,'ffede4',.273)
      }
      blob(401,56,34,27,text);blob(401,56,32,25,'ffdce1')
      for(let s of [-1,1]){
        blob(401+14*s,52,3,6,text);blob(401+21*s,61,5,3,'ff838f')
        blob(401+4*s,61,5,4,text);blob(401+4*s,59,4,4,'ffdce1')
      }
      blob(401,57,3,3,text)
    }else if(k===0){
      for(let i=0;i<5;i++)blob(369+i*15,74,12,9,'ff8872',i*.888)
      blob(400,45,35,32,'fde6c6');blob(400,45,31,29,'ef5a43')
      for(let x of [389,412])blob(x,39,3,6,text)
      blob(399,58,12,8,'fbd498');blob(400,58,7,4,text)
    }else if(k===1){
      blob(408,63,4,30,ivory,-.314)
      for(let i=0;i<6;i++)blob(400+12*Math.sin(i*2),31+i*5,24,14,['7fffe2','ffcf68','ffa4c5'][i>>1])
    }else{
      for(let s of [-1,1])blob(417,64,9,32,'45ab5c',s*.792)
      blob(398,42,19,33,'ffdf70',-.533)
      for(let i=0;i<18;i++)blob(380+i%3*11+Math.floor(i/3)*4,27+Math.floor(i/3)*8-i%3*4,4,3,'ff903b')
    }
  },.221)
}
function cooking(b:Kit,k:number){
  if(k===0){
    b.box(-.271,.114,0,1.338,.189,.67,ink,.027)
    b.box(-.271,.218,0,1.366,.061,.68,metal('523f3a',.91),.017)
    for(let i=0;i<32;i++){
      const x=-.857+i%8*.167,z=-.233+Math.floor(i/8)*.155
      b.cyl(x,.248,z,.066,.013,'281c25',9)
      if(i%7===0)continue
      b.oval(x,.262,z,.122,.131,.122,metal(i%4?'de9951':'bc5634',.747),7)
      for(let j=0;j<3;j++)b.box(x-.023+j*.024,.317,z,.011,.012,.063,j%2?'68944f':'fff1bb',0,[0,-.49,j*.34])
    }
    for(let x of [-.829,-.432,-.053,.274])b.disc(x,.122,.356,.045,.042,metal('dd6043'))
  }else if(k===1){
    b.cyl(-.49,.152,0,.339,.292,metal('e76a85'),17)
    b.lathe(-.49,.299,0,[[.08,0],[.317,0],[.454,.176],[.451,.211],[.42,.218],[.39,.172],[.271,.045],[.073,.053]],aluminium,22)
    b.cyl(-.49,.414,0,.123,.104,ink)
    b.oval(-.53,.518,.03,.643,.122,.613,ivory,10)
    for(let j=0;j<3;j++)sweets(b,.197+j*.334,.083,0,j)
  }else if(k===2){
    for(let j=0;j<3;j++){
      b.cyl(-.647+.544*j,.181,.076,.113,.327,metal(j===1?'f8b677':'e76778'),12,.182)
      for(let i=0;i<6;i++){
        const a=i*TAU/6,x=-.647+.544*j+.07*Math.cos(a),z=.08+.069*Math.sin(a)
        b.at(x,.251,z,[Math.sin(a)*.244,.314,-Math.cos(a)*.311],()=>{
          b.cyl(0,.188,0,.036,.385,metal('bd6932',.295),7)
          for(let k=0;k<5;k++)b.cyl(.03*Math.cos(k*1.257),.188,.03*Math.sin(k*1.257),.013,.382,k%2?'f2b458':'e48539',5)
        })
      }
    }
  }else{
    b.box(-.222,.073,-.031,1.551,.124,.721,ink,.021)
    b.box(-.231,.143,-.062,1.472,.037,.617,lit('e06943',.466))
    for(let j=0;j<18;j++)b.rod([-.931+j*.082,.18,-.422],[-.931+j*.082,.181,.272],.012,aluminium,5)
    for(let j=0;j<7;j++)b.at(-.853+j*.206,.271,.026,[half,0,0],()=>{
      b.cyl(0,.055,0,.024,.806,wood,6)
      b.cyl(0,-.119,0,.074,.478,metal('ecab3e'),8,.063)
      for(let h=0;h<10;h++)b.cyl(0,-.33+.046*h,0,.081,.037,h%4===0?'cd6742':'feda63',8,.077)
    })
  }
  if(k!==1)for(let j=0;j<2;j++){
    const x=.734+j*.141
    b.cyl(x,.162,-.16,.065,.311,metal(j?'ffe3ad':'b63b41'))
    b.cyl(x,.372,-.16,.071,.109,'e34e57',8,.013)
  }
}

function stall(w:World,x:number,z:number,yaw:number,size:number,k:number){
  const b=w.kit
  const [,c,,price]=booths[k]
  // The tables, food and vendors stay in the court while the canvas,
  // posts, prices over the counter and lights lift together.
  const canopy=b.sight.register({label:'Festival tent '+k,boxes:[[x,z,size,2.884,.12,3.377,yaw]],
    padding:.87,releasePadding:.26})
  b.at(x,0,z,yaw,()=>{
    const r=size*.5-.103
    b.sight.part(canopy,'shell',()=>{
    // The triangular ends, centre stay and tie straps remain visible at eye level.
    for(let s of [-1,1]){
      b.at(r*s,0,0,half,()=>{
        b.shape(0,2.39,0,[[-1.38,0],[1.38,0],[0,.877]],.052,awning)
        b.line([[-1.339,2.315,0],[0,3.189,0],[1.338,2.315,0]],.031,aluminium,7)
        b.box(0,2.347,0,2.646,.066,.066,aluminium)
        for(let t of [-1,1]){
          b.cyl(t*1.284,1.176,0,.034,2.338,aluminium,8)
          b.cyl(t*1.284,.045,0,.157,.089,aluminium,12)
          b.cyl(t*1.284,.099,0,.073,.192,ink,8)
          b.rod([t*1.284,1.937,0],[.888*t,2.333,0],.023,aluminium,6)
          b.ao(t*1.284,.01,0,.641,.611,.728)
        }
      })
      b.box(0,2.846,s*.686,size,.057,1.643,repeat('f9f7ee','cloth',2.141,1.11,.195,.153),0,[s*.565,0,0])
      b.face(0,2.854,s*.741,size*.671,.291,b.art.label('秀 華 高 等 学 校','84746e','',.097,8.0,38),s===1?0:PI,0,-1.006)
      b.box(0,2.388,1.381*s,size,.207,.045,awning)
      const qty=Math.ceil(size/.222)
      for(let i=0;i<qty;i++)b.oval((i+.5)*size/qty-size*.5,2.289,1.379*s,size/qty*1.013,.211,.043,awning,8)
      for(let k=0;k<3;k++)b.box((k-1)*size*.394,2.844,.699*s,.038,.082,1.642,metal('ede9e3',.218),0,[s*.565,0,0])
      b.box(0,2.311,1.312*s,size,.073,.094,aluminium)
      b.box(0,2.053,1.199*s,size*.476,.041,.079,lit('fff3b1',-2.159))
    }
    b.box(0,3.304,0,size+.031,.088,.148,white,.019)
    })
    b.ao(0,.009,0,size*1.238,4.016,.45,true)
    b.box(0,.817,.917,size-.301,.08,.78,wood,.016)
    b.box(0,.394,.931,size-.461,.792,.583,paint(c,'cloth',.147,.065))
    b.ao(0,.014,.999,size+.338,1.538,.641,true)
    const len=Math.min(2.729,size-.229)
    b.sight.part(canopy,'shell',()=>{
    if(k===2||k===0){
      b.box(0,1.975,1.387,len,.596,.067,wood,.012)
      b.face(0,1.975,1.422,len,.601,special(b,k))
      for(let i=-1;i<=1;i++)b.box(i*len*.439,2.258,1.432,.114,.137,.017,'d9c38c',0,[0,0,i*.211])
    }else{
      bunting(b,[-r,2.31,1.36],[r,2.31,1.36],12,.199,18+k)
    }
    })
    b.face(0,.44,1.229,len,.617,special(b,k))
    b.at(0,.853,.948,0,()=>cooking(b,k),Math.min(1.22,(size-.688)/2))
    b.box(size*.336,.639,1.321,.419,.614,.058,'eccb7a',.016)
    const [qtyLabel,yenLabel]=price.split('   ')
    b.face(size*.336,.58,1.359,.393,.54,b.art.make('fair-price-'+k,128,176,g=>{
      g.fillStyle='#'+ivory;g.fillRect(0,0,128,176)
      g.textAlign='center';g.textBaseline='middle'
      g.font='800 34px "Yu Gothic","Microsoft YaHei",sans-serif'
      g.fillStyle='#'+text;g.fillText(qtyLabel,64,52)
      g.font='900 36px "Yu Gothic","Microsoft YaHei",sans-serif'
      g.fillStyle='#bb4334';g.fillText(yenLabel,64,126)
    },.17))
    // A tiny plywood cash tray, napkins, packing boxes and a gas burner.
    for(let j=0;j<2;j++)b.box(-r+.245,.883,.987+j*.144,.284,.078,.138,j?'eddfc7':'555580',.026)
    b.box(-r+.339,.317,-.814,.682,.639,.531,paint('d2a06e','cloth'))
    b.box(-r+.339,.32,-.814,.091,.644,.537,'e0bd83')
    b.cyl(r-.362,.428,-.696,.183,.84,ink,10)
    b.cyl(r-.362,.889,-.696,.17,.156,aluminium,10,.08)
    b.wire([[r-.361,.993,-.697],[r-.281,1.024,-.442],[r-.372,.416,-.214],[r-.454,.258,.419],[r-.682,.893,.886]],.017,'783c49')
  })
  const pend=w.light.lamp([x+1.091*Math.sin(yaw),2.189,z+1.091*Math.cos(yaw)],'ffe196',2.1,4.533)
  w.tune(m=>pend.dim(m==='day'?.421:m==='sunset'?1.584:3.195))
  const haze=glow(w,[x+1.308*Math.sin(yaw),2.162,z+1.308*Math.cos(yaw)],1.873,'ffda92',.063)
  w.frames.push(()=>haze.material.opacity=.063*b.sight.slots[canopy].weight)
  w.block(x,z,2.864,size-.11,.19)
  const seller=w.actor([13,7,11,12][k],x-.131*Math.sin(yaw),z-.131*Math.cos(yaw),x<0?2:6,.931+k*.015)
  seller.solid=false
  w.frames.push((dt,t)=>{
    const f=Math.sin(t*.947+k*2.024)
    seller.dir=(x<0?2:6)+(f<-.168?-1:f>.673?1:0)
    seller.lift=.019*Math.sin(t*3.542)
  })
}
function banner(b:Kit,x:number,z:number,yaw:number,k:number){
  const [name,c,fg]=booths[k]
  b.at(x,0,z,yaw,()=>{
    b.box(0,.092,0,.416,.174,.436,white,.063)
    b.cyl(0,1.431,0,.022,2.856,aluminium,6)
    b.box(.304,2.796,0,.731,.032,.032,aluminium)
    b.box(.327,1.894,0,.567,1.724,.036,{...paint(c,'cloth',.201,.193),wind:.073})
    const n=name.length
    const vertical=b.art.make('fair-nobori-'+k,96,288,g=>{
      g.clearRect(0,0,96,288)
      g.font='900 '+Math.min(54,Math.floor(250/n))+'px "Yu Gothic","Microsoft YaHei",sans-serif'
      g.textAlign='center';g.textBaseline='middle'
      g.fillStyle='#'+fg
      for(let i=0;i<n;i++)g.fillText(name[i],48,(i+.5)*(288/n))
    },.121)
    b.face(.325,1.911,.023,.52,1.563,{...vertical,wind:.073})
    for(let i=0;i<5;i++)b.box(.037,1.149+i*.389,0,.078,.052,.042,white)
    b.ao(0,.006,0,.915,.847,.491)
  })
}
function ground(w:World){
  const b=w.kit
  b.box(-.135,-.232,6.093,18.698,.433,12.168,repeat('bb957c','paver',11.831,7.462))
  b.flat(.013,0,6.102,17.946,12.268,repeat('ead4b3','paver',12.674,9.341,.174))
  b.flat(-8.061,.004,8.178,1.937,3.173,repeat('c5b9a6','pavement',1.781,2.096))
  for(let k=0;k<8;k++){
    const x=-8.137+k*2.311
    b.box(x,.019,.314,2.317,.044,.289,repeat('aaa49a','concrete',1.531,.226))
    if(k%3===0)gutter(b,x,.045,.317,.851)
  }
  manhole(b,1.164,.023,2.478,.337)
  for(let j=0;j<=6;j++)for(let i=0;i<12;i++){
    const x=-6.641+((i*11+j*37)%79)*.151,z=1.151+j*1.441+Math.sin(6.897*i)
    b.flat(x,.019,z,.053,.028,paint(candy[(i*3+j*4)%8],'cloth'),.978*i+3.089*j)
  }
  // In the east the court ends at the school wall. A net keeps the balls out
  // of the lane, and the banners of the food classes hang where people in the
  // lane can read them as well.
  b.at(9.587,.013,5.827,half,()=>hedge(b,0,0,0,10.571,.973,true,771,.617))
  fence(b,10.057,.011,6.061,11.713,2.713,'6f8587',half)
  b.section('Festival court: banners on the net',()=>{
    const signs:[string,string,string][]=[['ラ ー メ ン','fc6626','fff2d9'],['第31回 秀華祭','d93746',ivory],['わ た あ め','3985a9',ivory]]
    for(const [i,[name,c,fg]] of signs.entries())b.at(10.057,1.737,2.373+i*3.721,half,()=>{
      b.box(0,0,0,2.913,.831,.026,{...paint(c,'cloth',.171,.09),wind:.021})
      for(const s of [0,PI])b.label(0,0,s?-.029:.029,2.713,.671,name,fg,'',.137,s)
      for(const s of [-1,1])for(const v of [-1,1])b.cyl(s*1.431,v*.377,0,.021,.047,'d9d2c4',6,.021,[half,0,0])
    })
    bunting(b,[10.02,2.79,.41],[10.02,2.79,11.73],27,.231,8)
  },.536)
  // Back return of the entrance block, above the doors of the shoe hall.
  const upper=w.moving(b=>{
    b.section('Festival court: above the shoe hall',()=>{
      for(let j=0;j<3;j++){
        const y=4.337+j*3.272
        b.box(-7.648,y+1.629,-.073,13.271,3.276,.29,repeat('e6e1d2','stucco',7,2))
        b.box(-7.562,y-.026,.089,13.38,.197,.519,aluminium)
        for(let i=0;i<4;i++)pane(b,-2.644-3.222*i,y+1.627,.083,2.913,1.728,3,'999290',.514)
      }
      b.box(-4.832,7.285,.296,1.089,4.682,.054,paint('d93746','cloth',.129))
      b.face(-4.818,7.32,.337,.64,4.28,b.art.make('fair-takoyaki-v',96,512,g=>{
        g.clearRect(0,0,96,512);g.font='900 52px "Yu Gothic","Microsoft YaHei",sans-serif'
        g.textAlign='center';g.textBaseline='middle';g.fillStyle='#'+ivory
        for(let j=0;j<8;j++)g.fillText('TAKOYAKI'[j],48,34+j*63)
      },.203))
      b.box(-8.141,6.875,.291,1.11,3.814,.073,paint('f8f9ea','cloth',.229))
      b.face(-8.129,6.87,.341,.76,3.56,b.art.make('fair-gelato-v',112,448,g=>{
        g.clearRect(0,0,112,448);g.font='900 66px "Yu Gothic","Microsoft YaHei",sans-serif'
        g.textAlign='center';g.textBaseline='middle'
        for(let j=0;j<5;j++){g.fillStyle='#'+candy[(j*3+1)%8];g.fillText('ジェラート'[j],56,48+j*88)}
      },.198))
    },0.536)
  })
  cutaway(w,upper,()=>w.observer==='fair'&&Math.cos(w.streetYaw)>=0?1:0)
  b.box(4.416,.397,12.035,11.662,.867,.496,repeat('af7764','brick',6.547,.467))
  fence(b,4.441,.843,12.038,11.637,1.536,'635759')
  hedge(b,4.312,.435,11.802,11.333,1.146,true,516,.728)
  b.box(-5.194,.416,11.94,8.244,.829,.476,repeat('b96454','brick',4.172,.541))
  hedge(b,-4.96,.344,11.873,8.374,1.114,false,228,.774)
  b.section('Fair: rear bulletin wall',()=>b.at(-8.696,0,10.866,half,()=>{
    b.box(0,1.678,-.187,2.511,3.481,.368,repeat('9e999c','stucco',1.663,2.419))
    notice(b,0,1.923,.025,1.827,1.111,168,'674549')
  }),.916)
  for(const s of [-1,1]){
    const leafy=w.moving(b=>b.section('Festival: entrance trees',()=>{
      tree(b,7.996*s,.015,11.941,7.887,s===1?558:604,s===1?0:1,.878)
      tree(b,9.429*s,.027,11.703,6.739,s===1?616:723,1,.716)
    },.283))
    cutaway(w,leafy,()=>w.observer!=='fair'?1:(1-smoothstep(w.player.z,4.899,8.089))*(1-smoothstep(w.player.x*s,.846,3.091)))
  }
  canopyShade(w,4.973,9.716,8.523,5.311,214)
  canopyShade(w,-5.707,8.914,6.891,4.481,384)
  sunShaft(w,[8.172,7.476,4.741],[3.761,.019,7.114],2.534,.179)
}

function party(w:World){
  const b=w.kit
  const rows=[
    [-7.247,1.936,half,3.115,0],[-7.247,5.135,half,3.125,1],
    // Leave a landing across the entire entrance between the planters.
    [7.448,3.43,-half,3.4,2],[7.448,7.34,-half,4.22,3]
  ]
  for(const [x,z,yaw,size,k] of rows)stall(w,x,z,yaw,size,k)
  banner(b,-5.246,3.188,.239,0);w.block(-5.246,3.188,.364,.419,.197)
  banner(b,5.347,8.879,-.454,3);w.block(5.347,8.879,.401,.418,.198)
  b.at(-5.633,.002,6.352,.116,()=>aBoard(b,0,0,0,0,'２−３','レインボー','be5766','¥ 100'))
  w.block(-5.537,6.312,.697,.643,.175)
  schoolArrow(b,-7.851,3.417,6.763,.221,'← 体育館','b93a52',1.846)
  schoolArrow(b,-7.897,2.916,6.753,.221,'渡り廊下','396358',1.435)
  b.box(-8.236,1.71,6.499,.073,3.443,.075,ink)
  bunch(w,-5.75,.814,6.468,7,13,2.45);bunch(w,5.936,.711,4.92,9,4,2.49)
  b.section('School fair entrance flags',()=>bunting(b,[-8.822,4.68,.392],[-.094,4.54,.506],26,.24,2),.799)
  b.section('School fair canopy flags',()=>bunting(b,[-.094,4.54,.506],[8.981,4.68,.613],29,.25,4),.799)
  b.section('Fair: overhead pennants',()=>{
    bunting(b,[-7.847,4.35,6.45],[-.526,4.38,8.11],17,.36,1)
    bunting(b,[-.526,4.38,8.11],[7.514,4.55,9.639],19,.42,7)
    for(const [x,y,z] of [[-7.847,4.35,6.45],[7.514,4.55,9.639]])b.cyl(x,y*.5,z,.042,y+.11,white,7)
  },{padding:.82,releasePadding:.29})
  for(let s of [-1,1]){
    const x=s*2.521
    b.box(x,.327,11.001,3.321,.65,.842,repeat('ba745b','brick',2.133,.532))
    b.box(x,.669,11.005,3.444,.096,.987,white,.026)
    bouquet(b,x-.491,.71,10.973,.352,'e58b5c',76)
    pot(b,x+.516,.713,10.976,.336,'edac65',3)
    w.block(x,10.981,3.384,1.221)
  }
  b.box(.121,.672,11.168,.104,1.356,.128,ink)
  schoolArrow(b,.098,1.753,11.127,-.27,'体育館 ←','ae3c56',1.914)
  schoolArrow(b,.097,1.226,11.131,-.27,'正 門 ↑','326b62',1.363)
  w.block(.119,11.17,.262,.241,.19)
  b.flat(-3.565,.031,8.197,2.294,.662,b.art.label('◀ 体育館',ivory,'a43d50',.171,3.434,39))
  b.flat(4.459,.056,.936,1.533,.437,b.art.label('正 門  ↑',ivory,'336765',.143,3.411,35))
  // Small groups come and go, pausing on the queue side of the counters.
  passer(w,13,[[-4.728,2.184,4.163,6],[-2.871,3.501],[-1.894,6.67],[-3.336,7.943],[-6.638,8.161,3.162,6],[-2.753,8.729],[-3.632,4.12]],1.049,.981)
  passer(w,7,[[4.154,1.446,3.48,4],[2.63,4.832],[2.729,7.288],[4.578,7.082,5.419,2],[3.721,3.631]],1.091,.989)
  passer(w,12,[[-3.823,5.751,3.324,6],[-3.826,6.7],[.178,8.895],[3.284,8.712,2.948,1],[1.281,7.291]],.887,1.033)
  passer(w,11,[[4.843,2.459,4.094,2],[4.03,3.25],[.062,3.059],[-3.267,1.006,4.803,4],[.897,1.628],[3.568,2.089]],.942,1.031)
  passer(w,7,[[1.948,9.052,4.155,6],[-1.266,9.168],[-3.876,7.373],[-4.779,4.431,3.716,6],[1.176,5.46]],1.097,.896)
  const queue:[[number,number,number,number,number],...[number,number,number,number,number][]]=[
    [7,3.763,6.376,2,.93],[13,2.831,6.153,2,.897],[11,-5.237,1.564,6,1.076],
    [12,-4.871,2.567,6,1.02],[13,-4.976,4.782,6,.967],[7,2.469,2.174,1,.919],
    [12,-.491,1.59,5,.911],[7,-.117,2.25,5,.878],[11,4.961,8.064,1,.858]
  ]
  for(const [id,x,z,f,s] of queue){
    const a=w.actor(id,x,z,f,s);a.solid=false
    if(id===7||id===13)a.wear('junior')
    w.frames.push((dt,t)=>a.dir=f+(Math.sin(t*1.227+x*1.371)>.723?1:0))
  }
  const cotton=w.moving(b=>sweets(b,0,0,0,2))
  let until=0
  w.frames.push((dt,t)=>{
    const p=w.player
    until=Math.max(0,until-dt)
    cotton.visible=w.active&&until>0
    cotton.position.set(p.x+.418,p.ground+.679+.027*Math.sin(11*t),p.z+.276)
    cotton.rotation.z=.071*Math.sin(t*4)-.134
  })
  w.hot('买一朵彩虹棉花糖',-5.664,5.214,{kind:'inspect',r:1.585,stamp:'彩虹比脸还大',lines:['蓝色是汽水，粉色是草莓，黄色是菠萝。','隔着糖丝看出去，好像整个中庭都被打了柔光。'],effect:()=>{until=44}})
  w.inspect('章鱼烧烤盘',-5.764,1.76,['数到第三十二个洞，铁签飞快一拨。','最后一份卖完了。放学后还会再烤一盘。'],'最后一盒',1.476)
  w.inspect('猫咪吉事果',5.845,3.43,['立牌的背面全是没画好的猫。最下面写着「一人只能试吃一次」。'],'试吃员',1.617)
  w.inspect('烤玉米的香味',5.934,7.34,['刷上酱油的那一下，连体育馆里调音的贝斯声都听不见了。'],'再来一根',1.572)
  w.hot('从树梢看秀华祭',-.223,10.351,{kind:'snap',r:1.364,stamp:'校舍之间',effect:()=>{
    const v=w.view
    w.camera([-.754,2.453,4.362],20.552,24.847,19.836,{followX:0,followZ:0,fov:24.416})
    w.endPhoto=()=>{w.view=v;w.endPhoto=undefined}
  }})
}
export function fair(w:World){
  w.entry={x:-1.721,z:5.967,dir:7}
  w.bounds=[-8.8,8.836,0,11.197]
  // The stalls have their own footprints. Only the building line and
  // gallery need a setback, cut by the three real passages in the plan.
  w.restrict=(x,z)=>z>=.31&&x>=-8.49
  w.block(-8.846,10.866,.416,2.511,.174)
  w.block(7.514,9.639,.084,.084,.168)
  w.camera([-.936,1.826,5.341],17.88,26.331,17.043,{followX:.959,followZ:.964,xMin:-8.122,xMax:5.377,zMin:-.587,zMax:9.515,fov:25.492})
  outdoor(w,{span:27.836,center:[-.317,2.238,5.529],focus:2.362,falloff:.801,blur:1.318,horizon:.74,fog:[24.731,43.751]})
  ground(w);party(w)
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const k=smoothstep(w.player.x,-1.37,4.327),j=smoothstep(Math.abs(w.player.x),1.798,4.629)
    w.view.yaw=damp(w.view.yaw,17.043+6.163*j-(39.171+12.863*j)*k,5.252,dt)
    w.view.pitch=damp(w.view.pitch,26.331-4.997*j,4.684,dt)
    w.view.width=damp(w.view.width,17.88-6.517*j,5.097,dt)
    w.view.target[0]=damp(w.view.target[0],-.936-.973*j+1.372*k,4.953,dt)
  })
}
