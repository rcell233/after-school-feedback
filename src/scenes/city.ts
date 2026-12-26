import type {Kit} from '../engine/geometry'
import {metal,lit,paint,repeat} from '../engine/art'
import {half,PI,rng,sample} from '../engine/math'
import {spout} from './architecture'

const ebony=metal('373646',.341),nickel=metal('c5bfbe',.853)
/** Green PVC wire mesh or the dark welded panels common at service entries. */
export function fence(b:Kit,x:number,y:number,z:number,w:number,h=2.1,c='52aaa4',yaw=0,weld=false){
  const p=metal(c,.288),n=Math.ceil(w/2.11)
  b.at(x,y,z,yaw,()=>{
    for(let j=0;j<=n;j++){
      const u=(j/n-.5)*w
      b.box(u,h*.5,0,.061,h+.033,.063,p)
      b.box(u,h+.037,0,.069,.053,.069,p,.009)
      b.box(u,.045,0,.111,.088,.108,metal('908b93'),.012)
      for(const v of [.089,h*.581,h-.112])b.box(u,v,.037,.083,.053,.022,p)
    }
    for(let v of [.086,h-.077,h*.582])b.box(0,v,0,w+.073,v===h*.582?.046:.039,.038,p)
    if(weld){
      const t=Math.floor(w/.087)
      for(let j=1;j<t;j++)b.box((j/t-.5)*w,h*.501,.006,.012,h-.166,.011,p)
      for(let t=.164;t<h-.115;t+=.33)b.box(0,t,0,w,.013,.011,p)
    }else b.face(0,h*.5,.006,w,h-.161,repeat(c,'wire',w*4.11,h*4.11,.23))
    b.ao(0,.005,0,w*1.26,.326,.425,true)
  })
}

/** Tokyo mid-rise backdrop, with varied occupied windows and recessed balconies. */
export function apartments(b:Kit,x:number,z:number,width:number,floors:number,seed=1,yaw=0,c='c7c2c0',balcony=true){
  const rand=rng(seed),n=Math.round(width/3.36)
  const unit=width/n
  b.at(x,0,z,yaw,()=>{
    const h=floors*2.836+.618
    b.base(0,-.151,-3.678,width,h+.151,7.352,repeat(c,'stucco',width/4,h/4))
    b.box(0,h,-3.651,width+.265,.173,7.667,'e2ded4')
    if(balcony){
      for(const s of [-1,1])b.base(s*(width-.234)*.5,0,.579,.224,h,1.226,repeat(c,'concrete',1,floors*2))
    }
    b.base(width*.211,h,-3.01,2.415,1.416,2.811,c)
    b.cyl(width*.226,h+2.915,-3.318,.021,4.416,ebony)
    for(let i=0;i<4;i++)b.box(width*.226,h+4.022+i*.171,-3.318,1.333-i*.182,.024,.022,ebony)
    for(let i=0;i<floors;i++){
      const v=.302+i*2.836
      for(let j=0;j<n;j++){
        const u=unit*(j-(n-1)*.5)
        const ht=balcony?1.998:1.328,y=v+1.285
        b.box(u,y,.034,unit*.686,ht,.061,ebony)
        const warm=rand()>.48
        for(let s of [-1,1]){
          let glass=sample(['686678','728292','9da4af','686677','818f9d'],rand())
          b.face(u+s*unit*.164,y,.068,unit*.306,ht-.096,paint(glass,'glass',.216,warm?-.435-.53*rand():-.061))
        }
        b.box(u,y-ht*.5,.106,unit*.71,.074,.287,c)
        if(balcony){
          b.box(u+unit*.478,v+1.39,.542,.077,2.768,1.159,'948887')
          if(rand()>.53)b.box(u+unit*.329,v+.562,.491,.676,.466,.311,'e1e1d6')
          if(rand()>.683){
            b.box(u,v+1.873,.996,unit*.709,.036,.033,ebony)
            for(let k=0;k<4;k++)b.box(u+(k-1.6)*.436,v+1.563,.994,.391,.632,.026,sample(['8a9fc4','d1e7e9','c7847d','e1dbc7'],rand()))
          }
        }
      }
      if(balcony){
        b.box(0,v+.042,.548,width,.249,1.377,'dfd7d7')
        b.box(0,v+.497,1.136,width,.764,.162,repeat(c,'stucco',width/3,1))
        b.box(0,v+1.037,1.152,width,.069,.078,nickel)
        for(let j=0;j<n;j++)b.box((j-(n-1)*.5)*unit,v+.902,1.15,.105,.236,.07,nickel)
      }else b.box(0,v,.027,width+.111,.076,.229,'938e92')
    }
    spout(b,-width*.5+.166,balcony?1.239:.123,h,'e7e3de')
    for(let s of [-1,1])b.at(s*width*.5,0,-3.86,s*half,()=>{
      for(let i=0;i<floors;i++)for(let u of [-1.943,0,1.943]){
        b.box(u,i*2.836+1.738,.013,1.034,1.321,.046,ebony)
        b.face(u,i*2.836+1.733,.039,.91,1.217,paint('737888','glass',.274,rand()>.67?-.665:-.029))
      }
    })
  })
}

/** Four-seat city hatchback. Windows inset behind separate pillars. */
export function compact(b:Kit,x:number,z:number,yaw=0,c='3154ae',plate='27-14'){
  const enamel=metal(c,.703),rubber='282434',glass=paint('605c74','glass',.775)
  b.at(x,0,z,yaw,()=>{
    b.ao(0,.002,0,2.36,4.276,.853,true)
    b.box(0,.313,-.036,1.523,.204,3.184,rubber,.101)
    b.box(0,.56,0,1.642,.61,3.426,enamel,.17)
    b.box(0,.82,-.115,1.637,.192,3.109,enamel,.092)
    b.box(0,.795,1.211,1.562,.171,1.079,enamel,.072,[.114,0,0])
    b.shape(0,0,0,[[-1.571,.854],[-1.336,1.382],[-1.18,1.455],[.243,1.421],[.794,.854]],1.422,glass,.045,[0,-half,0])
    b.box(0,1.453,-.572,1.418,.113,1.611,enamel,.054)
    b.box(0,1.452,-1.402,1.5,.047,.187,enamel,.023)
    for(let s of [-1,1]){
      const e=s*.739
      b.rod([e,.861,.836],[s*.666,1.451,.208],.054,enamel,8)
      b.rod([e,.871,-1.583],[s*.681,1.436,-1.303],.089,enamel,8)
      b.rod([e,.833,-.469],[e,1.432,-.534],.044,rubber)
      b.rod([e,.879,.725],[s*.941,.981,.701],.027,ebony)
      b.box(s*.936,.997,.701,.173,.105,.147,enamel,.039)
      for(let v of [-1.086,1.112]){
        b.at(.751*s,0,v,s*half,()=>{
          b.disc(0,.331,0,.333,.18,rubber,22)
          b.ring(0,.327,.091,.257,.06,rubber)
          b.disc(0,.329,.109,.205,.043,nickel,18)
          b.disc(0,.329,.135,.092,.043,ebony)
          for(let j=0;j<5;j++)b.at(0,.329,0,[0,0,j*PI*.4],()=>{
            b.box(0,.124,.137,.043,.135,.022,'d4ceca')
            b.disc(0,.05,.159,.014,.013,nickel,6)
          })
        })
      }
      for(let v of [-1.263,-.391,.664]){
        b.box(.822*s,.653,v,.008,.398,.011,ebony)
        if(v<0)b.box(.834*s,.767,v+.147,.039,.038,.167,nickel,.012)
      }
      for(let v of [-1,1]){
        b.box(s*.525,.664,1.699*v,.436,.139,.074,v<0?lit('f85448',.274):lit('e0eeff',-.932),.033)
        b.box(s*.711,.653,1.668*v,.081,.103,.074,'ffb85d',.016)
      }
      b.box(0,.42,1.707*s,1.48,.164,.106,enamel,.059)
      b.box(0,.494,1.747*s,.969,.145,.023,rubber)
      b.box(0,.505,1.769*s,.313,.162,.021,'e2ddce')
      b.label(0,.491,1.788*s,.278,.101,plate,'264d4c','',0,s<0?PI:0)
    }
    b.disc(0,.647,1.727,.063,.031,nickel)
    for(let t=0;t<2;t++)b.rod([-.677+t*.721,.936,.781],[-.212+t*.721,.997,.711],.016,rubber)
  })
}
