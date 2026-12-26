import type { Kit } from '../engine/geometry'
import type { World } from '../world/world'
import { paint,metal,lit,sticker,repeat } from '../engine/art'
import { PI,TAU,half,rng,sample,type V3 } from '../engine/math'
import { glow,star } from '../engine/effects'
import { bottle } from './venueProps'
import { patch } from './textiles'

const iron=metal('504a54',.411),chrome=metal('bcbcc0',.635),ink='231e2e',ivory='f7eed8'
export function bicycle(b:Kit,x:number,y:number,z:number,yaw:number,c='3c6179',basket=true){
  const body=metal(c,.561)
  b.at(x,y,z,yaw,()=>{
    for(let s of [-1,1]){
      const x=s*.585
      b.ring(x,.352,0,.332,.029,ink,[0,0,0],28)
      b.ring(x,.352,0,.309,.009,chrome,[0,0,0],28)
      b.disc(x,.352,0,.063,.127,iron,10)
      for(let j=0;j<16;j++){
        const a=j*TAU/16
        b.rod([x,.352,(j%2-.5)*.107],[x+.306*Math.cos(a),.352+.306*Math.sin(a),0],.0036,chrome,4)
      }
      const pts:V3[]=[]
      for(let a=.73;a<2.789;a+=.221)pts.push([x+.366*Math.cos(a),.352+.366*Math.sin(a),.004])
      b.wire(pts,.017,body,13)
      b.ao(x,0,0,.604,.207,.68)
    }
    b.line([[-.585,.353,.027],[-.07,.328,.029],[-.209,.873,.021],[-.585,.353,.027]],.025,body)
    b.line([[-.075,.335,.026],[.441,.87,.004],[.581,.352,.023]],.032,body)
    b.wire([[-.175,.712,.031],[.063,.61,.027],[.208,.63,.029],[.435,.837,.013]],.026,body,11)
    b.rod([-.207,.836,.017],[-.247,1.016,.017],.021,chrome)
    b.oval(-.241,1.031,.01,.326,.078,.191,'4b3331',10,[.021,0,.039])
    b.rod([.442,.848,0],[.367,1.141,0],.023,chrome)
    b.wire([[.232,1.192,-.301],[.343,1.181,-.227],[.364,1.129,0],[.343,1.181,.227],[.232,1.192,.301]],.019,chrome,13)
    for(let t of [-1,1])b.rod([.328,1.184,t*.239],[.177,1.201,t*.322],.024,ink)
    b.wire([[.257,1.187,.223],[.521,1.029,.162],[.494,.821,.042]],.009,ink,9)
    b.rod([-.582,.365,.061],[-.756,.024,.162],.013,iron)
    b.box(-.614,.743,0,.442,.039,.211,iron,.017)
    b.disc(-.068,.344,.087,.111,.041,chrome,15)
    b.disc(-.068,.344,.111,.092,.021,body,15)
    b.wire([[-.119,.447,.082],[-.601,.416,.082],[-.645,.356,.082],[-.603,.287,.082],[-.052,.234,.082]],.009,ink,19)
    b.rod([-.069,.349,.143],[.033,.232,.143],.017,chrome)
    b.box(.029,.219,.161,.094,.021,.117,ink)
    if(basket){
      b.at(.634,.781,0,[.06,0,-.12],()=>{
        b.box(0,.017,0,.347,.023,.374,iron,.005)
        b.rod([0,.032,0],[-.082,-.373,0],.013,iron)
        for(let t of [-1,1]){
          b.box(0,.298,t*.224,.419,.029,.021,iron)
          b.box(.207*t,.298,0,.022,.026,.444,iron)
          b.face(0,.16,t*.208,.399,.3,repeat('514958','wire',5,4),0,0,t*.146)
          b.face(t*.195,.16,0,.408,.3,repeat('514958','wire',5,4),t*half)
          b.rod([t*.147,.029,.172],[t*.196,.282,.207],.012,iron)
        }
      })
    }
    b.ao(0,.003,0,2.349,.796,.439)
  },1.137)
}

export function vending(w:World,x:number,y:number,z:number,yaw:number,c='efede7',seed=2,mark='DRINK'){
  const b=w.kit,random=rng(seed+9801)
  const pick=['de6856','f5e8bf','67abc2','e8e5cd','90ae56','637bb0','cc5453','e8be5d','9ad5f6','cf8356']
  b.at(x,y,z,yaw,()=>{
    for(let s of [-1,1]){
      b.box(s*.68,.053,0,.212,.111,.78,iron,.018)
      b.box(s*.854,1.276,0,.029,2.11,.643,metal(c,.31))
      b.at(s*.874,1.341,0,s*half,()=>{
        b.at(0,0,0,[0,0,-half],()=>b.label(0,0,0,1.721,.481,mark,c==='efede7'?'c3324b':'fff9e3','',.142,0,0,'Impact'))
      })
    }
    b.box(0,1.282,0,1.719,2.346,.823,metal(c,.315),.036)
    b.box(0,1.253,.407,1.638,2.199,.046,metal(c,.226),.012)
    b.box(0,1.698,.441,1.538,1.312,.034,'526174')
    b.face(0,1.698,.464,1.479,1.251,lit('cae8f2',.778))
    for(let j=0;j<3;j++){
      const h=1.109+j*.405
      b.box(0,h,.506,1.48,.081,.147,metal('b4bcc4'))
      b.box(0,h+.058,.504,1.486,.043,.133,lit(j>0?'d3ebff':'ee7772',.666))
      for(let i=0;i<10;i++){
        const x=(i-4.5)*.144,q=j*10+i,c=sample(pick,random())
        if(q%5<2){
          b.cyl(x,h+.212,.508,.052,.224,metal(c,.29),9)
          b.cyl(x,h+.323,.508,.05,.019,chrome,9)
          b.cyl(x,h+.163,.508,.053,.057,ivory,9)
          b.box(x,h+.198,.558,.026,.131,.01,c)
          b.box(x-.031,h+.222,.551,.009,.115,.012,'fff2cd')
        }else bottle(b,x,h+.089,.493,c,q%3===0?'496498':'ffead7',1.03,q%2?ivory:'5d89be')
        b.oval(x,h,.574,.101,.055,.023,ink,8)
        b.oval(x,h,.584,.073,.027,.019,lit(i===5?'f78647':'8de7ff',1.517),8)
      }
    }
    b.box(0,2.316,.487,1.536,.029,.041,lit('adf0ff',2.264))
    b.label(-.339,.834,.441,.77,.193,mark,c==='efede7'?'bd324b':'f8edd9','',.271,0,0,'Impact')
    b.box(.431,.839,.456,.487,.309,.057,ink,.012)
    b.box(.356,.889,.487,.187,.116,.021,lit('53c79a',1.23))
    b.disc(.573,.884,.513,.071,.028,metal('bbac91'))
    b.box(.578,.894,.533,.016,.091,.017,ink)
    b.box(.42,.766,.489,.32,.03,.042,'dd7d4f')
    b.box(-.11,.411,.407,1.214,.338,.112,iron,.035)
    b.box(-.11,.421,.458,1.095,.227,.021,'211d31')
    b.box(-.11,.458,.48,1.026,.128,.034,metal('4e5669'))
    b.face(.644,.424,.449,.149,.231,sticker(6))
    b.ao(0,.008,.051,2.833,1.648,.837,true)
    const light=w.light.lamp(b.point(.016,1.661,.692),'b3e6ff',1.321,2.784)
    const g=glow(w,b.point(.028,1.987,.763),2.817,'bbdeff',.167)
    const housing=b.sight.active?.[0]
    let level=0
    if(housing!==undefined)w.frames.push(()=>{g.material.opacity=level*b.sight.visibility(housing)})
    w.tune(()=>{
      level=g.material.opacity=.032+.185*w.look.lights
      light.dim(.281+w.look.lights*1.556)
    })
  })
}

/** Shop flags from episode 4. Drawing them onto the local sign sheet keeps
 * the little crown and bilingual stamp legible in photo mode. */
export function rallyPoster(b:Kit){
  const cloth=b.art.make('rally',91,152,d=>{
    const r=d.fillRect.bind(d)
    const ellipse=(x:number,y:number,w:number,h:number,c:string)=>{
      d.fillStyle='#'+c;d.beginPath();d.ellipse(x,y,w,h,0,0,TAU);d.fill()
    }
    d.fillStyle='#48aee0';r(0,0,91,152)
    d.fillStyle='#85eae3'
    for(let y=0;y<152;y++)r(0,77+y*.21,91,1)
    d.fillStyle='#4cc4de';d.beginPath();d.moveTo(0,58);d.lineTo(91,88);d.lineTo(91,111);d.lineTo(0,80);d.fill()
    ellipse(39,94,7,4,'f4b246');ellipse(58,94,7,4,'f4b246')
    ellipse(45,62,23,34,'283350');ellipse(45,75,16,19,'fff8e4')
    for(let s of [-1,1]){
      ellipse(45+s*9,48,4,5,'fff7dc');ellipse(45+s*9,48,2,2,'1d1e34')
      ellipse(45+s*22,65,4,11,'303854')
    }
    ellipse(45,52,4,3,'f5bd41')
    d.fillStyle='#ffcb40';d.strokeStyle='#334463';d.lineWidth=2
    d.beginPath();d.moveTo(32,33);d.lineTo(27,15);d.lineTo(41,23);d.lineTo(46,13)
    d.lineTo(53,22);d.lineTo(65,15);d.lineTo(59,33);d.closePath();d.fill();d.stroke()
    d.fillStyle='#b52854';d.font='bold 19px Impact';d.textAlign='center'
    d.fillText('Penguin',45,119,81);d.fillText('Stamp Rally',45,139,82)
  },.227)
  return cloth
}
export function penguin(b:Kit,x:number,y:number,z:number,yaw=0){
  const cloth=rallyPoster(b)
  const uv=cloth.rect!
  const texture=yaw>half?{...cloth,rect:[uv[0]+uv[2],uv[1],-uv[2],uv[3]] as [number,number,number,number]}:cloth
  b.at(x,y,z,yaw,()=>{
    b.rod([-.042,.272,0],[.183,0,0],.016,iron)
    b.box(.481,.026,0,1.029,.032,.042,chrome)
    b.rod([.541,.024,0],[.541,-.096,0],.014,chrome)
    patch(b,7,9,(s,t)=>[.101+.802*s,-1.424+1.374*t,.035*Math.sin(s*8+.5*t)+.026*Math.cos(t*13+s)],{...texture,wind:.026})
    b.box(.53,-1.442,0,.866,.026,.027,iron)
  })
}
export function laneLamp(w:World,x:number,z:number,s:number,emit=true,h=5.586){
  const b=w.kit
  b.cyl(x,h/2,z,.071,h,paint('415267','steel'),10,.051)
  b.cyl(x,.436,z,.129,.87,iron,8,.099)
  b.cyl(x,.853,z,.124,.044,chrome)
  b.rod([x,h-.862,z],[x+s*.934,h+.021,z],.082,'436377',0,.078)
  b.rod([x,h-.689,z],[x+s*.624,h-.68,z],.029,'416378',0)
  b.box(x,h-1.147,z,.212,.515,.171,'3f535e')
  b.box(x,h-1.143,z+.099,.195,.438,.02,'dae3d0')
  for(let j=0;j<5;j++)b.box(x,h-1.267+j*.061,z+.119,.131,.012,.009,'384551')
  for(let j=0;j<3;j++){
    const cx=x+s*(.183+j*.318),cy=h-.958+.241*j
    b.box(cx,cy,z,.249,.368,.261,metal('557081'))
    b.box(cx,cy-.024,z,.214,.315,.285,lit('eafcff',-1.878))
    b.box(cx,cy-.019,z,.273,.314,.208,lit(j===1?'ffe5b8':'cff6ff',-2.568))
    b.box(cx,cy+.169,z,.289,.049,.306,iron)
  }
  if(emit){
    const lamp=w.light.lamp([x+s*.512,h-.793,z],'ffddac',5.754,6.568)
    const flare=star(w,[x+s*.514,h-.789,z+.192],'ffe8b6',2.526,.478)
    w.tune(()=>{
      lamp.dim(.158+6.409*w.look.lights)
      flare(.082+w.look.lights)
    })
  }
  penguin(b,x,h-1.531,z,.014+(s===1?0:PI))
  b.ao(x,.008,z,.71,.661,.615)
}
export function aBoard(b:Kit,x:number,y:number,z:number,yaw:number,tag:string,tag2:string,c='2e4f50',price='¥ 650'){
  b.at(x,y,z,yaw,()=>{
    const frame=paint('ad7650','wood')
    for(const s of [-1,1])for(const j of [-1,1]){
      b.rod([s*.398,.017,j*.337],[s*.398,1.254,0],.029,frame,0)
    }
    b.at(0,.721,.177,[-.262,0,0],()=>{
      b.box(0,0,0,.842,1.041,.064,frame,.011)
      b.face(0,0,.036,.766,.962,c)
      b.label(0,.294,.048,.682,.177,tag,'ffdea7','',.239,0,-.06,'Georgia')
      b.label(0,.079,.047,.71,.156,tag2,'fff4cd','',.191)
      b.box(0,-.061,.047,.618,.014,.005,'d1d5ac')
      b.label(0,-.195,.048,.689,.179,price,'fdaf97','',.327,0,.037,'Impact')
      b.label(0,-.356,.048,.671,.091,'TAKE OUT  OK','ffffff','',.221)
    })
    b.ao(0,.01,0,1.364,1.244,.53,true)
  })
}
