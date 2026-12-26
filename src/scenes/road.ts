import type { Kit } from '../engine/geometry'
import { paint,repeat,metal,lit } from '../engine/art'
import { PI,half,TAU,rng,sample,type V3 } from '../engine/math'
import type { World } from '../world/world'
import {armSpacing,conductor,crossarmDrop,insulator,livePins,mastHeading,porcelainTop,porcelainZ,utilityPin} from '../city/serviceRun'
import {lampPool} from './outside'

const iron=metal('565566',.47),alloy=metal('a6a8b3',.493),rubber='292336'

export function manhole(b:Kit,x:number,y:number,z:number,r=.46){
  b.at(x,y,z,0,()=>{
    b.cyl(0,.005,0,.504,.017,paint('695d62','steel',.52),28)
    b.ring(0,.017,0,.431,.019,iron,[half,0,0],32)
    b.ring(0,.017,0,.146,.009,alloy,[half,0,0],24)
    for(let i=0;i<20;i++){
      const a=i*TAU/20
      b.at(0,0,0,a,()=>{
        b.box(.013,.024,.267,.027,.011,.16,i%2?'94878a':'53474e',0,[0,.316,0])
        b.box(-.009,.024,.387,.084,.011,.018,alloy)
      })
    }
    b.flat(0,.022,0,.211,.182,b.art.label('雨水','bfb5ad','544c54',.062,1.911,28))
  },2*r)
}
export function gutter(b:Kit,x:number,y:number,z:number,w:number){
  const n=Math.ceil(w/1.261)
  b.at(x,y,z,0,()=>{
    // The steel rails project beyond the concrete bed on both sides.
    b.box(0,-.035,0,w,.082,.494,'767384')
    for(let i=0;i<n;i++){
      let u=(i-(n-1)*.5)*w/n
      if(i%5!==2){
        b.box(u,.008,0,w/n-.018,.026,.427,paint('b0adb4','steel',.112))
        for(let t of [-1,1])b.flat(u+t*.321,.024,0,.036,.087,'5f5567')
      }else{
        b.box(u,.009,0,w/n-.027,.017,.427,'302b40')
        b.box(u,.019,0,w/n-.019,.02,.029,iron)
        for(let j=-6;j<=6;j++)b.box(u+j*w/n*.073,.022,0,.034,.021,.405,metal('85818b'))
      }
    }
    for(let j of [-1,1])b.box(0,.012,j*.233,w,.038,.046,iron)
  })
}
export function asphalt(b:Kit,x:number,y:number,z:number,w:number,d:number,seed=82,c='c1bbc4'){
  b.flat(x,y,z,w,d,repeat(c,'road',w/2.733,d/2.733,.069))
  const r=rng(seed)
  b.noCast(()=>{
    for(let i=0;i<w*d*.039;i++){
      const start=x+(r()-.5)*w,at=z+(r()-.5)*d
      const u=.191+r()*.971
      b.flat(start,y+.002,at,u,u*(.339+r()*.536),{c:'3c3044',tile:'ao',glow:r()*.32,blend:true},r()*PI)
      if(r()<.43){
        let a=start,v=at
        for(let j=0;j<6;j++){
          const p=a+.144+r()*.257,q=v+r()*.347-.186
          b.rod([a,y+.001,v],[p,y+.001,q],.004+r()*.009,'575266',4)
          a=p;v=q
        }
      }
    }
    for(let i=0;i<w*d*.732;i++){
      const s=.007+r()**3*.035
      b.flat(x+(r()-.5)*w,y+.004,z+(r()-.5)*d,s*2.678,s,sample(['60586b','eacb88','947b74','ffdb74','97a772','eee0cd'],r()),r()*PI)
    }
  })
}
export function rail(b:Kit,x:number,y:number,z:number,length:number,c='514b52',bars=6,h=.712,yaw=0){
  const iron=metal(c,.371)
  b.at(x,y,z,yaw,()=>{
    for(let i=0;i<bars;i++){
      b.box(0,(i+.5)/bars*h,0,length,.031,.026,iron)
    }
    const n=Math.max(1,Math.floor(length/.773))
    for(let i=0;i<=n;i++)b.box((i/n-.5)*length,h*.5,.017,.036,h,.054,iron)
    b.box(0,h,0,length,.041,.057,iron)
  })
}

/** Local wire run. Crossarms have separate porcelain insulators and service loops. */
export function pole(b:Kit,x:number,z:number,h=8.341,seed=1,transformer=true){
  b.at(x,0,z,0,()=>{
    b.cyl(0,h/2,0,.18,h,paint('999598','steel',.084),13,.106)
    b.cyl(0,.626,0,.194,1.246,'393440',12)
    for(let j=0;j<5;j++)b.cyl(0,.149+.221*j,0,.196,.11,'f5be39',12)
    for(let j=0;j<9;j++){
      b.cyl(0,1.597+j*.332,0,.179-j*.002,.022,iron)
      b.rod([0,1.592+j*.332,0],[(j%2?1:-1)*.319,1.592+j*.332,0],.016,iron)
    }
    b.box(.064,2.717,.199,.199,.656,.061,'5d91ab')
    b.label(.064,2.733,.235,.166,.318,'3','ffffff','',.132)
    for(let i=0;i<2;i++){
      const y=h-crossarmDrop-i*armSpacing
      b.box(0,y,.027,2.283,.093,.099,iron)
      for(let s of [-1,1]){
        b.rod([0,y-.641,.019],[s*.874,y,.021],.019,iron,4)
        for(let q of [.455,.962]){
          b.cyl(q*s,y+.14,porcelainZ,.026,.276,iron,8)
          for(let t=0;t<3;t++)b.cyl(q*s,y+porcelainTop-(2-t)*.059,porcelainZ,.063,.042,'e8e0d4',8,.047)
        }
      }
    }
    if(transformer){
      b.box(0,h-2.976,0,1.793,.124,.394,iron)
      for(let i of [-1,1]){
        b.cyl(.578*i,h-2.509,0,.276,.813,metal(seed%2?'94949e':'a39e96',.273))
        for(let f of [-1,0,1])b.cyl(.578*i,h-2.509+.381*f,0,.307,.047,iron)
        b.cyl(.578*i,h-2.037,0,.072,.209,'6b686e',8)
        b.wire([[.578*i,h-2.037,.004],[.851*i,h-1.699,.041],[.732*i,h-1.277,.103],insulator([0,h,0],0,.962*i)],.018,rubber)
      }
      b.ring(.09,h-3.438,.208,.276,.044,rubber)
      b.ring(.081,h-3.475,.202,.336,.025,'494155')
      b.box(.288,h-4.07,0,.336,.583,.282,'757684',.023)
    }
    b.box(.115,h-3.618,.109,.193,.153,.147,iron)
    b.box(.096,h-1.369,.086,.19,.067,.069,iron)
    for(let i=0;i<3;i++)b.rod([.075+i*.04,h-3.618,.153],[.075+i*.03,h-1.369,.091],.012,rubber)
    b.ao(0,.003,0,.891,.924,.738)
  })
}
/** A mast and its conductors are one static run. Never fade a support
 * separately. A different yaw or height still lands on the actual lug. */
export function serviceRun(b:Kit,masts:V3[],seed:number,sag:number,transformer=-1,lower=false,ground:(x:number,z:number)=>number=()=>0){
  const yaw=mastHeading(masts[0],masts[masts.length-1])
  for(const [i,head] of masts.entries()){
    const [x,h,z]=head
    const base=ground(x,z)
    b.at(x,base,z,yaw,()=>pole(b,0,0,h-base,seed+i,i===transformer))
    if(i===0)continue
    const span=(pin:number,level:number,slack:number)=>{
      const a=insulator(masts[i-1],yaw,pin,level),c=insulator(head,yaw,pin,level)
      b.wire(conductor(a,c,slack),level?.019:.014,rubber,16,5)
    }
    for(const [j,pin] of livePins.entries())span(pin,0,sag*(1+.088*j))
    if(lower)span(.455,1,sag*1.23)
  }
}

export function wires(b:Kit,a:V3,end:V3,sag=.588,n=3){
  for(let i=0;i<n;i++)
    b.wire(conductor(utilityPin(a,i),utilityPin(end,i),sag*(1+i*.12)),.014,'393440',14,5)
}
export function lanternPost(w:World,x:number,z:number,h=4.778,yaw=.3,c='fff2c4'){
  const b=w.kit
  const post=b.section('Street lantern '+x,()=>b.at(x,0,z,yaw,()=>{
    b.cyl(0,h*.5,0,.071,h,'414356',10,.045)
    b.lathe(0,0,0,[[.151,0],[.151,.043],[.119,.073],[.098,.697],[.083,.772],[.065,.81]],iron)
    b.wire([[0,h-.312,0],[.006,h+.117,0],[.284,h+.364,0],[.771,h+.371,0],[.871,h+.153,0]],.041,iron)
    b.cyl(.877,h+.109,0,.138,.176,iron,12,.069)
    b.lathe(.876,h-.064,0,[[.342,0],[.333,.056],[.157,.127],[.113,.181]],metal('655861'))
    b.oval(.877,h-.096,0,.377,.251,.377,lit(c,-2.664))
  }),{padding:.359,releasePadding:.361})
  b.at(x,0,z,yaw,()=>{
    const gain=lampPool(w,b.point(.877,h-.152,.039),b.point(1.339,.024,0),c,h*1.579,6.028,2.263)
    w.frames.push(()=>gain(w.look.lights*b.sight.slots[post].weight))
  })
}
