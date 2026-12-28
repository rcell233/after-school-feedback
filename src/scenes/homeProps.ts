import type {Brick} from '../engine/sight'
import type {Kit} from '../engine/geometry'
import type {World} from '../world/world'
import {paint,metal,lit,sticker,type Dye,type Paint} from '../engine/art'
import {TAU,half,rng,sample,type V3} from '../engine/math'
import {books} from './dressing'
import {doorTrack} from './doorTrack'
import {tripod,guitar} from './instruments'

const cream='f6ead8',steel=metal('adaab3'),blue='536485',ink='292337',oak=paint('99674f','wood',.19)

/** Misted bamboo printed across both leaves of the sliding door. */
export function fusuma(b:Kit,x:number,y:number,z:number,w:number,h:number,owner:World){
  doorTrack(owner,'practice',x-w*.5,.004,z,-half,w*.5)
  b.at(x,y,z,0,()=>{
    const dark=paint('633f36','wood')
    b.box(0,-.001,0,w+.3,.04,.238,dark)
    for(const s of [-1,1]){
      const cx=w*s*.25
      const edge=s*w*.5+.06*s
      b.box(edge,.243,0,.124,.485,.2,dark)
      b.box(edge,.47,0,.14,.043,.224,'b0896a',.004)
      b.section('Fusuma: end post '+s,()=>{
        b.box(edge,h*.5+.242,0,.124,h-.424,.2,dark)
      },{open:()=>owner.inPractice||-s*Math.sin(owner.streetYaw) < -.64,permanent:true})
      // Each leaf can cover the alcove from either side. Use its actual
      // track position, keeping the frame and the other leaf independent.
      // Seen from behind the cupboard both leave with their lintel: alone
      // they stood like a screen in front of whoever is in the room.
      const face=z+(s<0?.083:0)
      const box:Brick=[x+cx,face,w*.5,.066,y,y+h]
      const slot=b.sight.register({label:'Tatami room: fusuma '+s,leaf:true,
        boxes:[box],open:()=>owner.inPractice||-Math.cos(owner.streetYaw)>.44,minOpacity:0,hold:.066})
      const leaf=b.sight.part(slot,'shell',()=>owner.moving(b=>{
      // Keep the paper core and its print inside the top rail and
      // stiles. Leave the bottom edge seated in the original track.
      const panelH=h-.038,panelW=w*.5-.014
      b.box(cx,panelH*.5,0,panelW,panelH,.063,'f4ecd8')
      b.face(cx,panelH*.5,.037,panelW,panelH,b.art.make('fusuma'+s,168,276,d=>{
        const r=rng(7111+s)
        d.fillStyle='#fff9e5';d.fillRect(0,0,168,276)
        for(let i=0;i<3200;i++){
          d.fillStyle='rgba(146,122,101,.105)'
          d.fillRect(r()*168|0,r()*276|0,r()*2+.65|0,1)
        }
        const branch=(x:number,y:number,a:number,scale:number)=>{
          d.save();d.translate(x,y);d.rotate(a);d.scale(scale,scale)
          d.strokeStyle='#b8b887'
          d.beginPath();d.moveTo(-1,1);d.quadraticCurveTo(20,-12,62,-11);d.stroke()
          for(let i=0;i<12;i++){
            const at=i/12
            d.fillStyle=sample(['#c8c698','#d5d4ae','#bcbd97','#d3d3ab'],r())
            d.save();d.translate(6+at*47,1-20*at+9*at*at);d.rotate(r()*.51+(i%2?.37:-1.41)+at*.26)
            d.beginPath();d.moveTo(0,0);d.quadraticCurveTo(10,-7,21+r()*10,1);d.quadraticCurveTo(11,5,0,0);d.fill();d.restore()
          }
          d.restore()
        }
        for(let i=0;i<9;i++)branch(-52+r()*198,199+r()*84,-.63+r()*1.14,.62+r()*.82)
      }))
      b.disc(s*(w/2-.123),h*.374,.043,.072,.018,metal('544546'))
      b.disc(s*(w/2-.123),h*.374,.056,.052,.009,'a98e75')
      b.ring(s*(w/2-.123),h*.374,.063,.062,.007,metal('ccac81'))
      b.disc(s*(w/2-.123),h*.374,-.043,.072,.018,metal('544546'))
      b.box(cx-s*(w*.25-.019),h*.5,.033,.041,h,.042,dark)
      b.box(cx,h-.035,0,w*.5,.067,.092,dark,.004)
      if(s<0){
        b.box(-w*.5+.032,h*.5,.019,.073,h,.161,dark,.006)
        b.box(-w*.5-.006,h*.5,0,.009,h-.07,.068,'d2a779')
        b.box(-w*.5-.012,h*.374,0,.018,.236,.074,metal('e7bb7a'),.005)
      }
      }))
      leaf.name=s<0?'Fusuma door':'Fusuma backing'
      leaf.position.set(x,y,face)
      if(s<0)owner.frames.push(()=>{
        leaf.position.x=x+1.729*(owner.threshold('practice')?.angle??0)
        box[0]=leaf.position.x+cx
      })
    }
  })
}

export function scorePaper(b:Kit):Dye{
  return b.art.make('score',98,137,d=>{
    const r=rng(364)
    d.fillStyle='#fffae6';d.fillRect(0,0,98,137)
    d.font='bold 9px serif';d.fillStyle='#372838';d.fillText('GUITAR / 02',21,14)
    for(let j=0;j<6;j++){
      const y=24+j*18
      d.fillStyle='#a79899'
      for(let i=0;i<5;i++)d.fillRect(8,y+i*2,82,1)
      d.fillStyle='#413144'
      for(let i=0;i<13;i++){
        const x=9+i*6,u=y+Math.round(r()*4)*2
        if(i%5===0)d.fillRect(x,y,1,9)
        else{d.fillRect(x,u,3,2);d.fillRect(x+2,u-5,1,6)}
      }
    }
  },.06)
}
export function penPot(b:Kit,x:number,y:number,z:number){
  b.cyl(x,y+.098,z,.073,.196,'becfd0',10,.08)
  b.cyl(x,y+.196,z,.072,.006,'4d4b65')
  for(let i=0;i<7;i++){
    const q=i*2.4
    const top=[x+.116*Math.sin(q),y+.293+.048*(i%3),z+.092*Math.cos(q)] as V3
    b.rod([x,y+.073,z],top,.012,[ink,'a03a41',blue,cream][i%4])
    b.rod(top,[top[0],top[1]+.027,top[2]],.011,'d8aa77',6,.001)
  }
}
// The openings share the street camera and depth buffer with the rest of
// the house. Run the wood all the way through the reveal so the ends also
// read as a window when approached from a glancing angle.
export function sash(b:Kit,x:number,y:number,z:number,w:number,h:number,depth:number,wood:Paint){
  const rail=.073
  for(const sign of [-1,1]){
    b.box(x+sign*(w-rail)/2,y,z,rail,h,depth,wood,.005)
    b.box(x,y+sign*(h-rail)/2,z,w-2*rail,rail,depth,wood,.005)
    b.box(x,y+sign*(h/2-rail),z+depth*.19,w-2*rail,.026,.05,metal('acaaa2'))
  }
}
export function drawer(b:Kit,x:number,y:number,z:number,w:number,h:number,d:number,n=4,c='bb987a'){
  const wood=paint(c,'wood',.14)
  b.base(x,y,z,w,h,d,wood,.016)
  b.box(x,y+h,z,w+.044,.047,d+.048,wood,.01)
  b.box(x,y+h*.5,z+d*.5,w-.06,h-.083,.039,'4f3936')
  for(let i=0;i<n;i++){
    const step=(h-.098)/n,a=y+.054+step*(i+.5)
    b.box(x,a,z+d*.5+.01,w-.065,step-.011,.057,wood,.008)
    b.disc(x,a,z+d*.5+.059,.031,.051,metal('e1bb93'),9)
    b.disc(x,a,z+d*.5+.088,.029,.01,'eed6ad',9)
  }
  b.ao(x,y,z,w*1.74,d*1.67,.78,true)
}
export function printerShelf(b:Kit){
  drawer(b,-.52,0,0,.702,1.288,.795,5,'bbac97')
  drawer(b,.346,0,0,1.011,1.288,.795,1,'c3b8ac')
  b.box(.346,.76,.445,.873,.957,.027,'9c8e86')
  b.box(.346,.76,.462,.817,.903,.023,'d3c9bc')
  b.box(0,1.331,0,1.816,.081,.86,paint('d9c5ad','wood'),.017)
  b.box(.28,1.524,.081,1.034,.246,.633,'423947',.042)
  b.box(.28,1.661,.079,1.01,.066,.657,'615865',.021)
  b.box(.28,1.48,.398,.876,.081,.046,'161423',.006)
  b.box(.28,1.456,.471,.755,.022,.251,steel)
  b.box(.28,1.81,-.239,.69,.444,.031,'787079',.008,[-.382,0,0])
  b.face(.28,1.87,-.228,.543,.427,'f6edd8',0,0,-.382)
  for(let i=0;i<5;i++)b.box(-.055+i*.043,1.596,.398,.032,.026,.012,i===0?lit('86f496',1.4):'afa4a0')
  penPot(b,-.616,1.377,-.201)
  for(let i=0;i<5;i++)b.box(-.616,1.392+i*.028,.152,.468,.025,.301,i%2?'e8e6e2':'ae8896')
  b.flat(-.619,1.52,.149,.466,.311,sticker(8))
}

export function records(b:Kit,width=2.23){
  const h=.69
  b.base(0,.004,0,width,h,.682,'493030',.017)
  b.box(0,h,0,width+.014,.092,.709,oak,.008)
  b.box(0,.36,.339,width-.151,.56,.036,'211f30')
  drawer(b,-width*.33,.071,.082,width*.29,h-.124,.553,3,'845743')
  for(let i=0;i<2;i++){
    const x=-width*.127+i*width*.279
    b.box(x,.354,.229,.051,h-.044,.251,oak)
    books(b,x+.334,.086,.294,.57,622+i,1.21)
    b.box(x+.326,.579,.209,.548,.07,.347,i?'957494':'c4a983')
  }
  books(b,-.512,.748,0,.935,544,1.365)
  b.box(-1.026,.943,.02,.033,.413,.437,'eee5dc')
  for(let i=0;i<2;i++){
    const x=.31+i*.482
    b.box(x,1.007,-.046,.482,.524,.483,'e3dadd',.014)
    for(let j=0;j<3;j++){
      b.box(x,.849+.165*j,.164,.424,.133,.125,'948c9e',.007)
      b.box(x,.826+.165*j,.19,.426,.099,.121,'c2bdc7',.006)
    }
  }
  b.box(.507,1.324,0,.397,.107,.247,'c68998',.013)
  b.shape(.541,1.378,.013,[[-.121,0],[-.183,.118],[-.018,.096],[.12,.157],[.083,-.022]],.019,'f2ede9')
  b.box(.832,1.486,-.134,.211,.416,.275,paint('363446','cloth'),.041,[0,-.109,-.219])
  b.ao(0,.002,0,width*1.51,1.185,.722,true)
}
export function guitarRest(b:Kit,x:number,z:number,kind=0,yaw=-.17){
  b.at(x,0,z,yaw,()=>{
    tripod(b,0,0,0,.90,.31,ink)
    for(let s of [-1,1])b.line([[0,.167,0],[s*.147,.198,.109],[s*.147,.18,.361],[s*.147,.233,.361]],.024,ink)
    b.wire([[-.128,.87,.113],[-.123,.87,-.031],[0,.87,-.049],[.112,.87,-.031],[.12,.87,.09]],.024,ink)
    guitar(b,0,.16,.19,kind===0?'252231':'383952',kind,.004,1.18)
    b.ao(0,.003,.107,.964,.751,.68)
  })
}

export function lowDesk(b:Kit,drop=0){
  const top=paint('b88765','wood',.3)
  for(let s of [-1,1]){
    b.box(0,.48,s*.511,1.934,.127,.047,oak)
    b.box(s*.915,.48,0,.073,.127,1.062,oak)
    for(let q of [-1,1])b.box(s*.926,.271+.5*drop,q*.493,.088,.544-drop,.092,oak,.009)
  }
  b.box(0,.554,0,2.03,.094,1.18,top,.018)
  b.ao(0,.002+drop,0,3.16,2.17,.62,true)
}
export function deskLight(b:Kit,x:number,y:number,z:number){
  b.at(x,y,z,.12,()=>{
    b.box(0,.023,0,.387,.052,.205,'f8ecdd',.019)
    b.rod([0,.022,0],[0,.478,-.101],.023,'e0ded3')
    b.rod([0,.478,-.101],[.066,.657,.064],.022,'ffead4')
    b.box(.066,.686,.064,.498,.066,.089,cream,.024)
    b.box(.066,.653,.064,.449,.02,.068,lit('fff8de',2.12))
  })
}
export function tea(b:Kit,x:number,y:number,z:number,c='be622d'){
  b.cyl(x,y+.1,z,.058,.198,'c4aa8e',12,.078)
  b.cyl(x,y+.19,z,.074,.021,'fff1d0',12,.081)
  b.cyl(x,y+.199,z,.069,.01,metal(c,.35),16)
  b.box(x-.024,y+.105,z+.057,.022,.132,.014,'faefcb')
  b.ao(x,y+.002,z,.298,.262,.643)
}
export function fan(w:World,x:number,z:number,yaw=-.64){
  const b=w.kit
  const fan=b.sight.register({label:'Tatami room: fan',
    boxes:[[x,z,1.105,1.105,.033,1.566]],padding:.295,releasePadding:.124})
  b.sight.part(fan,'shell',()=>b.at(x,0,z,yaw,()=>{
    b.cyl(0,.064,0,.321,.118,'e3d7cd',24,.301)
    for(let j=0;j<4;j++)b.box(-.1+j*.071,.124,.18,.061,.025,.055,j?'acc6c0':'d48b7e')
    b.cyl(0,.523,0,.042,.947,steel)
    b.cyl(0,.345,0,.061,.541,'d4c9c4')
    b.disc(0,1.113,0,.151,.273,steel)
    b.disc(0,1.113,.21,.094,.039,cream)
    b.ring(0,1.113,.132,.396,.022,'ebe0ce')
    for(let i=0;i<30;i++){
      const a=TAU*i/30
      b.rod([0,1.113,.22],[.393*Math.cos(a),1.113+.393*Math.sin(a),.133],.004,steel,4)
    }
    b.ao(0,0,0,.95,.959,.59)
  }))
  const g=w.piece()
  g.position.set(x,1.113,z);g.rotation.y=yaw
  const blades=w.moving(b=>b.sight.part(fan,'shell',()=>{
    for(let i=0;i<5;i++)b.at(0,0,.101,[0,0,i*TAU/5],()=>{
      b.oval(0,.197,0,.205,.337,.031,'85c7c5',9,[.08,.031,-.489])
    })
  }),g)
  w.frames.push((_,t)=>blades.rotation.z=t*4.73)
}
