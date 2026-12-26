import {Kit} from '../engine/geometry'
import {half,PI,TAU,type V3} from '../engine/math'
import {metal,paint,repeat,lit,sticker,type Paint} from '../engine/art'

const silver=metal('a4a3b0',.86),nickel=metal('dedbd6',.88),dark=metal('29263a',.39),black='161422'
const warm=metal('e7af65',.82)
export function tripod(b:Kit,x:number,y:number,z:number,h:number,width=.33,p:Paint=silver){
  const legTop=Math.min(.28,h*.44),legLow=Math.min(.13,h*.22)
  b.cyl(x,y+h/2+.07,z,.018,h-.14,p)
  for(let i=0;i<3;i++){
    const a=2.16+i*TAU/3
    const x1=x+Math.cos(a)*width,z1=z+Math.sin(a)*width
    b.rod([x1,y+.025,z1],[x,y+legTop,z],.014,p)
    b.rod([x1,y+.03,z1],[x,y+legLow,z],.009,p)
    b.cyl(x1,y+.025,z1,.027,.047,black,8)
  }
  for(let t of [legLow+.015,legTop,h*.65])b.cyl(x,y+t,z,.032,.06,dark,8)
  b.ao(x,y,z,width*2.7,width*2.4,.38)
}
export function microphone(b:Kit,x:number,y:number,z:number,sign=1,h=.96){
  b.at(x,y,z,sign*.15,()=>{
    tripod(b,0,0,0,h-.22,.25,dark)
    b.rod([0,h-.42,0],[0,h-.16,0],.011,silver)
    b.disc(0,h-.16,0,.045,.058,dark)
    b.disc(0,h-.16,.035,.018,.015,nickel)
    b.rod([-.15*sign,h-.20,.11],[.43*sign,h,-.24],.013,dark)
    b.rod([-.17*sign,h-.202,.11],[-.07*sign,h-.168,.057],.027,black)
    b.rod([.34*sign,h,-.172],[.51*sign,h+.029,-.295],.027,dark,10,.034)
    b.rod([.46*sign,h+.022,-.254],[.495*sign,h+.026,-.280],.035,silver)
    b.oval(.52*sign,h+.032,-.304,.088,.080,.086,metal('847f91'),12)
    b.wire([[.35*sign,h,-.18],[.21*sign,h-.19,-.12],[.012,h-.17,.01],[-.038,h*.52,.025],[.016,.18,.045],[-.04,.018,.13],[-.40*sign,.016,.26],[-.62*sign,.014,.10]],.008,black,24)
    b.cyl(0,Math.min(.62,h*.58),0,.018,.032,'f4cf76')
  })
}
function tom(b:Kit,x:number,y:number,z:number,r:number,h:number,rot:V3=[0,0,0]){
  b.at(x,y,z,rot,()=>{
    b.cyl(0,0,0,r,h,metal('b21f3b',.77),28)
    for(const side of [-1,1]){
      b.cyl(0,side*h*.5,0,r+.016,.034,silver,28)
      b.cyl(0,side*(h*.5+.018),0,r-.012,.008,'dfddd2',28)
      b.cyl(0,side*(h*.5-.032),0,r+.005,.018,dark,28)
    }
    for(let i=0;i<8;i++)b.at(0,0,0,i*PI/4,()=>{
      b.box(0,0,r+.012,.032,h*.68,.027,silver,.006)
      b.cyl(0,0,r+.027,.009,h+.044,nickel,6)
    })
    b.box(.05,0,r+.009,.086,.055,.02,dark)
    b.box(.05,.012,r+.021,.058,.013,.002,warm)
  })
}
export function kitDrums(b:Kit,x:number,y:number,z:number,scale=.80){
  b.at(x,y,z,0,()=>{
    b.ao(0,0,0,3.4,2.25,.87)
    b.cyl(0,.31,-.6,.03,.61,silver)
    b.cyl(0,.61,-.6,.245,.095,dark,20)
    for(const i of [-1,1]){
      b.rod([.27*i,.46,.13],[.58*i,.033,.45],.026,silver)
      b.rod([.48*i,.12,.38],[.58*i,.027,.45],.03,dark)
    }
    const radius=.465
    b.disc(0,.49,.23,radius,.73,metal('a61534',.72),32)
    b.disc(0,.49,.615,radius-.01,.022,'201e30',32)
    for(let i of [-.14,.62]) {
      b.ring(0,.49,i,radius,.025,silver)
      b.ring(0,.49,i+.025,radius-.036,.011,dark)
    }
    for(let j=0;j<12;j++){
      const a=j*TAU/12
      const x=.48*Math.sin(a),h=.49+.48*Math.cos(a)
      b.rod([x,h,-.15],[x,h,.64],.012,silver)
      b.disc(x,h,.65,.02,.037,nickel,8)
    }
    b.disc(.197,.34,.634,.084,.018,black)
    b.ring(.197,.34,.649,.085,.006,'938ba1')
    b.label(0,.666,.638,.49,.16,'TAMA','fff5dd','',.16,0,.036,'Impact')
    b.cyl(0,1.02,.019,.027,.36,silver)
    for(const i of [-1,1]){
      b.rod([0,1.123,.019],[i*.265,1.09,.14],.024,silver)
      tom(b,i*.257,1.036,.183,.222+.015*i,.225,[-.22,.13*i,.08*i])
    }
    tripod(b,-.66,0,-.12,.74,.22)
    tom(b,-.66,.782,-.12,.253,.168,[0,.18,.15])
    tom(b,.73,.62,-.023,.305,.4)
    for(let j=0;j<3;j++){
      let t=TAU*j/3,dx=Math.sin(t),dz=Math.cos(t)
      b.rod([.73+.338*dx,.716,.338*dz],[.73+.397*dx,.037,.397*dz],.016,silver)
    }
    for(const [xx,zz,h,r,tilt] of [[-1.04,.28,1.4,.38,-.12],[1.08,.32,1.47,.395,.19],[1.18,-.44,1.12,.36,.2],[-.99,-.42,1.057,.255,-.07]]){
      tripod(b,xx,.002,zz,h,.32)
      b.at(xx,h,zz,[.04,0,tilt],()=>{
        const profile:[number,number][]=[[.012,.064],[r*.15,.062],[r*.3,.028],[r*.67,.006],[r,-.016],[r,-.026],[r*.21,.015],[.012,.047]]
        b.lathe(0,0,0,profile,warm,32)
        for(const f of [.67,.9,1])b.ring(0,.024-.045*f,0,r*f,.005,metal(f===1?'ffe78e':'ad7542',.72),[half,0,0],32)
        if(h<1.1)b.lathe(0,-.056,0,profile,metal('b48149'),28)
        b.cyl(0,.09,0,.023,.074,black)
        b.cyl(0,.118,0,.036,.017,nickel)
      })
    }
    b.wire([[-1.45,.019,.19],[-1.51,.019,.94],[-.91,.018,1.08],[-.13,.016,.98],[.59,.019,1.14],[1.25,.02,.91],[1.2,.01,.42]],.012,black,32)
  },scale)
}
export function cabinet(b:Kit,x:number,y:number,z:number,w=1.1,h=1.07,logo=true){
  const d=w*.51
  b.ao(x,y,z,w*1.67,d*1.85,.82,true)
  b.at(x,y,z,0,()=>{
    b.base(0,0,0,w,h,d,paint('252537','cloth'),.04)
    b.face(0,h*.5,d/2+.001,w-.079,h-.08,repeat('353146','speaker',w*7,h*7,.12))
    for(const i of [-1,1]){
      b.box(i*(w/2-.044),h*.5,d*.5+.01,.016,h-.07,.014,metal('a78e6e'))
      b.box(0,h*.5+i*(h/2-.045),d*.5+.01,w-.073,.012,.014,metal('a78e6e'))
      b.box(i*w*.497,h*.62,0,.015,h*.28,d*.42,black)
      b.box(i*w*.508,h*.62,0,.015,.025,d*.33,silver)
      for(const j of [-1,1])for(const k of [-1,1])
        b.box(i*(w/2-.052),h*.5+k*(h*.5-.04),j*(d*.5-.04),.106,.085,.09,dark,.012)
    }
    if(logo)b.label(0,h*.692,d*.5+.028,w*.53,.14,'Marshall','fff5d9','',.28,0,.066,'Georgia')
    else{
      b.disc(0,h*.65,d*.5+.009,w*.244,.017,paint('161529','speaker'),28)
      b.ring(0,h*.65,d*.5+.026,w*.244,.017,dark)
      b.disc(0,h*.65,d*.5+.017,.102,.023,black)
      b.box(0,.147,d*.5+.027,.143,.052,.019,'8f8490')
    }
  })
}
export function headAmp(b:Kit,x:number,y:number,z:number,wide=1.04){
  b.at(x,y,z,0,()=>{
    b.base(0,.026,0,wide,.38,.48,paint('211e30','cloth'),.027)
    b.face(0,.216,.244,wide-.065,.292,repeat('373048','speaker',6,2))
    b.box(0,.119,.253,wide-.09,.107,.035,metal('d39653'))
    b.label(0,.3,.262,.41,.126,'Marshall','fff9ed','',.38,0,.085,'Georgia')
    b.box(-wide*.38,.119,.274,.041,.061,.014,lit('ff3f2e',3.1))
    for(let i=0;i<11;i++)b.disc(-wide*.25+i*wide*.061,.118,.284,.021,.036,i<9?'3b2d39':'d4bc91',8)
    b.box(0,.431,0,.318,.051,.082,black,.014)
  })
}
export function monitor(b:Kit,x:number,y:number,z:number,rot=0,scale=.82){
  b.at(x,y,z,rot,()=>{
    b.ao(0,0,.03,1.54,.97,.86,true)
    // The sloped grille faces the performers.
    b.shape(0,.033,0,[[-.36,0],[-.32,.15],[.03,.51],[.28,.48],[.33,.38],[.33,0]],1.074,dark,.018,[0,-half,0])
    b.face(0,.36,-.155,1,.465,repeat('4d485b','speaker',7,4,.28),PI,0,-.77)
    b.face(0,.249,.349,.983,.297,repeat('2b2a39','cloth',1,1,.15))
    b.box(0,.302,.357,.336,.137,.021,black,.006)
    b.box(0,.292,.367,.22,.047,.022,'443e4b',.008)
    for(const i of [-1,1]){
      b.box(.412*i,.016,.1,.143,.035,.327,black)
      b.box(.512*i,.243,.352,.032,.331,.026,metal('423949'))
      b.disc(.424*i,.149,.359,.02,.01,silver,8)
    }
    b.box(.293,.148,.359,.089,.033,.01,'c8bbac')
  },scale)
}
export function pedalboard(b:Kit,x:number,y:number,z:number,rot=0,scale=.80){
  b.at(x,y,z,rot,()=>{
    b.ao(0,0,0,1.13,.62,.84,true)
    b.box(0,.039,0,.76,.072,.337,black,.017)
    for(const s of [-1,1])b.box(0,.08,s*.156,.76,.033,.018,silver)
    const cs=['e1743f','3c8876','bb4252','6389d1','dfb643']
    for(let i=0;i<5;i++){
      let dx=(i-2)*.14
      b.box(dx,.112,0,.12,.085,.248,metal(cs[i]),.01)
      b.box(dx,.158,-.031,.092,.018,.1,'262637')
      for(const j of [-1,1])b.cyl(dx+j*.029,.17,.077,.015,.038,silver,8)
      b.cyl(dx,.163,-.104,.017,.016,lit(i%2?'ff374d':'61ffd8',2.9),8)
    }
    b.wire([[-.37,.061,0],[-.59,.015,.05],[-.75,.011,-.27],[-.64,.015,-.48],[-.34,.02,-.39]],.012,black)
  },scale)
}

// Solid-body guitars in metre scale. Pickups, binding, bridge and machine heads
// stay solid on both sides of the angled display racks.
export function guitar(b:Kit,x:number,y:number,z:number,c='242030',kind=0,tilt=-.12,s=1.02){
  const lp=kind===0,bass=kind===2
  const ferrule=lp?warm:silver
  b.at(x,y,z,[-.116,0,tilt],()=>{
    const points:[number,number][]=lp?
    [[0,0],[-.072,.008],[-.128,.044],[-.156,.107],[-.148,.166],[-.103,.226],[-.13,.292],[-.115,.356],[-.074,.399],[.017,.411],[.041,.379],[.082,.345],[.119,.356],[.145,.389],[.143,.31],[.108,.266],[.117,.214],[.156,.154],[.154,.08],[.113,.027],[.064,.007]]:
    [[-.018,.003],[-.104,.011],[-.151,.061],[-.151,.121],[-.097,.202],[-.12,.29],[-.127,.388],[-.097,.466],[-.071,.486],[-.067,.43],[-.037,.382],[.021,.376],[.083,.331],[.122,.369],[.14,.394],[.15,.352],[.131,.297],[.096,.251],[.124,.183],[.162,.111],[.137,.04],[.093,.018]]
    b.shape(0,0,0,points,.072,metal(c,.72),.009)
    if(lp)b.line(points.concat([points[0]]).map(([x,y])=>[x,y,.045]),.005,warm,5)
    if(!lp)b.shape(0,0,.044,[[-.106,.322],[-.089,.4],[-.042,.346],[.021,.344],[.053,.272],[.11,.248],[.089,.21],[.121,.157],[.072,.1],[.023,.155],[-.036,.219]],.006,bass?'f7f0db':'d7e8ef')
    const length=bass?.75:.543
    b.box(0,.285+length/2,0,.067,length,.063,metal('674233'),.005)
    b.box(0,.289+length/2,.039,.061,length,.018,paint('442b2b','wood'))
    for(let i=0;i<17;i++){
      const h=.374+length*(.812-.054*i+.00032*i*i)
      b.box(0,h,.05,.064,.0027,.004,nickel)
      if(i%2===0)b.disc(0,h+.008,.052,.006,.0024,'fff5dc',8)
    }
    b.shape(0,.272+length,0,[[-.032,0],[-.052,.081],[-.044,.164],[.006,.153],[.052,.159],[.046,.092],[.03,0]],.049,lp?black:metal('d5a463'),.004)
    for(let i=0;i<(bass?4:6);i++){
      const side=lp?i%2===0?1:-1:-1
      b.box(.052*side,length+.313+i*(bass?.031:.021),.007,.042,.013,.013,ferrule)
      b.disc(.072*side,length+.313+i*(bass?.031:.021),.009,.011,.017,ferrule,8)
    }
    for(const t of [.14,.207,.292]){
      b.box(0,t,.052,.087,.037,.026,t===.14?ferrule:lp?warm:dark,.004)
      b.box(0,t,.066,.067,.018,.006,t===.14?'513636':'d8d8d2')
    }
    for(let i=0;i<3;i++)b.rod([-.021+.02*i,.136,.072],[-.015+.014*i,.333+length,.043],.0015,nickel,4)
    for(let i=0;i<4;i++)b.disc(.061+.041*(i%2),.074+Math.floor(i/2)*.045+.013*(i%2),.052,.012,.02,ferrule,9)
  },s)
}
export function caseStand(b:Kit,x:number,y:number,z:number,c='202033',roll=-.056,scale=1.1,piped=false){
  b.at(x,y,z,[-.1,0,roll],()=>{
    b.shape(0,0,0,[[-.17,.02],[-.232,.12],[-.223,.315],[-.169,.48],[-.18,.627],[-.105,.76],[-.086,1.322],[-.056,1.386],[.051,1.39],[.09,1.31],[.099,.762],[.172,.601],[.161,.434],[.233,.286],[.224,.111],[.156,.021]],.166,paint(c,'cloth'),.014)
    b.box(0,.312,.113,.355,.346,.066,paint('353243','cloth'),.03)
    b.box(0,.396,.156,.337,.014,.011,metal('746171'))
    b.box(-.123,.38,.166,.019,.046,.01,warm)
    b.box(.167,.627,0,.083,.148,.036,dark,.014)
    b.face(.044,.205,.153,.104,.13,sticker(2),0,-.12)
    b.box(0,1.238,.099,.122,.066,.013,metal('625059'))
    if(piped){
      const seam=paint('99868b','cloth'),web=paint('524661','cloth')
      for(const s of [-1,1]){
        b.wire([[s*.112,.044,.082],[s*.203,.146,.089],[s*.199,.305,.089],
          [s*.145,.456,.089],[s*.15,.615,.089],[s*.081,.762,.088],
          [s*.069,1.311,.087],[s*.033,1.369,.086]],.008,seam,24,5)
        b.wire([[s*.051,1.182,-.105],[s*.096,.815,-.175],[s*.14,.297,-.136],[s*.175,.166,-.086]],.021,web,12,5)
        b.box(.071*s,.311,-.128,.187,.034,.04,'7e6b7c')
      }
      b.wire([[.187,.447,.009],[.264,.471,.003],[.253,.658,.008],[.167,.682,.002]],.02,web,12,6)
      b.rod([-.144,.399,.164],[-.173,.327,.18],.009,warm,5)
      b.rod([-.173,.327,.18],[-.168,.284,.181],.013,'cb7584',0)
      b.label(0,1.237,.111,.103,.046,'LIVE','ffdda6','4f4964',.157,0,0,'Arial',16)
    }
  },scale*.78)
}
