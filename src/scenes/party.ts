import type { Kit } from '../engine/geometry'
import { PI,rng,sample,type V3 } from '../engine/math'
import { lit,paint,metal } from '../engine/art'
import { bunting } from './textiles'

export function recordBag(b:Kit,x:number,z:number,c:string,yaw:number){
  b.at(x,0,z,yaw,()=>{
    b.box(0,.203,0,.603,.406,.264,paint(c,'cloth'),.041)
    b.box(0,.403,0,.54,.016,.202,'492536',.016)
    for(let s of [-1,1]){
      b.wire([[-.166,.398,s*.11],[-.124,.628,s*.136],[.024,.698,s*.104],[.149,.624,s*.107],[.178,.398,s*.106]],.02,c)
      b.disc(.222*s,.303,.137,.016,.012,metal('eac68f'))
    }
    b.box(.042,.286,.142,.188,.062,.014,'7c4058')
    b.ao(0,0,0,1.03,.616,.641)
  })
}
export function disco(b:Kit,x:number,z:number){
  b.cyl(x,.056,z,.204,.112,'202333')
  b.oval(x,.289,z,.411,.412,.411,metal('2b233f'),14)
  for(let i=0;i<28;i++){
    let a=i*2.354,dy=i/14-1,r=Math.sqrt(1-dy*dy)*.208
    b.oval(x+r*Math.cos(a),.289+.208*dy,z+r*Math.sin(a),.045,.045,.045,lit(['ffa6dc','59b7fe','fff9a6','58eaa2'][i%4],1.3),7)
  }
}
function streamer(b:Kit,start:V3,end:V3,c:string,sag:number,seed:number){
  const r=rng(seed)
  const point=(q:number):V3=>[start[0]+(end[0]-start[0])*q,start[1]+(end[1]-start[1])*q-4*q*(1-q)*sag,start[2]+(end[2]-start[2])*q]
  b.wire([start,point(.25),point(.5),point(.75),end],.044,paint(c,'cloth',.22,.22),24,8)
  for(let i=0;i<132;i++){
    const [x,y,z]=point(i/132)
    b.box(x,y,z,.012,.08+r()*.11,.031,r()<.1?'ffefbd':lit(c,r()*.55),0,[r()*PI,r()*PI,r()*PI])
  }
}
export function garlands(b:Kit){
  const r=rng(677),tones=['fe6298','8bd9ed','e16973','fac041','b787fb','6edfc8']
  for(const [x,y,z,sag,c] of [[-3.71,3.311,-.981,.616,4],[-3.642,3.042,2.204,.902,0],[3.72,3.391,-1.74,.502,5],[3.703,3.099,2.059,.771,1]]){
    streamer(b,[x,y,z],[0,3.391,.156],tones[c],sag,c*1165)
  }
  bunting(b,[-3.63,2.76,-2.18],[-1.898,2.741,-2.951],.326,9)
  bunting(b,[1.894,2.756,-2.972],[3.626,2.796,-1.209],.314,10)
  bunting(b,[3.667,3.563,-1.823],[3.667,3.531,1.348],.271,12)
  b.label(0,2.958,-2.881,3.315,.537,'ようこそ！後藤家','554259','fff6e8',.15,0,-.033,'serif')
  const cheer=(text:string,x:number,y:number,z:number,yaw=0)=>{
    b.at(x,y,z,yaw,()=>{
      for(let i=0;i<text.length;i++)b.label(.225*(i-text.length*.5+.5),.061*Math.sin(i),0,.219,.345,text[i],i%3?'65d5b2':'72af97','',.296,0,r()*.619-.329,'Impact',44)
    })
  }
  cheer('PARTY',-2.787,1.965,-3.106)
  cheer('PEOPLE',-2.785,1.264,-3.106)
  cheer('YEAH!',2.624,2.502,-3.057)
  cheer('PON',3.692,2.092,.438,-PI/2)
  const star=b.art.label('★','ffffff','',.092,1,30)
  for(let i=0;i<133;i++){
    const h=.831+r()*1.976,x=r()*7.428-3.714
    if((Math.abs(x)>1.853&&h<2.254)||Math.abs(x)<.151)continue
    const sz=r()**2*.156+.078
    b.face(x,h,-2.99,sz,sz,{...star,c:sample(tones,r())},0,r()*PI)
  }
}
