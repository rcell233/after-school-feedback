import {pinDrop,utilityPin,serviceHeight} from './serviceRun'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import type {ObjectPlan} from './blueprint'
import {metal,lit,paint} from '../engine/art'
import {half,PI,TAU,rng} from '../engine/math'
import {star,glow} from '../engine/effects'
import {ahead} from '../engine/packet'

const ivory='f8efda',cast=metal('4c4855',.343),alloy=metal('aba7a1',.454),cable='383340'
const blue=metal('35565d',.261),ochre=metal('b89064',.46)

/** Feed arms really meet the drooping conductors laid down by fabric.
 * Each line terminates on the end of the corresponding porcelain bobbin. */
function utility(w:World,b:Kit,p:ObjectPlan,base:number){
  const district=w.city!.plan.marks[0].id
  const {upper:feed,lower:secondary}=serviceHeight(district)
  const height=feed-base,variant=Math.abs(Math.round(p.x*40+p.z*30))
  const rand=rng(329+variant)
  const lower=(secondary??feed)-pinDrop-base,upper=height-pinDrop
  b.cyl(0,height*.5,0,.112,height,paint(variant%2?'aaa7a0':'989599','concrete'),10,.079)
  b.cyl(0,.19,0,.113,.396,paint('918a88','concrete'),10,.111)
  b.cyl(0,.813,0,.111,1.153,cable,10)
  for(let i=0;i<5;i++)b.cyl(0,.373+.221*i,0,.112,.107,variant%5?'f6bd49':'ddd8ba',10)
  b.ao(0,.006,0,.679,.743,.78)
  for(let i=0;i<11;i++){
    const y=1.832+.302*i
    b.cyl(0,y,0,.117-i*.001,.043,cast,8)
    if(i>1)b.rod([.044,y,-.029],[(i%2?1:-1)*.258,y+.013,-.024],.014,alloy,5)
  }
  for(const [h,n] of [[upper,3],[lower,1]]){
    if(n===1&&!secondary)continue
    b.box(0,h-.204,.071,n===3?1.641:1.496,.077,.114,cast)
    for(let s of [-1,1]){
      b.rod([0,h-.745,.01],[s*.666,h-.209,.074],.019,cast,5)
    }
    for(let i=0;i<n;i++){
      const [u,,z]=utilityPin([0,h+pinDrop,0],i)
      b.box(u,h-.203,.074,.058,.064,.303,cast)
      b.cyl(u,h-.096,z,.019,.229,cast,7)
      for(let j=0;j<2;j++)b.cyl(u,h-.055-j*.056,z,.057,.041,'e8e7df',8,.041)
      b.box(u,h,z,.096,.033,.039,cable)
    }
  }
  b.cyl(0,height-.043,0,.101,.107,cast,9)
  if(height>6.694&&(p.yaw>.1||variant%5===0)){
    const h=height-3.009
    b.box(0,h,-.021,1.453,.122,.317,cast)
    for(let s of [-1,1]){
      const x=s*.441
      b.rod([0,h-.577,-.029],[x,h,-.028],.041,cast,5)
      if(s===1&&variant%3===0)continue
      b.cyl(x,h+.419,0,.235,.781,alloy,12)
      for(let i=0;i<3;i++)b.cyl(x,h+.088+i*.351,0,.247,.044,cast,12)
      b.cyl(x,h+.876,0,.055,.167,'6e5c54',7)
      b.box(x,h+.421,.231,.149,.117,.012,'69616a')
      b.wire([[x,h+.934,0],[x+.054,h+1.164,.096],[x+.195*s,h+1.357,.028],
        utilityPin([0,height,0],s+1)],.013,cable,9,5)
    }
    b.ring(.067,h-.414,.174,.243,.031,cable,[0,0,0],13)
    b.ring(.048,h-.434,.24,.177,.023,cast,[0,0,0],13)
    b.box(-.118,h-.95,-.022,.298,.453,.279,'766e75',.026)
    b.box(-.118,h-.96,.123,.257,.409,.026,'9b928e')
    b.rod([-.139,h-.723,.11],[-.124,h-.292,.146],.018,'393441',6)
  }
  b.at(0,0,0,p.z>3?PI:0,()=>{
    b.box(.016,2.101,.119,.174,.556,.044,'2f657d')
    b.box(.016,1.896,.141,.167,.066,.017,'f2dfc0')
    const id=10+Math.floor(89*rand())
    b.label(.016,2.022,.144,.16,.146,String(id),ivory,'',.092,0,0,'Arial',24)
    b.label(.016,2.241,.145,.157,.096,district==='ome'?'杉並':district==='ochano'?'神田':p.z>23?'山手':p.x< -56?'駅南':'平潟',ivory,'',.078,0,0,'Yu Gothic',21)
    b.box(.016,2.137,.151,.164,.026,.011,'e5ebdf')
    if(variant%5===2){
      b.box(.026,3.502,.156,.311,.544,.132,'74757c')
      for(let i=0;i<4;i++)b.box(.033,3.623-i*.041,.222,.207,.017,.031,'414150')
      b.cyl(.039,3.839,.177,.011,.237,'676575',6)
    }
  })
}

/** The convex glass has an illustrated, bowed streetscape. The warning plate
 * sits flush against the post so its clamp fits the narrow corner island. */
function cornerMirror(b:Kit,p:ObjectPlan){
  const orange=metal('ea7740',.495)
  b.cyl(0,1.799,0,.051,3.571,orange,10)
  b.cyl(0,.289,0,.083,.58,cast,10,.078)
  b.cyl(0,.58,0,.081,.056,orange,9)
  for(const y of [.141,.627,1.016,1.79,2.547,3.196,3.411])b.cyl(0,y,0,.067,.032,alloy,8)
  b.box(0,1.404,.044,.124,.728,.026,'fef5dc',.008)
  for(let j=0;j<3;j++)b.label(0,1.611-j*.189,.059,.113,.169,'▲注意'[j],'c84637','',.222,0,0,'sans-serif',28)
  b.rod([0,3.214,0],[.281,3.221,.179],.042,cast,7)
  b.rod([0,3.394,0],[.281,3.398,.179],.04,orange,7)
  b.at(.286,3.306,.21,[-.241,.17,-.064],()=>{
    b.disc(0,0,0,.509,.148,orange,20)
    b.disc(0,0,-.086,.217,.048,cast,13)
    b.disc(0,0,-.124,.092,.057,alloy,10)
    b.ring(0,0,.091,.473,.036,orange,[0,0,0],20)
    b.oval(0,0,.066,.898,.903,.157,metal('6d8ca1',.887),16)
    const tint=p.x< -60?'#7c9aaa':'#80a3b0'
    const glass=b.art.make('mirror/'+tint,94,94,d=>{
      d.beginPath();d.arc(47,47,43,0,TAU);d.clip()
      d.fillStyle=tint;d.fillRect(0,0,94,94)
      d.fillStyle='#828383';d.fillRect(0,46,94,48)
      for(let i=0;i<3;i++){
        const x=4+i*11
        d.fillStyle=i%2?'#776663':'#838984'
        d.fillRect(x,22+i*5,13,39-i*8)
        d.fillStyle='#514759';d.fillRect(x-2,21+i*5,15,4)
        d.fillStyle='#c2d3ce';d.fillRect(x+2,29+i*5,4,6)
      }
      d.fillStyle='#4d6a5a'
      for(let i=0;i<6;i++){d.beginPath();d.arc(66+i*4,43,7+i*1.336,0,TAU);d.fill()}
      d.fillStyle='#beb79f';d.beginPath();d.moveTo(28,92);d.lineTo(48,46);d.lineTo(56,46);d.lineTo(79,92);d.fill()
      d.fillStyle='#e8deb2';d.fillRect(48,69,3,7);d.fillRect(50,55,2,5)
      d.strokeStyle='#4f4954';d.lineWidth=1.34;d.beginPath();d.moveTo(5,10);d.quadraticCurveTo(32,32,59,21);d.lineTo(59,46);d.stroke()
      d.strokeStyle='#d1e8e5';d.lineWidth=3;d.beginPath();d.moveTo(15,34);d.quadraticCurveTo(21,19,37,15);d.stroke()
    },.212)
    b.face(0,0,.148,.934,.934,glass)
    b.wire([[-.485,.036,.079],[-.356,.373,.082],[0,.509,.084],[.363,.356,.082],[.483,.04,.084]],.042,orange,14,7)
  })
  b.ao(0,.004,0,.662,.574,.772)
}

const labels:[string,string,string][]=[
 ['京急','KEIKYU LINE','254f91'],['松の湯','MATSUNO-YU','773e54'],
 ['平潟湾','HIRAKATA BAY','216778'],['水門橋','SLUICE BRIDGE','2f746c'],
 ['朝市','MORNING MARKET','8c5140'],['駅南','STATION SOUTH','335987'],
 ['山の手','HILL STEPS','40654c'],['水車','WATERWHEEL PARK','36644d'],
 ['釣具','FISHING TACKLE','39736e'],['琵琶島','BIWAJIMA SHRINE','8b4642'],
 ['瀬戸神社','SETO SHRINE','8b4642'],['弁天橋','BENTEN BRIDGE','236781'],
 ['片瀬江ノ島駅','KATASE-ENOSHIMA STA.','2b6482'],['すばな通り','SUBANA STREET','287870'],
 ['江の島・東浜','ENOSHIMA / EAST BEACH','236781'],
 ['御茶ノ水橋','OCHANOMIZU BRIDGE','316077'],['御茶ノ水駅','OCHANOMIZU STA.','397159'],
 ['楽器街','MUSIC STORES','8b4642'],['本館・別館','KUROSAWA GUITARS','90433b'],
 ['明大通り','MEIDAI-DORI','316077'],['古書店','USED BOOKS','826041'],
 ['明治大学','MEIJI UNIVERSITY','5e4c72'],['日本大学','NIHON UNIVERSITY','32507b']
]
/** Signs are readable on both faces. The drawing convention uses arrows in
 * district X/Z. Turn through 180 degrees to read the reverse face. */
function signface(b:Kit,name:string,back:boolean){
  const text=name.replace(/[←→↑↓↖↗↘↙]/gu,'').trim()
  const [,en,c]=labels.find(([key])=>text.replaceAll('　','').includes(key))??['','','38656e']
  const sign='direction/'+name+'/'+back
  const [dx,dy]=[Number(/[→↗↘]/u.test(name))-Number(/[←↙↖]/u.test(name)),Number(/[↓↙↘]/u.test(name))-Number(/[↑↗↖]/u.test(name))]
  return b.art.make(sign,301,69,d=>{
    d.fillStyle='#'+c;d.fillRect(0,0,301,69)
    d.fillStyle='#d6d8cd';d.fillRect(0,67,301,2)
    const left=dx===0||(dx<0)!==back
    const ax=left?31:270,tx=!dx&&!dy?150:left?175:126
    // A location plate with no direction must not invent a right turn.
    if(dx||dy){
      d.save();d.translate(ax,34)
      d.rotate(Math.atan2(dy,dx)+(back?PI:0))
      d.fillStyle='#fff9d5';d.beginPath()
      d.moveTo(-18,-3);d.lineTo(4,-3);d.lineTo(-3,-11);d.lineTo(2,-15);d.lineTo(18,0)
      d.lineTo(2,15);d.lineTo(-3,11);d.lineTo(4,3);d.lineTo(-18,3);d.fill();d.restore()
    }
    d.fillStyle='#faf8e9';d.textAlign='center';d.textBaseline='middle'
    d.font='900 32px "Yu Gothic","Microsoft YaHei",sans-serif';d.fillText(text,tx,en?25:34,229)
    d.fillStyle='#ddebdf';d.font='700 14px Arial,sans-serif';d.fillText(en,tx,53,205)
    d.fillStyle='#dfdcbd'
    for(const x of [4,297])for(const y of [4,63])d.fillRect(x-1,y-1,3,3)
  },.276)
}
function direction(b:Kit,p:ObjectPlan){
  const stack=(p.text??'京急駅 ←|平潟湾 ↑').split('|')
  const h=2.364,support=metal('657274',.402)
  b.cyl(0,1.661,0,.057,3.321,support,9)
  b.cyl(0,.162,0,.067,.324,paint('87807d','concrete'),8,.061)
  b.ao(0,.007,0,.586,.643,.751)
  for(const y of [.715,.816,1.517])b.cyl(0,y,0,.06,.047,'c5c3af',8)
  // Both faces sit proud of the round support tube and cover it where they overlap.
  for(const [i,text] of stack.entries()){
    const y=h+.516-i*.516,W=i===0?1.963:1.912
    b.box(0,y,0,W,.472,.074,support,.017)
    for(let j=0;j<2;j++)b.at(0,y,0,j*PI,()=>{
      b.box(0,0,.054,W-.019,.463,.043,'ded7c5')
      b.face(0,0,.077,W-.055,.431,signface(b,text,(Math.cos(p.yaw)<0)!==(j===1)))
    })
  }
  b.box(0,3.25,0,1.552,.054,.25,support)
  for(const v of [-1,1])b.box(0,3.217,v*.107,1.419,.016,.041,lit('fcf1ca',-1.74))
  b.cyl(0,3.35,0,.069,.083,alloy)
}

function curbLight(w:World,b:Kit,p:ObjectPlan){
  const h=p.x>40?3.832:p.x< -65?4.498:4.131
  const c=p.x>39?'c2e9ff':p.x< -72?'ffd394':'ffdda7'
  if(!ahead()){
    b.cyl(0,h*.5,0,.065,h,blue,10,.043)
    b.lathe(0,0,0,[[.081,0],[.081,.073],[.079,.108],[.072,.76],[.071,.84],[.058,.853]],cast,10)
    for(const y of [.781,.822,2.75,h-.752])b.cyl(0,y,0,.078,.028,ochre,8)
    b.wire([[0,h-.482,0],[0,h-.061,0],[.182,h+.181,0],[.512,h+.225,0],[.719,h+.15,0],[.813,h,0]],.037,blue,11,7)
    b.wire([[0,h-.524,0],[.34,h-.016,0],[.507,h-.042,0],[.523,h-.169,0],[.418,h-.208,0]],.023,blue,11,6)
    b.at(.812,h+.036,0,0,()=>{
      b.lathe(0,0,0,[[.327,-.19],[.326,-.149],[.142,-.087],[.109,-.022],[.071,.018]],blue,14)
      b.ring(0,-.166,0,.327,.017,ochre,[half,0,0],17)
      b.oval(0,-.189,0,.438,.265,.438,lit(c,-2.319))
      b.cyl(0,-.348,0,.049,.055,ochre,9)
      for(let i=0;i<3;i++)b.at(0,0,0,i*PI/3,()=>b.wire([[-.246,-.179,0],[-.161,-.311,0],[0,-.347,0],[.161,-.311,0],[.246,-.179,0]],.009,blue,7,5))
    })
    b.ao(0,.005,0,.663,.719,.617)
  }
  const at=b.point(.814,h-.247,.08)
  const point=w.light.lamps.length<15?w.light.lamp(at,c,5.333,h*1.523).aim(...b.point(.914,.021,.174),61):undefined
  const flare=star(w,at,c,1.611,.363)
  w.tune(()=>{const k=w.look.lights;point?.dim(.062+5.643*k);flare(.026+.628*k)})
}

/** Art-nouveau double lanterns recur from the sea stage to the inlet. */
function promenadeLamp(w:World,b:Kit){
  const steel=metal('69525c',.423),shade=metal('493d4a',.37)
  if(!ahead()){
    b.cyl(0,.342,0,.144,.709,steel,12,.119)
    for(let i=0;i<6;i++)b.box(0,.477+i*.613,0,.143,.049,.045,steel)
    for(const s of [-1,1]){
      b.cyl(s*.076,1.964,0,.043,3.863,steel,9)
      b.wire([[s*.077,3.861,0],[s*.132,4.289,0],[s*.348,4.556,0],[s*.706,4.689,0]],.044,steel,12,8)
      b.cyl(s*.713,4.681,0,.044,.578,steel,9)
      b.cyl(s*.713,4.922,0,.154,.089,steel,12,.177)
      b.oval(s*.713,5.122,0,.512,.486,.512,lit('ffe9bd',-2.766),14)
      for(let h of [-.093,.116])b.ring(s*.713,5.122+h,0,.24,.016,shade,[half,0,0],16)
      for(let k=0;k<3;k++)b.ring(s*.713,5.122,0,.255,.01,shade,[0,k*PI/3,0],16)
      b.cyl(s*.713,5.369,0,.097,.055,steel,9)
    }
    b.ao(0,.005,0,.679,.543,.577)
  }
  for(const s of [-1,1]){
    const halo=glow(w,b.point(s*.713,5.131,.18),2.857,'ffd489',.573)
    w.tune(()=>halo.material.opacity=.011+w.look.lights*.44)
  }
  const l=w.light.lamps.length<15?w.light.lamp(b.point(0,4.749,0),'ffc678',3.09,7.737):undefined
  w.tune(()=>l?.dim(.26+w.look.lights*5.597))
}
export function streetFixture(w:World,b:Kit,p:ObjectPlan,base:number){
  switch(p.style){
    case 'pole':utility(w,b,p,base);return
    case 'guide':if(!ahead())direction(b,p);return
    case 'twin':promenadeLamp(w,b);return
    case 'lamp':curbLight(w,b,p);return
    case 'mirror':if(!ahead())cornerMirror(b,p);return
  }
}
