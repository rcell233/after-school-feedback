import type {Kit} from '../engine/geometry'
import {half,rng} from '../engine/math'
import {lit,paint} from '../engine/art'
import {ivory,candy} from './schoolTrim'

/** A student-painted strip under the middle landing window. Two taped
 * sheets of sky, a rainbow in tempera, a calico cat and a small white dog.
 * Paint the broad edges in texels. Keep the window panes clear. */
export function rainbow(b:Kit){
  const print=b.art.make('landing tempera',416,83,d=>{
    const random=rng(753)
    const block=(x:number,y:number,w:number,h:number,c:string)=>{
      d.fillStyle='#'+c;d.fillRect(Math.round(x),Math.round(y),w,h)
    }
    const spot=(x:number,y:number,rx:number,ry:number,c:string)=>{
      for(let i=-ry;i<=ry;i++){
        const span=Math.round(rx*Math.sqrt(Math.max(0,1-i*i/(ry*ry))))
        block(x-span,y+i,1+2*span,1,c)
      }
    }
    block(0,0,416,83,'429cc9')
    for(let i=0;i<336;i++)block(random()*414,random()*82,3+Math.round(random()*10),1+Math.round(random()*2),random()>.5?'52a7d3':'4096c0')
    for(let i=0;i<6;i++)for(let j=0;j<=198;j++){
      const u=j/198,h=4*u*(1-u)
      block(8+j,67-65*h+i*7+random(),2,9,['e95471','f08859','ffda63','82d275','5dcadf','a587d9'][i])
    }
    for(const [x,y] of [[8,61],[137,64],[248,55],[393,61]]){
      for(let j=0;j<6;j++)spot(x+11*j,y+Math.cos(j*1.18)*6,12+j%4,9+(j*7)%8,'fff2d6')
      block(x-10,y+2,73,28,'fff2d6')
    }
    for(const [x,y] of [[54,28],[191,18],[316,55],[257,10],[375,18]]){
      for(let j=-4;j<=4;j++)block(x-4+Math.abs(j),y+j,9-2*Math.abs(j),1,'ffde86')
    }
    for(let i=0;i<2;i++){
      const x=210+49*i,y=64+i*2
      const fur=i?'fff9e9':'a96a4a',ink='583648'
      spot(x,y,20,17,ink);spot(x,y,18,16,fur)
      for(const s of [-1,1]){
        if(!i){
          for(let k=0;k<17;k++)block(x+s*14-k*.32,y-24+k,1+Math.round(k*.64),1,fur)
          block(x+s*14-2,y-16,5,6,'f6af92')
        }else spot(x+s*15,y-2,5,9,'e7ac78')
        spot(x+s*7,y-1,2,3,ink)
        block(x+s*9-2,y+5,5,2,'ef917c')
      }
      spot(x,y+3,3,2,ink)
      block(x-2,y+7,5,1,ink)
    }
    for(const [j,text] of Array.from('ようこそ！').entries()){
      d.save();d.translate(284+j*26,31+4*Math.sin(j*1.55));d.rotate(.14*Math.cos(j*3))
      d.font='900 24px "Yu Gothic",sans-serif';d.textAlign='center';d.textBaseline='middle'
      d.fillStyle='#36648e';d.fillText(text,1,2)
      d.fillStyle='#fff6ca';d.fillText(text,0,0);d.restore()
    }
    block(132,0,2,83,'ffffff32')
    block(282,0,2,83,'4d628638')
  },.148)
  b.box(0,4.727,3.978,3.343,.678,.028,paint('fff2cc','cloth'))
  b.face(0,4.727,4.001,3.297,.646,print)
  for(const s of [-1,1])for(const k of [-1,1])
    b.box(s*1.601,4.727+.294*k,4.009,.212,.069,.012,'eed6a0',0,[0,0,-k*s*.614])
}

export function programme(b:Kit){
  return b.art.make('festival timetable',172,224,d=>{
    d.fillStyle='#fff3d1';d.fillRect(0,0,172,224)
    d.fillStyle='#d9506c';d.fillRect(0,0,172,46)
    d.fillStyle='#fff8d3';d.font='900 26px "Yu Gothic",sans-serif';d.fillText('体育館ライブ',7,32,159)
    d.font='900 17px sans-serif';d.fillStyle='#35475c';d.fillText('10/2  秀華祭',19,69)
    for(let i=0;i<5;i++){
      const y=96+i*25
      d.fillStyle=['#dbecdf','#f5d578','#e4e9ed','#f6bac3','#dbecdf'][i]
      d.fillRect(6,y-18,160,23)
      d.font='bold 12px Arial';d.fillStyle='#4c4054'
      d.fillText(['10:00','11:25','13:10','14:20','15:10'][i],12,y)
      d.font='900 14px "Yu Gothic",sans-serif'
      d.fillText(['吹奏楽部','アカペラ','ダンス部','結束バンド','閉会式'][i],70,y,87)
    }
    d.fillStyle='#df2944';d.font='bold 19px sans-serif';d.fillText('★',50,172)
  },.162)
}

/** Paper rings drape between the two anchors and a centre tie. */
export function garland(b:Kit,x:number,y:number,z:number,run:number,rise:number,k:number){
  const count=28
  for(let i=0;i<=count;i++){
    const t=i/count,h=(t*2)%1
    const height=y+t*rise-4*h*(1-h)*.226
    const slope=Math.atan2(rise-(1-2*h)*1.808,run)
    const paper=lit(candy[(k+Math.floor(i/3)+i%2)%candy.length],.109)
    b.ring(x,height,z+t*run,.092,.017,paper,[i%2?.718:-.354,half,slope],8)
    if(i%(count/2)===0)b.rod([x,height,z+t*run],[x,y+t*rise+.134,z+t*run],.012,ivory,4)
  }
}


/** Three prints at the end of the corridor. Small, hard-edged blocks of
 * colour stay readable even at a distance across the hall. */
export function photoClub(b:Kit){
  const print=(scene:number)=>b.art.make('festival-print-'+scene,120,94,d=>{
    const r=rng(901+scene)
    const block=(x:number,y:number,w:number,h:number,c:string)=>{
      d.fillStyle='#'+c;d.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))
    }
    const circle=(x:number,y:number,rad:number,col:string)=>{
      for(let i=-rad;i<=rad;i++){
        const span=Math.round(Math.sqrt(rad*rad-i*i))
        block(x-span,y+i,1+2*span,1,col)
      }
    }
    if(scene===0){
      for(const [y,h,c] of [[0,16,'717bb6'],[16,13,'b797bc'],[29,16,'f5b796'],[45,49,'686e9e']] as const)block(0,y,120,h,c)
      circle(73,34,9,'fff3c8')
      for(let i=0;i<89;i++)block(r()*122,46+r()*48,2+r()*12,1,r()>.4?'9992bc':'454a72')
      for(let i=0;i<32;i++)block(59+22*r(),46+i,2+r()*7,1,'ffd594')
      for(let i=0;i<18;i++)block(i*8,40-r()*3,9,5,'414367')
      block(34,5,3,71,'343554')
      block(24,14,24,3,'343554')
      for(let i=0;i<4;i++)block(9,66+i*2,54-i*4,2,'292d4e')
      block(14,52,27,13,'454564');block(9,50,35,3,'262844')
      for(let i=0;i<3;i++)block(16+8*i,54,6,8,'f9cf90')
    }else if(scene===1){
      block(0,0,120,94,'73bdd5')
      for(let i=0;i<14;i++)circle(30+r()*71,24+r()*11,3+Math.round(12*r()),'fff9e8')
      block(0,39,120,55,'dbb390')
      for(let j=0;j<3;j++)for(let i=0;i<12;i++){
        block(11*i-2,43+j*18,9,14,'8e726c')
        block(11*i-2,44+j*18,8,11,'4e698d')
        block(11*i-2,44+j*18,8,3,'a9bdc7')
      }
      block(46,31,30,68,'f7dec5')
      circle(61,44,10,'a8806c');circle(61,44,8,'fff7e5')
      block(60,36,2,9,'615261');block(55,44,7,2,'615261')
      for(let i=0;i<95;i++)circle((i%2?113:4)+r()*41-22,89-r()*49,3+Math.floor(6*r()),['629a6b','d5e485','499274'][i%3])
    }else{
      block(0,0,120,94,'46385d')
      for(let i=0;i<25;i++)circle(r()*120,r()*53,2+Math.floor(r()*4),i%2?'765590':'906489')
      block(63,51,7,47,'151433')
      block(70,54,3,44,'c9999f')
      for(let j=0;j<51;j++){
        const k=Math.min(j,50-j)
        block(26+j,6+j*.674,6,Math.min(28,13+2*k),'211c36')
        if(j<17)block(24+j,9+j*.663,5,16,'f29878')
        if(j<12)block(30+j,7+j*.614,3,4,'ffeab8')
      }
      block(57,43,22,7,'ae9fbd')
      for(let i=0;i<3;i++)block(60+i*7,44,3,5,'442f58')
      for(let i=0;i<5;i++)circle(r()*120,88+r()*20,7+i,i%2?'302343':'2e213b')
    }
  },.157)
  b.box(0,1.733,.083,2.707,1.643,.104,paint('806345','wood'))
  b.box(0,1.733,.151,2.607,1.546,.043,paint('36596a','cloth'))
  b.label(0,2.291,.184,1.621,.269,'写真部 ・ 放課後展','ffedc8','',.224)
  for(let i=0;i<3;i++)b.at((i-1)*.824,1.762+.043*Math.sin(i*3.7),.196,[0,0,.034*(i-1)],()=>{
    b.box(0,0,0,.754,.641,.017,'fff8e6')
    b.face(0,.021,.013,.684,.535,print(i))
    b.box(0,.327,.012,.123,.083,.071,paint('ceb88b','wood'))
    b.label(0,-.453,.008,.518,.112,['帰り道','午後三時','初舞台'][i],'584042',ivory,.104)
  })
}
