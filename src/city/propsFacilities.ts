import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import type {ObjectPlan} from './blueprint'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,PI,rng} from '../engine/math'
import {glow} from '../engine/effects'
import {ahead} from '../engine/packet'

const steel=metal('b3b3ad',.442),iron=metal('51515b',.258),brass=metal('b58b56',.609)
const graphite='36323e',paper='fff3da',clay='a2443d'

function chimney(b:Kit){
  const concrete=paint('a8a098','concrete'),fired=repeat('f3ded2','brick',4.8,11.6,.057)
  b.box(0,.192,0,1.591,.392,1.591,concrete,.043)
  b.cyl(0,.679,0,.813,.589,repeat('eac0aa','brick',5,1.5),21,.783)
  b.cyl(0,1.017,0,.798,.158,concrete,21,.719)
  b.cyl(0,6.451,0,.684,10.787,fired,24,.424)
  const radius=(y:number)=>.688-.0241*(y-1)
  for(const y of [1.32,2.21,3.589,5.873,8.819,10.421,11.734]){
    const r=radius(y)
    b.cyl(0,y,0,r+.031,.079,iron,24)
    for(const s of [-1,1])b.box(s*(r+.015),y,0,.098,.142,.119,brass)
  }
  b.cyl(0,11.926,0,.458,.207,iron,24,.514)
  b.cyl(0,12.085,0,.511,.143,repeat('b6a191','brick',3,1),24)
  b.cyl(0,12.198,0,.538,.116,iron,24,.557)
  b.cyl(0,12.257,0,.444,.007,'282131',24)
  b.ring(0,12.254,0,.505,.049,concrete,[half,0,0],24)
  for(const a of [0,PI])b.at(0,0,0,a,()=>{
    const ground=7.317
    b.at(0,ground,radius(ground)-.015,[-.024,0,0],()=>{
      b.box(0,0,0,.681,2.653,.109,paint('f5efdb','stucco'))
      for(const s of [-1,1])b.box(s*.323,0,.068,.019,2.603,.024,clay)
      for(let i=0;i<3;i++)b.label(0,.792-i*.771,.059,.556,.636,'松の湯'[i],clay,'',.107,0,0,'serif',44)
    })
  })
  for(const side of [-1,1]){
    b.rod([.811,.621,side*.152],[.551,12.463,side*.152],.016,iron,6)
    for(let i=0;i<8;i++){
      const y=1.137+i*1.492
      b.rod([radius(y)-.066,y,side*.146],[radius(y)+.137,y,side*.151],.021,iron,6)
    }
  }
  for(let i=0;i<38;i++){
    const y=.808+i*.309,x=.807-.022*(y-.621)
    b.rod([x,y,-.156],[x,y,.156],.017,iron,5)
    if(i>6&&i%3===0)b.wire([[x,y,-.145],[x+.159,y,-.239],[x+.303,y,0],[x+.158,y,.243],[x,y,.148]],.016,iron,11,5)
  }
  b.ao(0,.003,0,2.243,2.111,.823,true)
}

function bathStack(w:World,b:Kit,p:ObjectPlan){
  if(!ahead())chimney(b)
  const end=b.point(0,12.263,0)
  const wisps=Array.from({length:4},()=>glow(w,end,1.63,'ead8cf',.151))
  w.frames.push((_,time)=>{
    for(let i=0;i<wisps.length;i++){
      const phase=(time*.288+i/wisps.length)%1
      const mist=wisps[i],width=p.size*(1.432+phase*3.317)
      mist.position.set(end[0]+phase*phase*1.394,end[1]+phase*2.16,end[2]-.385*phase+.12*Math.sin(time+i))
      mist.scale.set(width,width*.743,1)
      mist.material.opacity=.14*Math.sin(Math.PI*phase)*(.93-w.look.lights*.486)
    }
  })
}

function shoeBoxes(b:Kit){
  const frame=paint('6b4236','wood'),boards=paint('99613f','wood'),bright=paint('ac7148','wood')
  b.box(0,.117,0,1.336,.242,.315,frame)
  b.box(0,.87,0,1.492,1.29,.326,frame)
  b.box(0,.883,-.161,1.447,1.252,.041,boards)
  for(const s of [-1,1])b.box(s*.726,.866,-.012,.047,1.312,.354,boards)
  b.box(0,1.564,-.012,1.525,.083,.352,boards,.012)
  b.box(0,.254,-.008,1.51,.076,.367,bright)
  const rand=rng(131)
  for(let j=0;j<5;j++)for(let k=0;k<5;k++){
    const index=j*5+k+1
    const x=.278*(k-2),y=1.378-.238*j
    b.box(x,y,.164,.265,.224,.027,rand()>.472?boards:bright)
    b.box(x-.087,y,.182,.054,.079,.012,brass)
    b.box(x-.087,y,.189,.009,.038,.006,graphite)
    if([2,4,7,14,16,21,23].includes(index)){
      b.label(x+.027,y,.18,.106,.082,String(index).padStart(2,'0'),'ddc5a6')
    }else{
      b.box(x+.03,y,.181,.112,.136,.012,'e2b971')
      b.label(x+.031,y+.008,.19,.099,.104,String(index).padStart(2,'0'),index%4?'433535':'b13b3b')
      b.box(x+.029,y-.038,.19,.043,.014,.008,brass)
    }
    for(const dy of [-.082,.082])b.box(x+.121,y+dy,.179,.018,.023,.013,iron)
  }
  b.box(0,1.696,-.014,.76,.212,.062,frame)
  b.label(0,1.694,.019,.647,.152,'下 足 箱',paper)
  b.ao(0,.002,0,1.959,.724,.685,true)
}

function receiver(b:Kit){
  const green=metal('57ae70',.398),deep=metal('2b6957',.276)
  b.box(0,.183,0,.351,.366,.231,green,.021)
  b.box(0,.397,-.037,.341,.131,.154,green,.011)
  b.box(.023,.391,.049,.161,.039,.024,graphite)
  b.box(.017,.318,.119,.179,.043,.016,lit('bfcd7f',.481))
  b.box(-.131,.177,.139,.054,.29,.061,deep,.014,[0,0,.026])
  for(const s of [-1,1]){
    b.disc(-.13,.185+s*.123,.179,.046,.089,deep,11)
    b.disc(-.129,.185+s*.123,.225,.038,.012,graphite,12)
  }
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    const x=-.039+i*.051,y=.249-j*.044
    b.box(x,y,.126,.039,.03,.021,j===3&&i===2?'df7c4a':paper)
    b.box(x,y,.138,.011,.014,.004,graphite)
  }
  b.box(.121,.208,.121,.044,.069,.028,'d54738',.006)
  b.box(.104,.061,.118,.101,.064,.026,deep,.006)
  b.box(.104,.063,.132,.077,.014,.009,graphite)
  b.wire([[-.119,.067,.191],[-.149,.004,.216],[-.229,-.114,.212],[-.231,-.162,.134],[-.228,-.077,.066],[-.162,.037,.034]],.011,graphite,18,5)
  b.label(.022,.446,.046,.191,.023,'テレホンカード',paper)
}

function kiosk(b:Kit){
  const ink=metal('52616a',.397)
  const pane={c:'a8bdce',tile:'glass',glow:.219,blend:true,noShadow:true}
  b.box(0,.067,0,.828,.141,.751,paint('a59f96','concrete'),.019)
  b.box(0,.148,0,.839,.064,.751,ink)
  b.box(0,.186,0,.723,.027,.611,repeat('7e827f','paver',2,2))
  b.box(0,2.187,0,.874,.108,.764,steel,.019)
  b.box(0,2.259,0,.887,.067,.788,ink,.018)
  b.box(0,2.303,0,.853,.041,.756,steel,.017)
  b.box(0,2.126,0,.461,.024,.267,lit('ddfbff',-2.713))
  for(const s of [-1,1]){
    for(const j of [-1,1])b.box(s*.384,1.159,j*.339,.051,2.015,.053,ink)
    b.box(s*.384,.304,0,.038,.267,.671,steel)
    b.box(s*.384,1.168,0,.04,.044,.665,ink)
    b.face(s*.384,1.274,0,.653,1.729,pane,s*half)
    b.at(s*.384,1.557,-.119,s*half,()=>{
      b.box(0,0,0,.224,.258,.017,paper)
      b.label(0,.049,.012,.195,.095,'公衆','2e5641')
      b.label(0,-.052,.012,.195,.095,'電話','2e5641')
    })
  }
  b.face(0,1.19,-.339,.746,1.915,pane)
  b.box(0,.573,-.341,.763,.779,.029,steel)
  b.box(0,1.026,-.16,.72,.047,.341,ink,.012)
  b.box(0,.998,-.023,.717,.11,.019,steel)
  b.at(-.096,1.056,-.139,0,()=>receiver(b))
  for(let i=0;i<3;i++)b.box(.209+i*.037,1.189,-.187,.031,.269,.197,i===1?'f7db81':'fff2cc',0,[0,0,.026*i])
  b.box(.251,1.114,-.077,.153,.075,.019,ink)
  for(const s of [-1,1])b.at(s*.181,1.157,.331,0,()=>{
    b.face(0,.019,0,.341,1.88,pane)
    for(const j of [-1,1])b.box(j*.166,0,.002,.034,1.96,.027,steel)
    b.box(0,-.842,0,.329,.269,.024,ink)
    b.box(0,.019,.011,.35,.047,.032,steel)
    b.box(0,.744,.018,.341,.127,.032,metal('487967',.34))
  })
  b.label(0,1.901,.371,.557,.091,'T E L E P H O N E',paper,'',.264)
  b.rod([.119,1.223,.363],[.119,1.511,.363],.021,ink,9)
  b.box(.121,1.375,.352,.036,.261,.027,steel)
  b.box(-.182,1.413,.347,.129,.116,.019,'3a7558')
  b.label(-.18,1.417,.361,.117,.071,'押す',paper)
  b.ao(0,.002,0,1.397,1.233,.727,true)
}

export function facility(w:World,b:Kit,p:ObjectPlan){
  switch(p.style){
    case 'stack':bathStack(w,b,p);break
    case 'lockers':if(!ahead())shoeBoxes(b);break
    case 'phone':{
      if(!ahead())kiosk(b)
      const lamp=w.light.lamps.length<15?w.light.lamp(b.point(0,2.011,0),'d8fbff',1.582,2.536):undefined
      w.tune(()=>lamp?.dim(.13+w.look.lights*1.633))
      break
    }
  }
}
