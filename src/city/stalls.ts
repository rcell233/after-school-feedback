import type {Kit} from '../engine/geometry'
import type {ObjectPlan} from './blueprint'
import {metal,paint,repeat,sticker} from '../engine/art'
import {half,PI,TAU,rng,sample} from '../engine/math'
import {ahead} from '../engine/packet'
import {patch} from '../scenes/textiles'
import {aBoard} from '../scenes/sidewalk'

const wood=paint('bb7949','wood'),honey=paint('dfae6b','wood'),oak=paint('885442','wood')
const cocoa=paint('593f3c','wood'),garden=metal('4f6056',.387),metallic=metal('beb1a2',.508)
const porcelain=metal('fbf1db',.364),green='406c58',paper='fff4dc',red='b23c36',onyx='31313b'

/** Cross-braced folding table. The support, back and rear shelf can be seen
 * on the return trip down the aisle, under the traders' transparent roof. */
function table(b:Kit,length:number,width:number,h:number,roller=false){
  const x=length*.5-.073,z=width*.5-.077
  for(const s of [-1,1]){
    b.box(0,h-.124,s*z,length-.068,.117,.043,oak)
    b.box(s*x,h-.124,0,.046,.117,width-.066,wood)
    for(const j of [-1,1]){
      b.rod([s*x,.059,j*z],[s*(x-.017),h-.043,j*(z-.011)],.036,wood,0)
      if(roller){
        b.disc(s*x,.062,j*z,.066,.049,onyx,10)
        b.disc(s*x,.062,j*(z+.027),.03,.024,metallic,8)
      }else b.box(s*x,.068,j*z,.077,.143,.077,cocoa)
    }
    b.rod([s*x,.113,-z],[s*x,h-.046,z],.023,oak,0)
  }
  b.box(0,.187,0,length-.181,.047,width-.089,wood)
  b.box(0,h-.032,0,length,.064,width,honey,.011)
  b.ao(0,.002,0,length*1.224,width*1.472,.669,true)
}

const labels=['みかん','トマト','なす','大根','レモン','かき']
const prices=['¥ 240','¥ 180','¥ 120','¥ 150','¥ 100','¥ 300']
function fruitTray(b:Kit,index:number){
  const rand=rng(214+index),thin=index===2||index===3
  const hue=[['ff9c33','ffb627','d97727'],['f34b39','cb4936','e34325'],['3f3759','5a406e','494472'],['e7f2c7','faf0d2','e8e9cf'],['ebd042','ffe566','f3c82d'],['f57d39','d55c2d','ff953c']][index]
  b.box(0,.028,0,.806,.055,.661,oak)
  for(const s of [-1,1]){
    b.box(s*.385,.107,0,.032,.169,.644,wood)
    for(const k of [0,1])b.box(0,.057+k*.086,s*.33,.819,.073,.032,honey)
    for(const j of [-1,1])b.box(s*.351,.094,j*.284,.048,.179,.054,wood)
  }
  b.flat(0,.059,0,.738,.602,paint('627349','cloth'))
  const rows=thin?2:3
  for(let j=0;j<rows;j++)for(let i=0;i<4;i++){
    const x=(i-1.5)*.164+.027*(rand()-.5),z=(j-(rows-1)/2)*(thin?.241:.181)
    const y=.148+.025*rand(),h=sample(hue,rand()),a=rand()*.319-.154
    if(thin){
      b.oval(x,y,z,.133,.112,.292,h,7,[.157,a,0])
      b.oval(x-.022,y+.044,z-.12,.094,.056,.084,'739149',6)
      if(index===3)for(let k=-1;k<=1;k++)b.oval(x+k*.028,y+.103,z-.123,.056,.127,.073,k?'699e4f':'acd467',6,[.387,.31,-k*.334])
    }else{
      b.oval(x,y,z,.167,index===5?.121:.164,index===4?.196:.167,h,7,[a,0,a])
      if(index===0||index===4)b.rod([x,y+.079,z],[x+.009,y+.099,z],.009,'765743',5)
      else b.oval(x,y+.074,z,.082,.023,.06,'608c44',6,[.137,a,0])
    }
  }
  const side=index%2===0?-1:1
  b.box(side*.067,.284,-.259,.017,.391,.018,wood)
  b.at(side*.067,.446,-.259,[-.13,0,side*.055],()=>{
    b.box(0,0,0,.354,.214,.024,'fff1cc')
    b.label(0,.045,.015,.301,.083,labels[index],'4a382f')
    b.label(0,-.043,.015,.31,.104,prices[index],red,'',.161,0,-.043,'Impact')
    b.box(0,.109,0,.048,.059,.041,garden)
  })
}

function vegetables(b:Kit,p:ObjectPlan){
  const fall=p.z< -10
  // Lengthwise division preserves the space between the two tray carts.
  b.at(0,0,0,0,()=>{
    table(b,2.69,.786,.634,true)
    for(const x of [-.858,0,.858]){
      b.at(x,.684,.017,[-.154,0,0],()=>fruitTray(b,Math.round(x/.858)+1+(fall?3:0)))
      b.box(x,.33,-.026,.723,.22,.468,paint(fall?'925e42':'b38254','cloth'))
      b.box(x,.452,-.026,.735,.046,.477,oak)
      b.box(x,.361,.209,.127,.026,.011,'65463b')
      b.label(x+.176,.304,.216,.189,.078,'神奈川','64423a')
    }
    b.box(0,.532,.397,1.431,.186,.032,green)
    b.label(0,.532,.418,1.349,.155,fall?'とれたて野菜':'三浦  •  朝の市',paper)
  },fall?[.991,1,1]:1)
}

function potOfTea(b:Kit,x:number,z:number){
  const ceramic=metal('8b543f',.344)
  b.at(x,0,z,.291,()=>{
    b.oval(0,.089,0,.226,.171,.227,ceramic,12)
    b.cyl(0,.168,0,.094,.043,ceramic,11,.046)
    b.oval(0,.194,0,.043,.035,.048,metal('643c38'),8)
    b.rod([.074,.083,0],[.205,.191,0],.047,ceramic,9,.029)
    b.rod([-.079,.074,0],[-.228,.137,0],.032,ceramic,9,.047)
    b.cyl(0,.014,0,.063,.021,ceramic,11)
  })
}

function cup(b:Kit,x:number,z:number,coffee=false){
  b.at(x,0,z,0,()=>{
    b.cyl(0,.011,0,.083,.018,porcelain,12,.102)
    b.cyl(0,.072,0,.043,.12,porcelain,12,.065)
    b.cyl(0,.079,0,.056,.021,coffee?'8a4b42':green,12,.059)
    b.cyl(0,.134,0,.057,.004,coffee?'4b302c':'aba446',12)
    if(coffee)b.ring(.067,.084,0,.034,.009,porcelain,[0,0,0],9)
  })
}

function caddy(b:Kit,x:number,y:number,z:number,i:number){
  const hue=['486953','b84a43','356176','e1b261'][i%4]
  b.cyl(x,y+.112,z,.089,.224,paint(hue,'cloth',.091),10)
  b.cyl(x,y+.234,z,.093,.031,metal('cdab6d'),10)
  b.cyl(x,y+.017,z,.092,.027,metal('e0bb75'),10)
  b.face(x,y+.117,z+.09,.077,.131,paper)
  b.label(x,y+.117,z+.094,.065,.066,['煎','紅','香','芽'][i%4],hue)
}

function teaShop(b:Kit){
  table(b,2.333,.827,.732)
  b.flat(0,.734,0,2.301,.797,paint('658f6f','cloth'))
  b.box(0,.546,.421,2.288,.374,.019,paint('42664d','cloth'))
  b.label(-.296,.553,.432,1.096,.242,'茶 の は な',paper)
  b.disc(.637,.557,.432,.124,.018,'f3e7bb',18)
  b.label(.637,.557,.448,.159,.172,'茶',green)
  b.box(-.488,.863,-.184,1.247,.254,.309,wood)
  for(let i=0;i<5;i++){
    caddy(b,-.959+i*.234,.994,-.177,i)
    caddy(b,-.954+i*.232,.735,.138,i+1)
  }
  b.cyl(.58,.763,.106,.34,.053,cocoa,18)
  b.cyl(.58,.792,.106,.307,.018,wood,18)
  b.at(.58,.802,.106,0,()=>{
    potOfTea(b,.034,-.071)
    cup(b,-.131,.105);cup(b,.102,.123)
  })
  b.at(.721,1.051,-.302,[-.132,0,.049],()=>{
    b.box(0,0,0,.637,.631,.038,oak)
    b.face(0,0,.021,.581,.578,green)
    b.label(0,.143,.024,.495,.191,'新　茶','fff6d7')
    b.label(0,-.023,.024,.476,.082,'静岡産  •  煎茶','ead58f')
    b.label(0,-.16,.024,.479,.113,'100g   ￥680',paper)
  })
}

function bistro(b:Kit,p:ObjectPlan){
  const full=p.x<21
  const bench=full?metal('49847e',.421):metal('b25a49',.243)
  b.cyl(0,.058,0,.259,.098,garden,14,.191)
  b.cyl(0,.394,0,.039,.675,metallic,10)
  b.cyl(0,.708,0,.153,.071,garden,10)
  b.cyl(0,.756,0,.428,.056,oak,23)
  b.cyl(0,.792,0,.418,.027,paint('dea96a','wood'),23)
  b.ao(0,.001,0,1.36,1.232,.577)
  for(const s of [-1,1])b.at(s*.874,0,.031*s,-s*(half+.04),()=>{
    for(const d of [-1,1]){
      b.rod([d*.183,.022,.202],[d*.183,.772,-.241],.017,garden,7)
      b.rod([d*.183,.022,-.183],[d*.183,.452,.186],.017,garden,7)
      b.disc(d*.183,.254,-.018,.027,.023,metallic,6)
    }
    for(let i=0;i<4;i++)b.box(0,.457,.129-i*.094,.421,.041,.083,bench,.011)
    b.box(0,.709,-.218,.426,.086,.049,bench,.012,[.206,0,0])
    b.box(0,.832,-.251,.436,.104,.045,bench,.014,[.148,0,0])
    b.rod([-.182,.715,-.209],[-.173,.87,-.255],.016,garden,8)
    b.rod([.182,.715,-.209],[.173,.87,-.255],.016,garden,8)
    b.ao(0,.001,0,.815,.683,.459)
  })
  b.at(0,.808,0,0,()=>{
    if(full){
      cup(b,-.213,.093,true)
      cup(b,.242,-.023,true)
      b.cyl(.061,.014,.193,.114,.028,porcelain,15)
      b.oval(.061,.068,.192,.182,.113,.117,'c98346',9)
      for(let i=0;i<3;i++)b.oval(.023+i*.041,.117,.192,.019,.013,.069,'edd3a7',6,[0,.415,0])
    }else{
      b.box(-.139,.013,.056,.218,.024,.281,cocoa,0,[0,.223,0])
      b.flat(-.139,.028,.056,.182,.247,sticker(13),.223)
      b.cyl(.161,.065,.084,.06,.13,metallic,10)
      for(let i=0;i<3;i++)b.rod([.146+i*.016,.109,.074],[.14+i*.027,.207+i*.02,.094],.009,'efe6d3',5)
    }
    b.at(.014,.011,-.228,.011,()=>{
      b.lathe(0,0,0,[[.066,0],[.062,.108],[.035,.164],[.033,.206]],metal('87adbc',.536),9)
      for(let j=-1;j<=1;j++){
        const y=.348+.043*(j%2)
        b.rod([0,.182,0],[j*.067,y,.029],.005,'5e7144',6)
        b.oval(j*.067,y,.029,.069,.081,.064,j?'fff5cd':'fb917e',7)
      }
    })
  })
}

function teaBaskets(b:Kit,p:ObjectPlan){
  const long=p.x> -60
  const dx=long?.417:.348
  for(const s of [-1,1]){
    const u=s*dx,r=s>0?.253:.268,h=long?(s>0?.419:.61):.489
    b.at(u,0,0,s*.116,()=>{
      b.lathe(0,0,0,[[.185,0],[.204,.027],[r,h-.045],[r+.012,h-.032],[r,h],[r-.019,h],[r-.031,h-.077]],repeat(s>0?'dbb16f':'be874e','mesh',6,2),14)
      b.cyl(0,h-.07,0,r-.026,.025,oak,14)
      for(const q of [.19,.628,.932])b.ring(0,q*h,0,.205+(r-.207)*q,.012,'b58053',[half,0,0],14)
      for(const d of [-1,1])b.ring(d*(r-.019),h-.068,0,.084,.017,'a57850',[0,half,0],10)
      if(long){
        for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
          b.box(i*.112,h+.049,j*.085,.109,.239,.074,paint((i+j)%2?'769855':'727747','cloth'),.008,[-.101,0,-i*.141])
          b.box(i*.124,h+.165,j*.085-.011,.108,.022,.042,metal('c7a558'))
          if(j===1)b.label(i*.113,h+.063,.135,.061,.071,'茶',paper)
        }
      }else{
        caddy(b,0,h-.057,-.119,s+1)
        caddy(b,-.103,h-.057,.052,s+3)
        caddy(b,.103,h-.057,.052,s+2)
      }
      b.label(0,h*.526,r-.011,.196,.109,s>0?'深むし':'特選',cocoa.c,paper)
      b.ao(0,.001,0,.883,.686,.61)
    })
  }
}

function bookstall(b:Kit,p:ObjectPlan){
  const scores=p.x< -87
  const ink=scores?'3f5e62':'88443b'
  const rand=rng(scores?563:761)
  const colors=['5d777a','524d59','e5b867','b25841','9dbda7','ead1b5','b7a4a6','436188','938e93','84655f']
  table(b,.981,.49,.588,true)
  for(let i=0;i<3;i++){
    const base=.222+i*.096
    for(let j=0;j<3;j++)b.box((j-1)*.262,base,.016,.22,.077,.304,paint(sample(colors,rand()),'cloth'),0,[0,.074*rand()-.037,0])
  }
  for(const side of [-1,1]){
    b.box(side*.467,.812,-.129,.036,.493,.207,oak)
    b.box(0,.664,side*.224,.947,.161,.043,honey)
  }
  b.box(0,.898,-.219,.968,.624,.039,wood)
  b.box(0,.855,-.117,.927,.029,.192,oak)
  b.box(0,.942,-.034,.968,.063,.024,honey)
  for(let i=0;i<4;i++){
    b.at((i-1.5)*.213,1.025,-.143,[-.274,0,(rand()-.5)*.078],()=>{
      b.box(0,0,0,.185,.277,.036,'f6deaa')
      b.face(0,0,.02,.179,.269,sticker((scores?0:11)+i))
      b.box(0,-.087,.023,.182,.033,.007,i%2?'cb6151':'f3d589')
    })
  }
  let i=0
  for(let x=-.402;x<.408;){
    const width=.024+.046*rand(),h=.136+.111*rand()
    b.at(x+width/2,.655+h*.5,.118,[0,0,.121*rand()],()=>{
      b.box(0,0,0,width,h,.156,sample(colors,rand()))
      b.flat(0,h*.5+.002,0,width*.724,.139,'ead8b9')
      b.box(0,h*.353,.082,width*.728,.019,.011,'ead9be')
      b.box(0,h*.063,.082,width*.49,.048,.011,i%2?'fff2db':'4d4346')
    })
    x+=width+.007
    i++
  }
  b.box(0,1.222,-.189,.769,.169,.068,ink)
  b.label(0,1.222,-.151,.724,.125,scores?'楽譜 ・ 雑誌':'雑誌バックナンバー',paper)
  b.box(.117,.634,.244,.501,.151,.019,paper)
  b.label(.117,.63,.258,.454,.107,scores?'一冊  ¥200':'均一  ¥100',red)
}

function sunshade(b:Kit,p:ObjectPlan){
  const ivory='fff4d9',stripe='af4d3f'
  b.cyl(0,.066,0,.284,.137,garden,14,.221)
  b.cyl(0,.184,0,.066,.119,metallic,10)
  b.cyl(0,1.384,0,.033,2.458,wood,9)
  b.cyl(0,2.073,0,.072,.113,garden,9)
  b.oval(0,2.699,0,.109,.162,.109,metallic,9)
  const r=1.035,height=2.662
  for(let i=0;i<10;i++)b.at(0,0,0,TAU*i/10,()=>{
    const edge=Math.cos(PI/10),width=Math.sin(PI/10)*2
    const c=paint(i%2?stripe:ivory,'cloth',.053,.076)
    patch(b,7,5,(s,t)=>[(s-.5)*t*width*r,height-.334*t-.136*t*t+.03*Math.sin(PI*s)*t,edge*t*r],c)
    patch(b,9,3,(s,t)=>[(s-.5)*width*r,height-.463-.12*(1-t)-.054*(1-t)*Math.sin(s*PI)+.037*t*Math.sin(s*PI),edge*r+.011*(1-t)],{...c,wind:.007})
    if(i%2)b.label(0,height-.554,edge*r+.019,.383,.141,p.text??'珈琲',ivory)
    b.wire([[0,height-.058,0],[-width*.251,height-.239,edge*r*.5],[-width*.5*r,height-.48,edge*r]],.011,metallic,8,4)
    b.rod([0,2.074,0],[-width*.262,height-.244,edge*r*.509],.009,metallic,5)
  })
  b.cyl(0,.86,0,.314,.042,oak,15)
  b.cyl(0,.886,0,.312,.013,honey,15)
  b.at(0,.896,0,0,()=>cup(b,-.143,.081,true))
  b.box(.117,1.038,.096,.18,.293,.044,'446266',.012,[-.178,0,0])
  b.label(.117,1.061,.129,.139,.072,'喫茶',paper)
  b.label(.117,.994,.143,.139,.055,'¥350','f1c270')
  b.ao(0,.003,0,1.402,1.372,.494)
}

// Low cut-flower buckets outside the theatre florist. Leave the view of
// the bouquets through the window open above the display.
function cutFlowers(b:Kit){
  table(b,1.784,.658,.362)
  const rand=rng(6488)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.424,c=['ffbd44','fff3cd','f092b5','ba5474'][j]
    b.at(x,.366,j%2?.042:-.04,0,()=>{
      b.lathe(0,0,0,[[.112,0],[.119,.013],[.156,.258],[.163,.266],[.163,.277],[.15,.28],[.145,.246]],j%2?garden:metallic,10)
      b.cyl(0,.234,0,.142,.012,'35483e',10)
      for(let i=0;i<8;i++){
        const a=i*2.399+j*.41,s=.066+rand()*.127
        const u=s*Math.cos(a),v=s*Math.sin(a),y=.594+rand()*.176-s*.63
        b.rod([0,.236,0],[u,y,v],.007,'537242',4)
        b.oval(u*.81,.357+rand()*.076,v*.81,.079,.218,.072,i%3?'538551':'89a554',5,[v*5,-a,-u*5])
        b.oval(u,y,v,.116,.103,.112,i%4?c:'ffe1bf',6,[.21,a,.16])
        b.oval(u,y+.041,v+.018,.049,.034,.042,'e7a538',5)
      }
      b.box(0,.174,.151,.157,.078,.018,paper)
      b.label(0,.177,.164,.139,.06,j===3?'¥ 380':'¥ 250',cocoa.c)
    })
  }
}

export function trader(b:Kit,p:ObjectPlan){
  if(ahead())return
  switch(p.style){
    case 'tea':
      if(p.x<0)b.at(0,0,0,PI,()=>teaShop(b))
      else bistro(b,p)
      break
    case 'cutFlowers':cutFlowers(b);break
    case 'fruit':vegetables(b,p);break
    case 'basket':b.at(0,0,0,p.x> -60?PI:0,()=>teaBaskets(b,p));break
    case 'books':bookstall(b,p);break
    case 'shade':sunshade(b,p);break
    case 'sandwich':
      b.at(0,0,0,0,()=>{
        aBoard(b,0,0,0,0,p.text??'焼きたて','バターロール','395c50','¥ 150')
        b.rod([-.398,.449,-.211],[-.398,.449,.211],.016,metallic,5)
        b.rod([.398,.449,-.211],[.398,.449,.211],.016,metallic,5)
        b.at(0,.751,-.149,[.262,PI,0],()=>{
          b.box(0,0,0,.833,.639,.041,oak)
          b.label(0,.082,.024,.708,.221,'麦の音',paper)
          b.label(0,-.112,.024,.559,.117,'8:00 – 18:30','e9b164')
        })
      },[.547,.857,.624])
      break
  }
}
