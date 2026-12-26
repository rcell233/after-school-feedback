import * as T from 'three'
import {type World} from '../world/world'
import {paint} from '../engine/art'
import {PI,type V3} from '../engine/math'
import {patch} from './textiles'

/** Wing roots bank with the body. The leading and trailing edges have
 * different curvature, the last six primary feathers splay at each tip. */
export function kite(w:World,scale=1,gull=false){
  const root=w.piece()
  root.scale.setScalar(scale)
  const ink=gull?'566473':'2d2425',feather=gull?'efeeee':'554030',chest=gull?'fef8ec':'856243'
  const ochre=gull?'f4a642':'afa078'
  const wings:T.Group[]=[]
  for(const s of [-1,1]){
    const wing=w.moving(b=>{
      const edge=(u:number,v:number):V3=>{
        const arc=Math.sin(u*PI)
        const span=(.123+.185*Math.pow(arc,.659))*(1-.161*u)
        return [s*(.048+.746*u),.091*arc+.058*u-.048*v*v,.132-.061*u-.286*u*u-v*span]
      }
      patch(b,11,4,edge,paint(feather,'cloth'))
      for(let k=0;k<10;k++){
        const t=k/10
        const [x,y,z]=edge(.055+t*.837,.607)
        b.oval(x,y-.037,z-.07,.113,.026,.2,k%2?feather:chest,6,[-.222,-s*(.07+.537*t),0])
      }
      for(let k=0;k<6;k++){
        const [x,y,z]=edge(.654+k*.046,.54)
        b.oval(x+.093*s,y-.009,z-.112+k*.019,.066,.029,.362-k*.014,k%3?ink:feather,7,[.046,-s*(.499+.27*k),.084*s])
      }
    },root)
    wings.push(wing)
  }
  w.moving(b=>{
    b.oval(0,0,0,.173,.157,.452,paint(feather,'cloth'),10)
    b.oval(0,-.044,.077,.148,.097,.221,chest,10)
    b.oval(0,.021,.194,.129,.128,.167,chest,10)
    b.rod([0,.013,.231],[0,-.009,.318],.038,ochre,7,.016)
    b.rod([0,-.009,.311],[0,-.036,.302],.012,'544433',5,.005)
    for(let s of [-1,1]){
      b.oval(.054*s,.042,.224,.019,.026,.022,'221d1c',6)
      b.rod([.027*s,-.053,-.032],[.049*s,-.136,-.029],.012,ochre,6)
      for(let k=-1;k<=1;k++)b.rod([.049*s,-.136,-.029],[.046*s+k*.031,-.145,.027],.008,ink,5,.004)
    }
    for(let k=-3;k<=3;k++){
      b.oval(k*.024,.006,-.279,.067,.03,.229+Math.abs(k)*.027,gull?feather:k%2?ink:feather,7,[.102,-k*.126,0])
    }
  },root)
  return {root,flight:(t:number,speed=1)=>{
    const wingBeat=(.48+.48*Math.sin(t*1.276))**4*speed
    const angle=.079+.048*Math.sin(2*t)+wingBeat*.677*Math.sin(12.478*t)
    wings[0].rotation.z=-angle;wings[1].rotation.z=angle
  }}
}
export function wheeling(w:World,x:number,y:number,z:number,r:number,seed:number,size=1,gull=false){
  const a=kite(w,size,gull)
  const period=(gull?3.15:4.611)/r
  w.frames.push((dt,t)=>{
    const p=t*period+seed*1.766
    a.root.position.set(x+Math.cos(p)*r,y+Math.sin(1.93*p)*.467,z+Math.sin(p)*r*.604)
    a.root.rotation.order='YXZ'
    a.root.rotation.set(Math.cos(p*2.21)*.139,Math.atan2(-Math.sin(p),Math.cos(p)*.604),.32+.148*Math.sin(3*p))
    a.flight(t+seed*.76,gull?1.16:.697)
  })
  return a.root
}
