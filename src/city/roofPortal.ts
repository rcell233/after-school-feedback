import type {Kit} from '../engine/geometry'
import type {Volume} from './mass'
import {metal,paint,repeat} from '../engine/art'
import {PI,type V2} from '../engine/math'
import {patch} from '../scenes/textiles'
import {iron,tin,dark,cypress,cream,type Colours} from './housingStyle'

/** Curved front bargeboards, the timber tympanum, copper flashing
 * and a second rafter layer under a small tiled karahafu. */
export function bathGate(b:Kit,c:Colours){
  const span=6.331,segments=36
  const profile=(u:number)=>1.137*Math.exp(-.638*u*u)+.067*Math.cos(2.22*u)
  const curve:V2[]=[[-span*.5,2.786],[span*.5,2.786]]
  for(let i=segments;i>=0;i--){
    const x=(i/segments-.5)*span
    curve.push([x,2.91+profile(x)])
  }
  b.shape(0,0,.344,curve,.598,dark)
  const tile=repeat('666476','shingle',3.613,.872,.252)
  patch(b,segments,3,(s,t)=>{
    const x=(s-.5)*span
    return [x,2.94+profile(x)+.264*t,1.176-1.298*t]
  },tile)
  for(const [bottom,h,z,p] of [[2.798,.154,1.174,iron],[2.807,.04,1.181,cream],[2.914,.034,1.183,tin],[2.764,.052,1.143,cypress]] as const){
    patch(b,segments,1,(s,t)=>{
      const x=(s-.5)*span
      return [x,profile(x)+bottom+h*t,z]
    },p)
  }
  patch(b,segments,2,(s,t)=>{
    const x=(s-.5)*span
    return [x,2.798+profile(x)+.197*t,1.174-1.222*t]
  },c.header)
  for(let i=0;i<=24;i++){
    const x=(i/24-.5)*span
    const y=profile(x)
    b.rod([x,2.953+y,1.183],[x,3.223+y,-.027],.031,iron,6)
    if(i%2===0)b.disc(x,2.894+y,1.197,.029,.025,metal('cfa56f'),6)
  }
  for(const s of [-1,1]){
    const x=s*(span*.5-.013)
    b.rod([x,2.828+profile(x),1.176],[x,3.047+profile(x),-.057],.08,iron,0)
    for(let j=0;j<3;j++){
      b.box(s*(2.716-j*.116),2.528+j*.122,.278+j*.083,.383+j*.151,.132,.397+.073*j,cypress)
      b.box(s*(2.717-j*.108),2.591+j*.124,.338+j*.082,.39+j*.171,.027,.424+.092*j,cream)
    }
  }
  b.box(0,2.772,.513,5.729,.178,.269,cypress)
  b.box(0,2.666,.519,5.617,.079,.241,dark)
  b.box(0,3.062,.711,2.227,.786,.134,metal('b98a4d'),.024)
  b.box(0,3.061,.786,2.161,.719,.057,cypress)
  b.label(0,3.072,.817,2.042,.681,c.name,cream,'',.312,0,0,'serif')
  b.disc(0,3.639,.679,.149,.067,'b39157',12)
  for(let i=0;i<5;i++){
    const a=i*2*PI/5
    b.disc(Math.cos(a)*.084,3.637+Math.sin(a)*.084,.719,.056,.021,cream,8)
  }
}

/** Avoid system emoji fonts for the traditional bath mark. */
export function steamMark(b:Kit){
  return b.art.make('sento/steam',48,44,d=>{
    d.strokeStyle='#f4efd7';d.lineWidth=3.5
    d.lineCap='round'
    d.beginPath();d.moveTo(12,25);d.bezierCurveTo(-18,44,66,44,36,25);d.stroke()
    for(let i=0;i<3;i++){
      const x=14+i*10
      d.beginPath();d.moveTo(x,27)
      d.bezierCurveTo(x+6,18,x-4,16,x+1,7-(i===1?4:0));d.stroke()
    }
  },.217)
}

export function teaEaves(b:Kit,m:Volume,c:Colours){
  const w=m.width-.143
  b.at(0,2.586,.103,0,()=>{
    b.box(0,-.026,.422,w,.126,.953,repeat('595561','shingle',w*.53,.39,.247),0,[.223,0,0])
    b.box(0,-.147,.916,w+.037,.122,.104,iron)
    b.box(0,-.217,.813,w-.164,.084,.094,cypress)
    const n=Math.max(4,Math.round(w/.693))
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*w/n
      const p={...paint(c.accent,'cloth',.092,.146),wind:.029}
      b.face(x,-.412,.825,w/n-.023,.411,p)
      b.face(x,-.552,.831,w/n-.023,.022,cream)
      if(j===0||j===n-1){
        b.label(x,-.384,.838,.254,.263,'茶',cream,'',.194,0,0,'serif',26)
        b.ring(x,-.383,.843,.163,.011,cream,[0,0,0],14)
      }
      b.box(x,-.122,.477,.064,.079,.824,c.header,0,[.195,0,0])
    }
    for(let side of [-1,1]){
      b.rod([(w/2-.066)*side,-.631,0],[(w/2-.066)*side,-.198,.751],.031,c.header,0)
    }
  })
}
