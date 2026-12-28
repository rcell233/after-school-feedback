import type {Kit} from '../engine/geometry'
import {paint,metal,lit,repeat,stall,sticker} from '../engine/art'
import {half,TAU,rng,sample,type V2,type V3} from '../engine/math'
import {patch} from './textiles'
import {cinnabar,vermilion,plaster,gold} from './temple'
import {pane} from './architecture'
import {lantern,sunshade} from './shops'

const oak=paint('925b3c','wood',.147)
const umber=paint('593f34','wood',.184)
const steel=metal('a8a6a9',.48)
const iron=metal('403d44',.372)
const stone=paint('c7c4b6','sandstone',.119)

export function nobori(b:Kit,x:number,y:number,z:number,yaw:number,c:string,letters:string,stem=1,scale=1){
  b.at(x,y,z,yaw,()=>{
    const rod=metal('c8c1ad',.26)
    b.box(0,.066,0,.276,.154,.322,paint('dbd6c8','concrete'),.029)
    b.cyl(0,1.37,0,.018,2.628,rod,8)
    b.oval(0,2.691,0,.061,.067,.059,'d6af6d',8)
    b.rod([-.062*stem,2.62,0],[.657*stem,2.62,0],.013,rod)
    const print=b.art.make('nobori'+c+letters,84,286,d=>{
      d.fillStyle='#'+c;d.fillRect(0,0,84,286)
      const pale=c.startsWith('ff')
      d.fillStyle=d.strokeStyle=pale?'#921227':'#fffae5'
      d.lineWidth=2;d.strokeRect(4,4,76,278)
      for(let k=0;k<3;k++){
        d.beginPath()
        d.arc(42+Math.cos(TAU*k/3)*6,32+Math.sin(TAU*k/3)*6,9.5,0,TAU);d.fill()
      }
      const step=Math.min(54,216/letters.length)
      d.font='900 '+Math.floor(step*.934)+'px KaiTi, serif';d.textAlign='center';d.textBaseline='middle'
      for(let i=0;i<letters.length;i++)d.fillText(letters[i],42,163+(i-(letters.length-1)/2)*step,67)
    },-.411)
    const pos=(u:number,v:number):V3=>{
      const n=stem===1?u:1-u
      return [stem*(.039+n*.567)+.03*Math.sin(v*6.008)*(1-v)*n,
        .618+1.976*v-.049*n*(1-v),
        n*(.083*Math.sin(v*6.436+n*4.618)+.084)*(1-.727*v)]
    }
    patch(b,5,12,pos,{...print,wind:.046,noShadow:false})
    for(let j=0;j<5;j++)b.box(.027*stem,.709+j*.453,0,.069,.076,.017,'f1eadf')
    for(let j=0;j<3;j++)b.box(stem*(.092+j*.227),2.595,0,.067,.077,.013,'e9dec6')
  },scale)
}

/** Whole octopus flattened in a thin, blistered cracker and a folded wax-paper sleeve. */
export function cracker(b:Kit){
  const wafer=b.art.make('tako',79,96,d=>{
    const rand=rng(21)
    for(let i=0;i<1364;i++){
      const x=rand()*79,y=rand()*96
      if(Math.pow((x-39.5)/35.7,2)+Math.pow((y-48)/46,2)>1.01)continue
      d.fillStyle=sample(['#ad704d','#ce9065','#e9b87f','#e6bb8b','#f6ce8a','#d59866','#f6cd9a'],rand())
      d.fillRect(Math.round(x),Math.round(y),4,4)
    }
    d.fillStyle='#a84d36';d.beginPath();d.ellipse(41,43,12,17,.431,0,TAU);d.fill()
    for(let i=0;i<8;i++){
      d.strokeStyle=i%2?'#ab5b47':'#91423a';d.lineWidth=3.6;d.beginPath()
      d.moveTo(39,50)
      d.bezierCurveTo(41+22*Math.sin(i*.88),45-35*Math.cos(i*.88),51+24*Math.sin(i*.73),42+28*Math.sin(i*1.193),38+28*Math.cos(i*.892),44+36*Math.sin(i*.97));d.stroke()
    }
    for(let i=0;i<172;i++){
      const x=rand()*69,y=rand()*87
      if(((x-34.5)/33)**2+((y-42)/39)**2>.899)continue
      d.fillStyle=i%2?'#e6aa5788':'#f6d68eaa';d.fillRect(x|0,y|0,3,2)
    }
  },.122)
  b.face(0,.114,0,.481,.568,wafer)
  b.shape(0,-.028,.006,[[-.247,.061],[-.079,-.222],[.231,-.077],[.237,.151],[.138,.095],[.031,.018]],.009,'fff4df',.004)
  b.label(.093,-.052,.018,.226,.071,'江の島','ac3055','',.082,0,.305,'serif',22)
  for(let i of [-1,1])b.oval(.162*i,-.102,.041,.087,.095,.047,'ffceb1',7)
}

function topFloor(b:Kit,w:number,kind:number){
  const accent=kind?'a38a67':'817365'
  const paintWall=repeat(kind?'f4e3bb':'e6e7e0','stucco',2.427,1.87)
  b.box(0,4.215,-1.97,w,2.56,4.119,paintWall)
  for(let s of [-1,1]){
    const u=w*.243*s
    pane(b,u,4.192,.074,w*.398,1.373,3,accent,.743,false,false)
    b.box(w*.481*s,3.66,.128,.143,3.781,.143,umber)
    b.box(u,3.466,.207,w*.416,.101,.277,oak)
  }
  for(let i=-2;i<=2;i++)b.box(i*w*.238,4.247,.155,.097,2.246,.119,umber)
  b.box(0,5.335,.11,w,.178,.188,umber)
  b.box(0,5.866,-1.942,w+.449,.191,5.779,repeat('718186','shingle',1.427,1.497),0,[.218,0,0])
  b.box(0,5.223,.814,w+.508,.109,.172,iron)
  b.cyl(0,5.222,.918,.071,w+.452,metal('7a7f84'),8,.071,[0,0,half])
  for(let j=-7;j<=7;j++){
    b.box(j*w*.068,5.188,.435,.086,.13,.832,oak,0,[.201,0,0])
  }
  b.box(0,3.072,-.214,w+.136,.167,1.937,umber)
  b.box(0,3.099,.262,w+.284,.113,1.672,repeat('6f7b81','shingle',1.762,.997),0,[.226,0,0])
  b.box(0,2.923,1.031,w+.326,.143,.177,umber)
}

export function senbei(b:Kit,w:number){
  topFloor(b,w,0)
  b.box(0,1.486,-2.452,w,3.042,3.265,repeat('dbddd9','siding',2.17,1.526))
  b.face(0,1.476,-.792,w-.118,2.766,stall(4,.643))
  b.box(0,.061,-.209,w,.151,1.527,stone)
  for(let s of [-1,1])b.box(s*(w*.5-.071),1.5,-.074,.149,3.012,.536,iron)
  b.box(.531,.627,.076,w-1.235,1.177,.551,repeat('c19065','wood',1.631,2.145))
  for(let j=0;j<39;j++)b.box(-1.376+.102*j,.681,.357,.01,1.086,.032,'734439')
  b.box(.488,1.199,.085,w-1.036,.116,.763,steel,.018)
  b.box(0,2.538,.229,w-.039,.338,.387,lit('fff7e2',-.882))
  b.label(-.248,2.521,.436,2.134,.34,'江の島　あさひ本店','284051','',.344,0,0,'KaiTi')
  b.label(.326,.613,.372,3.049,.657,'丸焼き　たこせんべい','b22031','fff4d9',.196,0,0,'KaiTi',64)
  sunshade(b,0,2.993,.438,w,.938,'238da8','21839d',.29)
  for(let j=0;j<6;j++){
    const u=-1.436+.626*j
    b.box(u,1.862,.112,.031,1.349,.042,steel)
    b.label(u+.28,2.288,.191,.542,.253,['しらす','えび','名物','限定','たこ','受付'][j],j%2?'b92b33':'185473','fff0ce',.221,0,.034*(j%3-1),'serif',32)
    b.label(u+.28,2.132,.192,.542,.102,j%3?'¥ 400':'¥ 650','fff2c7',j%2?'d3383a':'358089',.184,0,0,'Impact',21)
  }
  // Hinged presses, tickets, a stack of paper wraps.
  for(let k=0;k<3;k++){
    b.at(.093+k*.646,1.253,.055,0,()=>{
      b.box(0,.056,0,.479,.106,.426,steel,.019)
      b.box(0,.109,0,.421,.033,.389,iron)
      b.box(0,.224,-.161,.462,.037,.416,steel,.017,[1.131,0,0])
      b.box(0,.127,.239,.422,.061,.049,'47363a',.022)
      b.disc(.149,.062,.232,.021,.019,lit('ff5239',2.189),8)
    })
  }
  b.box(-.976,1.322,.062,.55,.146,.448,'feefd9',.011)
  b.cyl(-.555,1.317,.124,.061,.135,metal('c5c9bf'),10)
  b.box(2.101,1.622,.229,.788,1.329,.194,'eadeda')
  b.face(2.101,1.735,.338,.707,.811,sticker(12,.293))
  b.label(2.102,1.234,.341,.708,.171,'受取口　↓','e44147','fff5db',.253)
  b.box(-1.939,1.361,-.189,.964,2.716,.096,paint('4d3b31','blinds',.153))
  b.label(-1.957,2.37,-.131,.789,.337,'受付','fff0cb','b43941',.297)
  lantern(b,-1.974,1.963,.717,'たこ','e44f34',.787)
  b.ao(0,.014,.371,w*1.208,1.411,.693,true)
}

export function souvenir(b:Kit,w:number){
  topFloor(b,w,1)
  b.box(0,1.452,-2.621,w,2.924,3.36,umber)
  b.face(0,1.374,-.878,w-.096,2.729,stall(3,.679))
  b.box(0,.077,-.611,w,.169,2.616,repeat('c8ae85','floor',3,1))
  b.box(0,2.784,.114,w,.411,.444,oak)
  b.label(0,2.752,.345,2.474,.382,'江ノ島　みやげ','fff4cb','',.414,0,0,'KaiTi')
  for(let s of [-1,1]){
    b.box(s*(w*.5-.066),1.419,0,.144,2.853,.256,umber)
    b.box(s*1.614,.529,.156,1.805,.814,.77,paint('905e3a','wood'))
    for(let j=0;j<3;j++){
      const h=.932+j*.188
      b.box(s*1.614,h,.397-.194*j,1.873,.197,.257,oak)
      for(let i=0;i<7;i++){
        const u=s*1.614+(i-3)*.251,z=.412-.194*j
        const c=['b64c4d','edc85f','307585','f59b9f','598362','d39269','f1e4c3'][(i+3*j)%7]
        if((i+j)%2){
          b.box(u,h+.184,z,.198,.243,.127,paint(c,'cloth',.069),.016)
          b.label(u,h+.21,z+.066,.167,.078,i%3?'茶':'海苔','704742','fff1ce',.126)
        }else{
          b.oval(u,h+.198,z,.197,.192,.19,c,8)
          b.cyl(u,h+.288,z,.083,.039,metal('f4d79f'),9)
        }
      }
    }
    lantern(b,1.996*s,2.092,.543,s>0?'名物':'土産','f69553',.889)
  }
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.631
    const cloth={c:i%2?'315175':'3d5575',tile:'cloth',wind:.021}
    b.face(x,2.324,.441,.619,.682,cloth,0,.018*(i%3-1),-.098)
    b.label(x,2.367,.483,.483,.489,'湘南名物の店'[i],'fff4d2','',.274,0,0,'KaiTi',46)
    b.box(x,2.113,.486,.574,.018,.009,'f9e8c4')
  }
  b.ao(0,.018,.371,w*1.126,1.561,.601,true)
}

export function lanternHouse(b:Kit,x:number,y:number,z:number,scale=1){
  b.at(x,y,z,0,()=>{
    b.cyl(0,.163,0,.28,.326,stone,8,.237)
    b.box(0,1.231,0,.166,2.072,.166,cinnabar,.01)
    b.box(0,2.047,0,.749,.115,.749,cinnabar)
    b.box(0,1.919,0,.489,.117,.489,vermilion)
    b.box(0,2.411,0,.541,.601,.541,lit('ffedc7',-2.977))
    for(let s of [-1,1])for(let k of [-1,1]){
      b.box(s*.288,2.403,k*.288,.069,.638,.069,cinnabar)
      b.box(s*.096,2.411,k*.284,.022,.573,.029,cinnabar)
      b.box(s*.286,2.411,k*.096,.029,.562,.03,cinnabar)
    }
    for(let i=0;i<3;i++){
      b.box(0,2.238+i*.168,0,.621,.031,.621,vermilion)
    }
    b.box(0,2.73,0,.789,.117,.796,cinnabar)
    for(let s of [-1,1]){
      b.box(s*.258,2.951,0,.714,.088,1.09,metal('435553'),0,[0,0,-s*.629])
      b.box(s*.258,2.891,0,.681,.088,1.073,vermilion,0,[0,0,-s*.629])
    }
    b.cyl(0,3.183,0,.077,1.133,iron,8,.077,[half,0,0])
    b.disc(0,3.188,.57,.049,.028,gold,12)
    b.label(0,1.416,.087,.13,.382,'奉','fff0cd','',.061,0,0,'KaiTi')
    b.ao(0,.009,.033,1.218,1.142,.793)
  },scale)
}

/** A timber-fronted Escar ticket office. The illustrated map is a drawn route diagram. */
export function ticketOffice(b:Kit){
  // The central doors have been removed. Riders now fit between the two
  // ticket-hall wings and can see the moving stair nosing inside the portal.
  b.box(0,2.927,-2.094,6.897,.332,4.147,plaster)
  for(let s of [-1,1]){
    const u=s*2.364
    b.box(s*2.179,1.437,-2.094,2.544,2.881,4.147,plaster)
    b.box(s*.937,1.197,-2.011,.069,2.417,3.927,paint('6699ae','mosaic',.128))
    b.box(s*.908,1.821,-2.011,.074,.143,3.936,lit('e4f4fa',.18))
    b.box(s*.904,.221,-2.011,.074,.444,3.936,paint('59677b','steel'))
    b.box(s*.572,2.717,-2.051,.122,.094,3.866,lit('fff4d2',.641))
    b.box(u,1.474,.107,1.983,2.978,.239,plaster)
    b.box(s*3.277,1.423,.231,.178,2.852,.14,cinnabar)
    b.box(s*1.028,1.423,.181,.104,2.867,.16,cinnabar)
    b.oval(s*1.32,2.549,.537,.139,.148,.139,lit('ffefd6',-2.649),8)
    b.box(u,1.317,.266,1.806,1.976,.126,steel,.026)
    if(s<0){
      b.face(u,1.316,.337,1.717,1.862,{c:'ffffff',tile:'sky',rect:[.433,0,.321,.498],glow:.591})
      b.label(u,1.985,.348,1.435,.292,'湘南の夏','ffffff','1879aa',.433,0,0,'KaiTi')
      b.label(u,.532,.344,1.651,.242,'SEA CANDLE','fff7ce','074169',.421,0,0,'Impact')
    }else{
      b.face(u,1.312,.34,1.743,1.899,b.art.make('escar',213,226,d=>{
        d.fillStyle='#eae4cf';d.fillRect(0,0,213,226)
        d.fillStyle='#6ebfd4';d.fillRect(6,40,201,156)
        d.fillStyle='#7fbb6a';d.beginPath()
        for(let i=0;i<27;i++){
          const a=TAU*i/27
          d.lineTo(103+Math.cos(a)*(64+Math.sin(a*4)*17),118+Math.sin(a)*(54+Math.sin(a*3)*11))
        }
        d.closePath();d.fill()
        d.strokeStyle='#eaf0d7';d.lineWidth=5;d.beginPath()
        for(let [x,y] of [[107,204],[112,163],[130,142],[81,133],[77,106],[98,87],[86,55]])d.lineTo(x,y)
        d.stroke()
        for(let [x,y,n] of [[114,166,1],[80,133,2],[98,86,3]] as [number,number,number][]){
          d.beginPath();d.arc(x,y,9.1,0,TAU);d.fillStyle='#db3f3a';d.fill()
          d.fillStyle='#fff';d.font='bold 15px sans-serif';d.fillText(String(n),x-4,y+6)
        }
        d.font='900 21px sans-serif';d.fillStyle='#24508a';d.fillText('← 江の島エスカー',7,28,197)
        d.font='bold 13px sans-serif';d.fillText('1区 ── 2区 ── 3区',32,219)
      },.104))
    }
  }
  b.box(0,2.839,.197,7.115,.24,.411,cinnabar)
  // Loft and gable follow the hollow line of the roof from below.
  const curve=(s:number)=>3.387+1.564*(1-Math.abs(s))**1.612
  const under=(half:number,foot:number,gap:number):V2[]=>[[-half,foot],[half,foot],
    ...Array.from({length:15},(_,i):V2=>{const x=half*(1-i/7);return [x,curve(x/4.171)-gap]})]
  b.shape(0,0,-1.796,under(3.4025,2.771,.063),3.998,plaster)
  for(let i=-2;i<=2;i++){
    const top=Math.min(4.057,curve(i*1.189/4.171)-.117)
    b.box(i*1.189,(2.795+top)*.5,.279,.146,top-2.795,.131,cinnabar)
  }
  b.box(0,3.457,.341,6.197,.107,.131,cinnabar)
  b.shape(0,0,.09,under(3.421,3.297,.049),.393,plaster)
  for(let i of [-1,1])b.box(i*.498,3.182,.251,.764,.396,.111,paint('d3d8d4','blinds'))
  for(let s of [-1,1]){
    patch(b,14,2,(u,v)=>[u*s*4.171,curve(u),1.061-5.991*v],metal('535c67',.423))
    patch(b,14,1,(u,v)=>[u*s*4.174,curve(u)-.271+v*.276,1.061],cinnabar)
    const points:V3[]=Array.from({length:8},(_,k)=>[k*s*.595,curve(k/7),1.071])
    b.wire(points,.079,metal('98a6a9'),17,7)
    for(let k=0;k<6;k++){
      b.box(s*(.412+k*.616),curve((.412+k*.616)/4.171)-.216,.646,.111,.196,.726,cinnabar)
    }
  }
  b.box(0,4.957,-1.893,.222,.161,6.193,iron)
  b.box(-.252,2.774,.421,3.824,.379,.277,lit('fff8dd',-.869),.027)
  b.label(-.251,2.774,.568,3.574,.312,'江の島エスカー　入口','36565e','',.103,0,0,'sans-serif')
  for(let i=0;i<2;i++){
    const x=1.251+.416*i
    b.box(x,1.002,.257,.384,1.992,.374,'ebeddc')
    b.face(x,1.498,.453,.412,.676,paint('c6e1c3','paver'))
    b.label(x,1.034,.453,.35,.118,'乗車券','f6fff4','39856f',.114)
    b.box(x,.821,.468,.186,.06,.017,iron)
    b.box(x,.483,.47,.37,.136,.061,iron)
  }
  b.flat(0,.015,.616,1.619,.973,paint('595353','mesh'))
}
