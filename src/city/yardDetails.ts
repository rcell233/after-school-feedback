import type {Kit} from '../engine/geometry'
import {half,PI,rng} from '../engine/math'
import {paint,metal,repeat} from '../engine/art'
import {foliage} from '../scenes/green'
import {manhole} from '../scenes/road'

const steel=metal('7f8992'),dark=metal('3c4854'),indigo=metal('40728a'),rubber='36303c'
const cedar=paint('a77856','wood'),light=paint('cfa677','wood')

/** A fold-up steel delivery trolley with two lashed polystyrene fish trays. */
export function handcart(b:Kit){
  for(const s of [-1,1]){
    for(const u of [-.477,.477]){
      b.disc(u,.108,.272*s,.108,.081,rubber,11)
      b.disc(u,.108,.311*s,.062,.024,steel,9)
      b.box(u,.186,.262*s,.097,.164,.123,dark)
    }
    b.box(-.524,.289,.271*s,.179,.151,.078,indigo)
    b.rod([-.519,.301,.271*s],[-.623,1.042,.271*s],.026,steel,7)
    b.rod([-.615,.998,.271*s],[-.537,.742,.271*s],.043,indigo,6)
  }
  b.rod([-.623,1.042,-.271],[-.623,1.042,.271],.037,dark)
  b.rod([-.571,.681,-.271],[-.571,.681,.271],.019,steel)
  b.box(0,.25,0,1.244,.092,.682,indigo,.029)
  b.box(0,.297,0,1.216,.017,.657,'6b7983')
  b.at(-.027,.31,0,.038,()=>{
    for(let j=0;j<2;j++){
      const y=j*.244
      b.box(0,y+.116,0,.849,.232,.571,'e5e3d8',.018)
      b.box(0,y+.218,0,.866,.054,.597,'f5f0de',.016)
      for(const s of [-1,1]){
        b.label(0,y+.113,s*.288,.304,.115,'平潟港','436078','',.074,s>0?0:PI)
        b.box(.425*s,y+.124,0,.007,.043,.176,'aaacb4')
      }
    }
    for(const u of [-.279,.279]){
      b.box(u,.492,0,.032,.016,.604,'568fb0')
      for(const f of [-1,1])b.box(u,.246,.299*f,.032,.508,.016,'568fb0')
    }
  })
  b.ao(0,.002,0,1.961,1.132,.7,true)
}

export function loadingBay(b:Kit){
  const ink='ede4c3'
  for(const s of [-1,1]){
    b.flat(0,.003,2.191*s,2.771,.071,ink)
    b.flat(-1.349,.004,1.847*s,.071,.671,ink)
    b.flat(1.349,.004,1.471*s,.071,1.418,ink)
  }
  b.flat(0,.003,0,1.56,.594,b.art.label('荷 捌 き','f6edca','',.134,.913,48))
  manhole(b,1.843,.007,2.615,.29)
}

export function mooringCleat(b:Kit){
  b.box(0,.049,0,.614,.107,.37,dark,.032)
  for(const s of [-1,1]){
    b.cyl(s*.129,.139,0,.082,.206,steel,8)
    for(const f of [-1,1])b.cyl(s*.218,.113,f*.121,.026,.031,steel,6)
    b.rod([0,.224,0],[s*.319,.263,0],.068,dark,9)
    b.box(.238*s,.261,0,.074,.109,.127,'d3a145',.021,[0,0,.116*s])
  }
  b.ao(0,.003,0,.946,.574,.714,true)
}

/** Low cedar cold frames. Each tray has its own pin and marker. Short
 * galvanized hoops follow the bed rather than blocking sight to the path. */
export function seedlings(b:Kit,z:number){
  const r=rng(31+Math.abs(Math.round(z*114))),winter=z<11
  const n=5
  b.box(0,.146,0,3.11,.271,.873,repeat('654737','sand',3,1))
  for(const s of [-1,1]){
    b.box(1.527*s,.17,0,.072,.348,.921,cedar)
    for(const y of [.088,.247])b.box(0,y,.441*s,3.115,.151,.061,y<.1?cedar:light)
    for(const u of [-1.439,0,1.439]){
      b.box(u,.191,s*.451,.072,.382,.069,cedar)
      b.disc(u,.108,s*.49,.014,.018,steel,6)
      b.disc(u,.291,s*.49,.014,.018,steel,6)
    }
  }
  for(let j=0;j<n;j++){
    const x=(j-2)*.568
    b.box(x,.31,0,.523,.058,.764,'554339')
    for(const v of [-.222,0,.222])for(const s of [-1,1]){
      const u=x+.121*s,h=.181+r()*.116
      const ink=foliage((j+1)%3,r()>.31?'b6db86':'dcf4a4')
      b.face(u,.341+h/2,v,.28,h,ink,PI*r())
      b.face(u,.342+h/2,v,.223,h,ink,half+r())
      if(!winter&&r()>.41)b.oval(u,.34+h,v,.053,.057,.049,r()>.4?'ed9275':'efb948',6)
    }
    if(j%2===0){
      b.box(x,.489,.341,.028,.34,.024,light)
      b.box(x,.62,.364,.122,.089,.018,j===2?'e8b74c':'f5eee1')
      b.box(x,.64,.375,.088,.009,.007,'847662')
    }
  }
  if(winter)for(const u of [-1.379,.005,1.379]){
    const rail:[number,number,number][]=[]
    for(let i=0;i<=10;i++)rail.push([u,.267+.555*Math.sin(i*PI/10),.41*Math.cos(i*PI/10)])
    b.line(rail,.016,steel,6)
  }
  b.ao(0,.003,0,3.951,1.391,.636,true)
}
