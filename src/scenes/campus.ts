import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {paint,metal,lit,repeat,sticker,type Dye} from '../engine/art'
import {color,half,rng,sample,type V3} from '../engine/math'
import {occluder,beam,dust,glow} from '../engine/effects'
import {gardenPane} from './windowGarden'
import {curtain} from './textiles'

const iron=metal('817b83',.467),light=metal('d6d1ca',.473)
/** The same sliding pocket is drawn in the coordinate systems of both
 * rooms. Both faces have to use the same envelope and camera normal. */
export function classroomPartition(w:World){
  const origin=w.id==='school'?[ -9.821,10.007 ]:[0,0]
  let turned=false
  const sight=w.light.sight
  const slot=sight.register({label:'Class: corridor partition',
    boxes:[[4.131+origin[0],-11.216+origin[1],.849,13.863,.011,4.478]],
    padding:.691,releasePadding:.26,hold:.11,open:()=>{
      const facing=(w.observer==='school'?-1:1)*Math.sin(w.streetYaw)
      turned=facing>(turned?.435:.509)
      return turned
    }})
  return {slot,part:(draw:()=>void)=>sight.part(slot,'shell',draw),
    get weight(){return sight.slots[slot].weight}}
}

export function lockers(b:Kit,x:number,z:number,cols:number,rows=3,s=.519,yaw=0,low=0){
  b.at(x,0,z,yaw,()=>{
    const wd=s*cols,h=rows*.681+.121
    b.box(0,.063,0,wd-.041,.127,.47,iron)
    b.box(0,.061+h/2,0,wd+.04,h-.066,.546,metal('aba9ae',.22))
    b.box(0,h+.046,0,wd+.079,.071,.588,metal('c7c6ca'))
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const u=s*(i-(cols-1)*.5),v=.114+.681*(j+.5)
      const tint=['e9e5e2','f2f0eb','e2ddde','e6e6ea','ece9e9'][(j*5+i*3)%5]
      b.box(u,v,.296,s-.011,.672,.047,metal(tint,.237))
      b.box(u-s*.279,v,.327,.074,.212,.012,'ab8173')
      b.box(u-s*.279,v,.336,.053,.181,.011,'cc9880')
      b.box(u-s*.279,v+.042,.343,.046,.081,.009,'f4d8bc')
      b.box(u-s*.279,v-.053,.344,.053,.023,.017,'93685a')
      b.disc(u-s*.371,v-.067,.342,.014,.031,iron,7)
      if(i%4===j)b.disc(u-s*.371,v-.067,.364,.011,.029,'c0aa81',6)
      if(i===3&&j===1)b.face(u+.076,v+.129,.323,.077,.1,sticker(4),0,-.147)
    }
    b.ao(0,.005,.076,wd*1.328,1.315,.572,true)
  })
}

export function schoolDoor(b:Kit,x:number,z:number,yaw:number,room:string,w=1.621,open=false){
  b.at(x,0,z,yaw,()=>{
    b.box(0,1.327,0,w+.128,2.669,.139,iron)
    b.box(0,1.309,.035,w+.064,2.629,.171,'cfcac3')
    b.face(0,1.296,.129,w-.033,2.53,lit(open?'aaaabe':'817b8a',-.416))
    b.box(0,2.87,.035,w+.074,.46,.156,iron)
    for(let i of [-1,1])b.face(i*w*.24,2.867,.12,w*.461,.371,lit('e8f2fa',.372))
    const p=metal('dad7d3',.188)
    b.at(open?-.542:0,0,.166,0,()=>{
      b.box(0,1.261,0,w-.069,2.484,.081,p,.015)
      b.box(w*.202,1.614,.04,.194,1.442,.047,iron,.008)
      b.face(w*.202,1.613,.068,.143,1.377,lit('e1f5f9',.588))
      b.box(0,.106,.045,w-.091,.141,.017,'a9a4a2')
      b.box(w*.407,1.166,.065,.066,.729,.032,'81757a')
      b.line([[w*.405,.863,.073],[w*.405,.863,.175],[w*.405,1.475,.175],[w*.405,1.475,.073]],.026,iron)
      b.cyl(w*.405,1.164,.174,.03,.439,paint('b67551','wood',.449))
    })
    b.box(0,.021,.096,w+.176,.043,.453,'a7a09f')
    b.box(0,2.647,.203,1.036,.245,.082,iron)
    b.label(0,2.651,.247,.998,.211,room,'323541','fff9ea',.181)
    b.ao(0,.013,.241,w*1.24,.826,.423,true)
  })
}

export function notice(b:Kit,x:number,y:number,z:number,w:number,h:number,seed=1,c='7a5847'){
  const r=rng(732+seed)
  b.at(x,y,z,0,()=>{
    b.box(0,0,0,w+.084,h+.086,.091,iron)
    b.face(0,0,.05,w,h,repeat(c,'cloth',2,1.5))
    const n=Math.max(2,Math.floor(w/.384))
    for(let i=0;i<n;i++)for(let j of [-1,1]){
      if(r()>.816)continue
      const u=(i-(n-1)*.5)*w/n,v=j*h*.226,d=.064+i*.002
      const cw=w/n*.861,ch=h*(.361+.039*r()),tilt=(r()-.5)*.145
      if(r()<.25)b.face(u,v,d,cw,ch,sticker((r()*17)|0),0,tilt)
      else b.at(u,v,d,[0,0,tilt],()=>{
        b.face(0,0,0,cw,ch,sample(['fff2dc','f1eee8','f3e6c9','b8d5da','efc5b1'],r()))
        b.face(0,ch*.317,.003,cw*.639,.031,j===1?'9f6363':'587195')
        for(let k=0;k<7;k++)b.face(-.007,ch*(.151-k*.066),.003,cw*(.291+.517*r()),.007,'898085')
      })
      b.disc(u,v+ch*.428,d+.006,.014,.01,j===1?'a94847':'e4b45c',8)
    }
  })
}

/** A full-height aperture including transom, latches, hinges and window rail. */
export function campusWindow(b:Kit,x:number,y:number,z:number,w:number,h:number,sections=3,drapes=true,along=x,court=true){
  const p=metal('d0cdc9',.341)
  b.at(x,y,z,0,()=>{
    b.noCast(()=>b.face(0,h*.5,-.064,w+.021,h+.019,gardenPane(b,w,h,along,y,court)))
    for(let s of [-1,1]){
      b.box(s*w*.5,h*.5,0,.126,h+.117,.229,p)
      b.box(0,(s+1)*h*.5,0,w+.117,.089,.257,p)
    }
    b.box(0,.006,.083,w+.148,.059,.267,'ded9c9')
    b.box(0,h*.817,0,w,.061,.124,p)
    for(let i=0;i<sections;i++){
      const u=(i-(sections-1)*.5)*w/sections
      for(let s of [-1,1])b.box(u+s*(w/(2*sections)-.028),h*.5,(i%2)*.051,.041,h,.102,p)
      const v=u+w/(2*sections)-.047
      if(i<sections-1){
        b.box(v,h*.399,.113,.039,.182,.045,iron)
        b.rod([v,h*.444,.154],[v-.068,h*.423,.138],.013,light,7)
      }
      b.box(u,.073,.067,w/sections-.057,.067,.062,'928f8c')
    }
    b.rod([-w*.5,.519,.112],[w*.5,.519,.112],.021,light)
    if(drapes){
      b.rod([-w*.5-.117,h+.173,.211],[w*.5+.117,h+.173,.211],.023,iron)
      for(let s of [-1,1]){
        for(let i=0;i<6;i++)b.ring(s*(w*.5-i*.071),h+.126,.211,.046,.008,light,[0,half,0],8)
        const cloth:Dye={...paint(s===1?'f8e5b8':'ffefcd','cloth',.114,.115),wind:.041}
        curtain(b,s*(w*.5-.129),-.284,.21,.529,h+.369,4,cloth,.057,s*.098)
        b.box(s*(w*.5-.063),.692,.352,.461,.073,.041,'ded4a8',.014)
      }
    }
  })
}

/** Daylight through a row of windows, with the rain layer limited to the outside. */
export function campusLight(w:World,xWindow:number,zList:number[],depth:number,width:number,center:V3=[0,1.95,0],visible?:()=>number){
  w.light.span=Math.max(width,depth)+6.264
  w.light.center.set(...center)
  const [x,,z]=center,s=xWindow<x?-1:1
  occluder(w,[x,4.58,z],[width,.369,depth+.177])
  const motes=dust(w,center,[width,4.84,depth],428,'ffdfab',.536)
  const rain=dust(w,[xWindow+s*1.015,2.73,z],[1.516,6.362,depth+2.123],873,'c0ddff',.674,true)
  w.tune(m=>{
    const sun=m==='day',dusk=m==='sunset',night=m==='night'
    const overcast=m==='rain'
    w.paint({top:night?'616397':dusk?'b8a7c8':overcast?'8d99b5':'cacfe1',bottom:night?'4f4562':dusk?'99777c':'91869a',
      direction:[s*(dusk?10:7.81),dusk?3.642:night?6.314:5.132,dusk?-3.498:2.698],
      sun:sun?'fff1bd':dusk?'ffad47':'9ac8ff',power:sun?2.384:dusk?3.582:night?.734:.463,
      fog:night?'5c6194':dusk?'ffc588':overcast?'a6bad6':'d6e7f9',fogNear:w.view.width*1.49,fogFar:w.view.width*1.49+19,
      actor:night?.593:.821,lights:night?1:overcast?.693:dusk?.322:.171,rain:0,bloom:dusk?.337:.279,exposure:night?1.067:1.058,vignette:.461,
      focus:1.766,blur:1.346,falloff:.882,tint:dusk?'fffbff':'fffafa'})
    rain.visible=overcast;motes.visible=!overcast
    motes.material.uniforms.gain.value=night?.146:dusk?.67:.42
  })
  for(let i=0;i<zList.length;i++){
    const at:V3=[xWindow-s*.069,2.369,zList[i]]
    const shaft=beam(w,at,[xWindow-s*5.194,-.23,at[2]+1.107],.878,1.337,'ffedb7',.143,true)
    const soft=glow(w,at,6.219,'fff0c3',.526)
    const edge=w.light.lamp(at,'ffedc1',1.133,5.245)
    // A cut window still contributes sunlight to the floor. The luminous
    // air just inside that opening has no free-standing source, however.
    let beamGain=0,bloom=0
    if(visible)w.frames.push(()=>{
      const q=visible()
      soft.material.opacity=bloom*q
      shaft.gain.value=beamGain*q
    })
    w.tune(m=>{
      const dawn=m==='day',dusk=m==='sunset',night=m==='night'
      beamGain=shaft.gain.value=dusk?.197:dawn?.124:night?.026:.054
      shaft.tint.value.copy(color(dawn?'fffac9':dusk?'ffb552':'98b8ff'))
      shaft.aim(xWindow-(dusk?7.48:4.396)*s,-.176,at[2]+(dusk?2.238:-1.622))
      const c=dawn?'fffcd9':dusk?'ffbb63':night?'5b8bff':'a6c5ff'
      soft.material.color.copy(color(c));bloom=soft.material.opacity=night?.226:dusk?.726:.514
      edge.set(c,night?1.43:dawn?1.053:dusk?2.067:1.348)
    })
  }
}


/** Ground-floor elevation in the camera cut. Coordinates refer to the
 * finished wall face. Windows sit a course below the exposed floor slab.
 * There is no playable interior behind this bay. */
export function campusFacade(b:Kit,x:number,z:number,yaw:number,width:number,count:number,base=-4.392){
  b.at(x,base,z,yaw,()=>{
    const step=(width-.32)/count,pane=step-.451
    b.box(0,.34,.02,width,.524,.073,'b5b0ad')
    b.box(0,3.77,.052,width,.391,.113,'ded1ba')
    b.box(0,3.632,.137,width+.104,.065,.224,iron)
    b.box(0,3.972,.079,width,.087,.151,light)
    for(let j=0;j<count;j++){
      const u=(j+.5-count*.5)*step
      b.face(u,2.056,.037,pane+.117,2.059,iron)
      b.face(u,2.044,.054,pane,1.902,classReflection(b,j+(base===0?2:0)))
      b.face(u,2.709,.077,pane+.038,.081,light)
      for(const side of [-1,1])b.face(u+side*pane*.166,2.054,.079,.049,1.922,light)
      b.box(u,1.038,.109,pane+.287,.089,.224,light)
      b.box(u,3.107,.088,pane+.178,.102,.209,'ded3c4')
    }
    // Rainwater leader and the clamps that fasten it to the corner pier.
    const end=width*.5-.164
    b.cyl(end,1.986,.119,.066,3.964,iron,7)
    for(const h of [.745,3.272])b.box(end,h,.139,.166,.056,.181,light)
  })
}


/** Through the lower panes: the far class, reflected playground, curtains
 * caught in the jamb. Keep the value range below the playable classroom. */
function classReflection(b:Kit,index:number){
  const k=index%5
  const dye=b.art.make('courtyard classroom '+k,108,72,d=>{
    const block=(x:number,y:number,w:number,h:number,c:string)=>{
      d.fillStyle='#'+c
      d.fillRect(Math.round(x),Math.round(y),w,h)
    }
    block(0,0,108,72,'646578')
    for(let j=0;j<5;j++)block(0,11+j*12,108,12,['7b8497','8b8e96','92959e','8d8589','796f7a'][j])
    block(11,6,37,2,'aebac5');block(13,7,33,1,'ded8c2')
    block(67,6,38,2,'aebac5')
    block(0,16,108,29,'a29791')
    if(k===0||k===3){
      block(7,20,83,25,'776c71');block(9,21,79,22,'45626a')
      for(let j=0;j<3;j++){
        block(16,26+j*4,8+j*2,1,'91a6a8')
        block(34,26+j*4,17-j*2,1,'8f9a9b')
      }
      block(94,25,9,13,'ddd0b9');block(95,26,7,3,'b6757b')
    }else{
      for(let j=0;j<4;j++){
        block(j*27,17,25,25,'746c79')
        block(j*27+2,19,21,21,'99acb8')
        block(j*27+2,25,21,1,'707588')
        block(j*27+12,19,1,21,'74738b')
      }
    }
    for(let row=0;row<2;row++)for(let j=0;j<5;j++){
      const u=j*27-9+row*9,y=47+row*11
      block(u,y,19,11,'585867');block(u+1,y-1,18,3,'bf9980')
      block(u+12,y-5,9,7,'826b6e')
    }
    // Pleats, a warm hem and tiebacks at varying heights.
    for(let side=0;side<2;side++)for(let v=0;v<72;v++){
      const n=9+(k===side+1?14:0)+Math.round(.14*Math.abs(v-49)+1.7*Math.sin(v*.116+k))
      const left=side?108-n:0
      block(left,v,n,1,'c8c1b8')
      for(let j=0;j<n-2;j+=5)block(left+j,v,2,1,'aea9ac')
      if(v===48||v===49)block(left,v,n,1,'9d8580')
    }
    d.globalAlpha=.29
    for(let i=0;i<72;i++){
      block(0,i,108,1,i<20?'abd7e5':'7e9eac')
      block(54+k*9-i*.419,i,17,1,'bad4de')
      block(76+k*9-i*.419,i,4,1,'bad4de')
    }
    d.globalAlpha=1
  },.19)
  return {...dye,gloss:.327}
}
