import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,PI,rng} from '../engine/math'
import {ahead} from '../engine/packet'
import {payAtCounter,upstairsDesk,tray,tillScale} from './ochanoTrial'
import {chrome,cocoa,dark,honey,paper,rim,shades} from '../city/ochanoStock'

const silver=metal('cbc2ab',.682),gold=metal('dbaa71',.589),leather=paint('492e29','cloth',.277)
const cables=['d34891','e6883f','1da29e','e4ae59','784695','3bb271','87acda','a86247','ad3523']
function strap(b:Kit,j:number){
  const tone=['a85942','66433b','eac8a3','9c5742','52393b','ec8ca5','473637','bb7429','838d55','906250'][j]
  return b.art.make('belt-pattern-'+j,20,236,d=>{
    const pix=(x:number,y:number,w:number,h:number,c:string)=>{
      d.fillStyle='#'+c;d.fillRect(x,y,w,h)
    }
    pix(0,0,20,236,tone)
    pix(0,0,1,236,'523c36');pix(19,0,1,236,'352730')
    for(let i=2;i<236;i+=4){
      pix(1,i,1,2,'efd4b1');pix(18,i,1,2,'f2d6b3')
    }
    if(j===5)for(let i=0;i<6;i++){
      const y=10+i*39
      for(let v=0;v<39;v++){
        const dx=Math.round(8*Math.abs(v-19)/19)
        pix(2+dx,y+v,16-2*dx,1,i%2?'9e726b':'f6c8b9')
      }
      const fur=i%2?'fff1d4':'503940',eye=i%2?'4e3736':'ffecb7'
      pix(4,y+15,12,8,fur);pix(6,y+23,8,2,fur)
      pix(4,y+12,2,4,fur);pix(6,y+14,2,2,fur)
      pix(14,y+12,2,4,fur);pix(12,y+14,2,2,fur)
      pix(6,y+18,2,2,eye);pix(12,y+18,2,2,eye);pix(9,y+21,2,1,eye)
    }
    else if(j===2||j===9){
      for(let i=0;i<35;i++){
        const y=3+i*7
        pix(i%2?4:8,y,8,2,i%3===2?'6e473a':'a65335')
        pix(i%2?8:4,y+2,8,2,i%3===2?'6e473a':'a65335')
      }
    }else if(j===8){
      for(let i=0;i<27;i++)pix(i%2?3:11,i*9,4,4,'f9ebbb')
    }else if(j===0||j===3||j===7){
      for(let i=0;i<18;i++){
        pix(2,i*13,16,1,'d6a173');pix(2,i*13+4,16,3,'5a3b33')
      }
    }
  },.176)
}
function display(b:Kit){
  b.box(0,.139,0,1.215,.237,3.175,cocoa)
  b.box(0,.276,0,1.247,.043,3.182,honey)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      b.cyl(.573*s,1.061,1.534*t,.021,1.898,silver,6)
      b.box(.542*s,.071,1.487*t,.113,.14,.159,rim)
      b.cyl(.573*s,1.499,1.534*t,.039,.038,rim,6)
    }
    b.box(0,1.972,1.539*s,1.187,.047,.071,chrome)
    b.box(.573*s,1.972,0,.036,.037,3.126,chrome)
  }
  b.box(0,1.252,1.409,1.161,1.379,.064,leather)
  for(let j=0;j<10;j++){
    const u=(j-4.5)*.113,h=1.234-.09*Math.cos(j*7.53)
    b.at(u,1.9,1.49,[.021,0,(j%3-1)*.014],()=>{
      b.rod([0,0,-.093],[0,0,.127],.011,chrome,6)
      b.box(0,-h/2,0,.101,h,.038,leather)
      b.face(0,-h/2,.022,.094,h,strap(b,j))
      b.box(0,-h-.038,.008,.078,.096,.028,leather)
      b.disc(0,-h-.048,.029,.011,.008,chrome,6)
      if(j%3===0)b.box(0,-.251,.031,.105,.047,.016,chrome)
    })
  }
  b.box(0,2.047,1.429,1.247,.207,.121,cocoa)
  b.label(0,2.057,1.493,1.162,.171,'STRAPS',paper,'a5453a',.519,0,0,'serif',21)
  // The side facing the central aisle carries zip bags and coiled cables.
  b.at(.062,0,-.141,half,()=>{
    b.box(0,1.113,-.047,2.732,1.651,.073,rim)
    b.face(0,1.12,0,2.716,1.59,repeat('ccc4ab','mesh',5,3,.242))
    for(let i=0;i<3;i++){
      const y=.46+i*.501
      for(let j=0;j<8;j++){
        const x=(j-3.5)*.341,c=cables[(i*11+j)%9]
        b.box(x,y+.049,.366,.264,.324,.096,paint(c,'steel',.389))
        b.box(x,y+.231,.299,.023,.021,.316,chrome)
        b.face(x,y+.174,.42,.21,.036,paper)
        b.disc(x,y+.015,.422,.101,.014,paper,8)
        b.ring(x,y+.015,.438,.076,.017,c,[0,0,0],10)
      }
      b.box(0,y-.142,.221,2.742,.041,.495,silver)
      b.box(0,y-.061,.509,2.758,.026,.02,chrome)
    }
    b.label(0,1.888,.434,2.334,.176,'アクセサリー・チューナー',paper,'574544',.394,0,0,'sans-serif',21)
  })
  b.at(-.346,0,-.051,-half,()=>{
    for(let i=0;i<4;i++)b.box(0,.382+i*.416,.012,2.732,.046,.433,chrome)
    for(let i=0;i<4;i++)for(let j=0;j<11;j++){
      const c=shades[(i*3+j)%16],x=(j-5)*.237
      b.box(x,.549+i*.416,.028,.201,.301,.294,c)
      b.face(x,.614+i*.416,.182,.149,.057,paper)
      b.face(x,.507+i*.416,.182,.107,.047,'312c32')
    }
  })
  b.ao(0,.005,0,2.017,3.838,.74,true)
}
function picks(b:Kit){
  const r=rng(965)
  b.box(0,.445,0,1.372,.836,.662,repeat('95614b','wood',1,.473,.147))
  b.box(0,.881,0,1.426,.051,.747,honey)
  b.box(0,.678,.343,1.307,.324,.022,'593438')
  b.label(0,.691,.361,1.177,.219,'PICKS',paper,'',.485,0,0,'serif',28)
  b.label(.428,.394,.349,.337,.177,'100 円','fec986','8e2b2a',.412,0,0,'sans-serif',21)
  for(const z of [-.343,.343]){
    b.box(0,1.139,z,1.337,.015,.016,silver)
    for(let i=0;i<14;i++)b.box(-.65+i*.1,1.037,z,.008,.213,.008,silver)
  }
  for(let i=0;i<7;i++)b.box(-.65+i*.217,1.141,0,.013,.021,.684,silver)
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
    const x=-.539+i*.216,z=-.217+j*.217
    if(i<4&&j<2){
      b.box(x,1.026,z,.176,.208,.139,paper)
      b.face(x,1.07,z+.082,.173,.029,i%3?'a33e2c':'3a5c95')
      b.face(x,1.012,z+.082,.09,.019,rim)
    }else{
      const c=shades[(j*6+i+5)%16]
      for(let l=0;l<4;l++)b.at(x+(r()-.5)*.109,.912+.017*l,z+(r()-.5)*.098,[-half,r()*PI,0],()=>{
        b.shape(0,0,0,[[-.046,.032],[.046,.032],[.052,.008],[.013,-.061],[-.009,-.067],[-.053,.009]],.012,c)
        b.face(0,.003,.009,.04,.015,paper)
      })
    }
  }
  b.cyl(.487,1.19,-.129,.135,.059,gold,12,.158)
  b.cyl(.487,1.226,-.129,.143,.014,'885630',12)
  b.ao(0,.004,0,1.929,1.165,.671,true)
}
function till(b:Kit){
  b.box(0,.541,0,2.351,1.045,.864,cocoa)
  b.box(0,.169,0,2.396,.115,.878,rim)
  b.box(0,1.073,0,2.438,.081,.941,paint('9e603e','wood',.476))
  b.face(0,.576,.438,2.029,.547,repeat('9f6244','wood',3,1))
  b.label(0,.572,.441,1.686,.264,'お 会 計',paper,'',.446)
  b.box(-.451,1.161,.048,.653,.092,.539,rim)
  b.box(-.529,1.243,.053,.374,.121,.297,dark)
  b.box(-.512,1.446,.082,.696,.393,.072,'342531',.011,[.176,0,0])
  b.face(-.519,1.442,.124,.628,.331,lit('83989d',.317),0,0,.179)
  b.label(-.515,1.437,.138,.442,.138,'¥ 0','b6f3eb','112f3d',.742)
  b.at(tray.x,tray.top,tray.z,0,()=>{
    b.box(0,-.018,0,.327,.036,.209,paint('627674','steel',.346),.009)
    for(const d of [-1,1]){
      b.box(d*.16,.002,0,.012,.023,.217,silver)
      b.box(0,.002,d*.101,.316,.023,.013,silver)
    }
  })
  b.box(.706,1.155,-.039,.517,.087,.516,paper)
  for(let i=0;i<3;i++){
    b.box(.58+i*.131,1.18,.266,.097,.117,.19,shades[i+2])
    b.face(.58+i*.131,1.198,.368,.079,.036,paper)
  }
  // Two tiny yellow counter mascots and an ivory landline in the reverse shot.
  for(let i=0;i<2;i++)b.at(.815+i*.174,1.164,-.186,.039-i*.136,()=>{
    b.oval(0,.068,0,.132,.154,.122,'f7bb54',8)
    b.oval(0,.162,.003,.167,.142,.142,'fed373',8)
    for(let s of [-1,1]){
      b.disc(s*.061,.214,.012,.031,.043,'ba7731',7)
      b.disc(s*.032,.162,.073,.009,.017,'38212c',6)
      b.box(s*.064,.136,.052,.024,.009,.019,'633332')
    }
    b.box(0,.137,.083,.022,.013,.014,'774237')
    for(let j=-1;j<=1;j++)b.face(.023*j,.199,.069,.009,.025,'633332')
  })
  b.at(-.931,1.102,-.239,-.174,()=>{
    b.box(0,.057,0,.344,.093,.278,'eee4cf',.011)
    b.box(0,.143,-.078,.352,.066,.077,'e5d3b3',.018)
    for(let s of [-1,1])b.box(.143*s,.133,-.079,.079,.08,.124,'eadbc7',.017)
    for(let j=0;j<3;j++)for(let i=0;i<4;i++)b.box((i-1.5)*.037,.107,.016+j*.034,.031,.022,.025,'99968b')
    b.wire([[-.166,.147,-.068],[-.221,.089,-.034],[-.226,.011,.117],[-.179,.027,.069]],.006,paper,8,4)
  })
  b.ao(0,.001,0,2.974,1.568,.77,true)
}
function pedals(b:Kit){
  // A stepped display leaves both rows readable over the front lip.
  // Signal runs right-to-left, from the green boost into the blue box.
  const paintbox=['e0b788','98567b','98362d','4e978e','8d847e','ca6723','2c76a7','68a543','dfb641','ce6440']
  b.box(0,.413,0,1.913,.776,.843,repeat('74442b','wood',2,1))
  b.box(0,.821,0,1.987,.064,.869,leather)
  b.box(0,.902,-.21,1.917,.109,.401,cocoa)
  b.box(0,.965,-.21,1.933,.02,.415,rim)
  b.box(0,.913,-.01,1.848,.013,.018,gold)
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const x=(i-2)*.368,z=j?.204:-.21,k=i+5*j
    b.at(x,j?.862:.984,z,0,()=>{
      b.box(0,.021,0,.244,.061,.333,metal(paintbox[k],.63))
      b.box(0,.058,.061,.208,.029,.172,rim)
      b.box(0,.072,.062,.166,.011,.024,'f3dbbe')
      b.cyl(-.083,.054,-.048,.014,.02,lit(k===6||k===7?'f2633e':'68302d',k===6||k===7?1.43:.34),6)
      for(let t of [-1,0,1]){
        b.cyl(t*.079,.083,-.114,.024,.067,dark,6)
        b.flat(t*.079+(k===7&&t===1?-.013:.006),.118,-.114,.009,.021,paper)
      }
      if(i<4){
        for(const u of [.134,.234])b.box(u,.022,-.047,.035,.028,.03,silver)
        b.wire([[.15,.022,-.047],[.165,.035,-.112],[.2,.035,-.112],[.218,.022,-.047]],.009,rim,6,4)
      }
    })
  }
  b.label(0,.55,.424,1.796,.206,'EFFECTS　試奏できます',paper,'723325',.56,0,0,'sans-serif',19)
  b.ao(0,0,0,2.657,1.614,.737,true)
}
function testBench(b:Kit){
  for(let s of [-1,1]){
    for(let q of [-1,1])b.rod([s*.154,.621,q*.136],[s*.222,.011,q*.208],.016,chrome,6)
  }
  b.ring(0,.218,0,.266,.016,chrome,[half,0,0],12)
  b.cyl(0,.609,0,.289,.06,dark,14)
  b.cyl(0,.662,0,.291,.086,paint('72372f','cloth',.327),14,.278)
  b.ao(0,.001,0,.891,.891,.78)
}
export function props(w:World,upper:boolean){
  const b=w.kit
  if(upper){
    b.section('Guitar showroom: pedalboard',()=>{
      if(!ahead())b.at(-1.202,0,-9.637,0,()=>pedals(b))
    },.506)
    if(!ahead()){
      b.at(-1.413,0,-3.334,0,()=>testBench(b))
      b.at(upstairsDesk.x,0,upstairsDesk.z,PI,()=>till(b),[1,tillScale,1])
    }
    w.block(-1.202,-9.637,1.987,.87,.171)
    w.block(-1.413,-3.334,.594,.594,.158)
    w.block(upstairsDesk.x,upstairsDesk.z,2.438,.941,.182)
    w.inspect('调音旋钮',-1.116,-9.219,[
      '绿色这块几乎没开增益，接到蓝色那块之前，琴声的边缘就软了下来。'
    ],'两块小铁盒',1.18)
    payAtCounter(w)
  }else{
    if(!ahead())b.at(-1.698,0,-4.858,0,()=>display(b))
    if(!ahead()){
      b.at(-1.669,0,-2.887,0,()=>picks(b))
      b.at(-1.038,0,-10.236,0,()=>till(b),[1,tillScale,1])
    }
    b.section('Guitar showroom: floor directory',()=>{
      if(!ahead())b.at(1.627,0,-1.002,-.285,()=>{
        b.box(0,.027,0,.53,.054,.542,rim)
        b.cyl(0,.702,0,.029,1.365,chrome,6)
        b.box(0,1.331,0,.838,.597,.083,cocoa)
        b.label(0,1.453,.044,.749,.269,'2F ↑',paper,'8a382e',.621)
        b.label(0,1.203,.047,.746,.157,'エレキ・ベース',paper,'562f2c',.386)
        b.ao(0,.001,0,.85,.85,.77)
      })
    },{padding:.523,releasePadding:.243})
    w.block(-1.698,-4.858,1.26,3.188,.182)
    w.block(-1.669,-2.887,1.433,.758,.172)
    w.block(-1.038,-10.236,2.438,.941,.18)
    w.block(1.627,-1.002,.557,.579,.148)
    w.inspect('挑一片拨片',-1.613,-2.517,[
      '一格一格的铁丝篮里，薄的、厚的、圆的挤在一起。',
      '篮子角落有一片柠檬黄。灯光穿过去，在掌心里留下淡淡的橙色。'
    ],'柠檬色拨片',1.155)
    w.inspect('粉色菱格背带',-1.439,-3.34,[
      '两只小猫在粉色菱格里交替出现，一只睁着眼，一只好像快睡着了。',
      '刚想把它翻到背面看看价钱，就听见身后有人也说了一声「好可爱」。'
    ],'猫咪的菱格纹',1.292)
    w.inspect('柜台前的零钱盘',-.484,-9.788,[
      '小盘子里有一枚一日元硬币。拿起来才发现是一枚极薄的银色拨片。'
    ])
  }
}
