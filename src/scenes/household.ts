import type { Kit } from '../engine/geometry'
import { paint,metal,lit,repeat,type Paint } from '../engine/art'
import { half,TAU,PI,rng,sample } from '../engine/math'
import { drawer,tea,sash } from './homeProps'
import { bouquet,pot } from './green'
import { books } from './dressing'
import { bottle } from './venueProps'

const oak=paint('b5794c','wood',.235),honey=paint('e6a35c','wood',.19),walnut=paint('704638','wood',.134)
const black='242132',cream='fff3d4',china=metal('e5e3d5',.25)
export function table(b:Kit,w:number,h:number,d:number,c:Paint=honey){
  b.box(0,h-.053,0,w,.105,d,c,.025)
  for(let s of [-1,1]){
    b.box(0,h-.158,s*(d/2-.128),w-.183,.138,.049,c)
    b.box(s*(w/2-.104),h-.153,0,.052,.131,d-.219,c)
    for(let q of [-1,1]){
      const x=s*(w/2-.121),z=q*(d/2-.121)
      b.cyl(x,h*.5-.036,z,.063,h-.071,c,4,.083,[0,PI*.25,0])
      b.ao(x,.002,z,.328,.306,.59)
    }
  }
  b.ao(0,.002,0,w*1.398,d*1.521,.386,true)
}
export function diningChair(b:Kit,x:number,z:number,yaw:number,c:Paint=oak){
  b.at(x,0,z,yaw,()=>{
    b.box(0,.516,0,.694,.092,.664,c,.023)
    b.box(0,.598,.034,.639,.106,.592,paint('536748','cloth'),.046)
    for(let s of [-1,1]){
      b.rod([s*.273,.036,.264],[s*.269,.481,.245],.031,c,0)
      b.rod([s*.284,.016,-.285],[s*.305,1.426,-.404],.041,c,0)
      b.box(0,.429,s*.259,.579,.123,.056,c)
      b.box(s*.257,.432,0,.061,.103,.504,c)
    }
    for(let i=-2;i<=2;i++)b.rod([i*.091,.536,-.311],[i*.112,1.319,-.393],.019,c,0,.027)
    b.box(0,1.387,-.391,.696,.118,.098,c,.015,[-.121,0,0])
    b.ao(0,.003,0,1.066,1.172,.53,true)
  })
}
export function sofa(b:Kit,x:number,z:number,yaw:number,c='454046'){
  b.at(x,0,z,yaw,()=>{
    const upholstery=paint(c,'cloth',.192)
    for(let side of [-1,1])for(let end of [-1,1])b.cyl(1.436*side,.129,.48*end,.067,.214,walnut,8)
    b.box(0,.353,0,3.262,.407,1.295,'2d2830',.073)
    b.box(0,.609,-.527,3.217,.969,.273,upholstery,.076,[-.18,0,0])
    for(let s of [-1,1]){
      b.box(1.546*s,.489,.068,.295,.727,1.323,upholstery,.113)
      b.box(.691*s,.594,.135,1.362,.233,1.011,upholstery,.096,[-.055,0,0])
      b.box(.694*s,.855,-.412,1.375,.534,.338,upholstery,.127,[-.195,0,0])
      b.wire([[1.572*s,.792,.652],[1.573*s,.847,.527],[1.573*s,.847,-.459],[1.573*s,.801,-.57]],.011,'675b61')
      b.wire([[1.324*s,1.038,-.461],[1.21*s,1.114,-.465],[.23*s,1.114,-.465],[.081*s,1.039,-.461]],.009,'706265')
      b.wire([[1.372*s,.601,.558],[1.24*s,.597,.633],[.14*s,.592,.634],[.036*s,.589,.568]],.009,'746568')
    }
    b.ao(0,.059,0,4.956,2.395,.821,true)
  })
}
export function rug(b:Kit){
  const r=rng(270)
  const d=b.art.make('flower carpet',448,361,g=>{
    g.fillStyle='#b8846e';g.beginPath();g.roundRect(0,0,448,361,19);g.fill()
    g.fillStyle='#edddcf';g.beginPath();g.roundRect(3,3,442,355,17);g.fill()
    for(let j=0;j<6;j++)for(let i=0;i<8;i++){
      if(i>0&&i<7&&j>0&&j<5)continue
      const x=24+57*i,y=23+63*j
      g.fillStyle='#ebbfb8'
      for(let k=0;k<5;k++){
        let a=k*TAU/5
        g.beginPath();g.ellipse(x+8*Math.sin(a),y+8*Math.cos(a),4,6,-a,0,TAU);g.fill()
      }
      g.fillStyle='#f8e8d3';g.fillRect(x-2,y-2,4,4)
    }
    for(let i=0;i<9120;i++){
      g.fillStyle=r()>.5?'#dfcdbe':'#f9eadb'
      g.fillRect(r()*446+1|0,r()*356+2|0,2,1)
    }
  })
  b.flat(-.071,.025,1.303,6.579,4.364,d)
}
export function pizza(b:Kit,x:number,y:number,z:number,r=.339){
  b.cyl(x,y+.023,z,r*1.157,.039,'c8b399',24)
  b.cyl(x,y+.052,z,r,.057,'d37c43',24)
  b.cyl(x,y+.086,z,r*.914,.025,'f6b149',24)
  b.ring(x,y+.075,z,r*.966,r*.065,'ffc16e',[half,0,0])
  for(let i=0;i<19;i++){
    let d=r*.159*Math.sqrt(i+1),a=2.411*i
    b.cyl(x+d*Math.sin(a),y+.113,z+d*Math.cos(a),r*(i%2?.104:.147),.022,i%2?'659648':'c63d3a',8)
    b.cyl(x+d*Math.sin(a+.403),y+.114,z+d*Math.cos(a+.403),r*.06,.013,'f6e5ac',6)
  }
  for(let i=0;i<4;i++){
    const a=PI*i*.25,dx=r*Math.sin(a),dz=r*Math.cos(a)
    b.rod([x+dx,y+.117,z+dz],[x-dx,y+.117,z-dz],.006,'974234',4)
  }
}
export function coffeeTable(b:Kit){
  b.at(.238,.023,1.167,-half,()=>{
    b.box(0,.596,0,2.172,.067,1.241,paint('865c46','wood',.31),.019)
    for(let s of [-1,1])for(let t of [-1,1]){
      b.box(s*1.024,.289,t*.559,.049,.573,.066,metal('ccc6bd'))
      b.ao(s*1.024,.011,t*.559,.39,.41,.557)
    }
    b.ao(0,.008,0,2.937,1.796,.54,true)
    pizza(b,.296,.635,.064,.389)
    pizza(b,-.419,.635,-.152,.276)
    for(let [x,z] of [[-.883,.448],[-.893,-.171],[.157,-.466],[.881,.428]])tea(b,x,.633,z)
    for(let [x,z] of [[-.396,.383],[.733,-.295]]){
      b.cyl(x,.643,z,.191,.031,china,16,.216)
      for(let i=0;i<2;i++)b.box(x+i*.025,.667,z,.013,.013,.351,'7f5552',0,[0,-.38,0])
    }
    bottle(b,-.861,.631,-.462,'7baa3f','dbe850',2)
    bottle(b,-.645,.631,-.464,'4a262d','ec3638',1.873)
  })
}

export function displayHutch(b:Kit,x:number,z:number,w=1.413){
  b.at(x,0,z,0,()=>{
    b.base(0,0,0,w,2.446,.61,walnut,.027)
    b.face(0,1.494,.313,w-.117,1.728,'392d3c')
    for(let i=0;i<4;i++){
      let h=.657+i*.428
      b.box(0,h,.362,w-.081,.048,.391,oak)
      for(let s of [-1,1]){
        const c=[china,'717c6d','dfac84','82929e'][(i*2+(s>0?0:1))%4]
        const x=s*w*.261
        b.lathe(x,h+.022,.327,[[.073,0],[.109,.014],[.132,.065],[.167,.16],[.154,.164],[.14,.112],[.09,.043],[0,.025]],c)
        b.ring(x,h+.169,.327,.157,.008,cream,[half,0,0],16)
      }
    }
    for(let s of [-1,0,1])b.box(s*(w/2-.054),1.469,.526,.073,1.831,.057,walnut)
    b.box(0,2.431,.074,w+.156,.117,.789,walnut,.024)
    drawer(b,0,.021,.316,w-.076,.513,.465,2,'83543c')
    b.ao(0,.002,.129,w*1.512,1.339,.732,true)
  })
}
export function cookbookShelf(b:Kit){
  const iron=metal('596957',.3)
  for(let s of [-1,1]){
    b.cyl(.54*s,.953,.23,.024,1.874,iron)
    b.cyl(.54*s,1.093,-.198,.023,2.17,iron)
    b.ring(.21*s,1.926,-.198,.187,.024,iron)
    b.wire([[.54*s,2.166,-.198],[.432*s,2.343,-.198],[.178*s,2.392,-.198],[0,2.223,-.198]],.022,iron)
  }
  for(let i=0;i<4;i++){
    let y=.188+i*.42
    b.box(0,y,0,1.111,.044,.51,paint('b3a88e','wood'))
    if(i<3)books(b,-.002,y+.021,.067,1.043,75543+i,1.097)
  }
  for(const s of [-1,1]){
    bottle(b,s*.363,1.472,.127,'765765','f4dfbe',1.58)
    b.cyl(s*.111,1.619,.111,.093,.286,s>0?'dbb578':'bc836e')
    b.cyl(s*.111,1.771,.111,.083,.041,'554e51')
  }
  b.ao(0,.001,0,1.689,.966,.656,true)
}
function microwave(b:Kit,x:number,y:number,z:number,c:string){
  b.base(x,y,z,1.066,.561,.621,c,.036)
  b.box(x-.045,y+.285,z+.31,.827,.426,.031,black,.013)
  b.face(x-.054,y+.257,z+.327,.754,.287,paint('433a49','speaker',.431))
  b.box(x-.033,y+.44,z+.367,.727,.039,.065,'8f8d92',.011)
  b.disc(x+.433,y+.137,z+.331,.067,.055,metal('b2ada7'))
  b.box(x+.435,y+.371,z+.331,.123,.119,.024,lit('b7e79d',.239))
}
export function kitchen(b:Kit){
  const sage=paint('b1ab85','wood',.18)
  for(const [x,y,width,h] of [
    [1.428,2.136,3.286,4.764],[5.595,2.136,1.048,4.764],
    [4.071,.849,2,2.19],[4.071,3.873,2,1.29]
  ])b.box(x,y,-5.818,width,h,.245,repeat('f6e8db','tile',width*.48,h*.52))
  b.box(2.94,1.219,-5.091,5.827,.831,1.012,sage,.023)
  b.box(2.96,1.654,-5.091,5.817,.095,1.114,china,.013)
  for(let i=0;i<3;i++){
    const x=.505+i*.94
    b.box(x,3.034,-5.183,.922,1.076,.912,sage,.017)
    b.box(x,3.041,-4.704,.787,.917,.048,'878166',.007)
    b.box(x,3.041,-4.674,.738,.862,.047,sage,.017)
    b.disc(x+.284,2.746,-4.607,.044,.059,'777056')
  }
  microwave(b,.765,1.736,-4.916,'5b596a')
  microwave(b,2.57,1.703,-4.927,'464451')
  b.cyl(1.69,1.939,-4.834,.218,.477,metal('d5ccc3'))
  b.cyl(1.69,2.18,-4.834,.218,.059,'3e3840')
  b.ring(1.934,1.954,-4.834,.128,.027,black)
  sash(b,4.071,2.588,-5.719,2.024,1.319,.475,oak)
  b.box(4.073,2.588,-5.552,.056,1.235,.091,cream)
  b.box(4.071,1.974,-5.511,2.087,.076,.371,oak,.01)
  for(let i=0;i<8;i++)b.cyl(3.31+.106*i,1.893,-4.929,.048,.34,i%2?'ddd3c3':'9f9286')
  b.wire([[4.449,1.698,-5.105],[4.449,2.211,-5.117],[4.448,2.32,-4.925],[4.449,2.151,-4.687]],.031,metal('bebcbf'),14)
  // Cutaway wall and service sill.
  b.box(2.81,.719,-3.814,5.061,1.442,.243,'f5eee1')
  b.box(2.819,.087,-3.641,5.074,.174,.127,walnut)
  b.box(2.832,1.472,-3.816,5.17,.091,.833,oak,.019)
  for(const x of [.31,5.222])b.box(x,2.09,-3.833,.163,4.382,.503,walnut)
  b.box(2.768,3.721,-3.816,4.771,1.17,.28,'faedda')
  b.box(2.768,3.18,-3.818,4.876,.149,.395,walnut)
  bouquet(b,.755,1.527,-3.609,.841,'f1ede2')
  const r=rng(774)
  for(let i=0;i<8;i++){
    const c=sample(['f6e3cb','bbcabe','d2d6ca','faf1da'],r())
    const x=2.327+.269*i,z=-3.694-.178*(i%2)
    b.lathe(x,1.524,z,[[.085,0],[.11,.04],[.116,.152],[.095,.211],[.078,.241]],c,10)
    b.cyl(x,1.782,z,.086,.042,i%3?'b29b7a':'ebe2d0')
    b.cyl(x,1.813,z,.031,.036,'a58b6d')
  }
  pot(b,4.766,1.524,-3.606,1.147,'a58d65')
}
export function television(b:Kit){
  b.box(0,.296,0,3.106,.461,.707,walnut,.023)
  b.box(0,.268,.324,2.077,.302,.106,'231f2c')
  for(let i=0;i<2;i++){
    b.box(-.441,.199+.138*i,.312,.952,.127,.216,'4f4355')
    b.disc(-.159,.196+.138*i,.422,.026,.021,'aaa8ae')
  }
  b.box(.585,.241,.31,.691,.149,.197,'c5c0c4')
  b.box(0,.554,0,3.192,.077,.726,oak,.009)
  b.box(0,.621,.017,1.138,.046,.443,black,.018)
  b.box(0,.704,-.022,.486,.168,.089,'50474e')
  b.box(0,1.549,.032,2.819,1.648,.123,black,.029)
  b.face(0,1.564,.099,2.705,1.509,metal('211f30',.396))
  b.box(.847,.771,.102,.055,.026,.016,lit('ff6437',.81))
  b.label(0,.762,.105,.31,.047,'SOUND','bec0ca','',.1)
  for(let s of [-1,1]){
    const x=1.811*s
    b.base(x,.008,0,.436,1.984,.428,oak,.021)
    b.face(x,1.018,.221,.383,1.883,paint('2e2932','speaker'))
    for(let y of [.709,1.381,1.734]){
      const q=y>1.7?.106:.163
      b.disc(x,y,.235,q,.041,black)
      b.disc(x,y,.259,q*.738,.02,'504554')
      b.disc(x,y,.267,q*.378,.018,metal('ada8aa'))
      b.ring(x,y,.26,q*.931,.009,metal('aaa6af'))
    }
  }
  b.ao(0,.01,0,5.4,1.541,.749,true)
}


/** The interview on the family TV. A small broadcast drawing on a 160 × 90
 * grid: green studio cyclorama, navy jacket, handheld microphone and chyron. */
export function musicProgramme(b:Kit){
  return b.art.make('Goto TV · the interview',160,90,d=>{
    const mark=(x:number,y:number,w:number,h:number,c:string)=>{
      d.fillStyle='#'+c
      d.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
    }
    const oval=(x:number,y:number,w:number,h:number,c:string)=>{
      for(let i=-h;i<=h;i++){
        const dx=Math.round(w*Math.sqrt(1-i*i/(h*h)))
        mark(x-dx,y+i,dx*2+1,1,c)
      }
    }
    for(let i=0;i<90;i++){
      mark(0,i,160,1,['fff5c5','e4f1a6','c7eca4','94d995','74c89d','4da99b'][Math.floor(i/15)])
      mark(132+i*-.373,i,11,1,'6199ac')
      mark(144+i*-.373,i,3,1,'fff6cd')
      mark(i*.3,i,7,1,'d2eff1')
    }
    oval(28,41,23,29,'393046');mark(6,38,41,28,'393046')
    oval(30,39,15,19,'ffdcc1')
    oval(18,26,15,13,'453652');oval(37,24,10,9,'453652')
    mark(29,40,3,5,'473441');mark(39,40,3,5,'473441')
    oval(78,22,29,32,'392f41');mark(48,18,59,25,'392f41')
    for(let j=0;j<6;j++)mark(56+j*9,19,5,23+j%3,'5b4050')
    oval(79,65,47,21,'3c407f')
    oval(79,61,34,21,'504e98')
    mark(67,33,21,21,'ffd8b7')
    oval(78,25,21,21,'ffe4c8')
    oval(76,8,24,10,'4c3548');oval(98,14,7,16,'483347')
    for(let j=0;j<5;j++)mark(56+j*6,4,2+j%2,10+j%3,'654856')
    for(const x of [66,83]){
      mark(x,24,9,2,'553e52');mark(x+1,25,7,7,'fffaf1')
      mark(x+3,25,5,7,'56485d');mark(x+4,26,1,2,'fff7e8')
    }
    mark(74,37,7,2,'b55a62');mark(75,39,4,1,'ff9a88')
    for(let i=0;i<29;i++){
      mark(65+i*.361,49+i,26-i*.743,1,'fff7e7')
      mark(52+i*.426,45+i,5,1,'35366b')
      mark(98-i*.448,45+i,5,1,'34376c')
      mark(80+.179*i,46+i,9,1,'2b283c')
    }
    oval(85,49,7,9,'252634')
    mark(79,50,13,1,'beb7b3');mark(79,53,12,1,'8d8d90')
    oval(89,64,7,8,'f9cfb5')
    for(let j=0;j<3;j++)mark(82,61+3*j,9,1,'d69f93')
    mark(5,5,37,10,'356491');mark(126,6,29,10,'cf4760')
    mark(5,70,150,15,'252847');mark(5,68,99,3,'f19560');mark(5,70,4,15,'ee6873')
    d.fillStyle='#fffcdb';d.font='bold 8px sans-serif'
    d.fillText('MUSIC',9,13);d.fillText('LIVE',131,14)
    d.font='bold 12px sans-serif';d.fillText('IN STROMS',13,82)
    for(let j=0;j<13;j++)mark(99+j*4,81,2,-(j*7%9+2),j%3?'60d8ca':'ffbf6f')
  },.718)
}
