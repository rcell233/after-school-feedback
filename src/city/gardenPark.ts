import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import type {ObjectPlan} from './blueprint'
import {lit,metal,paint} from '../engine/art'
import {half,PI,TAU,rng,sample,type V2,type V3} from '../engine/math'
import {ahead} from '../engine/packet'
import {tap,slide} from '../scenes/recreation'
import {foliage} from '../scenes/green'
import {palaceRoof,cinnabar,vermilion,gold} from '../scenes/temple'
import {patch} from '../scenes/textiles'

const slate=metal('4c5860',.38),silver=metal('bbbeb9',.64),limestone=paint('b7aca2','concrete')
const oak=paint('99593e','wood'),chestnut=paint('694444','wood'),dampWood=paint('6d4841','wood',.36)
const paper='fff2da',scarlet='d9403d',brass=metal('ce9854',.70)

function flowerHeads(b:Kit,kind:number){
  // Small asymmetrical sprite clusters have their own silhouettes. Their leaf
  // beds below are crossed in depth, so the flowers resolve on the rear pass.
  const tones=[
    ['#db5369','#ff95ab','#ffc9c2','#fff2c5'],
    ['#df7041','#ffab2c','#ffe365','#fff8ce'],
    ['#725695','#9779ca','#cda5e2','#ebddff'],
    ['#4672ab','#659bdd','#9cd6fb','#f3feff']
  ][kind]
  const ink=b.art.make('pot petals '+kind,68,48,d=>{
    const rand=rng(939+kind)
    const pixel=(x:number,y:number,w:number,h:number,tone:string)=>{
      d.fillStyle=tone
      d.fillRect(x|0,y|0,w,h)
    }
    for(let i=0;i<15;i++){
      const x=6+rand()*54,y=4+rand()*18+11*(x/34-1)**2
      pixel(x,y+2,2,43-y,'#547439')
      pixel(x-3,y+8,4,2,'#b1b843')
      pixel(x+1,y+12,4,2,'#86a04e')
      pixel(x-4,y-2,9,5,tones[0])
      pixel(x-2,y-4,5,9,tones[1])
      pixel(x-3,y-1,7,3,tones[2])
      pixel(x-2,y-4,3,2,tones[3])
      pixel(x-1,y-2,3,2,'#fff5ae')
      pixel(x,y,2,2,'#e9992c')
    }
  },.061)
  return {...ink,wind:.014}
}

function nursery(b:Kit,p:ObjectPlan){
  const long=p.z>9,raised=p.x>0
  const len=long?2.538:2.309,deep=long?.583:raised?.763:.425,h=raised?.473:.197
  const rand=rng(Math.round(p.x*601))
  // streetFurniture has already rotated the planter onto its footprint.
  b.at(0,0,0,long?PI:0,()=>{
    for(const side of [-1,1]){
      for(const edge of [-1,1]){
        const x=side*(len*.5-.071),z=edge*(deep*.5-.044)
        b.box(x,h/2,z,.072,h,.061,oak)
        if(raised)b.rod([x,.161,z],[x-side*.264,h-.012,z],.026,chestnut,0)
      }
      b.box(side*(len*.5-.027),h+.081,0,.057,.238,deep,oak)
      b.box(0,h+.044,side*(deep*.5-.017),len,.168,.044,chestnut)
      b.box(0,h+.146,side*(deep*.5-.018),len,.036,.052,oak)
      b.box(0,h+.061,side*(deep*.5+.007),len-.097,.076,.012,paint('bc855c','wood'))
    }
    b.box(0,h+.032,0,len-.059,.116,deep-.034,paint('65423c','sand'))
    b.ao(0,.001,0,len*1.194,deep*1.528,.683,true)
    const spec=long?[3,0,2,3,1,2,0,1]:raised?[2,2,0,0,3,1,1]:[0,0,1,0,1,0,0]
    const step=(len-.101)/spec.length
    for(let j=0;j<(raised?2:1);j++)for(let i=0;i<spec.length;i++){
      const x=(i-(spec.length-1)*.5)*step,z=raised?(j-.5)*(deep*.5-.016):0
      const kind=spec[(i+j*2)%spec.length],ht=.261+rand()*.122
      b.at(x,h+.089,z,rand(),()=>{
        if(raised){
          const pot=paint(long?'b56143':'697963','cloth')
          b.cyl(0,.069,0,.081,.146,pot,8,.108)
          b.cyl(0,.137,0,.117,.034,pot,9)
        }
        const ground=raised?.107:0
        for(const a of [0,1.312,2.259])b.face(0,ground+ht*.478,0,.409,ht,foliage(4,'e6f5d8',.014),a)
        for(const a of [.188,1.643])b.face(0,ground+ht*.871,.009,.373,ht*.875,flowerHeads(b,kind),a,rand()*.228-.114)
      })
    }
    if(!raised)return
    for(const side of [-1,1]){
      const x=side*(len*.5-.377),z=deep*.5-.034
      b.box(x,h+.339,z,.023,.503,.021,'d0b797')
      b.box(x,h+.57,z,.328,.151,.025,side<0?'54634b':'825053')
      b.label(x,h+.571,z+.014,.299,.119,long?(side<0?'ビオラ':'ペチュニア'):(side<0?'花 苗':'￥180'),paper)
    }
    if(long){
      b.cyl(.023,h*.5,0,.144,h*.879,paint('819ea3','steel'),10,.183)
      b.ring(.023,h*.788,0,.182,.013,silver,[half,0,0],12)
      b.ring(-.167,h*.55,0,.114,.013,slate,[0,0,0],11)
      b.rod([.112,.141,0],[.415,.353,0],.051,'7a9696',8,.018)
      b.rod([.407,.347,0],[.453,.379,0],.023,'a9ad92',8,.064)
    }
  })
}

/** Shallow scuffs follow the direction of play. A speckled alpha mask keeps
 * the sanding and small shoe prints responsive to the ground underneath. */
function wornPatch(b:Kit,x:number,z:number,width:number,depth:number,seed:number){
  const rand=rng(seed)
  const mask=b.art.make('sandbox scuff',112,76,d=>{
    const brush=rng(8341)
    for(let i=0;i<1274;i++){
      const a=TAU*brush(),r=brush()**.729
      const x=56+47*r*Math.cos(a),y=38+34*Math.sin(a)*r
      d.fillStyle='rgba(255,255,255,'+(1-r*.42)*(.094+.319*brush())+')'
      d.fillRect(x|0,y|0,1+brush()*6|0,1+(brush()*3|0))
    }
  })
  b.flat(x,.007,z,width,depth,{...mask,c:'72503e',blend:true,glow:.194},rand()*.429-.217)
  for(let i=0;i<31;i++){
    const a=rand()*TAU,r=.21+rand()*.267
    const u=x+Math.sin(a)*width*r,v=z+Math.cos(a)*depth*r
    const tone=sample(['b28b59','e0be8a','b1926c','efd095','cba16a'],rand())
    b.flat(u,.006,v,.017+rand()*.056,.016+rand()*.027,tone,a)
  }
}

function mount(w:World,b:Kit,p:ObjectPlan,x:number,y:number,z:number){
  const group=w.piece()
  group.position.set(...b.point(x,y,z))
  group.scale.setScalar(p.size)
  group.rotation.y=p.yaw
  return group
}

function rocker(w:World,b:Kit,p:ObjectPlan){
  const bird=p.x<23
  const hull=bird?'f4f0d7':'448bc4',seat=bird?scarlet:'f7c24c'
  if(!ahead()){
    wornPatch(b,-.041,0,1.311,.977,bird?542:709)
    b.cyl(0,.026,0,.238,.054,slate,11)
    b.cyl(0,.069,0,.171,.054,metal('99a59b'),10)
    const points:V3[]=[]
    for(let i=0;i<=32;i++)points.push([.122*Math.cos(i*PI/4),.094+i*.0097,.122*Math.sin(i*PI/4)])
    b.wire(points,.023,metal('396578'),49,5)
    b.ao(0,.002,0,1.271,.851,.461)
  }
  const pivot=mount(w,b,p,0,.408,0)
  const body=w.moving(q=>{
    if(ahead())return
    q.cyl(0,-.009,0,.163,.044,slate,10)
    const cut:V2[]=bird?
      [[-.451,.245],[-.329,.318],[-.284,.468],[-.181,.515],[-.072,.482],[-.031,.353],[.014,.255],[.155,.219],[.384,.322],[.316,.141],[.232,.059],[.112,.019],[-.134,.02],[-.246,.072],[-.281,.194]]:
      [[-.434,.175],[-.415,.294],[-.335,.408],[-.207,.462],[-.116,.456],[-.061,.428],[.017,.287],[.146,.213],[.257,.207],[.332,.332],[.421,.371],[.397,.226],[.452,.183],[.328,.13],[.224,.094],[.123,.037],[-.171,.023],[-.301,.044],[-.393,.111]]
    q.shape(0,0,0,cut,.216,hull,.019)
    if(bird)q.shape(0,0,0,[[-.469,.25],[-.268,.334],[-.269,.199]],.242,'e69430',.009)
    else q.shape(0,0,0,[[-.414,.147],[-.362,.088],[-.214,.042],[.124,.05],[.218,.094],[.089,.152],[-.177,.143]],.244,paper,.004)
    q.box(.091,.252,0,.314,.059,.339,seat,.026,[0,0,.068])
    q.rod([-.152,.425,-.229],[-.152,.425,.229],.019,silver,8)
    q.rod([-.128,.048,-.228],[-.128,.048,.228],.024,slate,8)
    for(const side of [-1,1]){
      const x=bird?-.217:-.271,y=bird?.398:.302
      q.disc(x,y,side*.134,.033,.015,'26354e',10)
      q.disc(x-.008,y+.009,side*.145,.009,.006,paper,7)
      q.disc(x+.033,y-.048,side*.132,.018,.016,'ec967b',8)
      q.oval(.066,.14,side*.129,.277,.093,.052,bird?'91adbc':'295892',9,[0,0,bird?.167:-.184])
      q.disc(-.152,.425,side*.194,.033,.104,seat,8)
      q.disc(-.128,.048,side*.186,.039,.11,'3a3842',8)
    }
  },pivot)
  w.frames.push((_,time)=>{
    const push=Math.sin((bird?2.436:2.013)*time+p.x)
    body.rotation.z=.033*push+.009*Math.cos(time*5.38+p.x)
  })
}

const axis:[number,number]=[-.38,1.434]
function wheelBody(b:Kit){
  const radius=1.117
  for(const s of [-1,1]){
    const z=s*.318
    b.disc(0,0,z,.261,.083,chestnut,12)
    b.disc(0,0,z*1.115,.135,.051,slate,12)
    b.disc(0,0,z*1.161,.104,.046,brass,8)
    for(let i=0;i<16;i++)b.at(0,0,0,[0,0,i*PI/8],()=>{
      if(i%2===0)b.box(0,.552,z,.096,.933,.063,dampWood)
      b.box(0,radius-.079,z,.424,.119,.064,i%3?oak:dampWood)
      b.box(0,radius-.013,z,.447,.024,.072,slate)
      b.disc(0,radius-.065,z+s*.039,.024,.029,silver,6)
    })
  }
  for(let i=0;i<16;i++)b.at(0,0,0,[0,0,i*PI/8],()=>{
    b.box(0,1.034,0,.058,.261,.574,i%2?dampWood:chestnut)
    b.box(0,1.152,0,.074,.022,.604,'b98559')
  })
  b.disc(0,0,0,.083,1.428,dampWood,12)
}

function pumpPond(b:Kit){
  const [x,y]=axis
  wornPatch(b,1.423,1.067,1.482,.918,688)
  wornPatch(b,-1.353,.901,1.127,.578,48)
  const wet=paint('819595','concrete',.376),siding=paint('735040','wood')
  b.box(0,.097,0,4.214,.198,1.943,wet)
  b.box(0,.224,0,3.987,.124,1.674,metal('558d8f',.883))
  for(const s of [-1,1]){
    for(let i=0;i<10;i++)b.box((i-4.5)*.425,.255,s*.942,.41,.369-i%2*.024,.19,i%3?wet:limestone,.018)
    for(let i=0;i<4;i++)b.box(s*2.027,.255,(i-1.5)*.423,.181,.374,.408,i%3?limestone:wet,.017)
    b.box(x,.531,s*.551,.495,.611,.226,wet,.015)
    b.box(x,1.081,s*.551,.211,.827,.146,chestnut)
    b.box(x,1.511,s*.551,.254,.069,.169,slate)
    b.disc(x,y,s*.704,.128,.098,slate,12)
    b.disc(x,y,s*.761,.069,.034,brass,8)
    for(const v of [-1,1])b.rod([x+v*.121,.36,s*.552],[x+v*.464,.845,s*.552],.044,siding,0)
    b.box(x,.837,s*.552,1.184,.087,.144,oak)
    b.box(1.556,1.573,s*.229,.122,2.718,.124,siding)
    b.box(1.56,.51,s*.229,.273,.55,.287,wet,.025)
    b.rod([1.558,2.398,s*.231],[.911,2.956,s*.232],.049,siding,0)
    b.box(1.126,3.082,s*.239,1.419,.21,.054,siding)
    b.box(1.126,3.203,s*.239,1.461,.054,.073,oak)
    for(const xx of [.478,1.531,1.746])b.box(xx,3.098,s*.272,.047,.207,.021,slate)
  }
  b.box(1.126,2.976,0,1.413,.071,.471,siding)
  b.box(1.782,3.091,0,.073,.226,.449,oak)
  b.box(1.114,3.031,0,1.405,.04,.418,metal('6dc2ba',.593))
  b.wire([[1.82,.256,0],[1.82,2.766,0],[1.816,3.218,0],[1.718,3.374,0],[1.491,3.323,0],[1.469,3.213,0]],.066,slate,18,9)
  for(const yy of [.562,1.182,2.615])b.cyl(1.821,yy,0,.079,.077,brass,10)
  b.disc(1.828,1.214,.248,.046,.483,brass,8)
  b.ring(1.828,1.214,.497,.163,.021,scarlet,[0,0,0],13)
  for(let i=0;i<3;i++)b.box(1.828,1.214,.497,.328,.021,.021,scarlet,0,[0,0,PI*i/3])
  b.disc(1.828,1.214,.514,.042,.04,brass,8)
  b.box(1.462,.478,.945,.778,.237,.079,dampWood)
  b.label(1.462,.481,.99,.715,.177,'水車公園',paper)
  b.ao(0,.003,0,5.12,2.846,.753,true)
  const rand=rng(790)
  for(const s of [-1,1]){
    const u=s<0?-1.707:1.235
    b.oval(u,.329,-.56,.366,.149,.26,wet,8)
    for(let j=0;j<7;j++){
      const x=u+(rand()-.5)*.218,y=.329+rand()*.319,z=-.644+rand()*.183
      b.rod([u,.281,-.604],[x,y,z],.009,'849646',5,.004)
      b.oval(x,y,z,.031,.146,.027,'9ca754',6,[.18,.124,rand()-.5])
    }
  }
  for(let i=0;i<42;i++){
    const a=rand()*3.843-1.921,c=rand()*1.554-.777
    b.flat(a,.2885,c,.033+rand()*.214,.013+rand()*.015,sample(['7ec1bf','78b9bb','a0d2cc','436572'],rand()),.17*rand())
  }
}

function waterWheel(w:World,b:Kit,p:ObjectPlan){
  if(!ahead())pumpPond(b)
  const wheel=mount(w,b,p,axis[0],axis[1],0)
  const runner=w.moving(q=>{if(!ahead())wheelBody(q)},wheel)
  const sluice=mount(w,b,p,.432,3.056,0)
  const water=w.moving(q=>{
    if(ahead())return
    const point=(s:number,t:number):V3=>[-.228*t+.022*Math.sin(TAU*s),-.047*t-.709*t*t,(s-.5)*(.397-.071*t)]
    patch(q,11,9,point,{...lit('86ded8',.22),gloss:.54})
    for(const s of [0,.463,.968])q.wire([point(s,0),point(s,.34),point(s,.65),point(s,1)],.012,lit('c7f2ec',.27),9,4)
    q.cyl(1.035,.087,0,.037,.202,lit('98e1dd',.22),7)
  },sluice)
  const spray=mount(w,b,p,.112,.29,.003)
  const drops=w.moving(q=>{
    if(ahead())return
    const rand=rng(1451)
    for(let i=0;i<28;i++){
      const t=rand(),s=i%2?-1:1
      q.oval((rand()-.5)*.531,t*t*.147+.139*rand(),s*(.194+.308*rand()),.021+rand()*.032,.046+rand()*.095,.038,lit(i%2?'dff8ee':'7ec6cb',.188),5,[s*.293,.331,rand()*.514])
    }
  },spray)
  let phase=0
  w.frames.push((dt,t)=>{
    const flow=w.waterFlow
    phase-=dt*(.035+.927*flow)
    runner.rotation.z=phase
    water.scale.z=.074+flow*(.85+.077*Math.sin(t*14.73))
    water.scale.y=1+.057*Math.sin(phase*16+.038)
    drops.scale.y=(.315+.731*flow)*(.624+.364*Math.cos(t*14))
    drops.rotation.y=.151*Math.sin(t*7.38)
  })
}

/** A small roadside Jizō beside the lookout, with a red bib and offering jars.
 * The crest stays below the pine canopy so the bay remains visible. */
function roadsideShrine(b:Kit){
  const granite=paint('9c968c','sandstone'),rest=paint('6d4141','wood')
  b.box(0,.068,0,1.721,.143,1.158,granite,.036)
  b.box(0,.231,-.061,1.543,.202,.93,limestone,.023)
  b.box(0,.359,-.061,1.588,.093,.964,granite,.018)
  b.box(0,.929,-.468,1.264,1.07,.063,rest)
  b.box(0,1.432,-.036,1.409,.156,1.039,cinnabar)
  b.box(0,1.326,-.036,1.432,.041,.951,gold)
  for(const side of [-1,1]){
    const x=.609*side
    b.box(x,.72,-.067,.06,.648,.798,cinnabar)
    for(let j=0;j<6;j++)b.box(x,1.156,j*.115-.331,.045,.356,.039,vermilion)
    for(const z of [-.434,.342]){
      b.cyl(x,.857,z,.063,.961,vermilion,10)
      b.cyl(x,.436,z,.074,.115,rest,10)
      b.cyl(x,.511,z,.075,.026,gold,10)
      b.box(x,1.268,z,.187,.132,.151,cinnabar)
      b.box(x,1.272,z,.203,.039,.173,gold)
    }
  }
  b.at(0,1.566,-.046,0,()=>palaceRoof(b,0,0,0,4.766,2.996,.973,true,.274,false),.364)
  b.disc(0,1.436,.492,.068,.033,gold,12)
  b.wire([[-.573,1.274,.435],[-.29,1.245,.446],[0,1.199,.449],[.29,1.245,.446],[.573,1.274,.435]],.024,'caa675',12,6)
  for(const x of [-.371,.371]){
    const y=1.247
    b.shape(x,y,.46,[[-.031,0],[.03,0],[.015,-.055],[.047,-.067],[.013,-.145],[-.026,-.129],[-.006,-.084],[-.046,-.068]],.005,paper)
    b.cyl(x,.409,.244,.072,.047,brass,8)
    b.lathe(x,.414,.244,[[.064,0],[.071,.079],[.037,.139],[.043,.161],[.036,.171]],paint('a1c3c8','cloth',.24),9)
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.046,h=.716+(i%2)*.062
      b.rod([x,.566,.244],[u,h,.236],.007,'789450',5)
      b.oval(u,h,.236,.069,.071,.062,i%2?'ffe88a':'e58196',7)
    }
  }
  b.cyl(0,.446,-.047,.317,.091,granite,12,.296)
  b.cyl(0,.522,-.047,.285,.071,limestone,12)
  b.lathe(0,.531,-.047,[[.183,0],[.191,.054],[.151,.25],[.119,.302],[.084,.311]],granite,14)
  b.oval(0,.979,-.03,.405,.427,.415,limestone,16)
  b.cyl(0,.823,-.036,.19,.096,scarlet,14,.148)
  b.shape(0,.798,.136,[[-.137,.043],[.137,.043],[.066,-.117],[0,-.143],[-.066,-.117]],.032,scarlet,.006)
  for(const side of [-1,1]){
    const u=side*.079
    b.wire([[u-.031,.983,.157],[u,.965,.167],[u+.031,.983,.158]],.007,'57484b',6,5)
    b.oval(side*.191,.94,-.027,.06,.104,.096,granite,8)
    b.oval(side*.135,.681,.072,.119,.212,.121,granite,10,[.531,0,.48*side])
    b.oval(side*.04,.723,.186,.079,.148,.081,limestone,9,[.306,0,side*.23])
  }
  b.wire([[-.034,.919,.166],[0,.91,.168],[.034,.919,.164]],.006,'785c4e',6,4)
  b.box(0,.267,.457,.544,.242,.229,oak,.013)
  for(let i=0;i<4;i++)b.box(0,.392,.371+.058*i,.549,.028,.033,chestnut)
  b.label(0,.268,.574,.322,.113,'浄　財','f2cf79')
  b.ao(0,.001,0,2.394,1.71,.681,true)
}

function lookout(b:Kit){
  const mint=metal('70a29d',.373),dark=metal('384651',.393),aqua=metal('57869b',.929)
  b.cyl(0,.047,0,.311,.095,limestone,15,.283)
  b.cyl(0,.121,0,.216,.073,dark,13,.168)
  b.cyl(0,.545,0,.129,.805,mint,12,.087)
  b.cyl(0,.973,0,.108,.085,dark,12,.12)
  b.cyl(0,1.054,0,.168,.099,mint,12)
  b.box(0,.892,-.091,.217,.265,.201,mint,.016)
  b.box(0,.912,-.193,.175,.196,.019,silver)
  b.box(0,.912,-.214,.073,.012,.024,dark)
  b.label(0,.972,-.209,.155,.044,'￥100','28353c',paper,.066,PI)
  b.box(0,1.103,0,.432,.094,.136,mint,.016)
  for(const s of [-1,1]){
    b.box(s*.194,1.234,0,.051,.299,.119,mint,.016)
    b.cyl(s*.191,1.357,0,.069,.126,silver,9,.064,[0,0,half])
    b.disc(s*.108,.169,-.106,.023,.048,silver,7)
  }
  b.at(0,1.36,0,[.129,0,0],()=>{
    b.box(0,0,.013,.334,.209,.254,mint,.034)
    for(const s of [-1,1]){
      const x=s*.087
      b.disc(x,0,.151,.089,.259,mint,13)
      b.disc(x,0,.287,.091,.048,dark,14)
      b.disc(x,0,.315,.074,.012,aqua,14)
      b.disc(x-.023,.028,.324,.024,.005,lit('ade2e4',.211),8)
      b.disc(x*.766,0,-.196,.054,.187,silver,12)
      b.disc(x*.766,0,-.259,.063,.105,dark,12)
      b.disc(x*.766,0,-.316,.046,.011,aqua,12)
      b.rod([x,0,-.079],[s*.242,-.079,-.175],.023,silver,8)
      b.rod([s*.242,-.079,-.175],[s*.242,-.203,-.214],.029,dark,8)
    }
  })
  b.ao(0,.003,0,.897,.792,.593)
}

function hydrant(b:Kit){
  const red=metal('d94a35',.412),ruby=metal('a03431',.429)
  b.cyl(0,.053,0,.165,.114,limestone,12)
  b.cyl(0,.118,0,.129,.055,ruby,12)
  b.cyl(0,.336,.034,.097,.414,red,12)
  b.cyl(0,.558,.034,.123,.06,ruby,12)
  b.oval(0,.597,.034,.212,.151,.212,red,10)
  b.cyl(0,.678,.034,.041,.052,brass,6)
  b.disc(0,.348,.122,.077,.143,red,11)
  b.disc(0,.348,.188,.067,.063,brass,8)
  b.disc(0,.348,.216,.039,.036,ruby,6)
  b.wire([[-.07,.481,.083],[-.136,.249,.114],[-.067,.204,.203],[-.026,.303,.204]],.009,slate,12,5)
  b.cyl(0,1.475,-.14,.033,2.946,red,9)
  b.disc(0,2.713,-.126,.321,.066,ruby,23)
  for(const a of [0,PI])b.at(0,2.713,-.126,a,()=>{
    b.disc(0,0,.038,.298,.019,lit(scarlet,.086),22)
    b.ring(0,0,.048,.285,.007,paper)
    b.label(0,.026,.052,.513,.148,'消火栓',paper)
    b.label(0,-.113,.052,.372,.059,'FIRE HYDRANT',paper)
  })
  b.ao(0,.003,0,.693,.527,.516)
}

export function parkFurniture(w:World,b:Kit,p:ObjectPlan){
  if(p.style==='wheel'){waterWheel(w,b,p);return}
  if(p.style==='spring'){rocker(w,b,p);return}
  if(ahead())return
  switch(p.style){
    case 'bloom':nursery(b,p);break
    case 'tap':b.at(0,0,0,0,()=>tap(b,0,0),[.639,.765,.657]);break
    case 'slide':
      b.at(0,0,0,half,()=>{
        slide(b,0,0,0)
        wornPatch(b,-2.831,0,1.882,1.143,741)
        wornPatch(b,2.341,0,1.193,.949,419)
      },[.701,.827,.971]);break
    case 'littleShrine':roadsideShrine(b);break
    case 'glass':b.at(0,0,0,0,()=>lookout(b),[1,1,.957]);break
    case 'hydrant':b.at(0,0,0,0,()=>hydrant(b),[1,1,.937]);break
  }
}
