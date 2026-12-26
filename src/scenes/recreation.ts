import type {World} from '../world/world'
import type {Brick} from '../engine/sight'
import type {Kit} from '../engine/geometry'
import {half,PI,TAU,type V3,type V2} from '../engine/math'
import {metal,paint,repeat} from '../engine/art'
import {patch} from './textiles'
import {verge} from './green'

const steel=metal('605152',.438),rods=metal('544546'),blue=metal('3289b7',.467)
const yellow=metal('e0b64b',.466),green=metal('82b74d',.334),red=metal('cf4761',.421)

export function woodBench(b:Kit,x:number,y:number,z:number,yaw=0,w=2.317,clr='547065'){
  b.at(x,y,z,yaw,()=>{
    const frame=metal(clr,.451),oak=paint('c58754','wood',.139)
    for(let s of [-1,1]){
      let x=s*w*.391
      b.wire([[x,.047,.233],[x,.369,.178],[x,.406,.022],[x,.343,-.174],[x,.045,-.209]],.041,frame,10,8)
      for(let t of [-1,1])b.box(x,.039,t*.226,.167,.061,.169,frame,.016)
      b.rod([x,.379,-.307],[x,.377,.275],.036,frame)
      b.rod([x,.209,-.25],[x,.983,-.385],.036,frame)
      b.wire([[x,.421,-.245],[x,.68,-.215],[x,.673,.097],[x,.571,.203],[x,.421,.204]],.026,frame,14)
    }
    for(let i=0;i<4;i++){
      b.box(0,.437,.213-i*.143,w,.069,.128,oak,.012)
      for(let s of [-1,1])b.cyl(s*w*.389,.474,.213-i*.143,.013,.009,steel,6)
    }
    for(let j=0;j<3;j++){
      const y=.612+j*.148,z=-.257-.029*j
      b.box(0,y,z,w,.131,.057,oak,.013,[-.169,0,0])
      for(let s of [-1,1])b.disc(s*w*.393,y,z+.033,.014,.01,frame,7)
    }
    b.ao(0,0,0,w*1.312,1.279,.681,true)
    verge(b,0,.01,-.267,w*.869,.217,18,475)
  })
}

export function hoop(b:Kit,x:number,z:number,w:number,h=.683,c='d2b34d',yaw=0,div=2){
  b.at(x,0,z,yaw,()=>{
    for(let j=0;j<=div;j++){
      const y=h-.053,u=(j/div-.5)*w
      b.cyl(u,y*.5,0,.024,y,metal(c))
      b.cyl(u,.065,0,.035,.122,steel)
      if(j===0||j===div){
        const s=j===0?1:-1
        b.wire([[u,y-.024,0],[u,y+.018,0],[u+s*.018,h-.009,0],[u+s*.059,h,0],[u+s*.073,h,0]],.027,metal(c),8)
      }else b.cyl(u,h-.021,0,.031,.065,metal(c))
      b.ao(u,0,0,.266,.223,.411)
    }
    b.rod([-.5*w+.06,h,0],[.5*w-.06,h,0],.027,metal(c),9)
  })
}
/** A hinged rubber board. The chain pairs and seat share a pivot in world space. */
export function swings(w:World,x:number,z:number,yaw=.18){
  const b=w.kit,high=3.036,len=2.538,ax=.893
  const pink=metal('dd747c',.426)
  const local=(u:number,v:number):V2=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)]
  b.at(x,0,z,yaw,()=>{
    const beam=b.section('Swing crossbar',()=>b.rod([-2.152,high,0],[2.152,high,0],.061,green,14),.418)
    for(let i of [-1,1]){
      b.section('Swing trestle '+i,()=>{
        for(let j of [-1,1]){
          b.rod([i*2.074,high,0],[i*2.137,.032,j*1.149],.049,green,11)
          b.rod([i*2.074,high,0],[i*2.08,high-.254,j*.095],.06,pink,12)
          b.rod([i*2.132,.211,j*1.079],[i*2.137,.021,j*1.154],.053,metal('607835'),9)
          b.cyl(i*2.137,.043,j*1.154,.096,.094,'969079',9)
          b.ao(i*2.137,0,j*1.154,.489,.446,.473)
          w.block(...local(i*2.137,j*1.154),.118,.118)
        }
        b.rod([i*1.922,high,0],[i*2.155,high,0],.073,pink,12)
        b.oval(i*2.116,high,0,.173,.16,.16,pink)
      },{padding:.387,releasePadding:.224})
      const cx=i*ax
      b.sight.part(beam,'shell',()=>{
        for(let q of [-1,1]){
          const u=cx+q*.312
          b.rod([u-.063,high,0],[u+.063,high,0],.079,pink)
          b.rod([u,high-.117,0],[u,high,0],.026,steel)
          b.ring(u,high-.109,0,.031,.013,steel,[0,0,0],10)
        }
      })
      b.ao(cx,0,0,1.478,3.122,.301)
      for(let t=0;t<8;t++)b.ao(cx+(w.rng()-.5)*.689,.002,(w.rng()-.5)*1.153,.24+w.rng()*.418,.386,.16)
      const [mx,mz]=local(cx,0)
      const pivot=w.piece()
      pivot.position.set(mx,high,mz);pivot.rotation.y=yaw
      const chains:{box:Brick,u:number,t:number}[]=[]
      const plank=w.moving(b=>{
        for(let s of [-1,1]){
          const u=.311*s
          // Sweep the links in three short spans. The line and the rings
          // share the same visibility, but the far chain stays attached.
          const boxes:Brick[]=[]
          for(let k=0;k<3;k++){
            const [dx,dz]=local(cx+u,0),t=(k+.5)*len/3
            const box:Brick=[dx,dz,.058,.109,high-t-len/6,high-t+len/6,yaw]
            boxes.push(box);chains.push({box,u:cx+u,t})
          }
          const links=b.sight.register({label:'Swing chain '+i+'/'+s,boxes,padding:.329,releasePadding:.051})
          b.sight.part(links,'shell',()=>{
            b.rod([u,-.116,0],[u,-len+.037,0],.005,rods,5)
            for(let j=0;j<7;j++){
              const v=-.174-j*.371
              b.ring(u,v,0,.022,.0065,rods,[0,j%2*.8,0],8)
              b.ring(u,v-.039,0,.022,.0065,steel,[0,j%2*.8+.894,0],8)
            }
          })
          b.line([[u,-len+.227,0],[u,-len+.018,.122],[u,-len-.034,.126],[u,-len-.034,-.128],[u,-len+.01,-.131],[u,-len+.227,0]],.012,steel)
          b.box(u,-len+.003,0,.064,.067,.295,rods,.007)
        }
        b.box(0,-len,0,.738,.081,.306,blue,.017)
        for(let j=0;j<4;j++)b.box(0,-len+.043,-.102+.068*j,.578,.015,.011,'85b8cc')
      },pivot)
      const seatExit=local(cx,.916)
      const sit=()=>{w.sit(mx,mz,0,seatExit,.099);v=.583}
      if(i>0)w.onArrival=from=>{if(!from){sit();w.player.dir=7}}
      const h=w.hot(i>0?'坐上秋千':'旁边的秋千',mx,mz,{kind:'rest',h:.702,r:1.135,stamp:i>0?'三万人的频道':undefined,effect:()=>{
        if(w.seatExit===seatExit){
          v+=theta<0?-.483:.483
          v=Math.max(-1.43,Math.min(1.43,v));w.playNote(78,.122,.024)
        }else sit()
      }})
      let theta=i*.042,v=.0
      w.frames.push((dt,t)=>{
        const riding=w.seatExit===seatExit
        // Semi-implicit integration of the damped pendulum. Substeps cover slow frames.
        for(let k=0;k<2;k++){
          const drive=(riding?.158:.035)*Math.sin(1.994*t+i)
          v+=(drive-Math.sin(theta)*9.81/len-v*(riding?.382:.245))*dt*.5
          theta+=v*dt*.5
        }
        plank.rotation.x=theta
        const sin=Math.sin(theta),cos=Math.cos(theta)
        for(const {box,u,t} of chains){
          const [dx,dz]=local(u,-t*sin)
          box[0]=dx;box[1]=dz;box[3]=.073+len/3*Math.abs(sin)
          box[4]=high-(t+len/6)*cos;box[5]=high-(t-len/6)*cos
        }
        if(riding){
          const a=w.player
          a.place(...local(cx,.218-len*Math.sin(theta)))
          a.lift=.098+len*(1-Math.cos(theta))
          h.x=a.x;h.z=a.z;h.title='再荡一下'
        }else{
          h.x=mx;h.z=mz;h.title=i>0?'坐上秋千':'旁边的秋千'
        }
      })
    }
    hoop(b,0,-2.147,5.629,.715,'d5b34c',0,4)
    for(let s of [-1,1])hoop(b,s*2.82,0,4.278,.714,'ceae46',half,3)
    for(let j=0;j<6;j++){
      w.block(...local((j-2.5)*.952,-2.145),.956,.133,.121)
      for(let s of [-1,1])w.block(...local(s*2.826,(j-2.5)*.716),.076,.741,.131)
    }
  })
}

export function globe(w:World,x:number,z:number){
  const b=w.kit,r=1.235
  b.cyl(x,.107,z,.189,.211,steel)
  b.cyl(x,.236,z,.593,.059,blue,20)
  b.ao(x,0,z,3.234,2.907,.408)
  const g=w.moving(b=>{
    b.cyl(0,1.455,0,.048,r*2.021,blue)
    b.cyl(0,.391,0,.596,.057,blue,20)
    for(let j=0;j<5;j++)b.ring(0,1.473,0,r,.034,red,[0,j*PI/5,0],40)
    for(let j=-2;j<=2;j++){
      const v=j*.408,width=Math.sqrt(r*r-v*v)
      b.ring(0,1.473+v,0,width,.033,yellow,[half,0,0],36)
      for(let i=0;i<10;i++){
        const a=TAU*i/10
        b.oval(width*Math.sin(a),1.473+v,width*Math.cos(a),.069,.079,.071,red,6)
      }
    }
    b.cyl(0,2.7,0,.109,.087,metal('c4ae44'),9)
    b.ring(0,.431,0,.639,.027,blue,[half,0,0])
  })
  g.position.set(x,0,z)
  let vel=.144
  w.block(x,z,2.393,2.361,.108)
  w.hot('推一把地球仪',x,z,{r:2.26,kind:'inspect',stamp:'转动的地球',effect:()=>{
    vel=2.788
    w.playNote(75,.236,.047)
  }})
  w.frames.push((dt,t)=>{
    vel+=((.034+.025*Math.cos(t*.32))-vel)*(1-Math.exp(-.572*dt))
    g.rotation.y+=vel*dt
  })
}

/** Folded metal chute with a curved run-out, sidewalls and arched grab rails. */
export function slide(b:Kit,x:number,z:number,yaw=-.18){
  const chute=metal('dbad79',.534),chrome=metal('ddd3bd',.876)
  b.at(x,0,z,yaw,()=>{
    b.box(.749,1.896,0,.667,.118,.821,blue,.02)
    const path=(s:number)=>.521-3.064*s
    const height=(s:number)=>1.957-1.714*(s<.148?s*s/.296:s>.852?.852-(1-s)**2/.296:s-.074)/.852
    patch(b,42,4,(s,t)=>[path(s),height(s)+.046*Math.abs(2*t-1)**4,(t-.5)*.757],chute)
    for(let v of [-1,1]){
      patch(b,42,3,(s,t)=>[path(s),height(s)-.054+t*.198,v*.374],chute)
      const axis=Array.from({length:12},(_,j):V3=>[path(j/11),height(j/11)+.136,v*.373])
      b.wire(axis,.031,chrome,36)
      const p:V3=[2.095,.046,v*.413],q:V3=[1.012,1.966,v*.413]
      b.rod(p,q,.049,blue)
      b.wire([[.424,1.99,v*.379],[.349,2.256,v*.392],[.351,2.59,v*.39],[.631,2.733,v*.411],[1.032,2.624,v*.429],[1.469,2.067,v*.418],[2.426,.417,v*.415]],.035,blue,24,9)
      b.rod([.826,1.907,v*.387],[.841,2.656,v*.41],.021,blue)
      for(let j=0;j<4;j++){
        const f=j/4
        b.rod([1.088+f*1.037,1.793-f*1.771,v*.405],[1.519+f*1.037,1.952-f*1.771,v*.418],.019,blue,7)
      }
      b.cyl(2.094,.086,v*.411,.081,.159,steel)
      b.cyl(-2.308,.168,v*.277,.052,.323,steel)
      b.rod([.772,.086,v*.333],[.75,1.884,v*.337],.036,blue)
    }
    for(let j=0;j<7;j++)b.box(1.961-j*.144,.251+j*.238,0,.192,.061,.819,blue,.011)
    b.box(-2.542,height(1),0,.088,.046,.798,chrome,.016)
    b.ao(0,0,0,6.128,1.812,.52,true)
    for(let v of [1,-1])verge(b,2.132,0,v*.455,.468,.315,14)
  })
}
export function tap(b:Kit,x:number,z:number,yaw=0){
  const sink=paint('c8bfb4','stucco'),nickel=metal('a8ada7',.938)
  b.at(x,0,z,yaw,()=>{
    b.box(0,.104,0,.856,.216,.776,sink,.061)
    b.box(.146,.486,-.114,.476,.811,.337,sink,.04)
    b.box(.113,.928,-.115,.618,.121,.482,sink,.051)
    b.oval(.115,1.006,-.103,.455,.044,.271,nickel)
    b.rod([.314,1.008,-.103],[.314,1.133,-.103],.021,nickel)
    b.rod([.312,1.113,-.103],[.244,1.147,-.103],.019,nickel)
    b.wire([[-.054,.721,.051],[-.176,.721,.113],[-.179,.666,.162]],.025,nickel,7)
    b.box(-.143,.788,.108,.127,.028,.041,blue,.011)
    b.cyl(-.141,.76,.108,.027,.051,nickel)
    b.disc(.19,.557,.063,.134,.018,'456886')
    b.label(.19,.55,.075,.223,.089,'水道','fbf6ea')
    b.box(-.077,.216,.154,.454,.02,.247,repeat('68606b','mesh',6,3))
    b.ao(0,0,0,1.51,1.28,.586)
  })
}
