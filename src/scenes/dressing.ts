import {Kit} from '../engine/geometry'
import {half,PI,TAU,rng,sample,type V3} from '../engine/math'
import {metal,paint,lit,sticker} from '../engine/art'
import type {World} from '../world/world'
import {glow} from '../engine/effects'
const bronze=metal('b07f59',.68),chrome=metal('afb2bb',.76),trim=metal('373348')
export function clock(b:Kit,x:number,y:number,z:number,r=.42,rim='a43346',roman=true,time=16.36){
  b.disc(x,y,z,r+.028,.102,metal(rim),32)
  b.ring(x,y,z+.059,r,.026,metal(rim),[0,0,0],32)
  b.ring(x,y,z+.067,r-.026,.008,bronze,[0,0,0],32)
  b.disc(x,y,z+.05,r-.018,.038,lit('fff7d7',.21),36)
  const angle=time%12*PI/6,minute=time%1*TAU
  const dial=b.art.make('clock'+roman+time,128,128,d=>{
    d.translate(64,64);d.fillStyle='#2d2037'
    for(let i=0;i<60;i++){
      if(i%5)d.fillRect(-.63,-59,1,3)
      d.rotate(TAU/60)
    }
    d.font=roman?'bold 13px Georgia':'bold 13px Arial';d.textBaseline='middle';d.textAlign='center'
    for(let i=0;i<12;i++){
      if(roman)d.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],0,-49)
      else d.fillText(String(i||12),Math.sin(i*PI/6)*49,-Math.cos(i*PI/6)*49)
      if(roman)d.rotate(PI/6)
    }
    d.save();d.rotate(angle);d.fillRect(-2,-29,4,36);d.restore()
    d.save();d.rotate(minute);d.fillRect(-1,-42,2,47);d.restore()
    d.fillStyle='#b94444';d.beginPath();d.arc(0,0,4,0,TAU);d.fill()
  },.08)
  b.face(x,y,z+.072,r*1.93,r*1.93,dial)
}
export function posters(b:Kit,x:number,y:number,z:number,cols:number,rows:number,u=.62,seed=2,power=.085){
  let random=rng(428+seed*29)
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const s=random()*.13+.88
    const a=(i-(cols-1)/2)*u+x+(random()-.5)*.041
    const h=y+(j-(rows-1)/2)*u*1.34+(random()-.5)*.054
    const rot=(random()-.5)*.114
    const id=(seed+i*5+j*7)%18
    b.face(a,h,z+(i+j)*.0007,u*.96*s,u*1.29*s,sticker(id,power,j===0?'efdbc5':'fff9f1'),0,rot)
    if(random()<.54)b.face(a,h+u*.606,z+.01,u*.267,.04,'ddc8a2',0,(random()-.5)*.6)
  }
}
export function door(b:Kit,x:number,y:number,z:number,c:string,tag:string,w=1.28,glass=false,wood=false,h=2.45){
  b.at(x,y,z,0,()=>{
    b.base(0,0,0,w+.12,h+.055,.149,wood?paint('785144','wood'):trim,.018)
    b.base(0,0,.086,w,h,.064,'181724')
    b.base(0,.01,.119,w-.084,h-.06,.062,wood?paint(c,'wood'):metal(c,.25),.012)
    b.box(0,.056,.156,w-.109,.081,.047,chrome)
    b.box(0,.895,.198,.41,.069,.063,chrome,.016)
    b.box((w*.5-.165),1.02,.173,.112,.303,.044,chrome,.012)
    b.box(w*.5-.261,1.02,.226,.258,.055,.048,trim,.011)
    b.disc(w*.5-.167,.95,.208,.027,.027,bronze,8)
    for(let i=0;i<3;i++)b.cyl(-w*.5+.031,i*.98+.2,.154,.023,.141,chrome,8)
    if(glass){
      b.box(0,1.413,.161,w*.29,1.341,.037,chrome,.023)
      b.face(0,1.413,.184,w*.251,1.281,lit('9dacc3',.24))
      b.face(0,1.47,.193,w*.209,1.13,lit('e9e7cf',.51))
      b.face(0,1.59,.201,w*.21,.14,'b7afb3')
    }else{
      b.box(0,1.731,.154,w*.65,.291,.021,'241c30')
      b.label(0,1.731,.17,w*.59,.246,tag,'fff3d9','',.43)
    }
    b.ao(0,0,.1,w*1.63,.81,.51,true)
  })
}
export function bin(b:Kit,x:number,z:number,type=0,y=0){
  b.at(x,y,z,0,()=>{
    const c=type?'8c94a1':'b4aca6'
    b.ao(0,0,0,1.24,.92,.56,true)
    b.base(0,0,0,.746,.978,.58,c,.046)
    b.box(0,.96,0,.768,.161,.632,'c1b9b4',.044)
    b.box(0,1.039,0,.629,.024,.51,paint('554957','cloth'),.011)
    b.label(0,.766,.297,.526,.195,type?'ビン・缶':'可 燃',type?'274c92':'bf394c','ffefd9',.31)
  })
}
export function duct(b:Kit,a:V3,c:V3,r=.15){
  b.rod(a,c,r,metal('837887'),16)
  for(let i=0;i<=6;i++){
    const f=(i+.048)/6.1,g=f+.004
    const pt=(t:number)=>a.map((v,j)=>v+(c[j]-v)*t) as V3
    b.rod(pt(f),pt(g),r+.006,chrome,14)
    b.rod(pt(g),pt(g+.002),r+.003,trim,14)
  }
}
export function wallLamp(w:World,x:number,y:number,z:number,c='fff3c3',size=.69){
  const b=w.kit
  b.box(x,y,z,size+.139,.203,.257,trim,.019)
  b.box(x,y-.013,z+.135,size,.133,.096,lit(c,2.1),.03)
  for(let s of [-1,1])b.box(x+s*size*.322,y-.012,z+.156,.014,.146,.083,bronze)
  const p=b.point(x,y-.061,z+.27)
  glow(w,p,2*size,c,.38)
}
export function pendant(w:World,x:number,y:number,z:number,c='ffbd71',s=.94,top=4.95){
  const b=w.kit
  const slot=b.section('Bar: pendant '+x,()=>{
    b.rod([x,y+.21,z],[x,top,z],.015,'161324')
    b.cyl(x,y+.272,z,.079,.186,bronze)
    b.lathe(x,y,z,[[.024,.225],[.108,.197],[.171,.122],[.302,.039],[.322,.009],[.322,-.025],[.311,-.021],[.117,.129],[.024,.17]],metal('3d3241',.6),18)
    b.ring(x,y-.024,z,.31,.012,bronze,[half,0,0],20)
    b.cyl(x,y-.018,z,.3,.011,lit(c,2.2),22)
    b.oval(x,y-.063,z,.133,.168,.133,lit('fff7d1',3.7),10)
  },{padding:.603,releasePadding:.223})
  const p=b.point(x,y-.15,z)
  const halo=glow(w,p,1.86,c,.63*s)
  w.frames.push(()=>halo.material.opacity=.63*s*b.sight.visibility(slot))
  w.light.lamp(p,c,3.36*s,3.82)
}
export function lampStrip(w:World,x:number,y:number,z:number,length:number,c='ffedd4',yaw=0){
  const b=w.kit
  b.at(x,y,z,yaw,()=>{
    b.box(0,.01,0,length+.19,.102,.257,chrome,.011)
    for(let s of [-1,1])b.rod([-length/2,-.071,s*.066],[length/2,-.071,s*.066],.033,lit(c,3.42))
    for(const sign of [-1,1])b.box(sign*length*.5,-.037,0,.059,.135,.228,trim)
    for(let i=0;i<5;i++)glow(w,b.point(length*.2*(i-2),-.108,.046),1.33,c,.21)
  })
}
export function clockRadio(b:Kit,x:number,y:number,z:number){
  b.base(x,y,z,.612,.208,.268,'3c3444',.018)
  b.label(x,y+.114,z+.14,.46,.138,'18:42','ff8865','1d1525',1.67)
  for(let i=0;i<4;i++) b.box(x-.171+i*.106,y+.21,z,.073,.021,.042,chrome)
}
export function ac(b:Kit,x:number,y:number,z:number){
  b.box(x,y,z,1.84,.573,.394,'d8d7db',.071)
  b.box(x,y+.042,z+.187,1.739,.304,.044,'f1ebde',.018)
  b.box(x,y-.153,z+.182,1.64,.106,.033,'2a2835')
  for(let i=0;i<3;i++)b.box(x,y-.172+.03*i,z+.21,1.64,.014,.063,'a9a8b7')
  b.label(x+.53,y-.039,z+.212,.193,.052,'COOL','6c6977','',.1)
  b.disc(x+.69,y-.042,z+.217,.018,.008,lit('66ffa6',1))
}
export function books(b:Kit,x:number,y:number,z:number,width:number,seed:number,scale=1){
  const r=rng(seed*2331+12)
  const palette=['cf6753','f6d5a9','3e5f81','ebd8c0','567c67','f3e7d0','ce8e52','9b4766','618ea4','6c6377','f3c064']
  let at=-width/2
  while(at<width/2-.06){
    const size=(.041+r()*.062)*scale,h=(.244+r()*.123)*scale,c=sample(palette,r())
    b.base(x+at+size/2,y,z,size-.003,h,.232*scale,c)
    b.face(x+at+size/2,y+h*.736,z+.116*scale+.003,size*.74,h*.181,r()>.5?'fff4d9':'43314b')
    b.face(x+at+size/2,y+.044,z+.116*scale+.003,size*.982,.012,'f8e3c3')
    at+=size
  }
}
