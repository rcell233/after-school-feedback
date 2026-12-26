import type {Kit} from '../engine/geometry'
import {paint,metal,lit,sticker,shelf,type Dye} from '../engine/art'
import {half,PI,rng,sample} from '../engine/math'
import {books} from '../scenes/dressing'
import {foliage} from '../scenes/green'
import type {Volume} from './mass'
import {iron,tin,shade,cream,dark,cypress,ink,type Colours} from './housingStyle'

const copper=metal('bd7848',.517),gold=metal('d3a466'),china=metal('ede0c3',.347)
const red='b74939',black=metal('363240',.274)

function ticket(b:Kit,x:number,text:string,accent:string,wide=.402){
  b.at(x,0,.232,0,()=>{
    b.box(0,.114,0,.019,.229,.02,gold)
    b.box(0,.167,.006,wide,.157,.021,cream)
    b.label(0,.17,.019,wide-.021,.129,text,accent,'',.137,0,0,'serif',23)
  })
}
export function till(b:Kit,x:number,accent:string){
  b.at(x,0,-.039,.112,()=>{
    b.box(0,.071,0,.453,.142,.329,'af9e89')
    b.box(0,.051,.17,.408,.063,.024,ink)
    b.box(0,.188,-.03,.38,.131,.203,china,0,[-.144,0,0])
    b.box(.093,.279,.081,.189,.125,.064,black)
    b.face(.09,.284,.114,.154,.063,lit('609b92',.382))
    b.label(.088,.283,.118,.112,.072,'  0','d5f5d9','',.279,0,0,'monospace',16)
    b.box(-.091,.261,-.061,.127,.091,.149,iron)
    b.box(-.092,.323,-.064,.115,.072,.014,'fff2dd',0,[-.183,0,0])
    b.box(-.072,.177,.079,.154,.022,.058,accent)
    b.ao(0,.002,0,.688,.489,.423,true)
  })
}

function repair(b:Kit,w:number){
  // Spares hang by the tyre. A red tool trolley extends the service bench.
  for(const x of [-w*.35,-w*.184]){
    b.ring(x,.939,-.166,.368,.038,black,[0,0,0],20)
    b.ring(x,.939,-.16,.327,.012,tin,[0,0,0],16)
    for(let k=0;k<9;k++){
      const dx=Math.sin(k*PI/9)*.323,dy=Math.cos(k*PI/9)*.323
      b.rod([x-dx,.939-dy,-.159],[x+dx,.939+dy,-.159],.006,'cdcbc3',0)
    }
    b.disc(x,.939,-.135,.044,.081,tin,7)
    b.box(x,1.302,-.191,.043,.066,.263,gold)
    b.box(x,1.323,-.28,.051,.042,.074,iron)
    b.box(x,.664,-.288,.042,1.319,.041,iron)
  }
  const u=.189*w
  b.box(u,.182,-.014,.792,.361,.359,metal('942736'))
  for(let j=0;j<3;j++){
    const y=.076+j*.098
    b.box(u,y,.181,.732,.079,.024,metal('c74239'))
    b.box(u,y+.024,.198,.553,.028,.031,tin)
  }
  b.box(u,.366,-.014,.836,.042,.392,black)
  for(let j=0;j<3;j++){
    const x=u+(j-1)*.212,h=j===0?.266:.326
    b.cyl(x,.39+h/2,0,.076,h,j===1?red:china,7)
    b.cyl(x,.394+h,0,.046,.084,black,7)
    b.cyl(x,.527,0,.078,.104,j===1?cream:'507ca3',7)
  }
  for(let j=0;j<5;j++){
    const x=.043*j-.292
    b.box(x,.012,.067,.039,.027,.224,metal('968d88'),0,[0,-.107,0])
    b.disc(x,.028,.176,.029,.041,j===4?red:tin,7)
  }
  ticket(b,-w*.307,'修理受付','a43c35',.641)
}

function studio(b:Kit,w:number,atlas:Dye){
  // Darkroom enlarger and drying contact strips. Outdoor customers see a
  // separate twin-lens rig at the portrait booth.
  const u=-w*.314
  b.box(u,.034,-.031,.77,.068,.441,dark)
  b.box(u,.431,-.193,.072,.832,.073,iron)
  b.box(u,.872,-.081,.074,.087,.282,tin)
  b.box(u,.721,.046,.291,.296,.274,black)
  b.cyl(u,.553,.048,.126,.098,china,10,.167)
  b.cyl(u,.439,.047,.081,.151,black,9,.122)
  b.cyl(u,.377,.047,.073,.047,lit('ffdb99',1.296),9)
  b.box(u,.081,.014,.361,.024,.298,ivory)
  b.flat(u,.094,.012,.32,.218,atlas)
  b.wire([[u,.831,-.059],[u+.161,.956,-.103],[u+.271,.736,-.209],[u+.251,.039,-.186]],.017,black,8,4)
  for(let i=0;i<3;i++){
    const x=w*.142+.448*i
    b.box(x,.063,-.019,.399,.098,.364,i===0?red:i===1?ink:'55758b')
    b.box(x,.113,-.016,.363,.019,.316,'7b6457')
    b.flat(x,.124,-.016,.229,.221,atlas,i*.091-.073)
  }
  for(const x of [-.628,w*.437])b.box(x,.566,-.158,.021,1.131,.024,tin)
  b.rod([-.628,1.124,-.157],[w*.437,1.136,-.158],.009,tin,0)
  for(let i=0;i<7;i++){
    const x=-.428+Math.min(.413,(w*.437+.244)/6)*i,h=.291+(i%3)*.059
    const uv=atlas.rect!
    const piece={...atlas,rect:[uv[0]+uv[2]*(i*.097),uv[1]+uv[3]*.382,.097*uv[2],uv[3]*.31] as [number,number,number,number]}
    b.box(x,1.123-h/2,-.134,.267,h,.019,ivory,0,[0,.142*(i%3-1),0])
    b.face(x,1.138-h/2,-.102,.237,h-.077,piece)
    b.box(x,1.124,-.124,.053,.091,.075,cypress)
  }
  ticket(b,.016,'現 像','415572',.37)
}
const ivory='f7edd3'

function garden(b:Kit,w:number){
  const r=rng(302),n=Math.floor(w/.397)
  const clay=['a85539','d99b5e','858c6a','d8cdad','7497a2']
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*w/n
    const h=.137+r()*.176,col=sample(clay,r())
    b.cyl(x,h*.5,0,.111,h,col,8,.157)
    b.cyl(x,h,0,.172,.067,col,8)
    b.cyl(x,h+.031,0,.145,.031,'584133',8)
    const stem=.24+r()*.36
    for(let k=0;k<2;k++)b.face(x,h+stem*.472,0,.536,stem,foliage([3,4,1,5][(j*7)%4]),k*1.264,(r()-.5)*.279)
    if(j%3===0){
      b.box(x-.072,h+.182,-.071,.013,.403,.022,ivory)
      b.label(x-.071,h+.352,-.084,.152,.089,['ハーブ','ミント','バジル','すみれ'][j/3%4],'426044',cream,.18,PI,0,'serif',16)
    }
  }
}
function kiosk(b:Kit,x:number,tea:boolean){
  b.at(x,0,.017,0,()=>{
    const body=tea?paint('a25c3c','cloth',.237):copper
    b.lathe(0,0,0,[[0,0],[.107,0],[.144,.048],[.155,.151],[.138,.207],[.078,.259],[.084,.273],[0,.275]],body,11)
    b.cyl(0,.289,0,.037,.041,black,7)
    b.line([[-.107,.103,0],[-.178,.159,0],[-.212,.229,0],[-.267,.244,0]],.024,body,7)
    if(tea)b.rod([.071,.162,.057],[.251,.214,.211],.032,body,7)
    else b.wire([[.091,.211,0],[.204,.223,0],[.218,.114,0],[.107,.044,0]],.026,black,8,5)
  })
}
function cup(b:Kit,x:number,z:number,tea=false){
  b.cyl(x,.011,z,.143,.017,china,9)
  b.cyl(x,.097,z,.066,.158,tea?'739c87':china,10,.091)
  b.cyl(x,.174,z,.081,.009,tea?'919749':'533a34',10)
  if(!tea)b.ring(x+.086,.113,z,.054,.008,china,[0,0,0],8)
}

export function cafe(b:Kit,w:number,tea:boolean){
  const r=rng(tea?328:891)
  const u=-w*.22
  if(!tea){
    // Hand-crank mill, brass funnel and a little copper gooseneck pot.
    b.box(u,.196,0,.424,.395,.382,dark)
    b.box(u,.207,.191,.339,.264,.017,cypress)
    b.disc(u,.196,.223,.037,.053,gold,7)
    b.box(u,.407,0,.475,.043,.431,cypress)
    b.cyl(u,.53,0,.079,.209,gold,11,.207)
    b.cyl(u,.638,0,.212,.037,copper,11)
    b.cyl(u,.699,0,.033,.127,iron,7)
    b.box(u+.084,.751,0,.251,.033,.037,iron)
    b.cyl(u+.197,.801,0,.041,.133,dark,7)
    b.box(w*.201,.419,-.284,.043,.838,.027,gold)
    b.box(w*.201,.857,-.296,.911,.404,.029,dark)
    b.label(w*.201,.861,-.276,.879,.372,'本日の珈琲','f1d9af','293e3d',.182,0,-.07,'serif')
    ticket(b,u,'豆 売 り','824d42',.514)
  }
  const count=tea?Math.min(9,Math.floor(w*.468/.287)):Math.min(5,Math.floor(w*.268/.287)),x0=tea?-w*.329:w*.066
  for(let j=0;j<count;j++){
    const x=x0+j*.287,h=.267+r()*.173
    const p=tea?sample(['7a8951','88523e','566646','44444a','a7573c'],r()):'594038'
    b.cyl(x,h/2,0,.129,h,metal(p,.19),9)
    b.cyl(x,h,0,.136,.061,metal('cca25b'),9)
    b.label(x,h*.543,.131,.162,.138,tea?['新茶','煎茶','深蒸し','玄米茶'][j%4]:['モカ','ブレンド','桜','紅茶','豆'][j],'714632',cream,.184,0,0,'serif',18)
  }
  if(tea){
    kiosk(b,w*.166,true);cup(b,w*.254,.036,true);cup(b,w*.32,.063,true)
    ticket(b,-w*.284,'新茶入荷','536338',.588)
  }else{
    kiosk(b,-w*.389,false);cup(b,-.421,.058);cup(b,-.107,.078)
  }
}

function bakery(b:Kit,w:number,station:boolean){
  const n=Math.max(2,Math.floor((w-.812)/.689)),r=rng(station?41:63)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*(w-.842)/n-.316,gap=Math.min(.873,(w-.88)/n)-.037
    b.box(x,.038,-.016,gap,.075,.434,cypress)
    b.box(x,.077,-.015,gap-.024,.018,.399,cream)
    for(let s of [-1,1])b.box(x,.078,.204*s,gap,.081,.033,metal('ae7543'))
    for(let i=0;i<3;i++){
      const u=x+gap*(i-1)*.296
      const col=sample(['eca856','d78239','c2793b','efba65'],r())
      if((j+Number(station))%2){
        b.oval(u,.222,0,gap*.349,.29,.288,col,7)
        b.oval(u+.024,.317,.043,.084,.041,.132,'f9d185',6)
      }else{
        b.oval(u,.285,-.023,.153,.487,.171,col,7,[.421,0,.053])
        for(let t=-1;t<=1;t++)b.box(u,.317+t*.084,.077+t*.047,.103,.026,.017,'f7cea0',0,[.421,0,.302])
      }
    }
    if(j%2===0||n<4)ticket(b,x,(j+Number(station))%2?'メロンパン':'バゲット','7e4534',.424)
  }
}

export function secondHand(b:Kit,w:number){
  const r=rng(2371)
  books(b,-w*.261,.013,-.021,w*.37,42,1.291)
  for(let i=0;i<2;i++){
    const x=w*.017+.421*i,h=.091
    for(let k=0;k<4-i;k++){
      const turn=r()*.242-.131
      b.at(x,h*k,0,turn,()=>{
        const p=sample(['b94e48','477881','869768','cab166','795466'],r())
        b.box(0,h*.49,0,.391,.082,.271,p)
        b.box(0,h*.471,.011,.376,.064,.263,ivory)
        b.box(0,h*.5,.136,.387,.069,.021,p)
        b.box(.087,h*.467,.147,.137,.026,.012,cream)
        if(k===3-i)b.flat(0,h-.002,0,.287,.217,sticker(i+10),half)
      })
    }
  }
  ticket(b,-w*.239,'文庫 百円',red,.551)
  b.box(-w*.172,.051,-.183,.054,.081,.173,tin)
}
function tackle(b:Kit,w:number,marine=false){
  const r=rng(72)
  if(marine){
    for(let j=0;j<2;j++){
      const x=-w*.358+.431*j
      b.cyl(x,.245,0,.036,.491,tin,7)
      b.cyl(x,.019,0,.172,.035,iron,9)
      for(let k=0;k<6;k++)b.ring(x,.061+k*.054,0,.147,.027,j?'c0643c':'dac399',[half,0,0],10)
      b.cyl(x,.448,0,.112,.041,china,9)
    }
  }else for(let i=0;i<8;i++){
    const x=-w*.41+i*.134,h=.774+r()*.501
    b.rod([x,0,.098],[x+.062,h,-.16],.016,i%2?tin:shade,6,.008)
    b.rod([x,0,.098],[x+.017,h*.23,.041],.035,i%3?black:copper,6)
    b.disc(x,.233,.109,.069,.078,iron,8)
    b.disc(x,.233,.139,.041,.031,gold,8)
  }
  if(!marine)for(let s of [-1,1])b.box(-w*.351,.219+s*.19,.099,1.184,.067,.075,cypress)
  b.ring(-.541,.819,-.108,.344,.023,tin,[0,0,0],18)
  for(let i=-4;i<=4;i++){
    const h=Math.sqrt(.342*.342-(i*.068)**2)
    b.box(-.541+i*.068,.819,-.107,.009,h*2,.009,'759399')
    b.box(-.541,.819+i*.068,-.101,h*2,.009,.009,'759399')
  }
  b.rod([-.541,.097,-.109],[-.541,.496,-.109],.031,cypress,7)
  b.ring(.612,.812,-.108,.305,.083,'f4ead5',[0,0,0],19)
  b.box(.612,.609,-.23,.034,1.214,.031,tin)
  b.box(.612,1.201,-.169,.04,.047,.163,tin)
  for(let j=0;j<4;j++){
    const a=PI*.25+j*half
    b.rod([.612+Math.sin(a)*.312,.812+Math.cos(a)*.312,-.107],[.612+Math.sin(a+.292)*.312,.812+Math.cos(a+.292)*.312,-.106],.087,'d64632',8)
  }
  for(let j=0;j<2;j++){
    b.box(.317+1.113*j,.174,-.048,.846,.342,.369,j?'387885':'de8933')
    b.box(.317+1.113*j,.354,-.043,.884,.066,.394,ivory)
    b.box(.317+1.113*j,.301,.152,.126,.094,.036,iron)
  }
  ticket(b,-w*.321,marine?'係留索':'レンタル竿','22546b',.668)
}

export function discs(b:Kit,w:number){
  // Sleeves leaning back in a pair of open bins. The browsing tabs are
  // legible from over the counter as well as from across the pavement.
  const r=rng(353),stock=shelf(0,.383)
  for(let j=0;j<2;j++){
    const u=-w*.303+j*.687
    b.box(u,.046,-.007,.616,.091,.38,cypress)
    for(const s of [-1,1]){
      b.box(u+s*.286,.164,-.007,.047,.267,.393,cypress)
      b.box(u,.118,.187*s,.596,.213,.031,cypress)
    }
    for(let k=0;k<5;k++)b.at(u,.317,.119-k*.058,[k*.034-.111,0,0],()=>{
      b.box(0,0,0,.483,.479,.026,sample([ivory,'ceb571','8d4654','538288'],r()))
      const uv=stock.rect!,piece={...stock,rect:[uv[0]+uv[2]*(k*.181+.012),uv[1]+uv[3]*(.273+j*.335),uv[2]*.166,uv[3]*.249] as [number,number,number,number]}
      b.face(0,.003,.017,.459,.447,piece)
    })
    b.label(u,.627,-.108,.259,.117,j?'邦 楽':'洋 楽',ink,cream,.12,0,0,'serif',20)
    b.box(u,.544,-.132,.293,.253,.019,cream)
  }
  const x=w*.166
  b.box(x,.049,0,.627,.099,.477,dark)
  b.cyl(x-.069,.107,0,.213,.021,tin,16)
  b.cyl(x-.069,.124,0,.203,.015,black,20)
  b.cyl(x-.069,.132,0,.074,.009,red,10)
  b.cyl(x-.069,.146,0,.009,.024,tin,6)
  b.cyl(x+.211,.124,-.132,.043,.068,iron,8)
  b.rod([x+.21,.159,-.132],[x+.068,.151,.085],.013,tin,6)
  b.box(x+.063,.151,.092,.04,.036,.047,cream)
  ticket(b,-w*.32,'中古 LP',red,.414)
}

export function desk(b:Kit,w:number,mode:'sound'|'luthier'|'electric',caption:string){
  // A small speaker pair, a mixer with individual fader caps and an
  // angled microphone. Repair shops keep the same bench but use a
  // work mat, fretting tools or a scope in place of the desk.
  const studio=mode==='sound',electric=mode==='electric'
  for(const s of [-1,1]){
    const x=w*(s<0?-.35:.263)
    b.box(x,.352,-.049,.417,.702,.319,studio?black:dark,.024)
    b.face(x,.339,.116,.378,.592,paint('51434b','speaker',.16))
    if(studio){
      for(const [y,r] of [[.238,.141],[.517,.084]]){
        b.disc(x,y,.119,r,.026,iron,10)
        b.disc(x,y,.131,r*.793,.024,black,10)
        b.disc(x,y,.136,r*.357,.032,'7c6c63',10)
      }
      b.box(x+.132,.653,.121,.021,.017,.014,lit('84d2a3',.726))
    }else{
      b.box(x,.622,.138,.371,.072,.066,gold)
      for(let i=-2;i<=2;i++)b.disc(x+i*.056,.624,.174,.019,.026,black,6)
      b.box(x,.726,-.037,.172,.037,.046,tin)
      b.box(x,.743,-.037,.122,.021,.051,black)
    }
  }
  if(studio){
    b.at(-.16,.111,-.027,[.182,0,0],()=>{
      b.box(0,0,0,.837,.126,.398,iron,.017)
      for(let i=0;i<9;i++){
        const x=(i-4)*.086
        b.box(x,.064,.061,.016,.012,.216,black)
        b.box(x,.077,.079+Math.sin(i*2.52)*.071,.063,.021,.034,i===8?red:cream)
        for(let k=0;k<2;k++)b.cyl(x,.082,-.088-.069*k,.02,.042,k?tin:black,6)
      }
    })
    b.cyl(.546,.02,-.051,.146,.041,iron,10)
    b.rod([.546,.027,-.051],[.546,.477,-.051],.021,tin,7)
    b.rod([.346,.391,.079],[.637,.498,-.104],.044,black,8)
    b.oval(.322,.379,.101,.134,.131,.135,tin,8)
    b.wire([[.659,.489,-.11],[.783,.461,-.078],[.757,.033,-.087],[.114,.026,-.212]],.013,ink,9,4)
  }else if(electric){
    b.box(-.286,.227,-.027,.686,.449,.361,metal('bcbcae'),.031)
    b.box(-.362,.237,.162,.443,.317,.032,iron)
    b.face(-.362,.237,.181,.41,.281,lit('325558',.418))
    const pts:[number,number,number][]=[]
    for(let i=0;i<=21;i++)pts.push([-.552+i*.018,.237+.08*Math.sin(.547*i),.187])
    b.line(pts,.006,lit('92e495',1.019),4)
    for(const j of [0,1,2])b.disc(-.045,.124+j*.102,.172,.032,.052,tin,7)
    for(let j=0;j<3;j++)b.box(.28+j*.106,.053,-.047,.088,.101,.242,j===0?red:metal('4f688c'))
  }else{
    b.box(-.114,.026,-.034,1.489,.046,.481,paint('465650','cloth'))
    b.at(-.481,.106,-.031,half,()=>{
      b.shape(0,0,0,[[-.112,.27],[-.16,.213],[-.119,.112],[-.187,.035],[-.17,-.112],[-.062,-.187],[.113,-.169],[.181,-.034],[.138,.074],[.147,.213],[.082,.253],[.047,.175],[-.057,.158]],.057,metal('b67039'),0,[half,0,0])
    })
    b.box(.022,.137,-.03,.899,.049,.067,cypress)
    b.box(.479,.137,-.031,.168,.051,.103,'c69158')
    for(let j=0;j<13;j++)b.box(.327-j*.039,.164,-.032,.004,.009,.066,tin)
    for(const side of [-1,1])for(let k=0;k<3;k++)b.cyl(.433+k*.047,.146,side*.068-.034,.012,.031,tin,6)
    for(let j=0;j<3;j++)b.box(-.528+j*.077,.153,-.032,.042,.039,.107,j===2?ivory:black)
  }
  ticket(b,-w*.107,studio?(caption.includes('録音')?'録音予約':'練習室'):electric?'点検受付':'弦交換',red,.449)
}

/** All stock uses counter-local metres. z=+.257 is the lip and z=-.314 the
 * stock wall. The shelf never intrudes into the customer's navigable floor. */
export function goods(b:Kit,m:Volume,c:Colours,w:number,atlas:Dye){
  const {kind,seed}=m.lot
  if(kind!=='nursery')till(b,w*.41,c.accent)
  const t=c.tenant
  if(t==='cycles')repair(b,w)
  if(t==='photo')studio(b,w,atlas)
  if(t==='luthier'||t==='sound'||t==='electric')desk(b,w,t,c.name)
  if(kind==='nursery')garden(b,w)
  if(kind==='books')secondHand(b,w)
  if(kind==='records')discs(b,w)
  if(kind==='bakery')bakery(b,w,seed===415)
  if(kind==='tea'||kind==='cafe')cafe(b,w,kind==='tea')
  if(kind==='boathouse'||t==='rigging')tackle(b,w,t!=='fishing')
}
