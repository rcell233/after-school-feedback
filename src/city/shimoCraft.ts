import type {Kit} from '../engine/geometry'
import {volume,type Elevation,type Volume} from './mass'
import type {World} from '../world/world'
import type {Colours} from './housingStyle'
import {rng} from '../engine/math'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {guitar} from '../scenes/instruments'
import {foliage} from '../scenes/green'

const cream='fff0cf',ink='372d40',gold=metal('c98d58')
const letters=lit(cream,.22),cherry=paint('97403c','wood')
const edge=metal('474055')

// Display cases face the side lanes of specific corner shops. The glass
// stops at the edge of the sill. Keep every projection below eye level
// within the 182 mm gap already allowed for in the walking survey.
function cabinet(b:Kit,width:number,h:number,c:Colours,tag:string,accent:string){
  const top=h-.661
  const height=top-.614
  b.box(0,(top+.374)/2,.041,width+.156,top-.374,.074,repeat(c.trim,'wood',width*.826,1.66))
  b.face(0,top-height*.5,.081,width,height,repeat('59433d','wood',width*2.44,1.01,.06,.15))
  b.box(0,.549,.095,width+.199,.146,.156,metal(c.trim))
  b.box(0,.628,.116,width+.159,.032,.117,gold)
  b.box(0,top-.058,.105,width,.121,.127,c.header)
  b.box(0,top-.13,.132,width-.108,.032,.073,lit('ffd584',1.086))
  for(const side of [-1,1])b.box(side*(width*.5+.033),.614+height*.5,.114,.074,height,.119,c.header)
  b.box(0,h-.405,.111,width+.292,.543,.172,accent,.015)
  b.box(0,h-.135,.119,width+.348,.048,.259,gold)
  b.label(-width*.235,h-.41,.204,width*.432,.308,c.name,cream,'',.223,0,0,'serif')
  b.box(0,h-.409,.206,.02,.278,.015,letters)
  b.label(width*.242,h-.401,.205,width*.405,.157,tag,cream,'',.207,0,0,'sans-serif',28)
  for(const s of [-1,1]){
    const a=width*.367*s
    b.rod([a,h-.105,.056],[a,h-.027,.428],.021,edge,6)
    b.cyl(a,h-.09,.428,.113,.112,edge,8,.052)
    b.cyl(a,h-.149,.428,.097,.015,lit('ffdfad',1.23),8)
  }
}

function strings(b:Kit,width:number,c:Colours){
  const red=c.name==='赤い弦'
  const main=red?'b53239':c.accent
  for(let i=0;i<3;i++){
    const x=width*(-.378+i*.149)
    b.box(x,1.386,.088,.036,1.168,.023,gold)
    b.box(x,1.737,.114,.138,.04,.077,edge)
    b.at(x,.722,.121,0,()=>{
      // Counter-rotate the stand lean so the hanging necks meet the rail.
      b.at(0,0,0,[.116,0,0],()=>guitar(b,0,0,0,['da4331','f7c779','5d9997'][i],i,-.041+i*.048,1.073))
    },[1,1,.438])
    b.box(x,.714,.159,.217,.083,.016,letters)
    b.face(x,.716,.17,.136,.031,ink)
  }
  b.box(width*.043,1.377,.118,.055,1.523,.121,edge)
  b.disc(width*.268,1.416,.103,.592,.026,cream,32)
  b.disc(width*.268,1.416,.123,.544,.02,main,32)
  for(let i=-2;i<=2;i++)for(const s of [-1,1])
    b.box(width*.268+.581*s,1.441+i*.057,.136,.244,.012,.009,gold)
  b.label(width*.256,1.45,.14,.609,.627,'弦',cream,'',.353,0,-.11,'serif',60)
  b.label(width*.268,.75,.113,1.184,.119,'調 整 ・ 弦 交 換',cream)
}

export function recordArt(b:Kit,width:number){
  const x=-width*.296
  b.disc(x,1.383,.108,.619,.034,'201c30',32)
  for(let i=0;i<4;i++)
    b.disc(x,1.383,.13+i*.007,.553-i*.089,.006,i%2?'241d2c':'3d3346',28)
  b.disc(x,1.383,.161,.22,.016,'d56347',22)
  b.disc(x,1.383,.172,.043,.008,cream,8)
  b.rod([x+.307,1.397,.166],[x+.584,1.881,.166],.023,gold,5)
  b.box(x+.306,1.389,.163,.069,.106,.014,cream)
  const d=Math.min(width*.163,.617)
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const u=width*.171+(i-1)*d,y=1.343+(j-.5)*.656
    b.box(u,y,.118,d-.044,.583,.04,i%2?'c8b792':'7c5045')
    b.face(u,y,.142,d-.093,.529,sticker(5*i+3*j,.163),0,i===1?.042:0)
    b.box(u,y-.329,.127,d,.046,.094,cherry)
  }
  b.label(width*.417,1.32,.128,.426,.304,'2F',cream,'',.33)
}

function bakery(b:Kit,width:number){
  const r=rng(7421)
  for(const side of [-1,1])for(let i=0;i<2;i++){
    const x=width*.243*side,y=.774+i*.629
    b.box(x,y,.125,width*.461,.084,.086,gold)
    for(let k=0;k<6;k++){
      const tx=x+(k-2.5)*width*.073
      const h=i?.364+r()*.157:.212+r()*.083
      b.oval(tx,y+h*.506+.033,.122,.244,h,.079,lit(k%2?'e59b46':'f0ba6a',.138),8,[0,0,i?-.22:.018])
      for(let j=0;j<3;j++)
        b.rod([tx-.094,y+h*(.4+.18*j),.164],[tx+.091,y+h*(.48+.18*j),.163],.013,'ffe1a3',4)
    }
  }
  b.box(0,1.349,.129,.082,1.386,.089,cherry)
  for(let i=0;i<22;i++){
    const x=width*((i+.5)/22-.5),p=paint(i%2?'d57557':'fff0cf','cloth')
    b.box(x,2.303,.346,width/22+.001,.036,.684,p,0,[.356,0,0])
    b.box(x,2.118,.668,width/22,.098,.033,p)
    b.disc(x,2.079,.668,width/44,.036,p,10)
  }
}

function service(b:Kit,width:number,h:number,food:boolean){
  const x=-width*.249
  const shade=metal(food?'826950':'366571')
  if(food){
    b.box(x,1.422,.076,width*.411,1.358,.079,shade)
    for(let i=-6;i<=6;i++)
      b.box(x,1.441+i*.088,.128,width*.391,.042,.079,metal(i%2?'a39483':'b6a88b'),0,[.317,0,0])
    b.box(x,2.061,.114,width*.423,.095,.119,gold)
    for(let i=0;i<4;i++){
      const tx=(.085+.11*i)*width
      b.box(tx,1.45,.111,width*.094,1.204,.037,i%2?'efe2bc':'e0bf8c')
      for(const [k,ch] of [...['焼きそば','豚　玉','ねぎ塩','大　盛'][i]].entries())
        b.label(tx,1.838-k*.217,.133,.221,.211,ch,i>2?'993632':'42383c','',.121,0,0,'serif')
      b.box(tx,.903,.142,width*.079,.053,.019,cherry)
    }
  }else{
    const wheel=(u:number)=>{
      b.disc(u,1.223,.094,.477,.019,ink,24)
      b.disc(u,1.223,.112,.412,.021,'b4baa3',24)
      for(let i=0;i<10;i++){
        const t=i*.6283
        b.rod([u,1.223,.137],[u+.41*Math.cos(t),1.223+.41*Math.sin(t),.137],.009,cream,4)
      }
    }
    wheel(-.701);wheel(.701)
    for(const [a,y,u,v] of [[-.701,1.223,-.054,1.226],[-.701,1.223,-.194,1.792],[-.211,1.875,-.054,1.226],
      [-.054,1.226,.451,1.761],[-.175,1.746,.451,1.761],[.401,1.938,.701,1.223]])
      b.rod([a,y,.162],[u,v,.162],.031,'ecb552',6)
    b.box(-.214,1.873,.141,.268,.058,.041,ink)
    b.box(.31,1.943,.153,.248,.034,.04,cream)
    for(let i=0;i<2;i++)b.label(width*.383*(i?1:-1),1.486,.111,.423,.437,i?'店':'輪',cream,'',.128)
  }
  b.box(0,h-.781,.198,width+.111,.091,.444,shade)
}

// Use the street-facing elevation index in the local parcel frame.
// A rotated corner must have the same interactive frontage as its display.
const fronts:Record<number,number>={
  220900:1,211698:3,194798:1
}
export function shopWalk(w:World){
  const g=w.city
  if(!g)return
  const plan=g.plan
  function display(seed:number,title:string,lines:string[],stamp:string,notes?:number[]){
    const lot=plan.lots.find(l=>l.seed===seed)
    if(!lot)return
    const e=volume(plan,lot).sides[fronts[seed]]
    const x=e.x+.742*Math.sin(e.yaw),z=e.z+.742*Math.cos(e.yaw)
    const stop=w.inspect(title,...w.frame.local(x,z),lines,stamp,1.183)
    if(notes)stop.effect=()=>notes.forEach((midi,j)=>w.pluck(midi,.477,j===0?.265:.197,.167*j))
  }
  display(220900,'听修琴师校音',['隔着玻璃，六根弦从低到高依次响起来。','一里悄悄按了个和弦。手指只碰到了书包带。'],'隔窗的空弦',[40,45,50,55,59,64])
  display(211698,'看出炉时间',['下一炉红豆面包，下午三点。','三点零五分，后面又加了一行小字。','「今天也被拿鼓棒的客人包圆了。」'],'迟到五分钟')
  display(194798,'看车轮上的纸条',['后轮辐条里夹着一张掉色的演出传单。','把车倒过来转，团名才刚好朝上。'],'车轮上的传单')
}

export function lightCase(w:World,m:Volume){
  const side=m.sides[fronts[m.lot.seed]]
  if(!side||side.exposure==='private'||side.width<4.787||w.light.lamps.length>=16)return
  const x=side.x+.811*Math.sin(side.yaw),z=side.z+.811*Math.cos(side.yaw)
  const light=w.light.lamp([x,m.foundation+1.927,z],'ffca8a',1.2,3.157)
  w.tune(()=>light.dim(.384+2.417*w.look.lights))
}

export function sideCase(b:Kit,m:Volume,e:Elevation,c:Colours){
  const {kind,seed}=m.lot
  if(e.index!==fronts[seed]||!m.isShop||e.exposure==='private'||e.width<4.787)return false
  const width=Math.min(4.714,e.width-1.786)
  if(kind==='shutter'){
    cabinet(b,width,m.ceiling,c,'REPAIR  &  SETUP',c.name==='赤い弦'?'a53838':c.accent)
    strings(b,width,c)
  }else if(kind==='bakery'){
    cabinet(b,width,m.ceiling,c,'焼きたてのパン','96503f')
    bakery(b,width)
  }else if(kind==='food'||kind==='repair'){
    const food=kind==='food'
    cabinet(b,width,m.ceiling,c,food?'お持ち帰り':'CYCLE  SERVICE',food?'9b432d':'33635d')
    service(b,width,m.ceiling,food)
  }else return false
  return true
}

/** Climbing vines on the end wall of the terraced houses. The trellis
 * sits between the windows rather than covering the glass. */
export function trellis(b:Kit,m:Volume,e:Elevation,x:number){
  const r=rng(m.lot.seed+e.index*423)
  const h=m.ceiling-.188
  b.box(x,.476,.108,.677,.273,.176,paint('a06046','brick'))
  b.box(x,.637,.122,.719,.082,.179,paint('c9946a','sandstone'))
  for(const s of [-1,1])b.box(x+.192*s,(h+.539)*.5,.073,.028,h-.522,.027,gold)
  for(let y=.779;y<h;y+=.393)b.box(x,y,.108,.537,.023,.018,'705541')
  for(let i=0;i<8;i++){
    const k=i/8,d=.541+r()*.183
    b.face(x+Math.sin(i*2.53)*.126,.804+(h-.677)*k,.158,d,d*.762,foliage(i%3===0?4:1,'cff1b1',.019),.06,.461*r()-.23)
  }
}
