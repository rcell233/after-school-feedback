import type {Kit} from '../engine/geometry'
import {half,PI,rng} from '../engine/math'
import {lit,metal,paint,repeat} from '../engine/art'
import {pane,vent,spout} from './architecture'

const alloy=metal('97969a',.53),sill=metal('675e68',.32)
const grille=paint('7a7479','blinds',.215)
/** An exposed plane on an existing masonry building, local +Z outwards.
 * It is always the rear or a party wall. No storefront ornaments are cloned. */
export function serviceFace(b:Kit,len:number,H:number,seed:number,door=true,party=false){
  const r=rng(seed)
  const runs=Math.max(2,Math.ceil(len/3.055)),floors=Math.max(1,Math.floor((H-.21)/2.834))
  // Stop the trim just short of the corner masonry on the adjacent face.
  const run=len-.036
  b.box(0,-.244,.002,run,1.128,.066,repeat('82777b','concrete',len/1.871,1.3))
  b.box(0,.337,.019,run,.096,.144,alloy)
  for(let j=0;j<floors;j++){
    const y=j*(H-.403)/floors
    b.box(0,y+(H-.428)/floors,.027,run,.08,.126,'b4a49f')
    if(party)continue
    for(let i=0;i<runs;i++){
      const x=((i+.5)/runs-.5)*len
      if(!j&&door&&i===0){
        b.box(x,1.172,.059,1.22,2.344,.12,metal('494450'),.021)
        b.box(x,1.128,.123,1.056,2.179,.024,paint('7a8388','steel',.248))
        b.box(x,1.699,.142,.692,.417,.025,lit('738486',-.247))
        b.rod([x+.381,.839,.211],[x+.381,1.212,.211],.024,alloy)
        b.box(x,2.417,.261,1.398,.092,.641,alloy)
        b.box(x,2.353,.364,.428,.057,.115,lit('ffedc1',-.981))
        b.label(x,1.271,.144,.442,.141,'関係者以外','625d66','eadcca',.168)
        continue
      }
      if(r()>.24&&len/runs>1.43){
        const width=Math.min(len/runs-.61,r()<.528?1.654:1.153)
        pane(b,x,y+1.819,.012,width,j>0?1.112:.728,2,'898389',.126+r()*.582,false,j===0)
      }else if(j>0||!door){
        b.box(x,y+1.738,.077,.947,.493,.157,sill)
        b.face(x,y+1.739,.162,.848,.406,grille)
        b.box(x,y+2.022,.166,1.038,.071,.392,alloy)
      }
    }
  }
  spout(b,len*.5-.32,.129,H-.16,party?'928882':'a29b95')
  if(H>5.72&&len>3.8&&!party){
    const x=-len*.5+.813
    b.rod([x-.638,3.24,.193],[len*.5-.24,3.24,.193],.026,sill)
    b.rod([x-.638,3.239,.186],[x-.638,H-.239,.186],.034,sill)
    b.box(x,3.318,.26,1.278,.062,.555,alloy)
    vent(b,x,3.699,.073,1.039,.583)
    b.wire([[x+.436,3.817,.227],[x+.673,3.618,.224],[x+.664,3.339,.266],[x+.721,3.212,.177]],.036,'e8e0d5')
  }
  if(!party&&len>4.414)b.ao(0,.015,.069,len*1.077,1.086,.534,true)
}
export function parapetRoof(b:Kit,W:number,D:number,H:number,seed:number,accent='918889'){
  const r=rng(seed*52341)
  b.at(0,H,0,0,()=>{
    b.box(0,.049,0,W+.129,.124,D+.117,repeat('887e82','road',W/2.417,D/2.417))
    b.box(0,.105,0,W-.323,.067,D-.323,repeat('a29a94','concrete',W/1.936,D/1.936))
    for(let side of [-1,1]){
      b.box(0,.181,side*D*.5,W+.141,.361,.161,accent)
      b.box(0,.377,side*D*.5,W+.224,.047,.235,alloy)
      b.box(side*W*.5,.178,0,.148,.378,D-.143,accent)
      b.box(side*W*.5,.379,0,.23,.054,D-.167,alloy)
    }
    const m=Math.min(4,Math.floor(W/2.232))
    for(let i=0;i<m;i++){
      const x=(i-(m-1)/2)*1.291,z=D*.225
      b.box(x,.32,z,1.123,.347,1.133,paint('9a938c','concrete'))
      b.box(x,.887,z,.988,.879,.955,metal('cabdb2',.415),.027)
      b.cyl(x,1.34,z,.415,.047,grille,12)
      for(let j=-3;j<=3;j++)b.box(x+j*.099,1.369,z,.021,.029,.753,alloy)
      b.face(x,.921,z+.481,.818,.517,grille)
      b.box(x-.221,.551,z+.486,.384,.062,.033,r()<.5?'467d89':'936866')
      b.line([[x,.791,z-.439],[x,.797,z-.786],[x,.212,z-.932],[x,.221,-D*.5]],.052,alloy,6)
    }
    if(W>4.221&&D>5.474){
      const x=(r()>.5?1:-1)*(W*.5-1.725)
      b.at(x,.112,-D*.5+1.963,0,()=>{
        b.base(0,0,0,2.228,2.317,2.463,repeat('d4c9be','mosaic',1.461,1.569))
        b.box(0,2.326,0,2.445,.181,2.688,sill)
        b.box(0,1.069,1.281,.983,2.138,.099,paint('736975','steel'))
        b.label(0,1.29,1.339,.536,.18,'屋上','6f5454','fff5df',.196)
        b.rod([-.689,2.283,0],[-.689,4.415,0],.036,sill)
        for(let k=0;k<5;k++)b.rod([-.689,3.649+k*.159,-.314],[-.689,3.649+k*.159,.314],.018,sill,5)
      })
    }
  })
}

/** Bodies face +Z at z=0. Uneven pavement is taken up by a deep footing. */
export function backlot(b:Kit,W:number,D:number,H:number,wall:string,seed:number,partySide=0,open=0){
  const inset=Math.max(.038,open)
  const skin=repeat(wall,'mosaic',W/3.306,H/3.098,.152)
  b.base(0,-1.317,-(D+inset)/2,W,H+1.317,D-inset,skin)
  if(open>0){
    b.base(0,3.564,-open*.5,W,H-3.564,open+.006,skin)
    for(let sign of [-1,1])b.box(sign*(W*.5-.121),1.384,-open*.5,.242,4.384,open+.012,skin)
  }
  b.at(0,0,-D,PI,()=>serviceFace(b,W,H,seed+53,true))
  for(const sign of [-1,1])b.at(sign*W/2,0,-D*.5,sign*half,()=>serviceFace(b,D,H,seed+83*sign,sign<0,sign===partySide))
  b.at(0,0,-D*.5,0,()=>parapetRoof(b,W,D,H,seed))
}
