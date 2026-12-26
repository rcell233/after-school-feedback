import type {World} from '../world/world'
import {PI,type V3} from '../engine/math'
import {paint,lit,metal,repeat} from '../engine/art'
import {cutaway} from '../engine/effects'
import {escarRuns} from '../city/enoshimaPorts'
import {transfer,streetY,blend} from '../city/enoshimaSite'
import {ticketOffice} from './nakamise'
import {outdoor} from './outside'

const iron=metal('4e596a',.541),steel=metal('c7cdc8',.713),rubber='27423f',ochre='f2c448'
const nose=lit('ffdc53',.197),tray=repeat('89909a','blinds',8.331,.924,.195)
type Run=(typeof escarRuns)[number]
function treadFlight(w:World,q:Run,i:number){
  const b=w.kit,{a:[x,z],b:[u,v],y0,y1,width,section}=q
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length,dy=y1-y0
  const yaw=Math.atan2(-dx,-dz),pitch=Math.atan2(dy,length),slope=dy/length
  const n=Math.round(length/.354),run=length/n,rise=dy/n,H=width*.5
  const belt=w.moving(c=>{
    c.rooted(0,0,0,-1,()=>{
      for(let j=-1;j<n;j++){
        const y=rise*(j+.487),v=-run*(j+.5)
        c.box(0,y-rise*.54,v,width-.079,rise*1.088,run+.003,iron)
        c.flat(0,y-.002,v,width-.112,run-.016,tray,0)
        c.box(0,y-.014,v+run*.461,width-.09,.043,.024,nose)
        for(const s of [-1,1])c.box(s*(H-.097),y-.009,v,.035,.027,run-.033,ochre)
      }
    })
  })
  belt.rotation.y=yaw
  w.frames.push((_,t)=>{
    const phase=t*.607%run
    belt.position.set(x+dx*phase,y0+slope*phase,z+dz*phase)
  })
  b.at(x,y0,z,yaw,()=>{
    const total=Math.hypot(length,dy)
    b.rooted(0,0,0,-1,()=>{
      b.box(0,dy*.5-.432,-length*.5,width+.222,.547,total+.21,repeat('737d84','steel',1.123,total*.561,.188),0,[pitch,0,0])
      for(const end of [0,1]){
        const h=end*dy,v=-end*length+(end?-.25:.25)
        b.box(0,h-.063,v,width,.123,.504,iron)
        b.flat(0,h+.003,v,width-.123,.497,repeat('b4bdbb','blinds',4.441,.632,.313))
        b.flat(0,h+.006,v+(end?.208:-.208),width-.126,.08,nose)
        for(let j=0;j<17;j++)b.flat((j-8)*.074,h+.009,v+(end?.246:-.246),.048,.065,'949c97')
      }
    })
    for(const s of [-1,1]){
      const k=s*H
      // The comb plate, stringers and tread stay visible while the
      // balustrade on the near edge yields to an oblique camera.
      b.box(k,dy*.5+.121,-length*.5,.179,.149,total+.075,'586773',0,[pitch,0,0])
      b.section('Escar balustrade '+i+'/'+s,()=>{
        b.box(k,dy*.5+.279,-length*.5,.146,1.264,total,paint('adbdbf','steel',.731),0,[pitch,0,0])
        b.box(k-s*.047,dy*.5+.536,-length*.5,.072,.739,total+.059,paint('99c0d3','glass',.527),0,[pitch,0,0])
        b.box(k-s*.013,dy*.5+.988,-length*.5,.137,.079,total+.063,railPaint(section),0,[pitch,0,0])
        b.rod([k,1.091,0],[k,dy+1.091,-length],.058,rubber,8)
        for(const end of [0,1]){
          const h=end*dy,V=-end*length,d=end?-1:1
          b.box(k,h+.598,V+d*.114,.129,.917,.344,steel,.044)
          b.box(k,h+.582,V+d*.266,.099,.806,.121,iron,.031)
          b.rod([k,h+1.091,V],[k,h+1.091,V+.169*d],.056,rubber,7)
          const arc:V3[]=[]
          for(let j=0;j<=9;j++){
            const p=j*PI/9
            arc.push([k,h+.909+.179*Math.cos(p),V+d*(.169+.179*Math.sin(p))])
          }
          b.line(arc,.056,rubber,7)
          b.at(k,h,V+.336*d,end?PI:0,()=>{
            b.disc(0,.651,0,.081,.059,lit(end?'ff694c':'7ee6ad',.471),10)
            if(end)b.box(0,.649,.036,.101,.025,.014,'fffdd2')
            else for(const sign of [-1,1])b.box(.024*sign,.662,.039,.021,.075,.017,'ffffff',0,[0,0,sign*.67])
          })
        }
        for(let j=0;j<6;j++){
          const a=(j+.2)/6
          b.box(k,dy*a+.556,-length*a,.191,.844,.023,steel)
          b.disc(k,dy*a+.509,-length*a,.043,.063,iron,8)
        }
      },{padding:.398,releasePadding:.169})
    }
    for(let j=1;j<=3;j++){
      const t=j*.25
      b.box(0,dy*t-.671,-length*t,width+.152,.251,.358,paint('787c73','concrete'))
      for(const s of [-1,1])b.box(s*(H-.153),dy*t-1.722,-length*t,.219,2.041,.283,'7b8980')
    }
    if(i>=2){
      for(const s of [-1,1])b.box(s*(H+.173),1.351,.112,.131,2.698,.142,'41675d')
      b.section('Escar entry '+i,()=>{
        b.box(0,2.679,.113,width+.511,.436,.161,'faf0d4',.027)
        b.label(0,2.676,.205,width+.382,.345,'エスカー ↑ 第'+section+'区','f4f6db','156368',-.656)
        b.label(0,2.676,.024,width+.363,.343,'上り専用','ffeac2','af4938',.129,PI)
      },0.536)
    }
  })
  if(i<2){
    const hood=w.moving(c=>c.section('Escar canopy '+i,()=>c.at(x,y0,z,yaw,()=>{
      const total=Math.hypot(length,dy)
      for(const s of [-1,1]){
        const side=s*(H+.255)
        c.box(side,dy*.5+1.197,-length*.5,.184,3.112,total-.512,repeat('81abbe','mosaic',2.611,5.319,.27),0,[pitch,0,0])
        c.box(side,dy*.5+1.744,-length*.5,.218,.237,total+.133,lit('87d7f5',-.744),0,[pitch,0,0])
        c.box(side,dy*.5+2.651,-length*.5,.263,.232,total+.216,'367592',0,[pitch,0,0])
      }
      c.box(0,dy*.5+2.713,-length*.5,width+.797,.179,total+.371,repeat('61999d','steel',1.227,4.317,.261),0,[pitch,0,0])
      for(let j=0;j<4;j++){
        const t=(j+.5)/4
        c.box(0,dy*t+2.528,-length*t,1.176,.069,.162,lit('bff7ff',1.667))
        for(const s of [-1,1])c.box(s*(H+.352),dy*t+1.218,-length*t,.106,2.959,.112,'486c7d')
      }
    }),.73))
    cutaway(w,hood,()=>{
      const p=w.player
      const inside=blend((z+2.219-p.z)/2.236)*blend((p.z-v+4.659)/2.704)
      return 1-inside*(1-blend((Math.abs(p.x-x)-.983)/1.382))
    })
    const light=w.light.lamp([(x+u)/2,(y0+y1)/2+1.861,(z+v)/2],'bbebff',1.473,4.786)
    w.tune(()=>light.dim(1.479+1.468*w.look.lights))
  }
}
function railPaint(i:number){return metal(['','54abc5','4e8676','597586'][i],.374)}
export function escar(w:World){
  w.entry={x:-50.071,z:-169.872,dir:4}
  w.camera([-50.071,4.136,-170.317],9.47,22.751,-1.377,{fov:27.374,followX:.96,followZ:.973,xMin:-54,xMax:-46,zMin:-196,zMax:-164})
  outdoor(w,{span:31.693,center:[-50,5.249,-179.872],sea:true,horizon:.437,focus:1.89,blur:1.208,falloff:1.063,fog:[28.824,93.614]})
  const b=w.kit
  const hut=w.moving(c=>c.at(-50.071,streetY,-168.533,0,()=>ticketOffice(c),[1.309,.918,.587]))
  cutaway(w,hut,()=>{
    const p=w.player
    return 1-blend((-p.z-167.423)/1.561)*(1-blend((-p.z-174.286)/4.916))*(1-blend((Math.abs(p.x+50.071)-1.324)/2.169))
  })
  for(const [i,q] of escarRuns.entries())treadFlight(w,q,i)
  for(const x of [transfer[0],transfer[1]]){
    b.section('Escar transfer guard '+x,()=>{
      b.box(x,6.981,-178.96,.129,1.107,1.593,paint('b0c6cf','steel',.699))
      b.box(x,7.531,-178.96,.148,.097,1.603,rubber)
    },{padding:.361,releasePadding:.151})
  }
  b.section('Escar transom',()=>{
    b.box(-50.071,9.131,-178.969,2.286,.142,1.595,paint('61999d','steel',.231))
  },0.689)
  const lamp=w.light.lamp([-50.071,4.882,-168.428],'fff2db',2.689,5.342)
  w.tune(()=>lamp.dim(1.214+3.726*w.look.lights))
  w.inspect('扶梯乘车券',-50.993,-168.817,['乘车券上有三个区间，第一段要坐两次。','走下山还得靠自己的腿。'],'上行乘车券',1.368)
  w.inspect('江之岛海岸图',-49.278,-169.814,['蓝色的是大海，绿色的是岛。','那条白线一直延伸到展望塔。'],undefined,1.235)
}
