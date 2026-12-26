import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,type Dye} from '../engine/art'
import {half,PI,rng} from '../engine/math'
import type {Volume} from './mass'
import {foliage} from '../scenes/green'
import {cypress,dark,iron,cream,ink,tin,type Colours} from './housingStyle'

/** Everything here sits on a collision edge. Front counters, reveal panels
 * and dressing stay flush to the public walkway, including the corner shop. */
export function cabinet(b:Kit,m:Volume,c:Colours,w:number){
  const {kind}=m.lot,r=rng(m.lot.seed*3)
  const n=Math.max(2,Math.floor(w/.862)),d=(w-.103)/n
  const brass=metal('c19561')
  if(kind==='cafe'){
    const n=Math.round(w/.143)
    for(let j=0;j<n;j++)b.box((j-(n-1)*.5)*(w-.128)/n,.372,.017,.071,.621,.039,dark)
    b.box(0,.118,.032,w-.068,.033,.041,brass)
    b.box(0,.681,.024,w-.068,.058,.056,cypress)
  }else if(kind==='boathouse'||kind==='repair'){
    const blue=kind==='boathouse'
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*d
      const bins=blue?1:j%3===2?4:2
      for(let i=0;i<bins;i++){
        const y=.084+(i+.5)*.612/bins
        b.box(x,y,.011,d-.024,.612/bins-.017,.052,metal(blue?'45787d':(j%3?'b74739':'76404a')))
        b.box(x,y+.141/bins,.046,d*.742,.044,.028,iron)
        b.box(x,y+.163/bins,.063,d*.739,.021,.021,tin)
        if(!i&&bins<3){
          b.box(x-.101,y-.068,.047,.194,.067,.019,'ead8c2')
          b.box(x+.061,y-.068,.047,.072,.067,.019,'34455a')
        }
      }
    }
  }else if(kind==='books'){
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*d
      b.box(x,.379,.007,d-.053,.583,.043,dark)
      b.box(x,.381,.029,d-.173,.413,.02,repeat('a27353','wood',1,.737))
      b.label(x,.372,.044,d*.487,.161,['雑誌','文庫','音楽','楽譜','写真集'][j%5],ink,cream,.129,0,0,'serif',24)
    }
  }else if(kind==='studio'){
    // Contact strip motif behind the camera display.
    b.box(0,.327,.017,w-.147,.472,.041,ink)
    for(let i=0;i<Math.floor(w/.134)-2;i++)for(const s of [-1,1])
      b.box((i+1.714)*.134-w/2,.327+.182*s,.044,.094,.053,.02,'b49979')
    const label=c.tenant==='sound'?'S T U D I O   •   48 kHz':m.lot.seed===44?'A O I   35 mm':c.name+'　35 mm'
    b.label(0,.327,.046,1.786,.284,label,'f3d7aa','',.171,0,0,'Georgia')
  }else if(kind==='tea'||kind==='bakery'||kind==='records'){
    const shutters=kind==='tea'
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*d
      b.box(x,.381,.012,d-.032,.616,.027,shutters?dark:cypress)
      if(shutters){
        for(let k=-3;k<=3;k++)b.box(x+k*d*.116,.374,.037,.033,.556,.023,cypress)
        b.box(x+.326*d,.381,.054,.034,.162,.033,brass)
      }else{
        b.box(x,.376,.039,d-.137,.463,.029,r()<.5?'a35e3a':'905037')
        b.box(x,.376,.058,d-.184,.406,.021,c.header)
        b.box(x,.613,.081,.117,.028,.027,brass)
      }
    }
  }
  b.box(0,.044,.021,w-.011,.088,.058,iron)
}

export function welcome(b:Kit,m:Volume,c:Colours){
  const {kind,seed}=m.lot,a=m.access!,w=m.width-2*m.wall
  const q=a.counter,x=a.door[0],opening=a.end-a.start
  let tile='floor',color='dcb083',mx=2.278,my=1.572
  if(kind==='repair'){tile='concrete';color='8d9196';mx=2.313;my=3.212}
  if(kind==='nursery'){tile='paver';color='c3b599';mx=2.11;my=1.053}
  if(kind==='cafe'){tile='floor';color='b87d55';mx=2.314;my=1.408}
  if(kind==='tea'){tile='tatami';color='dbb875';mx=1.421;my=.613}
  if(kind==='studio'){tile='floor';color='b48169';mx=1.746;my=1.051}
  if(kind==='boathouse'){tile='wood';color='a47957';mx=1.631;my=.311}
  if(kind==='books'){tile='floor';color='bb8b64';mx=2.017;my=.838}
  if(kind==='bakery'&&seed===415){tile='ceramic';color='ffd9a4';mx=my=1.47}
  b.flat(0,.001,-a.depth/2,w,a.depth,repeat(color,tile,w/mx,a.depth/my,.172))
  if(kind==='repair'){
    for(const s of [-1,1])b.flat(s*w*.401,.004,-q/2,.057,q-.282,'ecb455')
    const n=Math.floor(w/.311)
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*w/n
      b.flat(u,.003,-q+.269,.203,.113,j%2?'d29d50':'443640',.238)
    }
  }else if(kind==='studio'){
    b.flat(0,.003,-q*.707,w-.043,.724,paint('414355','cloth'))
    for(const side of [-1,1])b.flat(0,.006,-q*.707+side*.311,w-.091,.018,'eac286')
  }else if(kind==='tea'){
    const n=Math.ceil(w/1.68)
    for(let j=1;j<n;j++)b.flat((j/n-.5)*w,.003,-q*.5,.051,q,'414636')
    b.flat(0,.003,-q*.499,w,.038,'564832')
  }else if(kind==='boathouse'){
    for(let k=0;k<11;k++)b.flat(0,.003,-q*k/11,w,.019,'68463d')
  }
  // The mat on the east-facing lanes is on the pavement instead.
  if(m.lot.interior&&kind!=='records')return
  const text=kind==='books'||kind==='studio'||kind==='boathouse'?c.name:kind==='tea'?'ようこそ':kind==='cafe'?'COFFEE':'いらっしゃいませ'
  const wide=kind==='cafe'||kind==='books'
  const hint=kind==='nursery'?c.name:text
  b.flat(x,.007,-.357,opening-.072,.673,paint(c.accent,'cloth',.116))
  for(const s of [-1,1])b.flat(x,.009,-.357+.283*s,opening-.141,.019,'e5be84')
  b.flat(x,.011,-.361,(opening-.084)*(wide?.478:.654),.262,b.art.label(hint,cream,'',.179,4.691,31,wide?'serif':'sans-serif'))
}

/** The easterly studio has a second wall of prints facing the road bend,
 * and the greenhouse has sparse transparent supports facing both ways. */
export function reveal(b:Kit,m:Volume,c:Colours,stock:Dye){
  const {kind}=m.lot,a=m.access!,w=m.width-2*m.wall
  if(kind==='studio'){
    b.at(w*.5,0,-a.counter/2,-half,()=>{
      const d=a.counter-.089
      b.box(0,1.667,-.075,d,1.746,.126,repeat('c1a58a','siding',1,1))
      b.box(0,2.542,-.031,d+.097,.097,.231,dark)
      b.box(0,2.479,.011,d*.676,.022,.073,lit('fff4cc',1.334))
      b.label(0,2.218,.002,d*.716,.226,c.name,ink,'',.165,0,0,'serif')
      const uv=stock.rect!
      for(let j=-1;j<=1;j++){
        const x=j*d*.309,hh=.867+(j===0?.174:0)
        const piece={...stock,rect:[uv[0]+uv[2]*(.101+(j+1)*.201),uv[1]+uv[3]*.336,.086*uv[2],uv[3]*.284] as [number,number,number,number]}
        b.box(x,1.464,.013,d*.289,hh,.058,dark)
        b.box(x,1.469,.046,d*.253,hh-.087,.021,cream)
        b.face(x,1.459,.061,d*.225,hh-.136,piece)
      }
      b.box(0,.897,.015,d,.113,.133,c.header)
    })
  }
  if(kind==='nursery'){
    for(let s of [-1,1]){
      const x=(w/2+.074)*s
      for(let z of [-.053,-a.counter/2,-a.counter-.371]){
        b.box(x,1.441,z,.056,1.382,.056,tin)
        b.rod([x,1.831,z],[x-s*.247,2.116,z],.028,tin,5)
      }
      b.box(x,2.132,-a.depth/2,.066,.051,a.depth,tin)
      for(let j=0;j<3;j++){
        const z=-.441-j*a.counter*.309
        b.box(x,1.877,z,.018,.482,.029,iron)
        b.cyl(x,1.564,z,.103,.171,'b96336',7,.142)
        b.face(x,1.667,z,.446,.473,foliage(4,j===1?'afc888':'e4b68e',.031),-half)
        b.face(x,1.681,z,.379,.429,foliage(4,'d2dcab',.036),.089)
      }
    }
    for(const [left,right] of [[-m.width/2,a.start],[a.end,m.width/2]]){
      const x=(left+right)/2,span=right-left
      b.box(x,1.146,-.012,span,.073,.093,cypress)
      for(const u of [left+.072,right-.072])b.box(u,1.052,-.061,.052,1.641,.063,iron)
      for(let j=0;j<5;j++){
        const u=left+span*(j+.5)/5
        b.face(u,1.339,-.069,span*.196,.302,foliage(4,'e1d7b4',.018),PI)
      }
      b.label(x,.971,-.093,span*.624,.224,left<0?'花の苗':'ハーブ',cream,c.accent,.147,PI,0,'serif')
    }
  }
}
