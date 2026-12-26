import type {Kit} from '../engine/geometry'
import {metal,paint,repeat} from '../engine/art'
import {type V2} from '../engine/math'

export const rim=metal('433843',.613),chrome=metal('cec9bc',.674),copper=metal('ce9255',.448)
export const cocoa=paint('704431','wood',.22),honey=paint('b2784a','wood',.164)
export const paper='f5edda',dark='342834'
export const shades=['d64936','eca857','af6334','403546','dddfcc','679da4','547fb1',
  '764d56','5d292d','ecdbbb','2b3436','e7b94f','9d3229','b85f45','273856','679b77']
const single:V2[]=[[-.006,0],[-.104,.024],[-.156,.094],[-.148,.181],[-.106,.232],
  [-.113,.326],[-.074,.401],[-.022,.418],[.073,.393],[.068,.372],[.082,.34],[.136,.391],
  [.143,.308],[.109,.231],[.154,.173],[.155,.087],[.103,.02]]
const split:V2[]=[[0,0],[-.108,.021],[-.161,.094],[-.143,.166],[-.091,.248],[-.143,.339],
  [-.101,.452],[-.054,.479],[-.061,.418],[-.027,.376],[.053,.368],[.081,.325],[.119,.39],
  [.139,.346],[.109,.274],[.136,.198],[.164,.124],[.136,.049],[.086,.014]]
const offset:V2[]=[[-.046,.004],[-.127,.023],[-.162,.091],[-.143,.181],[-.101,.24],[-.134,.328],
  [-.089,.443],[-.075,.46],[-.039,.407],[.019,.384],[.068,.332],[.148,.377],[.149,.309],
  [.114,.242],[.166,.171],[.164,.103],[.117,.044]]
const bassBody:V2[]=[[-.061,.009],[-.136,.062],[-.148,.15],[-.092,.259],[-.123,.353],
  [-.09,.469],[-.051,.505],[-.038,.471],[-.05,.417],[-.022,.366],[.048,.344],
  [.102,.366],[.136,.333],[.098,.249],[.155,.131],[.126,.052],[.057,.01]]
const folk:V2[]=[[-.011,0],[-.113,.025],[-.171,.083],[-.177,.146],[-.148,.216],[-.111,.261],
  [-.131,.309],[-.136,.368],[-.091,.421],[-.025,.441],[.061,.432],[.121,.388],[.139,.333],
  [.11,.262],[.141,.207],[.178,.15],[.167,.083],[.081,.018]]
const guard:V2[]=[[-.064,.352],[-.057,.385],[.025,.348],[.074,.275],[.122,.238],
  [.087,.186],[.132,.132],[.063,.091],[.016,.131],[-.064,.161],[-.047,.229]]
const nickel=metal('a7a4a0',.776)
const head:V2[]=[[-.033,0],[-.063,.102],[-.041,.174],[.021,.183],[.053,.158],[.037,.125],[.014,.107],[.033,.004]]
export type Model='strat'|'offset'|'single'|'bass'|'folk'
/** Four characteristic electric cuts and a deeper acoustic waist.
 * Compact wall instruments share a low-cost set of solid bodies. A close
 * inspection adds strings and pickup covers. All prices are fictional. */
export function stock(b:Kit,x:number,y:number,z:number,c:string,model:Model='strat',tilt=0,scale=1,hero=false){
  const folkBody=model==='folk',singleBody=model==='single',bass=model==='bass'
  const shape=folkBody?folk:singleBody?single:bass?bassBody:model==='offset'?offset:split
  const length=bass?.669:folkBody?.466:.519,s=folkBody?.071:.043
  b.at(x,y,z,[-.079,0,tilt],()=>{
    b.shape(0,0,0,shape,s*2,folkBody?paint(c,'wood',.412):metal(c,.674),hero?.004:0)
    const boardY=.325+length*.5
    b.box(0,boardY,.006,.066,length,.061,honey)
    b.box(0,boardY,s+.015,.059,length,.011,bass?'b58150':singleBody?'512e29':'654336')
    b.shape(0,.318+length,.011,head,.036,singleBody?rim:metal('daa762',.331))
    for(let j=0;j<(bass?4:6);j++){
      const side=singleBody||folkBody?(j%2===0?-1:1):-1,cy=.362+length+(bass?.032:.024)*j
      b.face(side*.061,cy,.052,.046,.014,chrome)
      if(hero)b.disc(side*.077,cy,.052,.011,.013,nickel,6)
    }
    for(let j=0;j<(hero?16:9);j++){
      const t=(j+.4)/(hero?16:9)
      const v=.336+length*(t*.612+t*t*.348)
      b.face(0,v,s+.021,.064,.0041,nickel)
      if(hero&&j%3===2)b.face(.003,v+.018,s+.022,.012,.009,'f2efec')
    }
    if(folkBody){
      b.disc(0,.288,s,.063,.014,'edd5a3',10)
      b.disc(0,.288,s+.007,.053,.016,dark,10)
      b.box(0,.142,s,.114,.049,.027,cocoa)
    }else{
      if(!singleBody){
        const trim=bass?'3c2b25':c==='dddfcc'||c==='fff0c8'?'985237':model==='offset'?'d8cdbc':'f2eadb'
        b.shape(0,0,s+.005,guard,.008,metal(trim,.479))
      }
      for(const v of [.194,.294]){
        b.box(0,v,s+.021,.097,singleBody?.052:.031,.025,singleBody?chrome:rim)
        b.face(0,v,s+.035,.081,.018,singleBody?'f1c995':'e6dccb')
      }
      for(let i=0;i<3;i++)b.face(.071+.034*(i%2),.084+.034*i,s+.015,.021,.021,chrome)
      b.box(0,.122,s+.022,.088,.037,.027,chrome)
      if(hero)b.disc(-.066,.305,s+.009,.016,.021,copper,8)
    }
    for(let i=0,n=hero?(bass?4:6):1;i<n;i++){
      b.face((i-(n-1)/2)*.0079,.238+length/2,s+.041,hero?.002:.012,.221+length,'c1b9a3')
    }
    if(hero)for(let i=0;i<3;i++){
      b.disc(.086+.031*(i%2),.076+.046*i,s+.026,.013,.026,nickel,8)
      b.face(-.126,.091+i*.026,s+.005,.011,.034,'dca483',0,-.261)
    }
  },scale)
}
export function ticket(b:Kit,x:number,y:number,z:number,i:number,w=.139){
  b.face(x,y,z,w,.188,paper,0,.053)
  b.face(x,y+.069,z+.002,w*.85,.022,i%3?'713337':'d9562f',0,.053)
  for(let j=0;j<3;j++)b.face(x-.006,y+.03-.034*j,z+.002,w*(.719-j*.091),.007,'655655',0,.053)
  b.face(x,y-.071,z+.002,w*.638,.012,'9f3934',0,.053)
}
export function ampWall(b:Kit,x:number,y:number,z:number,n:number,width:number,h=.697){
  const w=width/n
  b.at(x,y,z,0,()=>{
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*w
      b.box(u,h/2,0,w-.029,h,.339,rim)
      b.face(u,h*.451,.172,w-.091,h*.771,repeat(i%3?'635456':'ce986d','speaker',2,2,.162))
      b.face(u,h-.082,.173,w-.072,.066,i%3?'c19b67':'3d2f3a')
      for(let j=0;j<5;j++)b.face(u+w*(.096*j-.277),h-.077,.176,.019,.029,'272734')
      b.label(u,h*.55,.176,w*.467,.112,i%3?'Satellite':'No. 08',paper,'',.126,0,.067,'serif',19)
    }
  })
}
// A trial tag sits on a clip in front of the neck, so its position and
// the instrument remain linked even when the whole wall is sectioned.
export function trialTag(b:Kit,x:number,y:number,z:number,reserved=false){
  b.at(x,y,z,[0,0,-.086],()=>{
    const width=reserved?.324:.232
    b.box(0,0,0,width,.156,.008,'fff2c9')
    b.label(0,.009,.006,width-.008,.117,reserved?'お取置':'試奏',paper,reserved?'a33232':'a2412a',.3,0,0,'sans-serif',20)
    b.face(0,-.059,.006,width*.6,.01,'855142')
    b.box(0,.071,0,.037,.027,.022,chrome)
  })
}
type Display={finishes:string[],trial?:number,reservable?:boolean}
export function railRack(b:Kit,x:number,y:number,z:number,w:number,n:number,model:Model,index=0,scale=1.012,display?:Display){
  b.at(x,y,z,0,()=>{
    b.box(0,.737,0,w,.061,.067,rim)
    for(let j=0;j<n;j++){
      const v=index+j,trial=display?.trial===j
      const family=model==='strat'&&v%5===0&&!trial?'offset':model
      const shade=display?.finishes[j]??(model==='folk'?['bc6c39','cb8b49','d2a46a','a05535'][v%4]:shades[v%16])
      const lean=trial?0:[-.039,.024,.057,-.013,-.053,.036,.009][v%7]
      const u=w*((j+.5)/n-.5)
      const lift=display?(trial?.062:[.035,.013,.071,.049,.022,.058,.032][v%7]):0
      const size=display&&!trial?scale*(model==='bass'?.949:.933+.013*(v%5)):scale
      // Stem on the track, short rubber fork on the back of the neck.
      // The upper body leans back toward the wall as it rises.
      const hook=u-(.738-lift)*Math.tan(lean)
      b.box(hook,.738,.071,.079,.042,.131,chrome)
      b.box(hook,.738,.135,.112,.05,.031,rim)
      stock(b,u,lift,.196,shade,family,lean,size,trial)
      if(trial&&display?.reservable)continue // the live clip replaces the static one
      const card=u+(v%3===2&&!trial?-.068:.067),cy=lift+.49+(v%4)*.024
      b.rod([hook,.728,.157],[card,cy+.074,.252],.004,cocoa,0)
      if(trial)trialTag(b,card,cy,.252)
      else ticket(b,card,cy,.252,v,.127)
    }
  })
}
export function album(b:Kit,x:number,y:number,z:number,w:number,h:number,c:string,text:string){
  b.box(x,y,z,w,h,.049,paint(c,'cloth',.072))
  b.label(x,y+.071*h,z+.028,w*.866,h*.52,text,paper,'',.171,0,0,'serif',23)
  for(let j=0;j<2;j++)b.face(x,y+h*(-.272-j*.09),z+.031,w*(.617-j*.127),.012,paper)
}
export function shelfRow(b:Kit,width:number,kind:'albums'|'books'|'coffee',start=0){
  const n=Math.max(3,Math.round(width/.327))
  const oak=paint('704933','wood',.172)
  for(let row=0;row<3;row++){
    const y=.576+row*.413
    b.box(0,y,0,width,.045,.351,oak)
    for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*width,seed=i*3+row+start
      const c=shades[seed%16]
      if(kind==='coffee'){
        b.cyl(x,y+.09,.061,.076,.126,seed%2?'bf7935':'f1dfbb',7,.094)
        b.cyl(x,y+.026,.065,.138,.011,chrome,8)
      }else if(kind==='books'){
        for(let j=0;j<4;j++){
          b.box(x+(j-1.5)*.069,y+.152,.072,.056,.237+(j%3)*.053,.215,shades[(seed+j)%16])
          b.face(x+(j-1.5)*.069,y+.162,.181,.023,.123,paper)
        }
      }else album(b,x,y+.188,.071,.283,.291,c,['Live','Rock','1976','Jazz'][seed%4])
    }
  }
}
export function cableRack(b:Kit,x:number,y:number,z:number,w:number,h:number,seed:number){
  b.at(x,y,z,0,()=>{
    b.face(0,h/2,0,w,h,repeat('7c7476','mesh',w*4,h*3))
    const cols=Math.floor(w/.231),rows=Math.floor(h/.302)
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const u=w*((i+.5)/cols-.5),v=h*(j+.5)/rows,index=seed+i+j*5
      b.box(u,v,.091,.193,.242,.097,shades[index%16])
      b.face(u,v+.086,.144,.169,.041,paper)
      b.face(u,v-.029,.144,.146,.149,{c:'9f9988',tile:'speaker'})
      b.face(u,v-.014,.146,.073,.03,index%3?paper:'efb146')
    }
  })
}
export function caseBody(b:Kit,x:number,y:number,z:number,yaw=0,c='433643'){
  b.at(x,y,z,[0,yaw,-.079],()=>{
    const body:V2[]=[[-.21,0],[-.237,.123],[-.223,.436],[-.107,.678],[-.099,1.184],[-.061,1.257],
      [.081,1.249],[.119,1.196],[.121,.656],[.228,.42],[.224,.097],[.197,.004]]
    b.shape(0,0,0,body,.151,paint(c,'cloth',.041))
    b.box(0,.321,.092,.361,.332,.041,rim)
    b.box(0,.384,.117,.324,.014,.016,chrome)
    b.box(0,.804,.079,.149,.091,.025,paint('373441','cloth'))
    b.face(0,.812,.096,.11,.025,paper)
  })
}
