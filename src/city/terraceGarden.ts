import type {World} from '../world/world'
import type {Rect} from './blueprint'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,TAU,PI,rng,sample,clamp,type V3} from '../engine/math'
import {ahead} from '../engine/packet'
import {foliage} from '../scenes/green'
import {patch} from '../scenes/textiles'
import {gardenTree} from './gardenTrees'

type Soil='orchard'|'tea'|'steps'|'maple'|'vegetables'|'bamboo'|'rocks'
type Bed={l:number,r:number,n:number,s:number,y:number}
const cedar=paint('876349','wood'),stem=paint('a0ac5a','bark')
const sand=paint('bbae99','sandstone'),granite=paint('847f77','sandstone')
const stoneHues=['95897b','7f766d','a1917c','8b8b80','787974']
const petals=[
  ['433d70','7061b0','a797da','d3b7ed','e5dbfc'],
  ['414572','5573b2','81afe3','98d0ff','d5efff'],
  ['683f67','9f577e','d780a7','f3acc9','ffe0e3'],
  ['59715c','99b681','d5e2b9','f4efde','fffdf4']
]

/** Each blossom is drawn as a half-shaded ball of small four-petal flowers.
 * A single atlas per colour is reused on the sides and top of every bush. */
function floret(b:Kit,i:number){
  const hue=petals[i]
  return {...b.art.make('ajisai '+i,64,58,d=>{
    const rand=rng(i*91+691)
    const dot=(x:number,y:number,w:number,h:number,a:number)=>{
      d.fillStyle='#'+hue[a]
      d.fillRect(Math.round(x),Math.round(y),w,h)
    }
    for(let y=49;y>=9;y-=5){
      const edge=24*Math.sqrt(1-Math.pow((y-29)/22,2))
      for(let x=31-edge;x<=33+edge;x+=6){
        const u=x+rand()*3-1,v=y+rand()*4-2
        const tone=clamp(Math.floor((1-y/53)*3+rand()*.791+(x<24?.371:0)),1,3)
        dot(u-3,v-2,7,7,tone-1)
        dot(u-3,v-3,3,3,tone);dot(u+1,v,3,3,tone)
        dot(u,v-4,3,4,tone+1);dot(u-4,v,4,3,tone+1)
        dot(u-1,v,2,2,4)
      }
    }
  },.059),wind:.019}
}

function hydrangea(b:Kit,x:number,y:number,z:number,w:number,mode:number,seed:number){
  const rand=rng(seed)
  b.at(x,y,z,rand()*PI,()=>{
    const leaf=foliage(1,'abccb5',.027)
    for(let i=0;i<4;i++)b.face(0,.326,0,.974,.771,leaf,i*.783,(rand()-.5)*.331,-.219)
    b.face(0,.571,.003,.971,.882,foliage(1,'d8e9c8',.027),.372,.239,-1.209)
    for(let j=0;j<7;j++){
      const a=j*2.399,r=j===6?.037:.273+.127*rand()
      const u=r*Math.cos(a),v=r*Math.sin(a),h=.786-r*.451+.074*rand()
      const ink=floret(b,j%4===1?(mode+1)%4:mode)
      const s=.243+.117*rand()
      b.face(u,h,v,s,s*.936,ink,half-a,.201*rand()-.101,-.622)
      b.face(u,h+.012,v,s*.915,s*.894,ink,PI-a,.214*rand()-.099,-.975)
    }
    b.ao(0,.003,0,1.346,1.19,.583)
  },w)
}

function rock(b:Kit,x:number,y:number,z:number,w:number,h:number,d:number,seed:number){
  const rand=rng(seed),tone=sample(stoneHues,rand())
  b.at(x,y,z,rand()*PI,()=>{
    b.cyl(0,h*.244,0,.481,h*.786,paint(tone,'sandstone'),7,.427)
    b.cyl(0,h*.772,0,.427,h*.269,paint(tone,'sandstone'),7,.241)
    if(h>.331){
      b.flat(.015,h*.91,0,.301,.318,paint('76854c','grass'),rand())
      b.face(-.101,h*.942,.013,.424,.118,foliage(4,'839458',.011),.021,.1,-.241)
    }
    b.ao(0,.003,0,1.46,1.38,.587)
  },[w,1,d])
}

function lantern(b:Kit,x:number,y:number,z:number,scale:number){
  b.at(x,y,z,.218,()=>{
    b.box(0,.077,0,.607,.163,.589,sand)
    b.cyl(0,.212,0,.274,.136,granite,8,.171)
    b.cyl(0,.598,0,.122,.667,sand,8,.117)
    b.cyl(0,.956,0,.133,.143,granite,8,.256)
    b.box(0,1.052,0,.533,.092,.5,sand)
    b.box(0,1.264,0,.331,.341,.31,lit('ffdc97',-1.438))
    for(let a=0;a<4;a++)b.at(0,0,0,half*a,()=>{
      b.box(.177,1.264,.176,.082,.358,.08,granite)
      b.box(0,1.266,.17,.022,.336,.031,granite)
      b.box(0,1.285,.17,.331,.022,.033,granite)
    })
    b.cyl(0,1.511,0,.499,.193,paint('697466','sandstone'),6,.219)
    b.cyl(0,1.624,0,.21,.059,sand,6,.093)
    b.oval(0,1.721,0,.169,.177,.171,granite,7)
    b.ao(0,.003,0,1.026,.92,.731,true)
  },scale)
}

function basin(b:Kit,x:number,y:number,z:number){
  b.at(x,y,z,.168,()=>{
    b.lathe(0,0,.069,[[.294,.008],[.421,.068],[.472,.306],[.396,.485],[.327,.511],[.277,.423],[.267,.351]],granite,11)
    b.cyl(0,.409,.069,.286,.069,metal('588586',.681),11)
    b.ring(0,.442,.059,.128,.008,'9ed6c2',[half,0,0],12)
    b.cyl(0,.521,-.471,.082,1.029,stem,9)
    b.cyl(0,1.067,-.471,.081,.049,'978b54',9)
    b.rod([0,.908,-.495],[0,.856,.063],.047,stem,9,.041)
    b.disc(0,.851,.07,.032,.009,'504c3c',8)
    b.rod([0,.857,.067],[0,.445,.072],.009,lit('c6e6d7',.317),5,.006)
    b.rod([-.312,.498,.223],[.354,.509,-.031],.011,'ceaf73',6)
    b.cyl(.211,.527,.025,.062,.073,'dabc86',8)
    b.ao(0,.001,0,1.226,1.151,.699)
  })
}

function teaRows(b:Kit,t:Bed,seed:number){
  const {l,r,n,s,y}=t
  const rand=rng(seed),length=r-l
  const gap=l+length*(.322+rand()*.087)
  for(const [left,right] of [[l+.246,gap-.341],[gap+.38,r-.254]]){
    if(right-left<.917)continue
    const width=right-left
    const count=Math.max(5,Math.ceil(width/.481))
    for(const frac of [.267,.736]){
      const z=n+(s-n)*frac,depth=(s-n)*.217
      const f=(u:number,v:number):V3=>{
        const x=left+u*width,a=PI*v
        const dome=1-.996*(Math.pow(Math.abs(u-.5)*2,12))
        return [x,y+.093+(.57+.031*Math.cos(x*3.49))*Math.sin(a)**.663*dome,z+depth*Math.cos(a)]
      }
      patch(b,count,6,f,repeat(frac>.34?'78964c':'6c874a','grass',width/.928,2.251))
      for(let i=0;i<count;i++){
        const centre=(i+.5)/count
        const [x,h,v]=f(centre,.398+rand()*.194)
        const ink=foliage(1,i%2?'c7de9c':'c9ecad',.014)
        b.face(x,h+.013,v,.724,.477,ink,rand()-.5,rand()*.16-.08,-1.281)
        for(const side of [-1,1]){
          const [u,m,z0]=f(centre+.11*(rand()-.5)/count,side>0?.223:.777)
          b.face(u,m+.022,z0+side*.047,.695,.344,ink,side<0?PI:0,(rand()-.5)*.093,-.154)
        }
      }
      b.ao((left+right)*.5,y,z,width*1.093,depth*2.911,.637,true)
    }
  }
  for(let i=0;i<4;i++)rock(b,gap+rand()*.18-.093,y,n+(i+.5)*(s-n)/4,.448,.064,.322,i+seed)
}

function kitchenGarden(b:Kit,t:Bed,index:number,seed:number){
  const rand=rng(seed),x=(t.l+t.r)*.5,w=t.r-t.l,d=t.s-t.n
  const trellis=index%2===1
  const count=Math.max(2,Math.floor((w-.781)/.643))
  const length=w-.719
  for(const v of [.253,.718]){
    const z=t.n+d*v
    b.box(x,t.y+.047,z,length+.106,.091,d*.314,repeat('866241','sand',length*.958,.41))
    for(let i=0;i<count;i++){
      const u=x+((i+.5)/count-.5)*length,h=t.y+.081
      const plume=foliage(trellis?1:5,i%3?'dcecab':'bdce97',.011)
      const size=.393+.186*rand(),a=rand()*PI
      b.face(u,h+.149,z,size,.376,plume,a)
      b.face(u,h+.152,z,size,.372,plume,a+half,0,-.373)
      if(trellis&&v<.51){
        const top=h+1.024+.174*rand()
        b.rod([u,h,z],[u+.068,top,z+.099],.017,stem,5)
        b.face(u+.043,h+.591,z,.583,.787,foliage(1,'c0dcac',.014),rand()-.5)
        b.face(u+.046,h+.703,z,.452,.517,foliage(1,'e7ebb7',.014),a+half)
        if(i%2===1){
          b.oval(u+.089,h+.694,z+.095,.109,.128,.101,'de4c31',6)
          b.oval(u-.097,h+.412,z+.091,.13,.114,.101,'f09641',6)
        }
      }else if(i%4<2){
        b.cyl(u,h+.083,z,.043,.146,'e2e5ca',6,.057)
      }
    }
    if(trellis&&v<.51){
      for(const y of [.641,1.096])b.rod([x-length*.5,t.y+y,z+.069],[x+length*.5,t.y+y,z+.069],.013,cedar,6)
    }
  }
}

function orchard(b:Kit,t:Bed,index:number,seed:number){
  const len=t.r-t.l,n=Math.max(1,Math.floor((len-.572)/3.37))
  const offset=len/n
  for(let i=0;i<n;i++){
    const x=t.l+(i+.5)*offset,z=(t.n+t.s)*.5
    b.at(x,t.y,z,i*.666,()=>{
      const rand=rng(116*i+seed)
      const tall=1.467+.517*rand()
      b.rod([0,.031,0],[.021,tall*.69,0],.064,cedar,7,.043)
      for(let j=0;j<6;j++){
        const a=j*2.399,span=.497*(1-j/7)
        const u=span*Math.sin(a),v=span*Math.cos(a),height=tall*(.598+.073*j)
        b.rod([.018,.442*tall,0],[u,height,v],.024,cedar,5,.009)
        const leaf=foliage(1,j>3?'f0ecad':'b4cd9d',.024)
        b.face(u,height,v,1.274,.944,leaf,a)
        b.face(u,height+.044,v,1.318,.918,leaf,a+1.317,.227,-.947)
        if(j<5){
          const dx=.249*Math.sin(a),dz=.249*Math.cos(a)
          b.oval(u+dx,height-.038,v+dz,.169,.177,.174,(j+i+index)%3?'f9b82c':'ddd73d',6)
          b.oval(u+dx+.127,height-.129,v+dz,.122,.119,.131,'ff9928',6)
        }
      }
      b.ao(0,.001,.001,2.547,1.573,.642)
    },[1,1,.847])
  }
}

function bambooStand(b:Kit,t:Bed,seed:number){
  const rand=rng(seed)
  for(let i=0;i<4;i++){
    const x=t.l+1.489+(t.r-t.l-2.978)*(i/3)
    const z=(t.n+t.s)*.5
    for(let j=0;j<4;j++){
      const u=x+rand()*.772-.387,v=z+rand()*.54-.279
      const size=2.018+rand()*2.612
      b.at(u,t.y,v,[0,rand()*.728,(rand()-.5)*.145],()=>{
        const culm=paint(j%2?'88a25e':'abbb68','bark')
        b.cyl(0,size*.5,0,.032,size,culm,6,.017)
        for(let k=1;k<5;k++)b.cyl(0,size*k/5,0,.037-k*.002,.034,'62784d',6)
        for(let k=0;k<3;k++){
          const a=rand()*TAU,y=size*(.718+.129*k)
          b.face(.156*Math.cos(a),y,.124*Math.sin(a),.814,.421,foliage(2,k===2?'d6e796':'88b578',.043),a,rand()-.5,-.179)
        }
      })
    }
    b.ao(x,t.y,z,2.823,1.32,.617)
  }
}

function mottledCover(b:Kit,t:Bed,soil:Soil,index:number,seed:number){
  const {l,n,s,r,y}=t
  const rand=rng(seed+1749)
  const length=r-l,depth=s-n
  const plants=Math.ceil(length*(soil==='rocks'?3.613:soil==='steps'?3.09:2.117))
  for(let i=0;i<plants;i++){
    const x=l+.193+(length-.386)*rand(),z=n+.167+(depth-.334)*rand()
    const h=(soil==='rocks'?.183:.085)+.276*rand()
    const angle=rand()*PI
    const leaves={c:sample(['c1df92','7daa73','dfcf7f','babd76','8dbe76'],rand()),tile:'tuft',wind:.017}
    b.face(x,y+h*.416,z,h*1.371,h,leaves,angle)
    b.face(x,y+h*.439,z,h*1.472,h,leaves,angle+half)
  }
  if(soil==='steps'){
    const count=3
    for(let j=0;j<count;j++){
      const x=(l+r)*.5+(rand()-.5)*.28,z=n+.481+j*(depth-.962)/(count-1)
      const size=.746+rand()*.223
      hydrangea(b,x,y,z,size,(index+(j===2?1:0))%3,seed+j)
    }
    return
  }
  if(soil==='maple'){
    // The head and foot of the flight share flowers, but the lantern is
    // visible at the lower landing and the basin at the upper one.
    for(let j=0;j<3;j++){
      const x=l+.714+rand()*.721,z=n+.597+j*(depth-1.194)/2
      hydrangea(b,x,y,z,.918+rand()*.283,(index+(j===0?1:0))%4,seed+j)
    }
    for(let i=0;i<5;i++)rock(b,l+2.467+.214*Math.sin(index*1.4+i*.497),y,n+(i+.5)*depth/5,.557,.084,.344,seed+i)
    if(index===0)lantern(b,l+3.506,y,(n+s)*.5,1.085)
    if(index===3)basin(b,l+3.618,y,(n+s)*.5)
    if(index===1||index===3)b.rooted(l+length*(index===1?.698:.609),y,(n+s)*.5,.846,()=>gardenTree(b,l+length*(index===1?.698:.609),y,(n+s)*.5,3.778+rand()*.537,seed*7,'maple',.298,.979))
  }
  if(soil==='bamboo'){
    if(index===2)bambooStand(b,t,seed)
    else if(index===1||index===3){
      const u=l+length*(index===3?.617:.337)
      b.rooted(u,y,(n+s)*.5,.789,()=>gardenTree(b,u,y,(n+s)*.5,index===3?3.113:3.771,seed,'zelkova',.284,1.054))
      for(let j=0;j<3;j++){
        const x=l+length*(index===3?.154:.684)+j*.774
        hydrangea(b,x,y,(n+s)*.5+rand()*.281,1.039+rand()*.195,3,seed+j)
      }
    }
  }
  if(soil==='rocks'){
    for(let j=0;j<4;j++){
      const x=l+length*(j+.5)/4,z=n+.417+(depth-.833)*rand()
      const h=.497+rand()*.627
      b.face(x,y+.259*h,z,.764,.541*h,foliage(4,'e5e9ce',.033),rand()*PI)
      b.face(x,y+.257*h,z,.692,.612*h,foliage(4,'b5d9d3',.039),j,-.016,-.69)
    }
  }
  if(['rocks','bamboo','maple'].includes(soil)){
    const count=soil==='rocks'?5:Math.ceil(length*.517)
    for(let i=0;i<count;i++){
      const x=l+(soil==='maple'?length*.68:length*.5)+(rand()-.5)*length*(soil==='maple'?.472:.737)
      const z=n+.427+rand()*(depth-.85),w=.338+rand()*.582
      rock(b,x,y,z,w,w*(.427+.359*rand()),w*.787,seed+i)
    }
  }
}

const palettes:Record<Soil,string>={
  orchard:'adac67',tea:'98995f',steps:'7a955d',maple:'889266',
  vegetables:'9d8255',bamboo:'6c8755',rocks:'a6a774'
}
function useFor([left,right]:Rect,seed:number):Soil{
  const width=right-left,middle=(left+right)*.5
  if(width<2.4)return 'steps'
  if(width<5.8)return 'rocks'
  if(middle< -56||middle>37)return (['orchard','tea','vegetables','bamboo'] as Soil[])[Math.abs(seed)%4]
  if(middle< -39)return 'orchard'
  if(middle< -18)return 'tea'
  if(middle<0)return 'maple'
  if(middle<14)return 'vegetables'
  return 'bamboo'
}

/** Stone-capped retaining walls already follow the incline. Each planted
 * tread spans less than half a metre of grade change. Its underground skirt
 * overlaps the analytic surface and the adjacent tread. No collision added. */
export function terraceGarden(w:World,box:Rect,seed:number){
  if(ahead())return
  const b=w.kit
  const [a,c,u,v]=box,l=a+.108,r=c-.108
  if(r-l<.758||v-u<.723)return
  const x=(l+r)*.5
  const front=u+.116,rear=v-.116,span=rear-front
  const rise=Math.abs(w.height(x,front)-w.height(x,rear))
  const rows=Math.max(1,Math.round(span/1.915),Math.ceil(rise/.435))
  const soil=useFor(box,seed),material=palettes[soil],rand=rng(seed)
  const wood=soil==='orchard'||soil==='vegetables'||soil==='tea'
  const face=wood?'wood':'sandstone',outer=wood?'856044':'958874'
  const salt=soil==='rocks'
  let lastTop=-Infinity
  for(let i=0;i<rows;i++){
    const n=front+span*(i/rows),s=front+span*((i+1)/rows),z=(n+s)*.5
    const width=r-l,depth=s-n
    const mid=w.height(x,z)
    const top=mid+.611
    const bottom=Math.min(w.height(x,n),w.height(x,s),mid)-.072
    b.box(x,(bottom+top)*.5,z,width,top-bottom,depth+.014,repeat(outer,face,width/2.19,(top-bottom)*1.03,.118))
    b.flat(x,top+.004,z,width,depth+.002,repeat(material,soil==='vegetables'?'sand':'grass',width/1.523,depth/1.361))
    if(i!==0){
      const boundary=n-.009
      b.box(x,top-.017,boundary,width,.068,.111,wood?cedar:sand)
      const posts=Math.ceil(width/1.896)
      for(let j=0;j<posts;j++){
        const x0=l+width*(j+.5)/posts
        if(wood)b.box(x0,top-.213,boundary-.07,.073,.594,.073,cedar)
        else if(j%2===0)b.box(x0,top-.202,boundary-.031,.316,.214,.061,granite)
      }
      b.ao(x,lastTop,boundary-.077,width+.073,.723,.412,true)
    }
    lastTop=top+.005
    const t={l:l+.118,r:r-.118,n:n+.052,s:s-.061,y:top+.006}
    const key=Math.abs(Math.round(seed+137*(i+1)))
    switch(soil){
      case 'tea':teaRows(b,t,key);break
      case 'vegetables':kitchenGarden(b,t,i,key);break
      case 'orchard':if(i%2===1)orchard(b,t,i,key);break
    }
    mottledCover(b,t,soil,i,key)
    if(soil==='maple'||soil==='steps'||salt)for(let j=0;j<Math.ceil(width*6.25);j++){
      const col=sample(salt?['ceb579','d9bc8d','947959']:['d3c48e','c9c8ac','c7b779','829151'],rand())
      b.flat(l+.18+(width-.36)*rand(),top+.012,n+.129+(depth-.258)*rand(),.029+rand()*.059,.032+rand()*.083,col,rand()*PI)
    }
  }
}

// Shared azaleas, masonry and water garden props for the public hill walk.
export {hydrangea,rock,basin,lantern as gardenLantern}
